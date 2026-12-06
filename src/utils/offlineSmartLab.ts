import type { GameStatus } from '../data/gamesRegistry';

export interface MatchableGame {
  id: string;
  title: string;
  subtitle: string;
  status: GameStatus;
  matchProfile: string;
}

export interface OfflineMatchResult {
  id: string;
  title: string;
  subtitle: string;
  status: GameStatus;
  similarity: number;
}

export interface WeirdFact {
  id: string;
  category: 'علمی' | 'تاریخی' | 'روزمره' | 'طبیعت';
  emoji: string;
  text: string;
}

const PERSIAN_STOPWORDS = new Set([
  'از',
  'به',
  'در',
  'با',
  'که',
  'را',
  'رو',
  'این',
  'آن',
  'اون',
  'یک',
  'یه',
  'برای',
  'می',
  'میخوام',
  'می‌خوام',
  'دارم',
  'هست',
  'است',
  'و',
  'یا',
  'تا',
  'هم',
  'خیلی',
  'فقط',
  'چیزی',
  'چیز',
  'کنم',
  'بشم',
  'دلم',
]);

// Persian semantic synonym & mood clusters mapped to game IDs
const GAME_SYNONYM_WEIGHTS: Record<string, Array<{ terms: string[]; weight: number }>> = {
  'red-button': [
    { terms: ['دکمه', 'قرمز', 'کلیک', 'فشار', 'بزنم', 'نزن', 'باس', 'پرتال', 'چشم'], weight: 4.5 },
    { terms: ['لجباز', 'لجبازی', 'کل‌کل', 'کلکل', 'شلوغ', 'شیطون', 'شیطنت', 'اذیت', 'سرکار', 'تله', 'شوخی', 'زنده'], weight: 3.6 },
    { terms: ['خنده', 'کمدی', 'سریع', 'انرژی', 'حوصله', 'بیکار', 'غافلگیر'], weight: 1.8 },
  ],
  'draw-memory': [
    { terms: ['نقاشی', 'بکشم', 'کشیدن', 'طراحی', 'مداد', 'قلم', 'بوم', 'لوگو', 'نقشه', 'شکل', 'خط'], weight: 4.8 },
    { terms: ['حافظه', 'یادم', 'یادته', 'هنر', 'هنری', 'خلاق', 'خلاقیت', 'تصویر', 'رسم', 'پیکاسو', 'گالری', 'نمایشگاه'], weight: 3.6 },
    { terms: ['بامزه', 'چالش', 'بازی'], weight: 1.4 },
  ],
  'settle-this': [
    { terms: ['ته‌دیگ', 'تهدیگ', 'غذا', 'خوراکی', 'قرمه‌سبزی', 'پیتزا', 'چای', 'بستنی', 'دوغ', 'نوشابه', 'فلافل', 'ماکارونی', 'سیب‌زمینی', 'لواش'], weight: 4.8 },
    { terms: ['بحث', 'دعوا', 'نظرسنجی', 'رای', 'رأی', 'انتخاب', 'مقایسه', 'سلیقه', 'مردم', 'دوئل', 'کدوم', 'یا', 'داغ', 'جنجال'], weight: 3.8 },
    { terms: ['ایرانی', 'روزمره', 'نوستالژی', 'فرهنگ', 'تعارف'], weight: 2.0 },
  ],
  'parallel-park': [
    { terms: ['پارک', 'دوبل', 'ماشین', 'فرمون', 'فرمان', 'بنز', 'رانندگی', 'دنده', 'عقب', 'خیابون'], weight: 4.8 },
    { terms: ['مهارت', 'استرس', 'دقت', 'چالش', 'سخت', 'تصادف'], weight: 3.2 },
    { terms: ['خنده', 'سرگرمی'], weight: 1.4 },
  ],
  'find-crowd': [
    { terms: ['شلوغی', 'جمعیت', 'تفاوت', 'پیداش', 'چشم', 'تیز', 'تیزبین', 'ذره‌بین', 'متحرک'], weight: 4.8 },
    { terms: ['تمرکز', 'دقت', 'کارآگاه', 'جستجو', 'بگرد', 'پیدا'], weight: 3.5 },
    { terms: ['سریع', 'چالش'], weight: 1.5 },
  ],
  'real-price': [
    { terms: ['قیمت', 'حدس', 'موز', 'میلیون', 'دلار', 'دلاری', 'اپل', 'مانیتور', 'پول', 'گرون', 'ارزون'], weight: 4.8 },
    { terms: ['خرید', 'فروش', 'حراج', 'واقعی', 'عجیب', 'ثروت', 'لوکس'], weight: 3.4 },
    { terms: ['خنده', 'کنجکاو', 'شوکه'], weight: 1.6 },
  ],
};

