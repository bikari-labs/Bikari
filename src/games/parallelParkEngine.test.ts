import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_STEER_ANGLE,
  PARALLEL_PARK_LEVELS,
  PLAYER_CAR_LENGTH,
  PLAYER_CAR_WIDTH,
  createInitialPlayerCar,
  createLevelRuntimeObstacles,
  evaluateParkingStatus,
  getDrivingRank,
  getObbCorners,
  resolveStreetCollisions,
  stepDynamicStreetObjects,
  stepPlayerCarPhysics,
  testObbCircleCollision,
  testObbCollision,
  type ControlInput,
  type PlayerCarState,
} from './parallelParkEngine';

const IDLE_INPUT: ControlInput = {
  throttle: false,
  reverse: false,
  steerLeft: false,
  steerRight: false,
  brake: false,
};

test('PARALLEL_PARK_LEVELS has 5 progressive stages with spacious Level 1 and roundabouts in Levels 3-4', () => {
  assert.equal(PARALLEL_PARK_LEVELS.length, 5);
  // Level 1 is ultra-forgiving (> 1.8x car length!) and Level 5 is tightest VIP
  assert.ok(PARALLEL_PARK_LEVELS[0].spot.length > PLAYER_CAR_LENGTH * 1.8);
  assert.ok(PARALLEL_PARK_LEVELS[0].spot.length > PARALLEL_PARK_LEVELS[1].spot.length);
  assert.ok(PARALLEL_PARK_LEVELS[1].spot.length > PARALLEL_PARK_LEVELS[4].spot.length);

  // Stages 3 & 4 feature urban roundabouts; Stage 4 also has cones & orbiting taxi; Stage 5 has traffic
  assert.ok(PARALLEL_PARK_LEVELS[2].roundabout, 'Level 3 must define a roundabout');
  assert.equal(PARALLEL_PARK_LEVELS[2].traffic.length, 0);
  assert.ok(PARALLEL_PARK_LEVELS[3].roundabout, 'Level 4 must define a roundabout');
  assert.ok(PARALLEL_PARK_LEVELS[3].cones.length >= 2);
  assert.ok(PARALLEL_PARK_LEVELS[3].traffic.some((t) => Boolean(t.orbit)));
  assert.ok(PARALLEL_PARK_LEVELS[4].traffic.length >= 1);

  // Player spawn should never start colliding with parked cars, traffic, or roundabout island
  for (const level of PARALLEL_PARK_LEVELS) {
    const car = createInitialPlayerCar(level);
    const { traffic } = createLevelRuntimeObstacles(level);
    const playerObb = {
      x: car.x,
      y: car.y,
      length: PLAYER_CAR_LENGTH,
      width: PLAYER_CAR_WIDTH,
      heading: car.heading,
    };
    for (const parked of level.parkedCars) {
      const hit = testObbCollision(playerObb, parked);
      assert.equal(hit.collided, false, `Level ${level.id} spawn overlaps ${parked.id}`);
    }
    for (const t of traffic) {
      const hit = testObbCollision(playerObb, t);
      assert.equal(hit.collided, false, `Level ${level.id} spawn overlaps traffic ${t.id}`);
    }
    if (level.roundabout) {
      const rbHit = testObbCircleCollision(
        playerObb,
        level.roundabout.x,
        level.roundabout.y,
        level.roundabout.radius
      );
      assert.equal(rbHit.collided, false, `Level ${level.id} spawn overlaps roundabout island`);
    }
  }
});

