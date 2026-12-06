import { toPersianDigits } from '../utils/persian';

export const SETTLE_THIS_COMPLETED_KEY = 'bikari_settle_this_completed';
export const SETTLE_VOTES_STORAGE_KEY = 'bikari_settle_votes_v1';
export const SETTLE_DB_VOTED_STORAGE_KEY = 'bikari_settle_db_voted_v1';

/**
 * Toggle between blended realistic baseline + DB counts (`false`, default while early traffic grows)
 * and 100% pure Supabase database counts (`true`).
 * Background writes to Supabase (`castLiveDuelVote`) remain active in both modes.
 */
export const USE_PURE_DB_VOTES = false;

export type DebateChoice = 'A' | 'B';

export type DebateCategory =
  | 'غذا و خوراکی'
  | 'زندگی روزمره'
  | 'فرهنگ و نوستالژی'
  | 'عادات روزمره';

export interface DebateOption {
  label: string;
  emoji: string;
  tagline: string;
}

export interface SettleDebate {
  id: string;
  number: number;
  category: DebateCategory;
  prompt: string;
  /** Realistic baseline poll counts (between 8,000 and 20,000) */
  baseVotesA: number;
  baseVotesB: number;
  optionA: DebateOption;
  optionB: DebateOption;
}

export interface LiveDuelVoteCount {
  votes_a: number;
  votes_b: number;
}

export type LiveDuelVotesMap = Record<string, LiveDuelVoteCount>;

export type DuelReactionType = 'close' | 'majority' | 'minority';

export interface DuelOutcome {
  debateId: string;
  choice: DebateChoice;
  /** Pure real votes recorded in Supabase */
  realVotesA: number;
  realVotesB: number;
  realTotal: number;
  /** Displayed counts (baseVotes + DB votes when USE_PURE_DB_VOTES is false; pure DB when true) */
  displayVotesA: number;
  displayVotesB: number;
  displayTotal: number;
  /** True when operating in pure DB display mode */
  isPureDb: boolean;
  /** Displayed percentages (always sum to 100) */
  percentA: number;
  percentB: number;
  userPercent: number;
  matchedMajority: boolean;
  reactionType: DuelReactionType;
  reactionText: string;
}

export interface TasteRank {
  title: string;
  subtitle: string;
  badgeEmoji: string;
  tier: 'majority' | 'balanced' | 'maverick';
}

export interface ControversialPick {
  debate: SettleDebate;
  choice: DebateChoice;
  pickedOption: DebateOption;
  otherOption: DebateOption;
  userPercent: number;
  otherPercent: number;
}

export interface TasteSummary {
  totalAnswered: number;
  alignmentPercent: number;
  majorityCount: number;
  minorityCount: number;
  closeCount: number;
  mostControversial: ControversialPick | null;
  top3Controversial: ControversialPick[];
  rank: TasteRank;
}

export type VoteMap = Record<string, DebateChoice>;

export interface VoteRepository {
  loadVotes(): VoteMap;
  saveVote(debateId: string, choice: DebateChoice): VoteMap;
  clearVotes(): void;
}

