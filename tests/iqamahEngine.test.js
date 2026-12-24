import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMinutesToHHMM,
  computePrayerLiveStatus,
  DEFAULT_IQAMAH_OFFSETS
} from '../src/iqamahEngine.js';

const SAMPLE_PRAYERS = {
  fajr: '05:10',
  dhuhr: '11:52',
  asr: '14:50',
  maghrib: '17:10',
  isha: '18:40'
};

test('calculates active Iqamah countdown and elapsed time after Adhan accurately', () => {
  // 14:56:00 -> 6 min past Asr (14:50), 9 min left until 15:05 Iqamah
  const nowSec = 14 * 3600 + 56 * 60;
  const st = computePrayerLiveStatus(nowSec, SAMPLE_PRAYERS, DEFAULT_IQAMAH_OFFSETS);
  assert.equal(st.phase, 'iqamah_countdown');
  assert.equal(st.lastPrayer.name, 'Asr');
  assert.equal(st.lastPrayer.pastFormatted, '+00:06:00');
  assert.equal(st.iqamah.active, true);
  assert.equal(st.iqamah.prayStartTime, '15:05');
  assert.equal(st.iqamah.remainingFormatted, '00:09:00');
  assert.equal(st.iqamah.pct, 40);
});

test('transitions to prayer_in_progress right after Iqamah time and then between_prayers', () => {
  // 15:08:00 -> 18 min past Asr (3 min into prayer after 15m Iqamah)
  const inPrayer = computePrayerLiveStatus(15 * 3600 + 8 * 60, SAMPLE_PRAYERS, DEFAULT_IQAMAH_OFFSETS);
  assert.equal(inPrayer.phase, 'prayer_in_progress');
  assert.equal(inPrayer.iqamah.active, false);
  assert.equal(inPrayer.iqamah.prayerInProgress, true);

  // 16:00:00 -> 1h 10m past Asr, 1h 10m before Maghrib (17:10, Iqamah 17:20)
  const between = computePrayerLiveStatus(16 * 3600, SAMPLE_PRAYERS, DEFAULT_IQAMAH_OFFSETS);
  assert.equal(between.phase, 'between_prayers');
  assert.equal(between.lastPrayer.pastFormatted, '+01:10:00');
  assert.equal(between.nextPrayer.name, 'Maghrib');
  assert.equal(between.nextPrayer.iqamahTime, '17:20');
  assert.equal(between.nextPrayer.remainingFormatted, '01:10:00');
});

test('dynamically responds to custom per-prayer Iqamah offsets', () => {
  // Change Asr Iqamah offset from 15m to 25m -> at 15:08 (18m past Asr), still 7m left!
  const custom = { ...DEFAULT_IQAMAH_OFFSETS, Asr: 25 };
  const st = computePrayerLiveStatus(15 * 3600 + 8 * 60, SAMPLE_PRAYERS, custom);
  assert.equal(st.phase, 'iqamah_countdown');
  assert.equal(st.iqamah.prayStartTime, '15:15');
  assert.equal(st.iqamah.remainingFormatted, '00:07:00');
});

test('handles midnight rollover cleanly (elapsed since yesterday Isha, next is Fajr)', () => {
  // 01:00:00 -> 6h 20m past yesterday Isha (18:40), 4h 10m until Fajr (05:10)
  const st = computePrayerLiveStatus(1 * 3600, SAMPLE_PRAYERS, DEFAULT_IQAMAH_OFFSETS, '18:40', '05:10');
  assert.equal(st.lastPrayer.name, 'Isha');
  assert.equal(st.lastPrayer.pastFormatted, '+06:20:00');
  assert.equal(st.nextPrayer.name, 'Fajr');
  assert.equal(st.nextPrayer.remainingFormatted, '04:10:00');
  assert.equal(addMinutesToHHMM('23:55', 15), '00:10');
});
