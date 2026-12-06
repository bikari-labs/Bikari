export const EASTER_EGGS_STORAGE_KEY = 'bikari_easter_eggs_v1';

export type EasterEggId =
  | 'logo-breaker'
  | 'cheat-hunter'
  | 'zero-gravity'
  | 'tea-regular'
  | 'keen-spotter';

export interface EasterEggDefinition {
  id: EasterEggId;
  number: number;
  title: string;
  emoji: string;
  discoveredText: string;
  clue: string;
}

export const EASTER_EGGS_LIST: readonly EasterEggDefinition[] = [
  {
    id: 'logo-breaker',
    number: 1,
    title: 'لوگوشکن حرفه‌ای',
    emoji: '💥',
    discoveredText: '۵ بار پشت‌سرهم روی لوگوی «بیکاری» کوبیدی و کارت‌ها رو به رقص آوردی!',
    clue: 'بعضی‌ها به ۳ بار کلیک روی لوگو قانع نمی‌شن... ببین ۵ بار پشت‌سرهم چی می‌شه!',
  },
  {
    id: 'cheat-hunter',
    number: 2,
    title: 'شکارچی تقلب',
    emoji: '🏆',
    discoveredText: 'می‌خواستی با کلیک روی جام پیشرفت تقلب کنی، ولی مچت گرفته شد!',
    clue: 'نکنه بشه با کلیک‌های مکرر روی نشان پیشرفت بالای صفحه، یواشکی جام گرفت؟',
  },
  {
    id: 'zero-gravity',
    number: 3,
    title: 'فضانوردِ بیکاری (حالت بی‌جاذبه!)',
    emoji: '🧑‍🚀',
    discoveredText: 'جاذبه سایت رو قطع کردی و همه بازی‌ها توی فضا معلق شدن!',
    clue: 'اسم سایت رو توی صفحه اصلی تایپ کن (bikari یا بیکاری) یا توی موبایل تیتر اصلی رو کمی نگه دار...',
  },
  {
    id: 'tea-regular',
    number: 4,
    title: 'مشتری ثابت آبدارخونه',
    emoji: '☕',
    discoveredText: 'فنجون چای مخفی برنامه‌نویس رو ته صفحه پیدا کردی و یادداشت محرمانه‌شو خوندی!',
    clue: 'برنامه‌نویس سایت همیشه یه استکان چای ریز و بی‌سر‌و‌صدا گوشه پایین صفحه قایم می‌کنه...',
  },
  {
    id: 'keen-spotter',
    number: 5,
    title: 'دیده‌بانِ تیزبین',
    emoji: '🔴',
    discoveredText: 'نقطه قرمز مرموز و شیطون رو قبل از اینکه فرار کنه شکار کردی!',
    clue: 'اگه کمی توی صفحه اصلی صبر کنی (یا دقیق گوشه پایین رو بگردی)، یه نقطه قرمز شیطون یواشکی سرک می‌کشه!',
  },
] as const;

const VALID_EGG_IDS = new Set<string>(EASTER_EGGS_LIST.map((e) => e.id));

export function loadDiscoveredEggs(): EasterEggId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(EASTER_EGGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique: EasterEggId[] = [];
    for (const item of parsed) {
      if (
        typeof item === 'string' &&
        VALID_EGG_IDS.has(item) &&
        !unique.includes(item as EasterEggId)
      ) {
        unique.push(item as EasterEggId);
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function saveDiscoveredEggs(ids: EasterEggId[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EASTER_EGGS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function unlockEasterEgg(
  current: readonly EasterEggId[],
  eggId: EasterEggId
): {
  newlyDiscovered: boolean;
  discovered: EasterEggId[];
  egg: EasterEggDefinition;
} {
  const egg =
    EASTER_EGGS_LIST.find((e) => e.id === eggId) ?? EASTER_EGGS_LIST[0];
  if (current.includes(eggId)) {
    return {
      newlyDiscovered: false,
      discovered: [...current],
      egg,
    };
  }
  const next: EasterEggId[] = [...current, eggId];
  saveDiscoveredEggs(next);
  return {
    newlyDiscovered: true,
    discovered: next,
    egg,
  };
}

export function isAllEasterEggsFound(discovered: readonly EasterEggId[]): boolean {
  return discovered.length >= EASTER_EGGS_LIST.length;
}

/**
 * Checks whether a rolling typed keyboard buffer ends with "bikari" or "بیکاری"
 * (normalizing Arabic yeh/kaf and case).
 */
export function matchSecretKeywordBuffer(buffer: string): boolean {
  const normalized = buffer
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\s+/g, '');
  return normalized.endsWith('bikari') || normalized.endsWith('بیکاری');
}
