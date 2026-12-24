// Dynamic Time-Past-After-Adhan & Live Prayer Start (Iqamah) Engine (CR24122026-6)

export const DEFAULT_IQAMAH_OFFSETS = {
  Fajr: 20,
  Dhuhr: 15,
  Asr: 15,
  Maghrib: 10,
  Isha: 15
};

const pad2 = n => String(Math.max(0, Math.floor(n))).padStart(2, '0');

export function toSecs(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map(Number);
  return (h * 60 + m) * 60;
}

export function addMinutesToHHMM(hhmm, offsetMins = 0) {
  const total = (((Math.floor(toSecs(hhmm) / 60) + Number(offsetMins || 0)) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

export function formatHMS(totalSecs) {
  const s = Math.max(0, Math.floor(totalSecs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(rem)}`;
}

/**
 * Computes real-time dynamic prayer phase:
 * - lastPrayer: most recent Adhan + seconds elapsed since Adhan
 * - iqamah: live countdown to Prayer Start (Iqamah) if within Adhan->Iqamah window
 * - nextPrayer: upcoming Adhan + remaining seconds + its Iqamah start time
 * - phase: 'iqamah_countdown' | 'prayer_in_progress' | 'between_prayers'
 */
export function computePrayerLiveStatus(nowSec, prayers, iqamahOffsets = DEFAULT_IQAMAH_OFFSETS, yesterdayIsha = null, tomorrowFajr = null) {
  const offsets = { ...DEFAULT_IQAMAH_OFFSETS, ...(iqamahOffsets || {}) };
  const list = [
    { name: 'Fajr', time: prayers.fajr, sec: toSecs(prayers.fajr) },
    { name: 'Dhuhr', time: prayers.dhuhr, sec: toSecs(prayers.dhuhr) },
    { name: 'Asr', time: prayers.asr, sec: toSecs(prayers.asr) },
    { name: 'Maghrib', time: prayers.maghrib, sec: toSecs(prayers.maghrib) },
    { name: 'Isha', time: prayers.isha, sec: toSecs(prayers.isha) }
  ];

  let last = null;
  let next = null;

  for (const item of list) {
    if (item.sec <= nowSec) last = item;
    if (item.sec > nowSec && !next) next = item;
  }

  let pastSecs = 0;
  if (last) {
    pastSecs = nowSec - last.sec;
  } else {
    const prevIshaTime = yesterdayIsha || prayers.isha;
    last = { name: 'Isha', time: prevIshaTime, sec: toSecs(prevIshaTime) };
    pastSecs = (86400 - last.sec) + nowSec;
  }

  let nextRemainingSecs = 0;
  if (next) {
    nextRemainingSecs = next.sec - nowSec;
  } else {
    const tomFajrTime = tomorrowFajr || prayers.fajr;
    next = { name: 'Fajr', time: tomFajrTime, sec: toSecs(tomFajrTime) };
    nextRemainingSecs = (86400 - nowSec) + next.sec;
  }

  const lastOffsetMins = Math.max(1, Number(offsets[last.name] ?? 15));
  const lastIqamahSecs = lastOffsetMins * 60;
  const prayStartTime = addMinutesToHHMM(last.time, lastOffsetMins);
  const iqamahRemainingSecs = Math.max(0, lastIqamahSecs - pastSecs);
  const iqamahActive = pastSecs >= 0 && pastSecs < lastIqamahSecs;
  const prayerInProgress = !iqamahActive && pastSecs >= lastIqamahSecs && pastSecs < (lastIqamahSecs + 15 * 60);

  const phase = iqamahActive
    ? 'iqamah_countdown'
    : (prayerInProgress ? 'prayer_in_progress' : 'between_prayers');

  const iqamahPct = iqamahActive
    ? Math.min(100, Math.max(0, Math.round((pastSecs / lastIqamahSecs) * 100)))
    : 100;

  const spanSecs = Math.max(1, pastSecs + nextRemainingSecs);
  const betweenPct = Math.min(100, Math.max(0, Math.round((pastSecs / spanSecs) * 100)));

  const nextOffsetMins = Math.max(1, Number(offsets[next.name] ?? 15));
  const nextIqamahTime = addMinutesToHHMM(next.time, nextOffsetMins);

  return {
    phase,
    lastPrayer: {
      name: last.name,
      adhanTime: last.time,
      pastSecs,
      pastFormatted: `+${formatHMS(pastSecs)}`
    },
    iqamah: {
      active: iqamahActive,
      prayerInProgress,
      offsetMins: lastOffsetMins,
      prayStartTime,
      remainingSecs: iqamahRemainingSecs,
      remainingFormatted: formatHMS(iqamahRemainingSecs),
      pct: iqamahPct
    },
    nextPrayer: {
      name: next.name,
      adhanTime: next.time,
      remainingSecs: nextRemainingSecs,
      remainingFormatted: formatHMS(nextRemainingSecs),
      offsetMins: nextOffsetMins,
      iqamahTime: nextIqamahTime
    },
    betweenPct
  };
}
