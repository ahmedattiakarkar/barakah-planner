import test from 'node:test';
import assert from 'node:assert/strict';
import { getFastingInfo, getYearFastingSummary } from '../src/fastingCalendar.js';

test('detects Monday fasting day', () => {
  const res = getFastingInfo(new Date(2026, 11, 21, 12)); // Monday Dec 21, 2026
  assert.equal(res.isFastingDay, true);
  assert.ok(res.reasons.some(r => r.includes('Monday')));
});

test('detects White Day (13 Hijri)', () => {
  const res = getFastingInfo(new Date(2026, 11, 22, 12)); // 13 Rajab 1448
  assert.equal(res.isFastingDay, true);
  assert.equal(res.hijri.day, 13);
  assert.ok(res.reasons.some(r => r.includes('White Day')));
});

test('excludes Eid al-Fitr (1 Shawwal)', () => {
  const res = getFastingInfo(new Date(2026, 2, 20, 12)); // 1 Shawwal 1447
  assert.equal(res.isFastingDay, false);
  assert.equal(res.forbidden, true);
});

test('excludes 13 Dhul-Hijjah (Tashriq) even though Hijri day is 13', () => {
  const res = getFastingInfo(new Date(2026, 4, 30, 12)); // 13 Dhul-Hijjah 1447
  assert.equal(res.hijri.month, 12);
  assert.equal(res.hijri.day, 13);
  assert.equal(res.isFastingDay, false);
  assert.equal(res.forbidden, true);
});

test('computes full-year fasting summary', () => {
  const summary = getYearFastingSummary(2026);
  assert.equal(summary.byMonth.length, 12);
  assert.ok(summary.totalFastingDays > 100);
});