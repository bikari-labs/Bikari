import { toPersianDigits } from '../utils/persian';

export type AuctionCategory =
  | 'مد و لوکس'
  | 'فناوری'
  | 'خوراکی'
  | 'تاریخ و فضا'
  | 'ورزش'
  | 'هنر';

export type PriceTier = 'low' | 'mid' | 'high' | 'mega';

export interface RealPriceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: AuctionCategory;
  year: string;
  source: string;
  actualPrice: number;
  minPrice: number;
  maxPrice: number;
  initialGuess: number;
  tier: PriceTier;
  story: string;
  accentBg: string;
  accentBorder: string;
}

export const REAL_PRICE_COMPLETED_KEY = 'bikari_real_price_completed';
export const SESSION_ROUND_COUNT = 12;
export const MAX_ROUND_SCORE = 1000;
export const MAX_TOTAL_SCORE = SESSION_ROUND_COUNT * MAX_ROUND_SCORE;

export const REAL_PRICE_ITEMS: RealPriceItem[] = [
  {
    id: 'supreme-brick',
    title: 'آجر قرمز لوگودار برند Supreme',
    subtitle: 'فقط یک آجر ساختمانی واقعی با لوگوی حک‌شده!',
    description:
      'برند خیابانی Supreme در کلکسیون پاییز ۲۰۱۶ تصمیم گرفت یک آجر سفالی واقعی با لوگوی خودش بفروشد. نه چراغ داشت، نه کاربرد خاصی — فقط یک آجر!',
    category: 'مد و لوکس',
    year: '۲۰۱۶',
    source: 'قیمت فروش اولیه رسمی برند Supreme',
    actualPrice: 30,
    minPrice: 5,
    maxPrice: 5000,
    initialGuess: 250,
    tier: 'low',
    story:
      'این آجر با قیمت اولیه ۳۰ دلار در فروشگاه Supreme عرضه شد و در عرض چند دقیقه تمام شد! بعداً کلکسیونرها در بازار دست‌دوم تا بیش از ۱٬۰۰۰ دلار برایش پول دادند.',
    accentBg: '#FEF2F2',
    accentBorder: '#FECACA',
  },
  {
    id: 'apple-pro-stand',
    title: 'پایه مانیتور Apple Pro Stand',
    subtitle: 'فقط پایه فلزی — بدون خود مانیتور!',
    description:
      'در سال ۲۰۱۹ اپل مانیتور حرفه‌ای Pro Display XDR را معرفی کرد و اعلام کرد پایه‌اش جداگانه فروخته می‌شود. وقتی قیمت فقط پایه اعلام شد، سالن کنفرانس برای لحظه‌ای سکوت کرد!',
    category: 'فناوری',
    year: '۲۰۱۹',
    source: 'قیمت رسمی فروشگاه اپل (WWDC 2019)',
    actualPrice: 999,
    minPrice: 25,
    maxPrice: 10000,
    initialGuess: 350,
    tier: 'low',
    story:
      'اپل این پایه آلومینیومی با مکانیزم تعادل وزنه را دقیقاً به قیمت ۹۹۹ دلار (هم‌قیمت یک آیفون پرچم‌دار!) فروخت و تا ماه‌ها سوژه شوخی دنیای فناوری بود.',
    accentBg: '#F1F5F9',
    accentBorder: '#CBD5E1',
  },
  {
    id: 'tiffany-tin-can',
    title: 'قوطی فلزی از نقره استرلینگ Tiffany & Co.',
    subtitle: 'یک قوطی کنسرو خالی... ولی از نقره خالص!',
    description:
      'جواهرفروشی مشهور تیفانی در سال ۲۰۱۷ کلکسیون «اشیای روزمره» را معرفی کرد و به یک قوطی کنسرو ساده، بدنه نقره ۹۲۵ و روکش طلایی درونی داد.',
    category: 'مد و لوکس',
    year: '۲۰۱۷',
    source: 'قیمت رسمی کلکسیون Everyday Objects تیفانی',
    actualPrice: 1000,
    minPrice: 25,
    maxPrice: 15000,
    initialGuess: 450,
    tier: 'low',
    story:
      'این قوطی خالی از نقره استرلینگ با برچسب قیمت رسمی ۱٬۰۰۰ دلار به عنوان جاخودکاری یا دکور میز لوکس در فروشگاه‌های تیفانی فروخته شد.',
    accentBg: '#ECFEFF',
    accentBorder: '#A5F3FC',
  },
  {
    id: 'balenciaga-trash-pouch',
    title: 'کیف «کیسه زباله» چرمی بالنسیاگا',
    subtitle: 'Balenciaga Trash Pouch با بند کشی واقعی!',
    description:
      'خانه مد بالنسیاگا در سال ۲۰۲۲ کیفی دقیقاً شبیه کیسه زباله خانگی با بند کشی روانه بازار کرد؛ با این تفاوت که از چرم نرم گوساله دوخته شده بود!',
    category: 'مد و لوکس',
    year: '۲۰۲۲',
    source: 'قیمت رسمی بوتیک‌های بالنسیاگا',
    actualPrice: 1790,
    minPrice: 30,
    maxPrice: 25000,
    initialGuess: 600,
    tier: 'low',
    story:
      'مدیر خلاقیت بالنسیاگا گفت: «نمی‌توانستم فرصت ساختن گران‌ترین کیسه زباله دنیا را از دست بدهم!» این کیف دقیقاً ۱٬۷۹۰ دلار قیمت‌گذاری شد.',
    accentBg: '#F8FAFC',
    accentBorder: '#CBD5E1',
  },
  {
    id: 'densuke-watermelon',
    title: 'هندوانه سیاه ژاپنی دنسوکه (۸ کیلویی)',
    subtitle: 'میوه سلطنتی جزیره هوکایدو در حراجی اول فصل!',
    description:
      'هندوانه پوست‌سیاه دنسوکه فقط در جزیره هوکایدوی ژاپن رشد می‌کند و طعم ترد و شیرینی دارد. در سال ۲۰۰۸ یک دانه ۸ کیلویی آن روی میز حراجی رفت.',
    category: 'خوراکی',
    year: '۲۰۰۸',
    source: 'حراجی میوه‌های لوکس هوکایدو ژاپن',
    actualPrice: 6100,
    minPrice: 50,
    maxPrice: 50000,
    initialGuess: 1200,
    tier: 'low',
    story:
      'یک تاجر محصولات دریایی در ژاپن این یک عدد هندوانه سیاه را به قیمت ۶٬۱۰۰ دلار (حدود ۶۵۰ هزار ین) خرید تا رکورد گران‌ترین هندوانه تاریخ را بشکند.',
    accentBg: '#ECFDF5',
    accentBorder: '#A7F3D0',
  },
  {
    id: 'tiffany-yarn-ball',
    title: 'کلاف کاموای نقره Tiffany & Co.',
    subtitle: 'یک گلوله نخ بافتنی ساخته‌شده با دست از نقره!',
    description:
      'یکی دیگر از عجایب کلکسیون اشیای روزمره تیفانی در سال ۲۰۱۷: یک کلاف کاموای کامل که با رشته‌های ظریف نقره خالص دست‌بافت شده و برای بافتن هم نیست!',
    category: 'مد و لوکس',
    year: '۲۰۱۷',
    source: 'کلکسیون Everyday Objects برند Tiffany & Co.',
    actualPrice: 9000,
    minPrice: 100,
    maxPrice: 80000,
    initialGuess: 2500,
    tier: 'mid',
    story:
      'فقط ۵ عدد از این کلاف نقره‌ای با دست ساخته شد و هر کدام با قیمت رسمی ۹٬۰۰۰ دلار به کلکسیونرها فروخته شد؛ احتمالاً گران‌ترین اسباب‌بازی گربه‌ها در تاریخ!',
    accentBg: '#F0FDFA',
    accentBorder: '#99F6E4',
  },
  {
    id: 'lv-airplane-bag',
    title: 'کیف دستی به شکل هواپیما از لویی ویتون',
    subtitle: 'طراحی ویرجیل ابلو با بال، دم و موتور مینیاتوری!',
    description:
      'در کلکسیون ۲۰۲۱ لویی ویتون، کیف دستی عجیبی با فرم کامل یک هواپیمای مسافربری و طرح مونوگرام کلاسیک برند عرضه شد که جای کمی هم برای وسایل دارد.',
    category: 'مد و لوکس',
    year: '۲۰۲۱',
    source: 'قیمت عرضه رسمی کلکسیون پاییز/زمستان Louis Vuitton',
    actualPrice: 39000,
    minPrice: 500,
    maxPrice: 300000,
    initialGuess: 9500,
    tier: 'mid',
    story:
      'این کیف هواپیمایی با قیمت ۳۹٬۰۰۰ دلار عرضه شد — کاربران شبکه‌های اجتماعی سریعاً نشان دادند با همین پول می‌توان یک هواپیمای واقعی تک‌موتوره دست‌دوم خرید!',
    accentBg: '#FFFBEB',
    accentBorder: '#FDE68A',
  },
  {
    id: 'first-gen-iphone',
    title: 'آیفون نسل اول ۲۰۰۷ پلمپ کارخانه (مدل ۴ گیگ)',
    subtitle: 'سلفون کارخانه هنوز بعد از ۱۶ سال باز نشده بود!',
    description:
      'مدل ۴ گیگابایتی آیفون اول فقط چند ماه در سال ۲۰۰۷ تولید شد و خیلی زود کنار گذاشته شد. یک نسخه کاملاً آکبند آن در سال ۲۰۲۳ به حراج گذاشته شد.',
    category: 'فناوری',
    year: '۲۰۲۳',
    source: 'حراجی تخصصی LCG Auctions',
    actualPrice: 190373,
    minPrice: 2000,
    maxPrice: 1500000,
    initialGuess: 45000,
    tier: 'mid',
    story:
      'این آیفون ۵۹۹ دلاریِ سال ۲۰۰۷ که متعلق به یکی از مهندسان اولیه اپل بود، پس از ۲۸ پیشنهاد داغ به قیمت شگفت‌انگیز ۱۹۰٬۳۷۳ دلار فروخته شد!',
    accentBg: '#EFF6FF',
    accentBorder: '#BFDBFE',
  },
  {
    id: 'white-truffle',
    title: 'قارچ ترافل سفید ایتالیایی ۱.۵ کیلویی',
    subtitle: 'غول‌قارچ کمیابِ جنگل‌های پیزا در ایتالیا!',
    description:
      'ترافل سفید آلبا به «الماس آشپزخانه» معروف است و معمولاً اندازه یک گردو پیدا می‌شود؛ اما در سال ۲۰۰۷ سگی به نام روکو یک نمونه ۱.۵ کیلویی زیر خاک پیدا کرد!',
    category: 'خوراکی',
    year: '۲۰۰۷',
    source: 'حراجی بین‌المللی خیریه ترافل ماکائو / توسکانی',
    actualPrice: 330000,
    minPrice: 5000,
    maxPrice: 2500000,
    initialGuess: 80000,
    tier: 'mid',
    story:
      'میلیاردر مشهور ماکائو، استنلی هو، این یک قارچ ۱.۵ کیلویی را به قیمت ۳۳۰٬۰۰۰ دلار خرید و با هواپیمای اختصاصی برای یک شام خیریه به ماکائو برد.',
    accentBg: '#FEFCE8',
    accentBorder: '#FEF08A',
  },
  {
    id: 'moon-pebbles',
    title: 'سه سنگریزه واقعی از سطح ماه (۰.۰۲ گرم)',
    subtitle: 'آورده‌شده توسط کاوشگر Luna-16 شوروی در سال ۱۹۷۰',
    description:
      'این سه ذره ریز خاک و سنگ ماه تنها نمونه مستند از کره ماه بودند که اجازه مالکیت خصوصی داشتند و داخل یک محفظه ذره‌بین‌دار به حراج رفتند.',
    category: 'تاریخ و فضا',
    year: '۲۰۱۸',
    source: 'حراجی Sotheby’s نیویورک',
    actualPrice: 855000,
    minPrice: 10000,
    maxPrice: 8000000,
    initialGuess: 250000,
    tier: 'high',
    story:
      'دولت شوروی این سه سنگریزه را به همسر سرگئی کارالیوف (معمار برنامه فضایی) هدیه داده بود؛ در سال ۲۰۱۸ این ۰.۰۲ گرم غبار ماه به قیمت ۸۵۵٬۰۰۰ دلار چکش خورد!',
    accentBg: '#EEF2FF',
    accentBorder: '#C7D2FE',
  },
  {
    id: 'titanic-violin',
    title: 'ویولن رهبر ارکستر کشتی تایتانیک (۱۹۱۲)',
    subtitle: 'ساز والاس هارتلی که تا آخرین لحظه غرق شدن نواخته شد',
    description:
      'این ویولن چوبی با پلاک نقره‌ای نامزدش، ۱۰ روز پس از غرق شدن تایتانیک داخل کیف چرمی بسته‌شده به پیکر والاس هارتلی پیدا شد و در سال ۲۰۱۳ به حراج رفت.',
    category: 'تاریخ و فضا',
    year: '۲۰۱۳',
    source: 'حراجی Henry Aldridge & Son انگلستان',
    actualPrice: 1700000,
    minPrice: 25000,
    maxPrice: 15000000,
    initialGuess: 500000,
    tier: 'high',
    story:
      'پژوهشگران ۷ سال برای اثبات اصالت این ویولن آب‌دیده وقت گذاشتند. سرانجام در ۱۰ دقیقه رقابت نفس‌گیر، به قیمت ۱٬۷۰۰٬۰۰۰ دلار (۱.۱ میلیون پوند) فروخته شد.',
    accentBg: '#FFF7ED',
    accentBorder: '#FED7AA',
  },
  {
    id: 'super-mario-cartridge',
    title: 'کارتریج پلمپ بازی Super Mario Bros. (۱۹۸۵)',
    subtitle: 'گرید کلکسیونی 9.8 Wata — دست‌نخورده از دهه ۸۰!',
    description:
      'یک نسخه نایاب و بازنشده از کارتریج کلاسیک سوپر ماریو برای کنسول میکرو (NES) که نزدیک به ۴۰ سال مثل روز اول بدون خط و خش باقی مانده بود.',
    category: 'فناوری',
    year: '۲۰۲۱',
    source: 'فروش خصوصی کلکسیونرها در پلتفرم Rally',
    actualPrice: 2000000,
    minPrice: 20000,
    maxPrice: 15000000,
    initialGuess: 400000,
    tier: 'high',
    story:
      'یک کلکسیونر ناشناس در سال ۲۰۲۱ این کارتریج بازی ویدیویی را دقیقاً ۲٬۰۰۰٬۰۰۰ دلار خرید و رکورد گران‌ترین بازی ویدیویی تاریخ را ثبت کرد.',
    accentBg: '#FEF2F2',
    accentBorder: '#FECACA',
  },
  {
    id: 'air-jordan-13',
    title: 'کفش‌های Air Jordan 13 مایکل جردن (فینال ۱۹۹۸)',
    subtitle: 'پوشیده‌شده در بازی دوم فینال معروف «آخرین رقص»',
    description:
      'مایکل جردن با همین جفت کتانی مشکی و قرمز در بازی دوم فینال NBA سال ۱۹۹۸، ۳۷ امتیاز گرفت و بعد از بازی آن را امضا کرد و به توپ‌جمع‌کن رختکن هدیه داد.',
    category: 'ورزش',
    year: '۲۰۲۳',
    source: 'حراجی Sotheby’s نیویورک',
    actualPrice: 2200000,
    minPrice: 25000,
    maxPrice: 18000000,
    initialGuess: 600000,
    tier: 'high',
    story:
      'این جفت کتانی بسکتبال در آوریل ۲۰۲۳ به قیمت ۲٬۲۰۰٬۰۰۰ دلار فروخته شد و عنوان گران‌ترین کفش ورزشی تاریخ جهان را به نام خودش زد.',
    accentBg: '#FFF1F2',
    accentBorder: '#FECDD3',
  },
  {
    id: 'einstein-god-letter',
    title: 'نامه دست‌نویس آلبرت اینشتین معروف به «نامه خدا»',
    subtitle: 'یک صفحه و نیم دست‌خط آلمانی از سال ۱۹۵۴',
    description:
      'اینشتین یک سال پیش از مرگش این نامه فلسفی و شخصی را با خودنویس برای فیلسوف اریک گوتکیند نوشت و دیدگاه‌هایش درباره دین، انسان و جهان را شرح داد.',
    category: 'تاریخ و فضا',
    year: '۲۰۱۸',
    source: 'حراجی Christie’s نیویورک',
    actualPrice: 2890000,
    minPrice: 50000,
    maxPrice: 25000000,
    initialGuess: 850000,
    tier: 'high',
    story:
      'کارشناسان قیمت آن را حدود ۱ تا ۱.۵ میلیون دلار پیش‌بینی کرده بودند، اما در سالن کریستیز رقابت بالا گرفت و نامه به قیمت ۲٬۸۹۰٬۰۰۰ دلار فروخته شد.',
    accentBg: '#FEFCE8',
    accentBorder: '#FDE68A',
  },
  {
    id: 'action-comics-1',
    title: 'کمیک Action Comics #1 (اولین حضور سوپرمن ۱۹۳۸)',
    subtitle: 'مجله ۱۰ سنتیِ سال ۱۹۳۸ با گرید فوق‌العاده 8.5!',
    description:
      'نخستین شماره‌ای که جهان را با ابرقهرمانی به نام سوپرمن آشنا کرد. در سال ۱۹۳۸ فقط ۱۰ سنت قیمت داشت، اما از آن چاپ کمتر از ۱۰۰ نسخه سالم مانده است.',
    category: 'هنر',
    year: '۲۰۲۴',
    source: 'حراجی Heritage Auctions',
    actualPrice: 6000000,
    minPrice: 100000,
    maxPrice: 40000000,
    initialGuess: 1500000,
    tier: 'mega',
    story:
      'در آوریل ۲۰۲۴ این مجله مصور به قیمت باورنکردنی ۶٬۰۰۰٬۰۰۰ دلار فروخته شد و رکورد گران‌ترین کتاب کمیک تاریخ را شکست!',
    accentBg: '#EFF6FF',
    accentBorder: '#93C5FD',
  },
  {
    id: 'comedian-banana',
    title: 'موز چسبانده‌شده با چسب نقره‌ای به دیوار («Comedian»)',
    subtitle: 'اثر مفهومی مائوریتزیو کاتلان — یک موز واقعی و نوار چسب!',
    description:
      'خریدار در واقع گواهی اصالت و دستورالعمل چسباندن یک موز تازه از میوه‌فروشی با چسب نقره‌ای روی دیوار را می‌خرد. نوامبر ۲۰۲۴ این اثر روی صحنه ساتبیز رفت.',
    category: 'هنر',
    year: '۲۰۲۴',
    source: 'حراجی Sotheby’s نیویورک (نوامبر ۲۰۲۴)',
    actualPrice: 6200000,
    minPrice: 50000,
    maxPrice: 40000000,
    initialGuess: 1200000,
    tier: 'mega',
    story:
      'موزی که صبح همان روز از یک دکه میوه‌فروشی به قیمت ۳۵ سنت خریده شده بود، با گواهی اثر هنری به قیمت ۶٬۲۰۰٬۰۰۰ دلار به جاستین سان فروخته شد — و او چند روز بعد جلوی دوربین خوردش!',
    accentBg: '#FEFCE8',
    accentBorder: '#FDE047',
  },
  {
    id: 'maradona-jersey',
    title: 'پیراهن «دست خدا» دیه‌گو مارادونا (جام جهانی ۱۹۸۶)',
    subtitle: 'شماره ۱۰ آرژانتین در بازی تاریخی مقابل انگلیس',
    description:
      'مارادونا با همین پیراهن دو تا از مشهورترین گل‌های تاریخ فوتبال («دست خدا» و «گل قرن») را زد و بعد از سوت پایان، آن را با هافبک انگلیس استیو هاج عوض کرد.',
    category: 'ورزش',
    year: '۲۰۲۲',
    source: 'حراجی Sotheby’s لندن',
    actualPrice: 9280000,
    minPrice: 100000,
    maxPrice: 60000000,
    initialGuess: 2500000,
    tier: 'mega',
    story:
      'استیو هاج این پیراهن را ۳۶ سال نگه داشت و سرانجام در سال ۲۰۲۲ آن را به حراج گذاشت؛ پیراهن با رقم شگفت‌انگیز ۹٬۲۸۰٬۰۰۰ دلار رکورد دنیای یادگاری‌های ورزشی را جابه‌جا کرد.',
    accentBg: '#F0F9FF',
    accentBorder: '#BAE6FD',
  },
  {
    id: 'salvator-mundi',
    title: 'تابلوی «سالواتور موندی» اثر لئوناردو داوینچی',
    subtitle: 'آخرین نقاشی داوینچی در مالکیت خصوصی — حدود سال ۱۵۰۰ میلادی',
    description:
      'این تابلو زمانی در سال ۱۹۵۸ تنها به قیمت ۴۵ پوند فروخته شده بود! پس از مرمت و نسبت دادن آن به لئوناردو داوینچی، در سال ۲۰۱۷ در حراجی کریستیز چکش خورد.',
    category: 'هنر',
    year: '۲۰۱۷',
    source: 'حراجی Christie’s نیویورک',
    actualPrice: 450300000,
    minPrice: 500000,
    maxPrice: 600000000,
    initialGuess: 50000000,
    tier: 'mega',
    story:
      'پس از ۱۹ دقیقه رقابت نفس‌گیر تلفنی، «سالواتور موندی» با قیمت ۴۵۰٬۳۰۰٬۰۰۰ دلار فروخته شد و هنوز گران‌ترین اثر هنری فروخته‌شده در تاریخ تمام حراجی‌های جهان است.',
    accentBg: '#FDF4FF',
    accentBorder: '#E9D5FF',
  },
];

