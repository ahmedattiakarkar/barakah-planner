import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrayerTimes, buildHourlyBlocks } from '../src/prayerTimes.js';

test('calculates valid chronological prayer times for Riyadh', () => {
  const res = calculatePrayerTimes(new Date(2026, 11, 21), 'riyadh');
  const r = res.raw;
  assert.ok(r.fajr < r.sunrise);
  assert.ok(r.sunrise < r.dhuhr);
  assert.ok(r.dhuhr < r.asr);
  assert.ok(r.asr < r.maghrib);
  assert.ok(r.maghrib < r.isha);
});

test('adds Suhoor block automatically on fasting days', () => {
  const prayers = calculatePrayerTimes(new Date(2026, 11, 21), 'cairo');
  const normalBlocks = buildHourlyBlocks(prayers, false);
  const fastBlocks = buildHourlyBlocks(prayers, true);
  assert.equal(normalBlocks.length, 6);
  assert.equal(fastBlocks.length, 7);
  assert.equal(fastBlocks[0].id, 'suhoor');
});