import test from 'node:test';
import assert from 'node:assert/strict';
import { generateIcs, parseIcs, buildGoogleCalendarUrl, buildOutlookCalendarUrl } from '../src/calendarSync.js';

test('generates valid RFC 5545 .ics calendar and round-trips through parseIcs', () => {
  const ics = generateIcs([
    { title: 'Sunnah Fast (Monday)', date: new Date(2026, 11, 21), allDay: true, description: 'Mon/Thu fast' },
    { title: 'Team Sync', date: new Date(2026, 11, 21), start: '09:30', end: '10:30', description: 'Work shift 1' }
  ]);

  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20261221'));
  assert.ok(ics.includes('DTSTART:20261221T093000'));

  const imported = parseIcs(ics);
  assert.equal(imported.length, 2);
  assert.equal(imported[0].dateKey, '2026-12-21');
  assert.equal(imported[0].time, null);
  assert.equal(imported[1].title, 'Team Sync');
  assert.equal(imported[1].time, '09:30');
});

test('builds Google Calendar and MS Outlook deep-link URLs', () => {
  const ev = { title: 'Fajr Quran Wird', date: new Date(2026, 11, 21), start: '05:15', end: '06:00', description: 'Barakah Planner' };
  const gUrl = buildGoogleCalendarUrl(ev);
  const oUrl = buildOutlookCalendarUrl(ev);
  assert.ok(gUrl.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(gUrl.includes('20261221T051500'));
  assert.ok(oUrl.startsWith('https://outlook.live.com/calendar/0/deeplink/compose?'));
  assert.ok(oUrl.includes('2026-12-21T05%3A15%3A00'));
});