function shuffleArray<T>(list: T[], rng: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Picks 12 diverse items across all 4 price tiers (from $30 to $450.3M)
 * and arranges them in a well-paced, escalating-yet-surprising auction order.
 */
export function selectAuctionSession(
  count: number = SESSION_ROUND_COUNT,
  rng: () => number = Math.random
): RealPriceItem[] {
  const safeCount = Math.max(1, Math.min(count, REAL_PRICE_ITEMS.length));
  const low = shuffleArray(
    REAL_PRICE_ITEMS.filter((i) => i.tier === 'low'),
    rng
  );
  const mid = shuffleArray(
    REAL_PRICE_ITEMS.filter((i) => i.tier === 'mid'),
    rng
  );
  const high = shuffleArray(
    REAL_PRICE_ITEMS.filter((i) => i.tier === 'high'),
    rng
  );
  const mega = shuffleArray(
    REAL_PRICE_ITEMS.filter((i) => i.tier === 'mega'),
    rng
  );

  // Pick 3 from each tier when count is 12 (12 total), filling from leftovers if count differs
  const perTier = Math.floor(safeCount / 4);
  const chosen: RealPriceItem[] = [
    ...low.slice(0, perTier),
    ...mid.slice(0, perTier),
    ...high.slice(0, perTier),
    ...mega.slice(0, perTier),
  ];

  const chosenIds = new Set(chosen.map((c) => c.id));
  if (chosen.length < safeCount) {
    const remaining = shuffleArray(
      REAL_PRICE_ITEMS.filter((item) => !chosenIds.has(item.id)),
      rng
    );
    chosen.push(...remaining.slice(0, safeCount - chosen.length));
  }

  // Sort gently by price bracket with playful local shuffle inside 3 acts
  // so players feel dramatic auction escalation without predictable rigid ordering
  const sorted = [...chosen].sort((a, b) => a.actualPrice - b.actualPrice);
  const actSize = Math.ceil(sorted.length / 3);
  const act1 = shuffleArray(sorted.slice(0, actSize), rng);
  const act2 = shuffleArray(sorted.slice(actSize, actSize * 2), rng);
  const act3 = shuffleArray(sorted.slice(actSize * 2), rng);

  return [...act1, ...act2, ...act3].slice(0, safeCount);
}

/**
 * Rounds any dollar figure to a clean, human-friendly step depending on scale.
 */
export function smartRoundUsd(rawValue: number): number {
  if (!Number.isFinite(rawValue) || rawValue <= 1) return 1;
  if (rawValue < 20) return Math.round(rawValue);
  if (rawValue < 100) return Math.round(rawValue / 5) * 5;
  if (rawValue < 500) return Math.round(rawValue / 10) * 10;
  if (rawValue < 2000) return Math.round(rawValue / 25) * 25;
  if (rawValue < 10000) return Math.round(rawValue / 100) * 100;
  if (rawValue < 50000) return Math.round(rawValue / 500) * 500;
  if (rawValue < 250000) return Math.round(rawValue / 1000) * 1000;
  if (rawValue < 1000000) return Math.round(rawValue / 5000) * 5000;
  if (rawValue < 5000000) return Math.round(rawValue / 25000) * 25000;
  if (rawValue < 25000000) return Math.round(rawValue / 100000) * 100000;
  if (rawValue < 100000000) return Math.round(rawValue / 500000) * 500000;
  return Math.round(rawValue / 1000000) * 1000000;
}

/**
 * Safely converts a slider position in [0..1000] to a rounded USD amount
 * using an exponential/logarithmic curve. Guaranteed free of NaN/Infinity.
 */
export function sliderToPrice(
  sliderVal: number,
  minPrice: number,
  maxPrice: number
): number {
  const safeMin = Number.isFinite(minPrice) && minPrice > 0 ? Math.floor(minPrice) : 1;
  const safeMax =
    Number.isFinite(maxPrice) && maxPrice > safeMin
      ? Math.floor(maxPrice)
      : safeMin + 1;

  if (!Number.isFinite(sliderVal)) return safeMin;
  const clampedSlider = Math.max(0, Math.min(1000, sliderVal));
  if (clampedSlider <= 0) return safeMin;
  if (clampedSlider >= 1000) return safeMax;

  const t = clampedSlider / 1000;
  const logMin = Math.log(safeMin);
  const logMax = Math.log(safeMax);
  const raw = Math.exp(logMin + t * (logMax - logMin));
  const rounded = smartRoundUsd(raw);
  return Math.max(safeMin, Math.min(safeMax, rounded));
}

/**
 * Safely converts a USD amount back to a slider value in [0..1000].
 * Guaranteed free of NaN or division by zero.
 */
export function priceToSlider(
  price: number,
  minPrice: number,
  maxPrice: number
): number {
  const safeMin = Number.isFinite(minPrice) && minPrice > 0 ? minPrice : 1;
  const safeMax = Number.isFinite(maxPrice) && maxPrice > safeMin ? maxPrice : safeMin + 1;

  if (!Number.isFinite(price) || price <= safeMin) return 0;
  if (price >= safeMax) return 1000;

  const logMin = Math.log(safeMin);
  const logMax = Math.log(safeMax);
  const denom = logMax - logMin;
  if (denom <= 0 || !Number.isFinite(denom)) return 0;

  const t = (Math.log(price) - logMin) / denom;
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, Math.min(1000, Math.round(t * 1000)));
}

