import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectSpeechLang,
  rankArabicVoices,
  buildNotificationSpeechQueue,
  isInQuietHours,
  findDueTaskReminders,
  findDueAzkar
} from '../src/reminderEngine.js';

test('detects Egyptian Arabic (ar-EG) vs English speech language accurately', () => {
  assert.equal(detectSpeechLang('سبحان الله وبحمده'), 'ar-EG');
  assert.equal(detectSpeechLang('Review Work Emails'), 'en-US');
  assert.equal(detectSpeechLang('Morning أذكار الصباح'), 'ar-EG');
});

test('evaluates overnight and daytime quiet hours accurately', () => {
  assert.equal(isInQuietHours('23:30', '23:00', '05:00'), true);
  assert.equal(isInQuietHours('03:15', '23:00', '05:00'), true);
  assert.equal(isInQuietHours('06:00', '23:00', '05:00'), false);
  assert.equal(isInQuietHours('14:00', '13:00', '15:00'), true);
});

test('finds due soft task reminders and skips completed or already-fired tasks', () => {
  const tasks = {
    work1: [
      { text: 'Send weekly report', done: false, remindAt: '10:30' },
      { text: 'Already finished task', done: true, remindAt: '10:30' }
    ],
    dhuhr: [
      { text: 'Team sync', done: false, remindAt: '13:00' }
    ]
  };
  const fired = new Set();
  const first = findDueTaskReminders(tasks, '10:30', '2026-12-24', fired);
  assert.equal(first.length, 1);
  assert.equal(first[0].task.text, 'Send weekly report');

  fired.add(first[0].fireKey);
  const second = findDueTaskReminders(tasks, '10:30', '2026-12-24', fired);
  assert.equal(second.length, 0);
});

test('triggers fixed-time and interval-based Azkar while respecting quiet hours', () => {
  const azkar = [
    { id: 'z1', enabled: true, text: 'سبحان الله وبحمده', mode: 'interval', intervalMins: 60, startAt: '06:00', repeat: 3 },
    { id: 'z2', enabled: true, text: 'أذكار الصباح', mode: 'fixed', time: '07:00', repeat: 1 },
    { id: 'z3', enabled: false, text: 'Disabled Zikr', mode: 'fixed', time: '07:00', repeat: 1 }
  ];
  const fired = new Set();
  const dueAt7 = findDueAzkar(azkar, '07:00', '2026-12-24', { enabled: true, quietStart: '23:00', quietEnd: '05:00' }, fired);
  assert.equal(dueAt7.length, 2);
  assert.deepEqual(dueAt7.map(d => d.zikr.id).sort(), ['z1', 'z2']);

  // Should never trigger during quiet hours (e.g. 02:00)
  const dueAtNight = findDueAzkar(azkar, '02:00', '2026-12-24', { enabled: true, quietStart: '23:00', quietEnd: '05:00' }, fired);
  assert.equal(dueAtNight.length, 0);
});

test('builds bilingual Quranic-intro notification speech queue cleanly', () => {
  const q1 = buildNotificationSpeechQueue('اذكر الله', 'Review weekly report');
  assert.equal(q1.length, 2);
  assert.deepEqual(q1[0], { text: 'اذكر الله', lang: 'ar-EG' });
  assert.deepEqual(q1[1], { text: 'Review weekly report', lang: 'en-US' });

  const q2 = buildNotificationSpeechQueue('ألا بذكر الله تطمئن القلوب', 'مراجعة جزء عم');
  assert.equal(q2.length, 2);
  assert.equal(q2[0].lang, 'ar-EG');
  assert.equal(q2[1].lang, 'ar-EG');
});

test('handles empty task text gracefully with Quranic phrase only', () => {
  const q = buildNotificationSpeechQueue('اذكر الله', '');
  assert.deepEqual(q, [{ text: 'اذكر الله', lang: 'ar-EG' }]);
});

test('ranks authentic Egyptian Arabic (ar-EG) Natural voices above generic Arabic voices', () => {
  const sampleVoices = [
    { name: 'Microsoft Naayf - Arabic (Saudi Arabia)', lang: 'ar-SA' },
    { name: 'Microsoft David - English (United States)', lang: 'en-US' },
    { name: 'Microsoft Hoda - Arabic (Egypt)', lang: 'ar-EG' },
    { name: 'Microsoft Salma Online (Natural) - Arabic (Egypt)', lang: 'ar-EG' },
    { name: 'Microsoft Shakir Online (Natural) - Arabic (Egypt)', lang: 'ar-EG' }
  ];
  const ranked = rankArabicVoices(sampleVoices);
  assert.equal(ranked.length, 4);
  assert.equal(ranked[0].name, 'Microsoft Shakir Online (Natural) - Arabic (Egypt)');
  assert.equal(ranked[1].name, 'Microsoft Salma Online (Natural) - Arabic (Egypt)');
  assert.equal(ranked[2].name, 'Microsoft Hoda - Arabic (Egypt)');
  assert.equal(ranked[3].name, 'Microsoft Naayf - Arabic (Saudi Arabia)');
});