export const SETTLE_DEBATES: SettleDebate[] = [
  {
    id: 'tahdig',
    number: 1,
    category: 'غذا و خوراکی',
    prompt: 'کدوم ته‌دیگ سلطان واقعی سفره ایرانیه؟',
    baseVotesA: 16842,
    baseVotesB: 15389,
    optionA: {
      label: 'ته‌دیگ سیب‌زمینی',
      emoji: '🥔',
      tagline: 'طلایی، برشته و همیشه اول تموم می‌شه',
    },
    optionB: {
      label: 'ته‌دیگ نون لواش یا بربری',
      emoji: '🫓',
      tagline: 'ترد، زعفرونی و عشق مادربزرگ‌ها',
    },
  },
  {
    id: 'ghormeh',
    number: 2,
    category: 'غذا و خوراکی',
    prompt: 'قرمه‌سبزی ایده‌آل چطور باید باشه؟',
    baseVotesA: 13480,
    baseVotesB: 15824,
    optionA: {
      label: 'قرمه‌سبزی ترش و پرلیمو',
      emoji: '🍋',
      tagline: 'با لیمو عمانی له‌شده که دهن آب بیفته',
    },
    optionB: {
      label: 'قرمه‌سبزی ملایم و جاافتاده',
      emoji: '🌿',
      tagline: 'روغن انداخته، خوش‌عطر و متعادل',
    },
  },
  {
    id: 'tea-cup',
    number: 3,
    category: 'غذا و خوراکی',
    prompt: 'چای تازه‌دم رو تو چی بخوری بیشتر می‌چسبه؟',
    baseVotesA: 17392,
    baseVotesB: 13115,
    optionA: {
      label: 'چای تو استکان کمر باریک',
      emoji: '☕',
      tagline: 'رنگش پیدا باشه و با نعلبکی اصیل',
    },
    optionB: {
      label: 'چای تو ماگ بزرگ',
      emoji: '🧋',
      tagline: 'یه بار بریزی تا آخر فیلم بره!',
    },
  },
  {
    id: 'pizza-sauce',
    number: 4,
    category: 'غذا و خوراکی',
    prompt: 'روی پیتزای داغ کدوم سس واجب‌تره؟',
    baseVotesA: 15643,
    baseVotesB: 15027,
    optionA: {
      label: 'پیتزا با سس قرمز (کچاپ)',
      emoji: '🍅',
      tagline: 'کلاسیکِ بی‌چون‌وچرا، از بچگی تا الان',
    },
    optionB: {
      label: 'پیتزا با سس سفید یا سیر',
      emoji: '🧄',
      tagline: 'خوش‌طعم، غلیظ و رفیق صمیمی پنیر',
    },
  },
  {
    id: 'ice-cream',
    number: 5,
    category: 'غذا و خوراکی',
    prompt: 'یه عصر گرم تابستون کدومو سفارش می‌دی؟',
    baseVotesA: 16458,
    baseVotesB: 12914,
    optionA: {
      label: 'بستنی سنتی پرخامه و پسته',
      emoji: '🍨',
      tagline: 'زعفرونی و کش‌دار با خامه‌های یخ‌زده',
    },
    optionB: {
      label: 'فالوده شیرازی با آبلیمو',
      emoji: '🍋',
      tagline: 'خنک، ترد و با شربت آلبالو یا آبلیمو',
    },
  },
  {
    id: 'morning-feast',
    number: 6,
    category: 'غذا و خوراکی',
    prompt: 'صبح جمعه ساعت ۷ صبح بیدار شی، کدوم؟',
    baseVotesA: 17126,
    baseVotesB: 12893,
    optionA: {
      label: 'حلیم داغ با شکر و دارچین',
      emoji: '🥣',
      tagline: 'با روغن حیوانی داغ و نون سنگک تازه',
    },
    optionB: {
      label: 'کله‌پاچه صبح زود',
      emoji: '🍲',
      tagline: 'سنگین، حرفه‌ای و فقط برای اهل دلا!',
    },
  },
  {
    id: 'pastry',
    number: 7,
    category: 'غذا و خوراکی',
    prompt: 'جعبه شیرینی باز می‌شه، دستت اول سمت کدوم می‌ره؟',
    baseVotesA: 18425,
    baseVotesB: 10364,
    optionA: {
      label: 'نون خامه‌ای تازه',
      emoji: '🧁',
      tagline: 'خنک، پرخامه و محاله یکی کافی باشه',
    },
    optionB: {
      label: 'زولبیا و بامیه',
      emoji: '🍯',
      tagline: 'شهددار، ترد و سلطان بی‌رقیب عصرونه',
    },
  },
  {
    id: 'kebab-drink',
    number: 8,
    category: 'غذا و خوراکی',
    prompt: 'کنار کباب کوبیده داغ کدوم نوشیدنی باید باشه؟',
    baseVotesA: 17654,
    baseVotesB: 11782,
    optionA: {
      label: 'دوغ گازدار خنک کنار کباب',
      emoji: '🥛',
      tagline: 'محلی، پرنعنا و بعدش یه چرت شیرین',
    },
    optionB: {
      label: 'نوشابه مشکی تگری',
      emoji: '🥤',
      tagline: 'شیشه‌ای باشه که دیگه هیچی کم نداره',
    },
  },
  {
    id: 'seeds',
    number: 9,
    category: 'غذا و خوراکی',
    prompt: 'پای فوتبال یا فیلم شبونه کدوم تخمه؟',
    baseVotesA: 19124,
    baseVotesB: 8996,
    optionA: {
      label: 'تخمه آفتابگردان',
      emoji: '🌻',
      tagline: 'شور، ریز و غیرقابل توقف تا ته کاسه',
    },
    optionB: {
      label: 'تخمه ژاپنی یا کدو',
      emoji: '🎃',
      tagline: 'مجلسی، خوش‌مزه و کم‌دردسرتر',
    },
  },
  {
    id: 'sandwich',
    number: 10,
    category: 'غذا و خوراکی',
    prompt: 'نصف شب گشنه‌ت شده، کدوم ساندویچ نجاتت می‌ده؟',
    baseVotesA: 14921,
    baseVotesB: 13238,
    optionA: {
      label: 'ساندویچ فلافل با سس انبه',
      emoji: '🧆',
      tagline: 'ترد، پرجعفری با خیارشور فراوون',
    },
    optionB: {
      label: 'ساندویچ بندری تند',
      emoji: '🌭',
      tagline: 'پرادویه، تند و آتیشی تو نون بولکی',
    },
  },
  {
    id: 'tea-side',
    number: 11,
    category: 'غذا و خوراکی',
    prompt: 'رفیقِ کنار استکان چایی چیه؟',
    baseVotesA: 13962,
    baseVotesB: 15129,
    optionA: {
      label: 'چای با قند و نبات',
      emoji: '🍬',
      tagline: 'قندپهلو یا نبات زعفرونی اصیل',
    },
    optionB: {
      label: 'چای با بیسکویت ساقه‌طلایی',
      emoji: '🍪',
      tagline: 'بزنی تو چایی، سریع بخوری قبل از اینکه بشکنه!',
    },
  },
  {
    id: 'summer-fruit',
    number: 12,
    category: 'غذا و خوراکی',
    prompt: 'توی میوه‌های تابستونی کدوم برنده‌ست؟',
    baseVotesA: 12486,
    baseVotesB: 15884,
    optionA: {
      label: 'هندونه خنک با پنیر',
      emoji: '🍉',
      tagline: 'شام سبک و کلاسیکِ شب‌های گرم',
    },
    optionB: {
      label: 'گیلاس و آلبالو',
      emoji: '🍒',
      tagline: 'یه کاسه بذاری جلوت، چشم‌به‌هم‌بزنی تمومه',
    },
  },
  {
    id: 'pasta',
    number: 13,
    category: 'غذا و خوراکی',
    prompt: 'شام امشب یکی از این دوتاست، کدوم؟',
    baseVotesA: 16945,
    baseVotesB: 12267,
    optionA: {
      label: 'ماکارونی با ته‌دیگ',
      emoji: '🍝',
      tagline: 'دم‌کشیده، پرگوشت با سالاد شیرازی',
    },
    optionB: {
      label: 'لازانیا پرپنیر',
      emoji: '🧀',
      tagline: 'داغ، کش‌دار و مستقیم از فر',
    },
  },
  {
    id: 'taarof',
    number: 14,
    category: 'فرهنگ و نوستالژی',
    prompt: 'توی مهمونی و معاشرت کدوم سبک بهتره؟',
    baseVotesA: 8246,
    baseVotesB: 19234,
    optionA: {
      label: 'تعارف ایرانی (۳ بار نه گفتن!)',
      emoji: '🙏',
      tagline: '«قابل نداره»، «بفرمایید»، «زحمت نکشید»',
    },
    optionB: {
      label: 'رک بودن و یک‌بار تعارف',
      emoji: '😎',
      tagline: 'بی‌دردسر، صادقانه و بدون جنگ روانی',
    },
  },
  {
    id: 'shomal-road',
    number: 15,
    category: 'زندگی روزمره',
    prompt: 'مسیر سفر به شمال، کدوم جاده رو انتخاب می‌کنی؟',
    baseVotesA: 17218,
    baseVotesB: 12984,
    optionA: {
      label: 'سفر شمال از جاده چالوس',
      emoji: '🏔️',
      tagline: 'پیچ‌وخم قشنگ، آش دوغ و ترافیک خاطره‌ساز',
    },
    optionB: {
      label: 'جاده هراز یا فیروزکوه',
      emoji: '🚗',
      tagline: 'راحت‌تر، سریع‌تر و اعصاب آروم‌تر',
    },
  },
  {
    id: 'sleep-schedule',
    number: 16,
    category: 'زندگی روزمره',
    prompt: 'ساعت طلایی مغزت چه موقعیه؟',
    baseVotesA: 18642,
    baseVotesB: 10045,
    optionA: {
      label: 'شب‌بیدار (جغد شب)',
      emoji: '🦉',
      tagline: 'بعد از ساعت ۱۲ شب تازه ایده می‌رسه!',
    },
    optionB: {
      label: 'سحرخیز (پرنده صبح)',
      emoji: '🐓',
      tagline: 'ساعت ۶ صبح بیدار و پرانرژی مثل فیلم‌ها',
    },
  },
  {
    id: 'season',
    number: 17,
    category: 'زندگی روزمره',
    prompt: 'کدوم فصل حال‌وهوای قشنگ‌تری داره؟',
    baseVotesA: 15912,
    baseVotesB: 15294,
    optionA: {
      label: 'پاییز و بارون',
      emoji: '🍂',
      tagline: 'هودی، خش‌خش برگ‌ها و هوای خنک',
    },
    optionB: {
      label: 'بهار و بوی عید',
      emoji: '🌸',
      tagline: 'شکوفه، تعطیلات نوروز و روزهای بلند',
    },
  },
  {
    id: 'cooling',
    number: 18,
    category: 'زندگی روزمره',
    prompt: 'وسط تیرماه چله تابستون، کدوم خنک‌کننده؟',
    baseVotesA: 12148,
    baseVotesB: 16765,
    optionA: {
      label: 'کولر آبی با صدای نوستالژیک',
      emoji: '❄️',
      tagline: 'بوی پوشال خیس و خواب سنگین ظهر جمعه',
    },
    optionB: {
      label: 'کولر گازی یخچالی',
      emoji: '🧊',
      tagline: 'بی‌صدا، سریع و دمای قطب شمال',
    },
  },
  {
    id: 'taxi-seat',
    number: 19,
    category: 'زندگی روزمره',
    prompt: 'تاکسی یا اسنپ می‌گیری، کجا می‌شینی؟',
    baseVotesA: 9842,
    baseVotesB: 18276,
    optionA: {
      label: 'نشستن صندلی جلوی تاکسی',
      emoji: '🚘',
      tagline: 'دید کامل به جاده و احتمال گپ‌وگفت با راننده',
    },
    optionB: {
      label: 'صندلی عقب کنار پنجره',
      emoji: '🪟',
      tagline: 'هندزفری تو گوش و تماشای شهر مثل موزیک‌ویدیو',
    },
  },
  {
    id: 'text-vs-call',
    number: 20,
    category: 'عادات روزمره',
    prompt: 'یه کار فوری یا معمولی داری، چطور ارتباط می‌گیری؟',
    baseVotesA: 18523,
    baseVotesB: 9974,
    optionA: {
      label: 'فقط پیام متنی',
      emoji: '💬',
      tagline: 'هر وقت تونستی جواب بده، بی‌استرس!',
    },
    optionB: {
      label: 'تماس تلفنی مستقیم',
      emoji: '📞',
      tagline: 'تو ۳۰ ثانیه حل می‌شه به جای ۳۰ تا پیام',
    },
  },
  {
    id: 'voice-vs-short',
    number: 21,
    category: 'عادات روزمره',
    prompt: 'توی چت، رفیقت خبر مهمی داره؛ چطور بفرسته؟',
    baseVotesA: 8145,
    baseVotesB: 19862,
    optionA: {
      label: 'ویس‌های ۳ دقیقه‌ای مثل پادکست',
      emoji: '🎙️',
      tagline: 'با لحن و هیجان کامل و سرعت ۱.۵ برابر',
    },
    optionB: {
      label: 'متن کوتاه و خلاصه',
      emoji: '✍️',
      tagline: 'همه‌جا قابل خوندنه و لازم نیست هندزفری بزنی',
    },
  },
  {
    id: 'bedtime-phone',
    number: 22,
    category: 'عادات روزمره',
    prompt: 'روال واقعیِ شب‌های تو قبل از خواب چیه؟',
    baseVotesA: 19884,
    baseVotesB: 8042,
    optionA: {
      label: 'نیم ساعت اسکرول قبل خواب',
      emoji: '📱',
      tagline: 'که معمولاً می‌شه ۲ ساعت و فردا پشیمونی',
    },
    optionB: {
      label: 'گوشی دور از تخت',
      emoji: '😴',
      tagline: 'خواب سالم، منظم و کتاب کنار بالشت',
    },
  },
  {
    id: 'sub-vs-dub',
    number: 23,
    category: 'فرهنگ و نوستالژی',
    prompt: 'فیلم خارجی می‌خوای ببینی، کدوم نسخه؟',
    baseVotesA: 17428,
    baseVotesB: 11614,
    optionA: {
      label: 'فیلم با زیرنویس (صدای اصلی)',
      emoji: '🎬',
      tagline: 'حس واقعی بازیگر و صدای اورجینال',
    },
    optionB: {
      label: 'دوبله فارسی نوستالژیک',
      emoji: '🎭',
      tagline: 'صدای گرم دوبلورهای درجه‌یک و بدون خستگی چشم',
    },
  },
  {
    id: 'guest-vs-host',
    number: 24,
    category: 'فرهنگ و نوستالژی',
    prompt: 'توی دورهمی و مهمونی، کدوم نقش رو ترجیح می‌دی؟',
    baseVotesA: 16784,
    baseVotesB: 12156,
    optionA: {
      label: 'مهمون بودن و استراحت',
      emoji: '🛋️',
      tagline: 'می‌ری، می‌شینی، چای می‌خوری و ظرف نمی‌شوری!',
    },
    optionB: {
      label: 'میزبان بودن و پذیرایی',
      emoji: '🫖',
      tagline: 'توی خونه خودتی، راحت‌تر و کنترل همه‌چی دستته',
    },
  },
  {
    id: 'check-door',
    number: 25,
    category: 'عادات روزمره',
    prompt: 'موقع بیرون رفتن از خونه، کدوم تیپ آدمی؟',
    baseVotesA: 11426,
    baseVotesB: 17138,
    optionA: {
      label: 'یک‌بار چک کردن گاز و در',
      emoji: '🚪',
      tagline: 'قفل می‌کنی و با آرامش مطلق می‌ری',
    },
    optionB: {
      label: 'سه بار برگشتن برای اطمینان!',
      emoji: '🔐',
      tagline: 'تا از پله‌ها برنگردی دستگیره رو نکشی خیالت راحت نمی‌شه',
    },
  },
];