/**
 * Formats USD numbers with Persian digits and Persian thousands separator: e.g. $۶٬۵۰۰٬۰۰۰
 */
export function formatUsdPersian(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const withCommas = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return `$${toPersianDigits(withCommas)}`;
}

/**
 * Formats USD into readable Persian magnitude words:
 * e.g. 6500000 -> "۶ میلیون و ۵۰۰ هزار دلار"
 */
export function formatPersianWordsUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  if (safe === 0) return '۰ دلار';

  const billions = Math.floor(safe / 1_000_000_000);
  const millions = Math.floor((safe % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((safe % 1_000_000) / 1_000);
  const remainder = safe % 1_000;

  const parts: string[] = [];
  if (billions > 0) parts.push(`${toPersianDigits(billions)} میلیارد`);
  if (millions > 0) parts.push(`${toPersianDigits(millions)} میلیون`);
  if (thousands > 0) parts.push(`${toPersianDigits(thousands)} هزار`);
  if (remainder > 0 || parts.length === 0) {
    parts.push(toPersianDigits(remainder));
  }

  return `${parts.join(' و ')} دلار`;
}

/**
 * Parses a user-entered string (with English or Persian digits, commas, $) into a positive integer.
 */
export function parsePriceInput(raw: string): number | null {
  const normalized = raw
    .replace(/[۰-۹]/g, (ch) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(ch)))
    .replace(/[٠-٩]/g, (ch) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(ch)))
    .replace(/[^0-9]/g, '');

  if (!normalized) return null;
  const num = Number.parseInt(normalized, 10);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

