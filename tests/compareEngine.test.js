import test from 'node:test';
import assert from 'node:assert/strict';
import { compareDays, compareWeeks, compareMonths, compareYears } from '../src/compareEngine.js';

test('compares winter vs summer day fasting duration accurately', () => {
  const cmp = compareDays(new Date(2026, 11, 21, 12), new Date(2026, 5, 21, 12), 'riyadh', {
    '2026-12-21': { tasks: { work1: [{ text: 'A', done: true }] }, quran: { hifz: true }, custom: {} },
    '2026-06-21': { tasks: { work1: [{ text: 'A', done: true }, { text: 'B', done: true }] }, quran: { hifz: true, near: true }, custom: {} }
  });
  assert.ok(cmp.deltas.fastMins > 120); // Summer fast is >2 hours longer than winter
  assert.equal(cmp.deltas.tasksDone, 1);
  assert.equal(cmp.deltas.quranDone, 1);
});

test('compares two weeks and computes 7-day breakdown', () => {
  const cmp = compareWeeks(new Date(2026, 11, 13, 12), new Date(2026, 11, 20, 12), 'riyadh');
  assert.equal(cmp.a.daily.length, 7);
  assert.equal(cmp.b.daily.length, 7);
  assert.ok(cmp.b.fastingDays >= 2);
});

test('compares two months and two years across full calendar', () => {
  const mCmp = compareMonths(2026, 11, 2026, 5, 'riyadh');
  assert.ok(mCmp.deltas.avgFastMins > 100);

  const yCmp = compareYears(2026, 2027, 'riyadh');
  assert.equal(yCmp.a.months.length, 12);
  assert.equal(yCmp.b.months.length, 12);
  assert.ok(yCmp.a.fastingDays > 100 && yCmp.b.fastingDays > 100);
});
