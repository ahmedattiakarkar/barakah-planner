import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrayerTimes, calculatePrayerTimesByCoords, buildHourlyBlocks, COUNTRIES, getFastingDurationMinutes } from '../src/prayerTimes.js';

test('calculates valid chronological prayer times for Riyadh', () => {
  const res = calculatePrayerTimes(new Date(2026, 11, 21), 'riyadh');
  const r = res.raw;
  assert.ok(r.fajr < r.sunrise);
  assert.ok(r.sunrise < r.dhuhr);
  assert.ok(r.dhuhr < r.asr);
  assert.ok(r.asr < r.maghrib);
  assert.ok(r.maghrib < r.isha);
});

test('supports custom GPS coordinates via calculatePrayerTimesByCoords', () => {
  const res = calculatePrayerTimesByCoords(new Date(2026, 5, 21), { name: 'GPS Test', lat: 24.4672, lng: 39.6111, tz: 3 });
  assert.equal(res.city, 'GPS Test');
  assert.ok(getFastingDurationMinutes(res.times) > 840); // Summer fast > 14h in Madinah
  assert.ok(Object.keys(COUNTRIES).length >= 10);
});

test('adds Suhoor block automatically on fasting days', () => {
  const prayers = calculatePrayerTimes(new Date(2026, 11, 21), 'cairo');
  const normalBlocks = buildHourlyBlocks(prayers, false);
  const fastBlocks = buildHourlyBlocks(prayers, true);
  assert.equal(normalBlocks.length, 6);
  assert.equal(fastBlocks.length, 7);
  assert.equal(fastBlocks[0].id, 'suhoor');
});

test('aligns 08:00-17:00 working hours around daily prayers when enabled', () => {
  const prayers = calculatePrayerTimes(new Date(2026, 11, 21), 'riyadh');
  const blocks = buildHourlyBlocks(prayers, false, { enabled: true, start: '08:00', end: '17:00' });
  const workBlocks = blocks.filter(b => b.isWork);
  assert.equal(workBlocks.length, 3);
  assert.ok(workBlocks[0].range.startsWith('08:00'));
  assert.ok(workBlocks[2].range.endsWith('17:00'));
});

test('handles winter Maghrib earlier than 17:00 cleanly without inverted range', () => {
  const prayers = calculatePrayerTimes(new Date(2026, 11, 21), 'cairo'); // Maghrib 16:59 < 17:00
  const blocks = buildHourlyBlocks(prayers, false, { enabled: true, start: '08:00', end: '17:00' });
  const eveningBlock = blocks.find(b => b.id === 'evening');
  assert.equal(eveningBlock, undefined);
});