export type GuessTier = 'bullseye' | 'close' | 'decent' | 'far';

export interface GuessEvaluation {
  guess: number;
  actual: number;
  score: number;
  accuracyPct: number;
  diffPct: number;
  logError: number;
  tier: GuessTier;
  badgeText: string;
  comparisonText: string;
  direction: 'exact' | 'higher' | 'lower';
  soundEffect: 'fanfare' | 'pop' | 'error';
}

/**
 * Fair logarithmic + percentage-tiered scoring (0..1000 points per round)
 * so $30 items and $450,300,000 items are judged on an equal playing field.
 */
export function scorePriceGuess(guess: number, actual: number): GuessEvaluation {
  const safeGuess = Number.isFinite(guess) && guess > 0 ? Math.round(guess) : 1;
  const safeActual = Number.isFinite(actual) && actual > 0 ? Math.round(actual) : 1;

  const absDiffRatio = Math.abs(safeGuess - safeActual) / safeActual;
  const diffPct = Math.round(absDiffRatio * 100);
  const logError = Math.abs(Math.log(safeGuess) - Math.log(safeActual));

  let score: number;
  let tier: GuessTier;
  let badgeText: string;
  let soundEffect: 'fanfare' | 'pop' | 'error';

  if (absDiffRatio < 0.1) {
    // Under 10% difference -> 900 to 1,000 points
    score = Math.round(1000 - (absDiffRatio / 0.1) * 100);
    score = Math.max(900, Math.min(1000, score));
    tier = 'bullseye';
    badgeText = 'کارشناس درجه‌یک! 🎯';
    soundEffect = 'fanfare';
  } else if (absDiffRatio <= 0.3) {
    // 10% to 30% difference -> 650 to 899 points
    const t = (absDiffRatio - 0.1) / 0.2;
    score = Math.round(899 - t * (899 - 650));
    score = Math.max(650, Math.min(899, score));
    tier = 'close';
    badgeText = 'خیلی نزدیک بود! 🔥';
    soundEffect = 'pop';
  } else if (absDiffRatio <= 0.65) {
    // 30% to 65% difference -> 300 to 649 points
    const t = (absDiffRatio - 0.3) / 0.35;
    score = Math.round(649 - t * (649 - 300));
    score = Math.max(300, Math.min(649, score));
    tier = 'decent';
    badgeText = 'حدودش رو زدی! 👍';
    soundEffect = 'pop';
  } else {
    // High difference -> 0 to 299 points based on smooth logarithmic distance
    // At logError = ln(1.65) ≈ 0.50 -> 299 pts; decays smoothly to 0 around 25x off (logError ≈ 3.22)
    const minLog = Math.log(1.65);
    const maxLog = Math.log(25);
    const normalized = Math.max(0, Math.min(1, (logError - minLog) / (maxLog - minLog)));
    score = Math.round(299 * (1 - normalized));
    score = Math.max(0, Math.min(299, score));
    tier = 'far';
    badgeText = 'اصلاً تو باغ نبودی! 😂';
    soundEffect = 'error';
  }

  const direction: 'exact' | 'higher' | 'lower' =
    safeGuess === safeActual ? 'exact' : safeGuess > safeActual ? 'higher' : 'lower';

  let comparisonText: string;
  if (direction === 'exact') {
    comparisonText = 'دقیقاً روی قیمت واقعی زدی! باورنکردنیه! 🤯';
  } else if (diffPct <= 65) {
    const dirWord = direction === 'higher' ? 'گرون‌تر' : 'ارزون‌تر';
    comparisonText = `فقط ${toPersianDigits(Math.max(1, diffPct))}٪ ${dirWord} حدس زدی!`;
  } else {
    const ratio = direction === 'higher' ? safeGuess / safeActual : safeActual / safeGuess;
    const formattedRatio =
      ratio >= 10
        ? toPersianDigits(Math.round(ratio))
        : toPersianDigits(ratio.toFixed(1).replace(/\.0$/, ''));
    const dirWord = direction === 'higher' ? 'گرون‌تر' : 'ارزون‌تر';
    comparisonText = `${formattedRatio} برابر ${dirWord} حدس زدی!`;
  }

  return {
    guess: safeGuess,
    actual: safeActual,
    score,
    accuracyPct: Math.round(score / 10),
    diffPct,
    logError,
    tier,
    badgeText,
    comparisonText,
    direction,
    soundEffect,
  };
}

