import { useEffect, useState } from 'react';
import { HomeHub } from './components/HomeHub';
import { RedButtonGame } from './games/RedButtonGame';
import { DrawMemoryGame } from './games/DrawMemoryGame';
import { SettleThisGame } from './games/SettleThisGame';
import { ParallelParkGame } from './games/ParallelParkGame';
import { FindCrowdGame } from './games/FindCrowdGame';
import { RealPriceGame } from './games/RealPriceGame';
import { IranDinoGame } from './games/IranDinoGame';
import { isRedButtonCompleted } from './games/redButtonEngine';
import { isDrawMemoryCompleted } from './data/memoryShapes';
import { isSettleThisCompleted } from './data/settleDebates';
import { isParallelParkCompleted } from './games/parallelParkEngine';
import { isFindCrowdCompleted } from './games/findCrowdEngine';
import { isRealPriceCompleted } from './data/realPriceItems';
import { isIranDinoCompleted } from './games/iranDinoEngine';
import { sound } from './utils/sound';

type AppRoute =
  | 'home'
  | 'red-button'
  | 'draw-memory'
  | 'settle-this'
  | 'parallel-park'
  | 'find-crowd'
  | 'real-price'
  | 'iran-dino';

function resolveRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return 'home';

  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash === 'red-button') return 'red-button';
  if (hash === 'draw-memory') return 'draw-memory';
  if (hash === 'settle-this') return 'settle-this';
  if (hash === 'parallel-park') return 'parallel-park';
  if (hash === 'find-crowd') return 'find-crowd';
  if (hash === 'real-price') return 'real-price';
  if (hash === 'iran-dino') return 'iran-dino';

  if (!hash) {
    const params = new URLSearchParams(window.location.search);
    const auto = params.get('autostart');
    if (auto === 'iran-dino') return 'iran-dino';
    if (auto === 'real-price') return 'real-price';
    if (auto === 'find-crowd') return 'find-crowd';
    if (auto === 'parallel-park') return 'parallel-park';
    if (auto === 'settle-this') return 'settle-this';
    if (auto === 'draw-memory') return 'draw-memory';
    if (auto === '1' || auto === 'red-button') return 'red-button';
  }

  return 'home';
}

function readCompletedGameIds(): string[] {
  const ids: string[] = [];
  if (isRedButtonCompleted()) ids.push('red-button');
  if (isDrawMemoryCompleted()) ids.push('draw-memory');
  if (isSettleThisCompleted()) ids.push('settle-this');
  if (isParallelParkCompleted()) ids.push('parallel-park');
  if (isFindCrowdCompleted()) ids.push('find-crowd');
  if (isRealPriceCompleted()) ids.push('real-price');
  if (isIranDinoCompleted()) ids.push('iran-dino');
  return ids;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveRouteFromLocation());
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [completedGameIds, setCompletedGameIds] = useState<string[]>(() =>
    readCompletedGameIds()
  );

  useEffect(() => {
    const unsubscribe = sound.subscribe(setMuted);
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(resolveRouteFromLocation());
      setCompletedGameIds(readCompletedGameIds());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (target: AppRoute) => {
    const nextHash = target === 'home' ? '#/' : `#/${target}`;
    if (target === 'home' && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      if (params.has('autostart')) {
        params.delete('autostart');
        const nextSearch = params.toString();
        const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${nextHash}`;
        window.history.replaceState(null, '', cleanUrl);
      }
    }
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(target);
    setCompletedGameIds(readCompletedGameIds());
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleToggleMute = () => {
    sound.toggleMute();
  };

  const refreshCompleted = () => {
    setCompletedGameIds(readCompletedGameIds());
  };

  if (route === 'red-button') {
    return (
      <RedButtonGame
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackHome={() => navigateTo('home')}
        onComplete={refreshCompleted}
      />
    );
  }

  if (route === 'draw-memory') {
    return (
      <DrawMemoryGame
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackHome={() => navigateTo('home')}
        onComplete={refreshCompleted}
      />
    );
  }

  if (route === 'settle-this') {
    return (
      <SettleThisGame
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackHome={() => navigateTo('home')}
        onComplete={refreshCompleted}
      />
    );
  }

  if (route === 'parallel-park') {
    return (
      <ParallelParkGame
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackHome={() => navigateTo('home')}
        onComplete={refreshCompleted}
      />
    );
  }

  if (route === 'find-crowd') {
    return (
      <FindCrowdGame
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackHome={() => navigateTo('home')}
        onComplete={refreshCompleted}
      />
    );
  }

  if (route === 'real-price') {
    return (
      <RealPriceGame
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackHome={() => navigateTo('home')}
        onComplete={refreshCompleted}
      />
    );
  }

  if (route === 'iran-dino') {
    return (
      <IranDinoGame
        muted={muted}
        onToggleMute={handleToggleMute}
        onBackHome={() => navigateTo('home')}
        onComplete={refreshCompleted}
      />
    );
  }

  return (
    <HomeHub
      muted={muted}
      onToggleMute={handleToggleMute}
      completedGameIds={completedGameIds}
      onSelectGame={(slug) => {
        if (
          slug === 'red-button' ||
          slug === 'draw-memory' ||
          slug === 'settle-this' ||
          slug === 'parallel-park' ||
          slug === 'find-crowd' ||
          slug === 'real-price' ||
          slug === 'iran-dino'
        ) {
          navigateTo(slug);
        }
      }}
    />
  );
}