export const localVoteRepository: VoteRepository = {
  loadVotes(): VoteMap {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(SETTLE_VOTES_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const clean: VoteMap = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (v === 'A' || v === 'B') {
          clean[k] = v;
        }
      }
      return clean;
    } catch {
      return {};
    }
  },
  saveVote(debateId: string, choice: DebateChoice): VoteMap {
    const current = this.loadVotes();
    const updated: VoteMap = { ...current, [debateId]: choice };
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SETTLE_VOTES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
    }
    return updated;
  },
  clearVotes(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(SETTLE_VOTES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};

/**
 * Tracks which debate IDs this browser has already submitted to Supabase
 * so replaying the game ("دوباره رأی بدم") never sends duplicate DB votes.
 */
export function loadSubmittedDbDebates(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(SETTLE_DB_VOTED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string'));
  } catch {
    return new Set();
  }
}

export function hasSubmittedVoteToDb(debateId: string): boolean {
  return loadSubmittedDbDebates().has(debateId);
}

export function markSubmittedVoteToDb(debateId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const current = loadSubmittedDbDebates();
    current.add(debateId);
    window.localStorage.setItem(
      SETTLE_DB_VOTED_STORAGE_KEY,
      JSON.stringify(Array.from(current))
    );
  } catch {
    // Ignore storage errors
  }
}