export interface AppraiserRank {
  grade: 'S' | 'A' | 'B' | 'C';
  title: string;
  subtitle: string;
  stampText: string;
  accentColor: string;
}

export function getAppraiserRank(
  totalScore: number,
  maxScore: number = MAX_TOTAL_SCORE
): AppraiserRank {
  const ratio = maxScore > 0 ? totalScore / maxScore : 0;
  if (ratio >= 0.78) {
    return {
      grade: 'S',
      title: 'رئیس حراجی ساتبیز 🎩',
      subtitle:
        'چشم قیمت‌سنجت از لیزر هم دقیق‌تره! کریستیز و ساتبیز دنبال امضای کارشناسی تو هستن.',
      stampText: 'تأیید رئیس کل حراجی',
      accentColor: '#B45309',
    };
  }
  if (ratio >= 0.56) {
    return {
      grade: 'A',
      title: 'شکارچی اجناس نایاب 💎',
      subtitle:
        'بازار اشیای عجیب و میلیونی رو خوب می‌شناسی و به‌راحتی سرِت کلاه نمی‌ره!',
      stampText: 'کارشناس رسمی درجه‌یک',
      accentColor: '#059669',
    };
  }
  if (ratio >= 0.35) {
    return {
      grade: 'B',
      title: 'کلکسیونرِ کنجکاو 🧐',
      subtitle:
        'خیلی از قیمت‌ها رو خوب حدس زدی، ولی دنیای لاکچری هنوز چندتا شوک برات کنار گذاشته!',
      stampText: 'عضو باشگاه حراجی',
      accentColor: '#2563EB',
    };
  }
  return {
    grade: 'C',
    title: 'مشتریِ خوش‌خیال! 😅',
    subtitle:
      'قلب پاکی داری و فکر می‌کنی دنیا منصف‌تر از این حرف‌هاست! مراقب باش تو حراجی دستت بالا نره.',
    stampText: 'نیازمند مشاور خرید',
    accentColor: '#DC2626',
  };
}

