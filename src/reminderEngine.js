// Soft Task Reminder & Adjustable Spoken Azkar Scheduling Engine (CR24122026-2)

export function toMinutes(hhmm) {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return -1;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function detectSpeechLang(text = '', arabicLocale = 'ar-EG') {
  return /[\u0600-\u06FF]/.test(String(text)) ? arabicLocale : 'en-US';
}

export function scoreArabicVoice(voice = {}) {
  const lang = String(voice.lang || '').toLowerCase();
  const name = String(voice.name || '').toLowerCase();
  if (!lang.startsWith('ar') && !/arabic|egypt|shakir|salma|hoda/.test(name)) return -1;
  let score = 10;
  if (lang === 'ar-eg' || /egypt|shakir|salma|hoda/.test(name)) score += 100;
  if (/natural|online|neural|wavenet/.test(name)) score += 40;
  if (/shakir/.test(name)) score += 15;
  return score;
}

export function rankArabicVoices(voices = []) {
  return voices
    .map(v => ({ voice: v, score: scoreArabicVoice(v) }))
    .filter(x => x.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map(x => x.voice);
}

export function buildNotificationSpeechQueue(quranPhrase = 'اذكر الله', taskText = '', arabicLocale = 'ar-EG') {
  const queue = [];
  const intro = String(quranPhrase || '').trim();
  const body = String(taskText || '').trim();
  if (intro) queue.push({ text: intro, lang: detectSpeechLang(intro, arabicLocale) });
  if (body) queue.push({ text: body, lang: detectSpeechLang(body, arabicLocale) });
  return queue;
}

export function isInQuietHours(currentHHMM, quietStart = '23:00', quietEnd = '05:00') {
  const cur = toMinutes(currentHHMM);
  const start = toMinutes(quietStart);
  const end = toMinutes(quietEnd);
  if (cur < 0 || start < 0 || end < 0 || start === end) return false;
  if (start < end) return cur >= start && cur < end;
  // Overnight quiet window (e.g. 23:00 -> 05:00)
  return cur >= start || cur < end;
}

export function findDueTaskReminders(tasksByBlock = {}, currentHHMM, dateKey, firedSet = new Set()) {
  const due = [];
  if (!currentHHMM) return due;
  Object.entries(tasksByBlock).forEach(([blockId, list]) => {
    (list || []).forEach((task, index) => {
      if (!task || task.done || !task.remindAt) return;
      if (task.remindAt !== currentHHMM) return;
      const fireKey = `${dateKey}|task|${blockId}|${index}|${task.remindAt}`;
      if (firedSet.has(fireKey)) return;
      due.push({ blockId, index, task, fireKey });
    });
  });
  return due;
}

export function findDueAzkar(azkarList = [], currentHHMM, dateKey, opts = {}, firedSet = new Set()) {
  const due = [];
  const { enabled = true, quietStart = '23:00', quietEnd = '05:00' } = opts;
  if (!enabled || !currentHHMM) return due;
  if (isInQuietHours(currentHHMM, quietStart, quietEnd)) return due;

  const curMins = toMinutes(currentHHMM);
  if (curMins < 0) return due;

  azkarList.forEach(zikr => {
    if (!zikr || !zikr.enabled || !zikr.text) return;
    if (zikr.mode === 'fixed') {
      if (zikr.time !== currentHHMM) return;
      const fireKey = `${dateKey}|zikr|${zikr.id}|fixed|${currentHHMM}`;
      if (!firedSet.has(fireKey)) due.push({ zikr, fireKey });
    } else if (zikr.mode === 'interval') {
      const every = Math.max(5, Number(zikr.intervalMins) || 60);
      const anchor = toMinutes(zikr.startAt || '06:00');
      const offset = anchor >= 0 ? curMins - anchor : curMins;
      if (offset >= 0 && offset % every === 0) {
        const fireKey = `${dateKey}|zikr|${zikr.id}|int|${currentHHMM}`;
        if (!firedSet.has(fireKey)) due.push({ zikr, fireKey });
      }
    }
  });
  return due;
}