test('Bicycle steering turns wheels smoothly and respects softer beginner sensitivity', () => {
  const start = createInitialPlayerCar(PARALLEL_PARK_LEVELS[0]);

  let stationary = start;
  for (let i = 0; i < 20; i++) {
    stationary = stepPlayerCarPhysics(
      stationary,
      { ...IDLE_INPUT, steerRight: true },
      0.016
    );
  }
  assert.ok(stationary.steerAngle > 0.1 && stationary.steerAngle <= MAX_STEER_ANGLE + 0.001);
  assert.equal(stationary.heading, start.heading);

  // Softer beginner steering turns more gently in the same duration than full sensitivity
  const softSteer = stepPlayerCarPhysics(start, { ...IDLE_INPUT, steerRight: true }, 0.04, 0.78);
  const fullSteer = stepPlayerCarPhysics(start, { ...IDLE_INPUT, steerRight: true }, 0.04, 1.0);
  assert.ok(softSteer.steerAngle < fullSteer.steerAngle);

  // Reversing with right steer rotates heading cleanly
  let reversing = stationary;
  for (let i = 0; i < 30; i++) {
    reversing = stepPlayerCarPhysics(
      reversing,
      { ...IDLE_INPUT, reverse: true, steerRight: true },
      0.016
    );
  }
  assert.ok(reversing.speed < -20);
  assert.ok(reversing.heading < start.heading - 0.05);

  // dt clamping prevents teleportation
  const bigDtStep = stepPlayerCarPhysics(reversing, { ...IDLE_INPUT, throttle: true }, 5.0);
  assert.ok(Math.hypot(bigDtStep.x - reversing.x, bigDtStep.y - reversing.y) < 15);
});

test('SAT OBB collision detects rotated corner overlap accurately and separates non-overlapping angled boxes', () => {
  const boxA = { x: 200, y: 200, length: 94, width: 46, heading: Math.PI / 4 };
  const boxB = { x: 280, y: 200, length: 94, width: 46, heading: 0 };
  const hit = testObbCollision(boxA, boxB);
  assert.equal(hit.collided, true);
  assert.ok(hit.overlap > 0);

  const resolved = testObbCollision(
    { ...boxA, x: boxA.x + hit.mtvX * 1.05, y: boxA.y + hit.mtvY * 1.05 },
    boxB
  );
  assert.equal(resolved.collided, false);

  const boxC = { x: 200, y: 200, length: 100, width: 40, heading: Math.PI / 4 };
  const boxD = { x: 255, y: 145, length: 100, width: 40, heading: Math.PI / 4 };
  assert.equal(testObbCollision(boxC, boxD).collided, false);
});

test('Roundabout Circle-vs-OBB collision pushes car outward and bills +12M flowerbed fine', () => {
  const level3 = PARALLEL_PARK_LEVELS[2];
  const rb = level3.roundabout!;
  const { parkedCars, cones, traffic } = createLevelRuntimeObstacles(level3);
  const curbRef = { current: 0 };

  const car: PlayerCarState = {
    x: rb.x,
    y: rb.y + rb.radius + 10, // slightly intersecting lower edge of island
    heading: -Math.PI / 2,
    speed: 85,
    steerAngle: 0,
    braking: false,
    reversing: false,
  };
  const distBefore = Math.hypot(car.x - rb.x, car.y - rb.y);
  const events = resolveStreetCollisions(car, parkedCars, traffic, cones, curbRef, 0.016, {
    topCurbY: level3.topCurbY,
    bottomCurbY: level3.bottomCurbY,
    roundabout: rb,
  });
  const distAfter = Math.hypot(car.x - rb.x, car.y - rb.y);

  assert.ok(events.some((e) => e.obstacleId === 'roundabout-island' && e.damageMillion === 12));
  assert.ok(distAfter > distBefore, 'Car should be pushed outward away from roundabout island');
});

