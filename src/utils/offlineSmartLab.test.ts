import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEIRD_PERSIAN_FACTS,
  matchGamesByMood,
  normalizePersianText,
  pickNextRandomFact,
  type MatchableGame,
} from './offlineSmartLab';

const SAMPLE_GAMES: MatchableGame[] = [
  {
    id: 'red-button',
    title: 'دکمه قرمز ۲.۰',
    subtitle: 'تحت هیچ شرایطی روش کلیک نکن... الان زنده‌ست!',
    status: 'active',
    matchProfile: 'بازی دکمه قرمز ۲ لجبازی کلیک نکن کل‌کل کردن کمدی تعاملی زنده فیزیک باس‌فایت پرتال',
  },
  {
    id: 'draw-memory',
    title: 'نقاشی از حافظه',
    subtitle: 'ببینیم نقشه ایران و لوگوها رو چقدر درست یادته',
    status: 'active',
    matchProfile: 'نقاشی از حافظه کشیدن نقشه ایران لوگو طراحی خلاقیت هنر بازی ترسیمی حافظه تصویری',
  },
  {
    id: 'settle-this',
    title: 'بیا یک‌بار برای همیشه حلش کنیم',
    subtitle: 'ته‌دیگ نون یا سیب‌زمینی؟ رأی واقعی مردم چی می‌گه؟',
    status: 'active',
    matchProfile: 'نظرسنجی بحث‌برانگیز ایرانی ته‌دیگ نون یا سیب‌زمینی قرمه‌سبزی چای رأی واقعی مردم مقایسه',
  },
  {
    id: 'parallel-park',
    title: 'پارک دوبلِ غیرممکن',
    subtitle: 'پشت فرمون بشین و بدون مالیدن به بنز پارک کن!',
    status: 'coming-soon',
    matchProfile: 'پارک دوبل غیرممکن رانندگی ماشین فرمون بنز خیابون دنده‌عقب پارکینگ مهارت دقت',
  },
  {
    id: 'find-crowd',
    title: 'پیداش کن تو شلوغی',
    subtitle: 'چشمت چقدر تیزه؟ تفاوت رو وسط جمعیت متحرک پیدا کن!',
    status: 'coming-soon',
    matchProfile: 'پیداش کن تو شلوغی چشم تیزبین تفاوت جمعیت متحرک ذره‌بین تمرکز دقت پیدا کردن',
  },
  {
    id: 'real-price',
    title: 'حدس قیمت واقعی',
    subtitle: 'از موز ۶ میلیون دلاری تا پایه مانیتور اپل — قیمت واقعیشون چنده؟',
    status: 'coming-soon',
    matchProfile: 'حدس قیمت واقعی موز ۶ میلیون دلاری پایه مانیتور اپل گرون ارزون حراج دلار پول',
  },
];

test('normalizePersianText unifies Arabic yeh/kaf and strips punctuation', () => {
  assert.equal(normalizePersianText('ته‌ديگ كجا؟!'), 'ته دیگ کجا');
});

test('matchGamesByMood accurately ranks top game for each distinct Persian mood', () => {
  assert.equal(matchGamesByMood('دلم یه بحث داغ درباره ته‌دیگ می‌خواد', SAMPLE_GAMES)[0].id, 'settle-this');
  assert.equal(matchGamesByMood('می‌خوام با دکمه قرمز کل‌کل و لجبازی کنم', SAMPLE_GAMES)[0].id, 'red-button');
  assert.equal(matchGamesByMood('می‌خوام نقاشی بکشم و حافظه تصویریم رو بسنجیم', SAMPLE_GAMES)[0].id, 'draw-memory');
  assert.equal(matchGamesByMood('می‌خوام پشت فرمون بشینم و پارک دوبل کنم بدون مالیدن به بنز', SAMPLE_GAMES)[0].id, 'parallel-park');
  assert.equal(matchGamesByMood('چشم تیزبین دارم می‌خوام تفاوت رو تو شلوغی جمعیت پیدا کنم', SAMPLE_GAMES)[0].id, 'find-crowd');
  assert.equal(matchGamesByMood('ببینم قیمت واقعی موز ۶ میلیون دلاری و پایه اپل چنده', SAMPLE_GAMES)[0].id, 'real-price');
});

test('matchGamesByMood always returns bounded 38..98% scores even for vague input', () => {
  const results = matchGamesByMood('یه چیزی همینجوری', SAMPLE_GAMES);
  assert.equal(results.length, SAMPLE_GAMES.length);
  for (const r of results) {
    assert.ok(r.similarity >= 38 && r.similarity <= 98);
  }
});

test('WEIRD_PERSIAN_FACTS has at least 20 unique facts and pickNextRandomFact avoids immediate repeat', () => {
  assert.ok(WEIRD_PERSIAN_FACTS.length >= 20);
  const ids = new Set(WEIRD_PERSIAN_FACTS.map((f) => f.id));
  assert.equal(ids.size, WEIRD_PERSIAN_FACTS.length);

  const first = WEIRD_PERSIAN_FACTS[0];
  for (let i = 0; i < 15; i++) {
    const next = pickNextRandomFact(first.id);
    assert.notEqual(next.id, first.id);
  }
});