export function normalizePersianText(text: string): string {
  return text
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/أ|إ|آ/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[\u200c\u200f]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizePersianQuery(text: string): string[] {
  const norm = normalizePersianText(text);
  if (!norm) return [];
  return norm
    .split(' ')
    .filter((token) => token.length >= 2 && !PERSIAN_STOPWORDS.has(token));
}

/**
 * Pure client-side Persian mood/keyword matcher that works 100% offline
 * on GitHub Pages with realistic weighted percentages.
 */
export function matchGamesByMood(
  query: string,
  games: readonly MatchableGame[]
): OfflineMatchResult[] {
  const normalizedQuery = normalizePersianText(query);
  const tokens = tokenizePersianQuery(query);
  const compactQuery = normalizedQuery.replace(/\s+/g, '');

  const scored = games.map((game, index) => {
    const profileNorm = normalizePersianText(
      `${game.title} ${game.subtitle} ${game.matchProfile}`
    );
    const profileWords = profileNorm.split(' ');
    const compactProfile = profileNorm.replace(/\s+/g, '');

    let rawScore = 0;

    // 1. Direct token & substring match against game title/subtitle/profile
    for (const token of tokens) {
      if (profileWords.includes(token)) {
        rawScore += 3.2;
      } else if (
        token.length >= 3 &&
        (profileNorm.includes(token) || compactProfile.includes(token))
      ) {
        rawScore += 2.1;
      } else if (
        token.length >= 4 &&
        profileWords.some((w) => w.length >= 4 && (w.startsWith(token.slice(0, 4)) || token.startsWith(w.slice(0, 4))))
      ) {
        rawScore += 1.4;
      }
    }

    // 2. Synonym cluster weighted matching
    const clusters = GAME_SYNONYM_WEIGHTS[game.id] ?? [];
    for (const cluster of clusters) {
      for (const rawTerm of cluster.terms) {
        const term = normalizePersianText(rawTerm);
        const compactTerm = term.replace(/\s+/g, '');
        if (
          normalizedQuery.includes(term) ||
          (compactTerm.length >= 3 && compactQuery.includes(compactTerm))
        ) {
          rawScore += cluster.weight;
        }
      }
    }

    // Small deterministic tie-breaker based on query characters so even vague queries feel organic
    let hash = index * 17;
    for (let i = 0; i < normalizedQuery.length; i++) {
      hash = (hash * 31 + normalizedQuery.charCodeAt(i)) % 997;
    }
    const organicJitter = (hash % 7) * 0.1;

    return {
      game,
      rawScore,
      sortScore: rawScore + organicJitter,
      jitterInt: hash % 6,
    };
  });

  scored.sort((a, b) => b.sortScore - a.sortScore);
  const maxRaw = scored[0]?.rawScore ?? 0;

  return scored.map(({ game, rawScore, jitterInt }, rankIdx) => {
    let similarity: number;
    if (maxRaw <= 0.1) {
      // Friendly fallback spread when user enters an abstract/nonsense sentence
      similarity = Math.max(48, 76 - rankIdx * 6 - (jitterInt % 4));
    } else {
      const ratio = rawScore / maxRaw;
      const topCap = Math.min(98, 78 + Math.round(Math.min(rawScore, 12) * 1.6));
      similarity = Math.round(44 + ratio * (topCap - 44));
      if (rankIdx === 0 && similarity < 82) {
        similarity = Math.min(97, Math.max(82, similarity + 8));
      }
    }

    return {
      id: game.id,
      title: game.title,
      subtitle: game.subtitle,
      status: game.status,
      similarity: Math.max(38, Math.min(98, similarity)),
    };
  });
}

export const WEIRD_PERSIAN_FACTS: readonly WeirdFact[] = [
  {
    id: 'octopus-hearts',
    category: 'طبیعت',
    emoji: '🐙',
    text: 'هشت‌پا سه تا قلب و نه تا مغز داره و خونش به جای قرمز، آبیه! وقتی هم شنا می‌کنه، یکی از قلب‌هاش موقتاً از تپش می‌ایسته تا انرژی ذخیره کنه.',
  },
  {
    id: 'honey-eternal',
    category: 'تاریخی',
    emoji: '🍯',
    text: 'عسل طبیعی تقریباً هیچ‌وقت فاسد نمی‌شه! باستان‌شناس‌ها توی مقبره‌های سه‌هزارساله مصر کوزه‌های عسل پیدا کردن که هنوز کاملاً قابل خوردن بودن.',
  },
  {
    id: 'venus-day',
    category: 'علمی',
    emoji: '🪐',
    text: 'توی سیاره زهره (ناهید)، یک شبانه‌روز از یک سال کاملش طولانی‌تره! یعنی زهره دور خورشید سریع‌تر می‌چرخه تا دور محور خودش.',
  },
  {
    id: 'shahr-e-sukhteh-animation',
    category: 'تاریخی',
    emoji: '🏺',
    text: 'قدیمی‌ترین انیمیشن کشف‌شده دنیا متعلق به حدود ۵٬۲۰۰ سال پیش در «شهر سوخته» سیستانه: پنج فریم نقاشی یک بز که با چرخوندن جام سفالی، به سمت درخت می‌پره!',
  },
  {
    id: 'banana-berry',
    category: 'علمی',
    emoji: '🍌',
    text: 'از نظر علم گیاه‌شناسی، موز و هندونه جزو «توت‌ها» (Berry) حساب می‌شن، اما توت‌فرنگی اصلاً توت نیست!',
  },
  {
    id: 'wombat-cube',
    category: 'طبیعت',
    emoji: '🦘',
    text: 'حیوان استرالیایی «وومبت» تنها موجود شناخته‌شده در جهانه که فضولاتش به شکل مکعب‌های هندسی کاملاً منظم درمیاد تا روی صخره‌ها قل نخوره!',
  },
  {
    id: 'eiffel-summer',
    category: 'علمی',
    emoji: '🗼',
    text: 'برج ایفل توی روزهای داغ تابستون به خاطر انبساط حرارتی آهن، تا ۱۵ سانتی‌متر قد می‌کشه و با سرد شدن هوا دوباره کوتاه می‌شه!',
  },
  {
    id: 'oxford-aztec',
    category: 'تاریخی',
    emoji: '🎓',
    text: 'دانشگاه آکسفورد از امپراتوری آزتک‌ها قدیمی‌تره! تدریس در آکسفورد حدود سال ۱۰۹۶ میلادی شروع شد، ولی شهر اصلی آزتک‌ها بیش از ۳۰۰ سال بعد ساخته شد.',
  },
  {
    id: 'sharks-trees',
    category: 'طبیعت',
    emoji: '🦈',
    text: 'کوسه‌ها از درخت‌ها و حتی از حلقه‌های سیاره زحل قدیمی‌ترن! اجداد کوسه‌ها بیش از ۴۰۰ میلیون سال پیش در اقیانوس‌های زمین شنا می‌کردن.',
  },
  {
    id: 'persian-windmill',
    category: 'تاریخی',
    emoji: '🌬️',
    text: 'قدیمی‌ترین آسیاب‌های بادی شناخته‌شده جهان یعنی «آسبادها» بیش از هزار سال پیش در سیستان و شرق ایران اختراع شدن و هنوز نمونه‌هایی ازشون توی نشتیفان کار می‌کنه.',
  },
  {
    id: 'cloud-weight',
    category: 'علمی',
    emoji: '☁️',
    text: 'یک ابر پنبه‌ای و به‌ظاهر سبک در آسمان به‌طور میانگین حدود ۵۰۰ تُن وزن داره؛ یعنی تقریباً هم‌وزن صد تا فیل بالغ که بالای سرت شناورن!',
  },
  {
    id: 'astronaut-height',
    category: 'علمی',
    emoji: '👨‍🚀',
    text: 'فضانوردها توی ایستگاه فضایی به خاطر نبود جاذبه و باز شدن فاصله بین مهره‌های ستون فقرات، تا ۵ سانتی‌متر قدشون بلندتر می‌شه!',
  },
  {
    id: 'cat-purr-frequency',
    category: 'طبیعت',
    emoji: '🐱',
    text: 'فرکانس خُرخُر گربه‌ها بین ۲۵ تا ۱۵۰ هرتزه؛ دقیقاً همان محدوده‌ای که تحقیقات نشون داده می‌تونه به ترمیم استخوان‌ها و کاهش استرس کمک کنه.',
  },
  {
    id: 'qanat-iran',
    category: 'تاریخی',
    emoji: '💧',
    text: 'ایرانی‌های باستان حدود سه هزار سال پیش سیستم «قنات» رو ابداع کردن که فقط با نیروی جاذبه و بدون هیچ پمپی، آب رو ده‌ها کیلومتر زیر کویر بدون تبخیر منتقل می‌کنه.',
  },
  {
    id: 'human-nose-memory',
    category: 'علمی',
    emoji: '👃',
    text: 'بینی انسان می‌تونه بیش از یک تریلیون رایحه مختلف رو تشخیص بده و حس بویایی قوی‌ترین پیوند مستقیم رو با مرکز خاطرات در مغز داره.',
  },
  {
    id: 'sea-otters-hands',
    category: 'طبیعت',
    emoji: '🦦',
    text: 'سمورهای دریایی موقع خوابیدن روی آب، دست‌های همدیگه رو می‌گیرن تا جریان آب شبونه از هم جداشون نکنه!',
  },
  {
    id: 'bubble-wrap-wallpaper',
    category: 'روزمره',
    emoji: '🫧',
    text: 'نایلون حباب‌دار (همون پلاستیک تق‌تقی محبوب!) در سال ۱۹۵۷ اول به عنوان «کاغذدیواری سه‌بعدی مدرن» اختراع شد، اما کسی نخرید و بعداً شد محبوب‌ترین بسته‌بندی دنیا!',
  },
  {
    id: 'keyboard-spacebar',
    category: 'روزمره',
    emoji: '⌨️',
    text: 'در هر ثانیه روی کره زمین، میلیون‌ها نفر هم‌زمان دکمه Space کیبوردشون رو فشار می‌دن؛ Space پرمصرف‌ترین کلید تاریخ تایپه.',
  },
  {
    id: 'yakhchal-desert',
    category: 'تاریخی',
    emoji: '❄️',
    text: '«یخچال‌های گنبدی» ایران باستان وسط کویر سوزان با ملات ساروج و مهندسی جریان هوا، یخ زمستون رو تا چله تابستون برای فالوده و شربت سالم نگه می‌داشتن!',
  },
  {
    id: 'flamingo-color',
    category: 'طبیعت',
    emoji: '🦩',
    text: 'فلامینگوها موقع تولد اصلاً صورتی نیستن و پرهای خاکستری دارن؛ رنگ صورتی معروفشون از رنگدانه‌های طبیعی موجود توی جلبک‌ها و میگوهایی میاد که می‌خورن.',
  },
  {
    id: 'microwave-chocolate',
    category: 'روزمره',
    emoji: '🍫',
    text: 'مایکروویو کاملاً تصادفی اختراع شد! مهندس پرسی اسپنسر کنار یک دستگاه رادار ایستاده بود و دید شکلات توی جیبش بی‌هیچ دلیلی آب شده.',
  },
  {
    id: 'crows-faces',
    category: 'طبیعت',
    emoji: '🐦‍⬛',
    text: 'کلاغ‌ها چهره آدم‌ها رو سال‌ها یادشون می‌مونه و حتی می‌تونن به کلاغ‌های دیگه خبر بدن که کدوم آدم مهربونه و با کدوم یکی باید قهر باشن!',
  },
  {
    id: 'fingerprint-koala',
    category: 'طبیعت',
    emoji: '🐨',
    text: 'اثر انگشت کوآلا اون‌قدر شبیه اثر انگشت انسانه که حتی زیر میکروسکوپ هم تشخیصشون از هم کار ساده‌ای نیست!',
  },
  {
    id: 'sleep-dream-forget',
    category: 'روزمره',
    emoji: '🌙',
    text: 'مغز آدم توی ۵ دقیقه اول بعد از بیدار شدن حدود ۵۰ درصد خوابی رو که دیده فراموش می‌کنه و تا ۱۰ دقیقه بعد تقریباً ۹۰ درصدش می‌پره!',
  },
];

export function pickNextRandomFact(
  currentFactId?: string,
  rng: () => number = Math.random
): WeirdFact {
  const pool = currentFactId
    ? WEIRD_PERSIAN_FACTS.filter((f) => f.id !== currentFactId)
    : WEIRD_PERSIAN_FACTS;
  const list = pool.length > 0 ? pool : WEIRD_PERSIAN_FACTS;
  const idx = Math.floor(rng() * list.length) % list.length;
  return list[idx];
}