test('Roundabout entry-road side-curb contact pushes only car.x inward without upward teleportation', () => {
  const level3 = PARALLEL_PARK_LEVELS[2];
  const rb = level3.roundabout!;
  const { parkedCars, cones, traffic } = createLevelRuntimeObstacles(level3);
  const curbRef = { current: 0 };

  // Case 1: Car is near spawn in the throat (car.x inside entryRoadXMin..entryRoadXMax, maxY > bottomCurbY)
  // and angled so its right corner clips roundabout.entryRoadXMax
  const angledY = 416;
  const angledCar: PlayerCarState = {
    x: rb.entryRoadXMax - 20,
    y: angledY,
    heading: -Math.PI / 2 + 0.35,
    speed: 70,
    steerAngle: 0,
    braking: false,
    reversing: false,
  };
  const angledStartX = angledCar.x;

  const events1 = resolveStreetCollisions(angledCar, parkedCars, traffic, cones, curbRef, 0.016, {
    topCurbY: level3.topCurbY,
    bottomCurbY: level3.bottomCurbY,
    roundabout: rb,
  });

  assert.ok(events1.some((e) => e.isCurb && e.obstacleId === 'street-curb'));
  assert.ok(angledCar.x < angledStartX, 'Angled car should be pushed horizontally inward from right curb');
  assert.equal(angledCar.y, angledY, 'Angled car must NOT be teleported upward in Y');

  // Case 2: Car center is already past bottomCurbY (car.y > bottomCurbY) touching the left side curb
  curbRef.current = 0;
  const deepY = level3.bottomCurbY + 2; // 436 -> horizontal half-width 23 keeps maxY = 459 < WORLD_HEIGHT - 8
  const deepCar: PlayerCarState = {
    x: rb.entryRoadXMin + 25,
    y: deepY,
    heading: 0,
    speed: -50,
    steerAngle: 0,
    braking: false,
    reversing: true,
  };
  const deepStartX = deepCar.x;

  const events2 = resolveStreetCollisions(deepCar, parkedCars, traffic, cones, curbRef, 0.016, {
    topCurbY: level3.topCurbY,
    bottomCurbY: level3.bottomCurbY,
    roundabout: rb,
  });

  assert.ok(events2.some((e) => e.isCurb && e.obstacleId === 'street-curb'));
  assert.ok(deepCar.x > deepStartX, 'Car in throat should be pushed horizontally right off left curb');
  assert.equal(deepCar.y, deepY, 'Car with car.y > bottomCurbY must NOT be teleported upward in Y');
});

test('Roundabout entry-road side-curb contact pushes only car.x inward without upward teleportation', () => {
  const level3 = PARALLEL_PARK_LEVELS[2];
  const rb = level3.roundabout!;
  const { parkedCars, cones, traffic } = createLevelRuntimeObstacles(level3);
  const curbRef = { current: 0 };

  // Case 1: Car is near spawn in the throat (car.x inside entryRoadXMin..entryRoadXMax, maxY > bottomCurbY)
  // and angled so its right corner clips roundabout.entryRoadXMax
  const angledY = 416;
  const angledCar: PlayerCarState = {
    x: rb.entryRoadXMax - 20,
    y: angledY,
    heading: -Math.PI / 2 + 0.35,
    speed: 70,
    steerAngle: 0,
    braking: false,
    reversing: false,
  };
  const angledStartX = angledCar.x;

  const events1 = resolveStreetCollisions(angledCar, parkedCars, traffic, cones, curbRef, 0.016, {
    topCurbY: level3.topCurbY,
    bottomCurbY: level3.bottomCurbY,
    roundabout: rb,
  });

  assert.ok(events1.some((e) => e.isCurb && e.obstacleId === 'street-curb'));
  assert.ok(angledCar.x < angledStartX, 'Angled car should be pushed horizontally inward from right curb');
  assert.equal(angledCar.y, angledY, 'Angled car must NOT be teleported upward in Y');

  // Case 2: Car center is already past bottomCurbY (car.y > bottomCurbY) touching the left side curb
  curbRef.current = 0;
  const deepY = level3.bottomCurbY + 2; // 436 -> horizontal half-width 23 keeps maxY = 459 < WORLD_HEIGHT - 8
  const deepCar: PlayerCarState = {
    x: rb.entryRoadXMin + 25,
    y: deepY,
    heading: 0,
    speed: -50,
    steerAngle: 0,
    braking: false,
    reversing: true,
  };
  const deepStartX = deepCar.x;

  const events2 = resolveStreetCollisions(deepCar, parkedCars, traffic, cones, curbRef, 0.016, {
    topCurbY: level3.topCurbY,
    bottomCurbY: level3.bottomCurbY,
    roundabout: rb,
  });

  assert.ok(events2.some((e) => e.isCurb && e.obstacleId === 'street-curb'));
  assert.ok(deepCar.x > deepStartX, 'Car in throat should be pushed horizontally right off left curb');
  assert.equal(deepCar.y, deepY, 'Car with car.y > bottomCurbY must NOT be teleported upward in Y');
});

