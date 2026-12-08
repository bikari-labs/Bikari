import type { ComponentType } from 'react';
import {
  DrawMemorySvg,
  FindCrowdSvg,
  IranDinoSvg,
  ParallelParkSvg,
  RealPriceSvg,
  RedButtonSvg,
  TahdigVoteSvg,
} from '../components/GameIcons';

export type GameStatus = 'active' | 'coming-soon';

export interface GameEntry {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: GameStatus;
  themeColor: string;
  cardBg: string;
  matchProfile: string;
  Icon: ComponentType<{ className?: string }>;
}

export const COMING_SOON_TOASTS = [
  'برنامه‌نویس رفته چای بخوره، به‌زودی میاد!',
  'داریم با چسب نواری سرهمش می‌کنیم...',
  'عجله نکن، هنوز در حال پخته شدن است!',
  'فعلاً با دکمه قرمز ۲.۰ و نقاشی از حافظه سرگرم شو!',
  'این بازی هنوز توی کارگاه «بیکاری» در حال تست نهاییه!',
] as const;

export const GAMES_REGISTRY: GameEntry[] = [
  {
    id: 'red-button',
    slug: 'red-button',
    title: 'دکمه قرمز ۲.۰',
    subtitle: 'تحت هیچ شرایطی روش کلیک نکن... الان زنده‌ست!',
    status: 'active',
    themeColor: '#DC2626',
    cardBg: '#FEF2F2',
    matchProfile:
      'بازی دکمه قرمز ۲ لجبازی کلیک نکن کل‌کل کردن کمدی تعاملی زنده فیزیک باس‌فایت پرتال پایان مخفی خنده سرگرمی سریع',
    Icon: RedButtonSvg,
  },
  {
    id: 'draw-memory',
    slug: 'draw-memory',
    title: 'نقاشی از حافظه',
    subtitle: 'ببینیم نقشه ایران و لوگوها رو چقدر درست یادته',
    status: 'active',
    themeColor: '#7C3AED',
    cardBg: '#F5F3FF',
    matchProfile:
      'نقاشی از حافظه کشیدن نقشه ایران لوگو طراحی خلاقیت هنر بازی ترسیمی حافظه تصویری خنده‌دار نمایشگاه',
    Icon: DrawMemorySvg,
  },
  {
    id: 'settle-this',
    slug: 'settle-this',
    title: 'بیا یک‌بار برای همیشه حلش کنیم',
    subtitle: 'ته‌دیگ نون یا سیب‌زمینی؟ رأی واقعی مردم چی می‌گه؟',
    status: 'active',
    themeColor: '#059669',
    cardBg: '#ECFDF5',
    matchProfile:
      'نظرسنجی بحث‌برانگیز ایرانی ته‌دیگ نون یا سیب‌زمینی قرمه‌سبزی یا قیمه چای یا قهوه رأی واقعی مردم مقایسه انتخاب دوئل',
    Icon: TahdigVoteSvg,
  },
  {
    id: 'parallel-park',
    slug: 'parallel-park',
    title: 'پارک دوبلِ غیرممکن',
    subtitle: 'پشت فرمون بشین و بدون مالیدن به بنز پارک کن!',
    status: 'active',
    themeColor: '#0284C7',
    cardBg: '#F0F9FF',
    matchProfile:
      'پارک دوبل غیرممکن رانندگی ماشین فرمون بنز خیابون دنده‌عقب پارکینگ مهارت دقت استرس',
    Icon: ParallelParkSvg,
  },
  {
    id: 'find-crowd',
    slug: 'find-crowd',
    title: 'پیداش کن تو شلوغی',
    subtitle: 'چشمت چقدر تیزه؟ تفاوت رو وسط جمعیت متحرک پیدا کن!',
    status: 'active',
    themeColor: '#4F46E5',
    cardBg: '#EEF2FF',
    matchProfile:
      'پیداش کن تو شلوغی چشم تیزبین تفاوت جمعیت متحرک ذره‌بین تمرکز دقت پیدا کردن کارآگاه',
    Icon: FindCrowdSvg,
  },
  {
    id: 'real-price',
    slug: 'real-price',
    title: 'حدس قیمت واقعی',
    subtitle: 'از موز ۶ میلیون دلاری تا پایه مانیتور اپل — قیمت واقعیشون چنده؟',
    status: 'active',
    themeColor: '#D97706',
    cardBg: '#FFFBEB',
    matchProfile:
      'حدس قیمت واقعی موز ۶ میلیون دلاری پایه مانیتور اپل گرون ارزون حراج دلار خرید پول عجیب',
    Icon: RealPriceSvg,
  },
  {
    id: 'iran-dino',
    slug: 'iran-dino',
    title: 'دویدنِ ایرانی',
    subtitle: 'مثل دایناسور کروم بپر و جاخالی بده؛ تو خونه بابا و حیاط مدرسه!',
    status: 'active',
    themeColor: '#E11D48',
    cardBg: '#FFF1F2',
    matchProfile:
      'دویدن ایرانی دایناسور کروم پریدن جاخالی دمپایی ابری بابا سبیل زنگ تفریح مدرسه ناظم خونه مامان سرعت رکورد',
    Icon: IranDinoSvg,
  },
];