export function isSettleThisCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SETTLE_THIS_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markSettleThisCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTLE_THIS_COMPLETED_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}

export function formatVoteCount(count: number): string {
  const safe = Math.max(0, Math.round(count));
  const grouped = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return toPersianDigits(grouped);
}

/**
 * Calculates display votes and percentages:
 * - When `usePureDb` is `false` (`USE_PURE_DB_VOTES = false`):
 *     `displayVotesA = debate.baseVotesA + realVotesA`
 *     `displayVotesB = debate.baseVotesB + realVotesB`
 *   So early players always see natural vote totals (e.g. ~24,000–35,000) and realistic splits,
 *   never distorted "1 vote / 100% vs 0%".
 * - When `usePureDb` is `true` (`USE_PURE_DB_VOTES = true`):
 *     `displayVotesA = realVotesA`
 *     `displayVotesB = realVotesB`
 *   Uses 100% pure Supabase database counts.
 */
export function calculateDuelOutcome(
  debate: SettleDebate,
  choice: DebateChoice,
  liveCount?: LiveDuelVoteCount | null,
  usePureDb: boolean = USE_PURE_DB_VOTES
): DuelOutcome {
  const realVotesA = Math.max(0, Math.round(liveCount?.votes_a ?? 0));
  const realVotesB = Math.max(0, Math.round(liveCount?.votes_b ?? 0));
  const realTotal = realVotesA + realVotesB;

  const displayVotesA = usePureDb ? realVotesA : debate.baseVotesA + realVotesA;
  const displayVotesB = usePureDb ? realVotesB : debate.baseVotesB + realVotesB;
  const displayTotal = displayVotesA + displayVotesB;

  const percentA =
    displayTotal > 0 ? Math.round((displayVotesA / displayTotal) * 100) : 50;
  const percentB = 100 - percentA;
  const userPercent = choice === 'A' ? percentA : percentB;
  const matchedMajority =
    choice === 'A'
      ? displayVotesA >= displayVotesB
      : displayVotesB >= displayVotesA;

  let reactionType: DuelReactionType;
  let reactionText: string;

  if (userPercent >= 47 && userPercent <= 53) {
    reactionType = 'close';
    reactionText = 'نبرد شانه به شانه! خیلی نزدیک بود! 🔥';
  } else if (matchedMajority) {
    reactionType = 'majority';
    reactionText = 'هم‌نظر با اکثریت ملت! 🤝';
  } else {
    reactionType = 'minority';
    reactionText = 'تک‌رو و خاص‌پسند! 🦄';
  }

  return {
    debateId: debate.id,
    choice,
    realVotesA,
    realVotesB,
    realTotal,
    displayVotesA,
    displayVotesB,
    displayTotal,
    isPureDb: usePureDb,
    percentA,
    percentB,
    userPercent,
    matchedMajority,
    reactionType,
    reactionText,
  };
}

