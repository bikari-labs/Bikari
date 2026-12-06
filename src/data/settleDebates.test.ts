import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SETTLE_DEBATES,
  USE_PURE_DB_VOTES,
  calculateDuelOutcome,
  computeTasteSummary,
  formatVoteCount,
  getTasteRank,
  type LiveDuelVotesMap,
  type VoteMap,
} from './settleDebates';

test('SETTLE_DEBATES contains 25 unique Persian debates with realistic 8,000-20,000 baseVotes', () => {
  assert.equal(USE_PURE_DB_VOTES, false);
  assert.equal(SETTLE_DEBATES.length, 25);
  const ids = new Set(SETTLE_DEBATES.map((d) => d.id));
  assert.equal(ids.size, 25);

  for (const debate of SETTLE_DEBATES) {
    assert.ok(debate.baseVotesA >= 8000 && debate.baseVotesA <= 20000);
    assert.ok(debate.baseVotesB >= 8000 && debate.baseVotesB <= 20000);
    assert.ok(debate.prompt.trim().length > 5);
    assert.ok(debate.optionA.label.trim().length > 2);
    assert.ok(debate.optionB.label.trim().length > 2);
  }
});

test('when USE_PURE_DB_VOTES is false, baseVotes combine cleanly with DB/user votes and never show 1 vote or 100%', () => {
  const tahdig = SETTLE_DEBATES.find((d) => d.id === 'tahdig')!;
  assert.equal(tahdig.baseVotesA, 16842);
  assert.equal(tahdig.baseVotesB, 15389);

  // Even with 1 real vote in DB, display counts show natural ~32k total and ~52%/48% split
  const oneOutcome = calculateDuelOutcome(tahdig, 'A', { votes_a: 1, votes_b: 0 });
  assert.equal(oneOutcome.isPureDb, false);
  assert.equal(oneOutcome.realTotal, 1);
  assert.equal(oneOutcome.displayVotesA, 16843);
  assert.equal(oneOutcome.displayVotesB, 15389);
  assert.equal(oneOutcome.displayTotal, 32232);
  assert.equal(oneOutcome.percentA, 52);
  assert.equal(oneOutcome.percentB, 48);
  assert.ok(oneOutcome.percentA < 100 && oneOutcome.percentB > 0);
});

test('when pure DB mode is enabled (usePureDb = true), display reflects 100% pure Supabase votes', () => {
  const tahdig = SETTLE_DEBATES.find((d) => d.id === 'tahdig')!;

  const pureOutcome = calculateDuelOutcome(tahdig, 'A', { votes_a: 40, votes_b: 10 }, true);
  assert.equal(pureOutcome.isPureDb, true);
  assert.equal(pureOutcome.displayVotesA, 40);
  assert.equal(pureOutcome.displayVotesB, 10);
  assert.equal(pureOutcome.displayTotal, 50);
  assert.equal(pureOutcome.percentA, 80);
  assert.equal(pureOutcome.percentB, 20);
});

test('computeTasteSummary combines baseVotes + liveVotesMap when USE_PURE_DB_VOTES is false', () => {
  const sampleVotes: VoteMap = {
    tahdig: 'A',
    taarof: 'A', // base 8246 vs 19234 -> ~30% minority pick
  };
  const liveMap: LiveDuelVotesMap = {
    tahdig: { votes_a: 1, votes_b: 0 },
    taarof: { votes_a: 1, votes_b: 0 },
  };

  const summary = computeTasteSummary(SETTLE_DEBATES, sampleVotes, liveMap);
  assert.equal(summary.totalAnswered, 2);
  assert.equal(summary.majorityCount, 1);
  assert.equal(summary.minorityCount, 1);
  assert.equal(summary.alignmentPercent, 50);
  assert.equal(summary.mostControversial?.debate.id, 'taarof');
  assert.equal(summary.mostControversial?.userPercent, 30);
});

test('getTasteRank and formatVoteCount work cleanly', () => {
  assert.equal(getTasteRank(80).tier, 'majority');
  assert.equal(getTasteRank(60).tier, 'balanced');
  assert.equal(getTasteRank(30).tier, 'maverick');
  assert.equal(formatVoteCount(32231), '۳۲٬۲۳۱');
});