test('Circular orbiting taxi in Level 4 moves smoothly along its roundabout ring', () => {
  const level4 = PARALLEL_PARK_LEVELS[3];
  const { cones, traffic } = createLevelRuntimeObstacles(level4);
  const taxi = traffic[0];
  const rb = level4.roundabout!;
  const initialAngle = taxi.orbitAngle;

  for (let i = 0; i < 30; i++) {
    stepDynamicStreetObjects(traffic, cones, 0.03);
  }
  assert.notEqual(taxi.orbitAngle, initialAngle);
  const radiusDist = Math.hypot(taxi.x - rb.x, taxi.y - rb.y);
  assert.ok(Math.abs(radiusDist - taxi.orbit!.radius) < 0.01);
});

test('Cones get launched physically on OBB-circle collision and bill +1M damage', () => {
  const level4 = PARALLEL_PARK_LEVELS[3];
  const { parkedCars, cones, traffic } = createLevelRuntimeObstacles(level4);
  const cone = cones[0];

  const car: PlayerCarState = {
    x: cone.x - 45,
    y: cone.y,
    heading: 0,
    speed: 120,
    steerAngle: 0,
    braking: false,
    reversing: false,
  };
  const curbRef = { current: 0 };
  const events = resolveStreetCollisions(car, parkedCars, traffic, cones, curbRef, 0.016, {
    topCurbY: level4.topCurbY,
    bottomCurbY: level4.bottomCurbY,
    roundabout: level4.roundabout,
  });
  assert.ok(events.some((e) => e.isCone && e.damageMillion === 1));
  assert.equal(cone.knocked, true);
  assert.ok(Math.hypot(cone.vx, cone.vy) > 100);
});

test('evaluateParkingStatus validates 4 corners inside bay, ±15° tolerance, bidirectional bays, and speed', () => {
  const spot = PARALLEL_PARK_LEVELS[0].spot;

  const perfect = evaluateParkingStatus(
    {
      x: spot.x,
      y: spot.y,
      heading: (10 * Math.PI) / 180,
      speed: 2,
      steerAngle: 0,
      braking: true,
      reversing: false,
    },
    spot
  );
  assert.equal(perfect.allCornersInside, true);
  assert.equal(perfect.angleAligned, true);
  assert.equal(perfect.nearlyStopped, true);
  assert.equal(perfect.ready, true);
  assert.equal(perfect.status, 'ready');

  const crooked = evaluateParkingStatus(
    {
      x: spot.x,
      y: spot.y,
      heading: (24 * Math.PI) / 180,
      speed: 0,
      steerAngle: 0,
      braking: true,
      reversing: false,
    },
    spot
  );
  assert.equal(crooked.angleAligned, false);
  assert.equal(crooked.ready, false);

  // Roundabout stage bidirectional bay accepts both left-facing (PI) and right-facing (0)
  const rbSpot = PARALLEL_PARK_LEVELS[2].spot;
  const reverseDirPark = evaluateParkingStatus(
    {
      x: rbSpot.x,
      y: rbSpot.y,
      heading: 0,
      speed: 0,
      steerAngle: 0,
      braking: true,
      reversing: false,
    },
    rbSpot
  );
  assert.equal(reverseDirPark.ready, true);
});

test('getObbCorners and getDrivingRank return accurate values across tiers', () => {
  const corners = getObbCorners({ x: 100, y: 100, length: 100, width: 40, heading: 0 });
  assert.equal(corners.length, 4);
  assert.equal(Math.round(corners[0].x), 150);
  assert.equal(Math.round(corners[0].y), 120);

  assert.equal(getDrivingRank(0).grade, 'S');
  assert.equal(getDrivingRank(12).grade, 'A');
  assert.equal(getDrivingRank(40).grade, 'B');
  assert.equal(getDrivingRank(95).grade, 'C');
});