export function getTasteRank(alignmentPercent: number): TasteRank {
  if (alignmentPercent >= 75) {
    return {
      title: 'نماینده رسمی اکثریت مردم!',
      subtitle: 'هرچی تو بپسندی، کل ایران باهات هم‌عقیده‌ست — آماده نامزدی شو!',
      badgeEmoji: '🏛️',
      tier: 'majority',
    };
  }
  if (alignmentPercent >= 50) {
    return {
      title: 'ایرانی اصیل با چاشنی سلیقه خاص!',
      subtitle: 'هم با جمع هم‌مسیر می‌شی، هم جاهایی که لازمه حرف خودتو می‌زنی!',
      badgeEmoji: '🌟',
      tier: 'balanced',
    };
  }
  return {
    title: 'تک‌روِ افسانه‌ای و سنت‌شکن!',
    subtitle: 'اصلاً کاری به رأی اکثریت نداری؛ مسیر خودت رو با قدرت می‌ری!',
    badgeEmoji: '🦄',
    tier: 'maverick',
  };
}

export function computeTasteSummary(
  debates: SettleDebate[],
  votes: VoteMap,
  liveVotesMap?: LiveDuelVotesMap,
  usePureDb: boolean = USE_PURE_DB_VOTES
): TasteSummary {
  const answeredPicks: ControversialPick[] = [];
  let majorityCount = 0;
  let minorityCount = 0;
  let closeCount = 0;

  for (const debate of debates) {
    const choice = votes[debate.id];
    if (!choice) continue;

    const outcome = calculateDuelOutcome(
      debate,
      choice,
      liveVotesMap?.[debate.id],
      usePureDb
    );
    if (outcome.matchedMajority) {
      majorityCount += 1;
    } else {
      minorityCount += 1;
    }
    if (outcome.reactionType === 'close') {
      closeCount += 1;
    }

    const pickedOption = choice === 'A' ? debate.optionA : debate.optionB;
    const otherOption = choice === 'A' ? debate.optionB : debate.optionA;
    const otherPercent = 100 - outcome.userPercent;

    answeredPicks.push({
      debate,
      choice,
      pickedOption,
      otherOption,
      userPercent: outcome.userPercent,
      otherPercent,
    });
  }

  const totalAnswered = answeredPicks.length;
  const alignmentPercent =
    totalAnswered > 0 ? Math.round((majorityCount / totalAnswered) * 100) : 0;

  const sortedByRarity = [...answeredPicks].sort((a, b) => {
    if (a.userPercent !== b.userPercent) return a.userPercent - b.userPercent;
    return a.debate.number - b.debate.number;
  });

  return {
    totalAnswered,
    alignmentPercent,
    majorityCount,
    minorityCount,
    closeCount,
    mostControversial: sortedByRarity[0] ?? null,
    top3Controversial: sortedByRarity.slice(0, 3),
    rank: getTasteRank(alignmentPercent),
  };
}

export function generateTasteSerial(seed = Date.now()): string {
  const num = (Math.abs(Math.floor(seed)) % 900) + 100;
  return `#SL-${toPersianDigits(1405)}-${toPersianDigits(num)}`;
}
