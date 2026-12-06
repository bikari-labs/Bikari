import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toPersianDigits,
  formatDurationPersian,
  generateCertificateSerial,
  getBoredomRank,
} from './persian';

test('toPersianDigits converts ASCII digits cleanly while preserving text', () => {
  assert.equal(toPersianDigits(0), '۰');
  assert.equal(toPersianDigits(404), '۴۰۴');
  assert.equal(toPersianDigits('#BK-1405-742'), '#BK-۱۴۰۵-۷۴۲');
  assert.equal(toPersianDigits('99%'), '۹۹%');
});

test('formatDurationPersian formats seconds and minutes naturally in Persian', () => {
  assert.equal(formatDurationPersian(0), '۰ ثانیه');
  assert.equal(formatDurationPersian(42), '۴۲ ثانیه');
  assert.equal(formatDurationPersian(60), '۱ دقیقه');
  assert.equal(formatDurationPersian(125), '۲ دقیقه و ۵ ثانیه');
});

test('generateCertificateSerial outputs deterministic Persian serial format', () => {
  const serial = generateCertificateSerial(642);
  assert.match(serial, /^#BK-۱۴۰۵-[۰-۹]{3}$/);
});

test('getBoredomRank assigns appropriate Persian title based on clicks and duration', () => {
  assert.equal(getBoredomRank(70, 90).title, 'اسطوره نادیده گرفتن هشدارها');
  assert.equal(getBoredomRank(35, 30).title, 'نابغه تلف کردن وقت');
  assert.equal(getBoredomRank(35, 80).title, 'استاد اعظم بیکاری');
  assert.equal(getBoredomRank(50, 80).title, 'قهرمان ملی لجبازی');
});