export interface RoundRecord {
  item: RealPriceItem;
  evaluation: GuessEvaluation;
}

export interface SessionSummary {
  totalScore: number;
  maxScore: number;
  avgAccuracyPct: number;
  bestRound: RoundRecord | null;
  worstRound: RoundRecord | null;
  bullseyeCount: number;
  rank: AppraiserRank;
}

export function summarizeAuctionSession(records: RoundRecord[]): SessionSummary {
  const totalScore = records.reduce((sum, r) => sum + r.evaluation.score, 0);
  const maxScore = records.length * MAX_ROUND_SCORE;
  const avgAccuracyPct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const bullseyeCount = records.filter((r) => r.evaluation.tier === 'bullseye').length;

  let bestRound: RoundRecord | null = null;
  let worstRound: RoundRecord | null = null;

  for (const rec of records) {
    if (
      !bestRound ||
      rec.evaluation.score > bestRound.evaluation.score ||
      (rec.evaluation.score === bestRound.evaluation.score &&
        rec.evaluation.logError < bestRound.evaluation.logError)
    ) {
      bestRound = rec;
    }
    if (
      !worstRound ||
      rec.evaluation.score < worstRound.evaluation.score ||
      (rec.evaluation.score === worstRound.evaluation.score &&
        rec.evaluation.logError > worstRound.evaluation.logError)
    ) {
      worstRound = rec;
    }
  }

  return {
    totalScore,
    maxScore,
    avgAccuracyPct,
    bestRound,
    worstRound,
    bullseyeCount,
    rank: getAppraiserRank(totalScore, maxScore),
  };
}

export function isRealPriceCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(REAL_PRICE_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markRealPriceCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REAL_PRICE_COMPLETED_KEY, 'true');
  } catch {
    // Ignore storage quota errors
  }
}
