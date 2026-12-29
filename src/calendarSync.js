// RFC 5545 Calendar Sync Engine (Google Calendar + Microsoft Outlook / MS 365)

function pad2(n) {
  return String(n).padStart(2, '0');
}

function escapeIcsText(str = '') {
  return String(str).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function formatIcsDate(date) {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
}

export function formatIcsDateTime(date, hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${formatIcsDate(date)}T${pad2(h)}${pad2(m)}00`;
} 
// test
export function generateIcs(events, calName = 'AK Barakah Planner') {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AK//Barakah Planner v1.2.0//EN',
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  const stamp = `${formatIcsDate(new Date())}T000000Z`;
  events.forEach((ev, idx) => {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.uid || `barakah-${idx}-${Date.now()}@ak-planner`}`);
    lines.push(`DTSTAMP:${stamp}`);
    if (ev.allDay) {
      const nextDay = new Date(ev.date.getFullYear(), ev.date.getMonth(), ev.date.getDate() + 1);
      lines.push(`DTSTART;VALUE=DATE:${formatIcsDate(ev.date)}`);
      lines.push(`DTEND;VALUE=DATE:${formatIcsDate(nextDay)}`);
    } else {
      lines.push(`DTSTART:${formatIcsDateTime(ev.date, ev.start)}`);
      lines.push(`DTEND:${formatIcsDateTime(ev.date, ev.end)}`);
    }
    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
    if (ev.description) lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function parseIcs(icsText) {
  // Unfold folded RFC 5545 lines
  const unfolded = String(icsText).replace(/\r?\n[ \t]/g, '');
  const blocks = unfolded.split('BEGIN:VEVENT').slice(1);
  const parsed = [];

  for (const raw of blocks) {
    const endIdx = raw.indexOf('END:VEVENT');
    const body = endIdx >= 0 ? raw.slice(0, endIdx) : raw;
    const getProp = name => {
      const m = body.match(new RegExp(`^${name}(?:;[^:]*)?:(.*)$`, 'mi'));
      return m ? m[1].trim() : '';
    };

    const summary = getProp('SUMMARY').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\n/g, ' ');
    const dtStart = getProp('DTSTART');
    if (!summary || !dtStart) continue;

    const dm = dtStart.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
    if (!dm) continue;

    parsed.push({
      title: summary,
      dateKey: `${dm[1]}-${dm[2]}-${dm[3]}`,
      time: dm[4] && dm[5] ? `${dm[4]}:${dm[5]}` : null
    });
  }

  return parsed;
}

export function buildGoogleCalendarUrl({ title, date, start, end, description = '' }) {
  const dates = start && end
    ? `${formatIcsDateTime(date, start)}/${formatIcsDateTime(date, end)}`
    : `${formatIcsDate(date)}/${formatIcsDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1))}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details: description
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookCalendarUrl({ title, date, start, end, description = '' }) {
  const isoDate = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  const startdt = start ? `${isoDate}T${start}:00` : `${isoDate}T08:00:00`;
  const enddt = end ? `${isoDate}T${end}:00` : `${isoDate}T09:00:00`;
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    startdt,
    enddt,
    body: description
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}
