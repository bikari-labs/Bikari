import assert from 'node:assert/strict';
import test from 'node:test';
import {
  REAL_PRICE_ITEMS,
  formatPersianWordsUsd,
  formatUsdPersian,
  getAppraiserRank,
  parsePriceInput,
  priceToSlider,
  scorePriceGuess,
  selectAuctionSession,
  sliderToPrice,
  smartRoundUsd,
  summarizeAuctionSession,
  type RoundRecord,
} from './realPriceItems';

test('database contains all 18 documented items with exact real USD prices', () => {
  assert.equal(REAL_PRICE_ITEMS.length, 18);

  const expectedPrices: Record<string, number> = {
    'supreme-brick': 30,
    'apple-pro-stand': 999,
    'tiffany-tin-can': 1000,
    'balenciaga-trash-pouch': 1790,
    'densuke-watermelon': 6100,
    'tiffany-yarn-ball': 9000,
    'lv-airplane-bag': 39000,
    'first-gen-iphone': 190373,
    'white-truffle': 330000,
    'moon-pebbles': 855000,
    'titanic-violin': 1700000,
    'super-mario-cartridge': 2000000,
    'air-jordan-13': 2200000,
    'einstein-god-letter': 2890000,
    'action-comics-1': 6000000,
    'comedian-banana': 6200000,
    'maradona-jersey': 9280000,
    'salvator-mundi': 450300000,
  };

  for (const [id, price] of Object.entries(expectedPrices)) {
    const found = REAL_PRICE_ITEMS.find((item) => item.id === id);
    assert.ok(found, `Missing item ${id}`);
    assert.equal(found.actualPrice, price);
    assert.ok(found.minPrice < found.actualPrice && found.actualPrice < found.maxPrice);
  }
});

test('selectAuctionSession selects 12 unique items spanning all 4 price tiers', () => {
  let seed = 42;
  const seededRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const session = selectAuctionSession(12, seededRng);
  assert.equal(session.length, 12);

  const uniqueIds = new Set(session.map((item) => item.id));
  assert.equal(uniqueIds.size, 12);

  const tiers = new Set(session.map((item) => item.tier));
  assert.deepEqual(tiers, new Set(['low', 'mid', 'high', 'mega']));
});

test('logarithmic slider conversions never produce NaN, Infinity, or out-of-range values', () => {
  for (const item of REAL_PRICE_ITEMS) {
    for (const s of [-50, 0, 1, 250, 500, 750, 999, 1000, 1500, Number.NaN]) {
      const price = sliderToPrice(s, item.minPrice, item.maxPrice);
      assert.ok(Number.isFinite(price), `Non-finite price for ${item.id} at slider=${s}`);
      assert.ok(
        price >= item.minPrice && price <= item.maxPrice,
        `Out of bounds price ${price} for ${item.id}`
      );
    }

    const backSlider = priceToSlider(item.actualPrice, item.minPrice, item.maxPrice);
    assert.ok(backSlider > 0 && backSlider < 1000);
  }

  // Degenerate bounds safety (min >= max or 0)
  assert.equal(sliderToPrice(500, 0, 0), 1);
  assert.equal(priceToSlider(50, 100, 100), 0);
  assert.equal(priceToSlider(Number.NaN, 10, 1000), 0);
  assert.equal(smartRoundUsd(0), 1);
  assert.equal(smartRoundUsd(6_480_000), 6_500_000);
});

test('scorePriceGuess accurately awards points across all 4 accuracy brackets', () => {
  // Exact match
  const exact = scorePriceGuess(1000, 1000);
  assert.equal(exact.score, 1000);
  assert.equal(exact.tier, 'bullseye');
  assert.equal(exact.soundEffect, 'fanfare');

  // Under 10% diff -> 900..1000
  const nearExact = scorePriceGuess(920, 1000);
  assert.ok(nearExact.score >= 900 && nearExact.score <= 1000);
  assert.equal(nearExact.tier, 'bullseye');

  // 10% to 30% diff -> 650..899
  const close = scorePriceGuess(1200, 1000);
  assert.ok(close.score >= 650 && close.score <= 899);
  assert.equal(close.tier, 'close');
  assert.equal(close.soundEffect, 'pop');

  // 30% to 65% diff -> 300..649
  const decent = scorePriceGuess(500, 1000);
  assert.ok(decent.score >= 300 && decent.score <= 649);
  assert.equal(decent.tier, 'decent');

  // Far diff -> 0..299
  const far = scorePriceGuess(5000, 30);
  assert.ok(far.score >= 0 && far.score <= 299);
  assert.equal(far.tier, 'far');
  assert.equal(far.soundEffect, 'error');

  // Fairness on $450.3M item: 5% off still scores >= 900
  const megaBullseye = scorePriceGuess(430000000, 450300000);
  assert.ok(megaBullseye.score >= 900);
  assert.equal(megaBullseye.tier, 'bullseye');
});

test('formatting, Persian input parsing, ranks, and session summary work properly', () => {
  assert.equal(formatUsdPersian(6500000), '$۶٬۵۰۰٬۰۰۰');
  assert.equal(formatPersianWordsUsd(6500000), '۶ میلیون و ۵۰۰ هزار دلار');
  assert.equal(formatPersianWordsUsd(450300000), '۴۵۰ میلیون و ۳۰۰ هزار دلار');
  assert.equal(parsePriceInput('$۶٬۵۰۰٬۰۰۰'), 6500000);
  assert.equal(parsePriceInput('abc'), null);

  assert.equal(getAppraiserRank(10500).grade, 'S');
  assert.equal(getAppraiserRank(7800).grade, 'A');
  assert.equal(getAppraiserRank(5000).grade, 'B');
  assert.equal(getAppraiserRank(2000).grade, 'C');

  const records: RoundRecord[] = [
    { item: REAL_PRICE_ITEMS[0], evaluation: scorePriceGuess(30, 30) },
    { item: REAL_PRICE_ITEMS[17], evaluation: scorePriceGuess(1000000, 450300000) },
  ];
  const summary = summarizeAuctionSession(records);
  assert.equal(summary.bestRound?.item.id, 'supreme-brick');
  assert.equal(summary.worstRound?.item.id, 'salvator-mundi');
  assert.equal(summary.bullseyeCount, 1);
});
