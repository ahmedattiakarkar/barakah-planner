const rad = d => (d * Math.PI) / 180;
const deg = r => (r * 180) / Math.PI;

export const CITIES = {
  riyadh:   { name: 'Riyadh (الرياض)',     lat: 24.7136, lng: 46.6753, tz: 3, fajr: 18.5, isha: 0,    ishaMin: 90 },
  makkah:   { name: 'Makkah (مكة)',        lat: 21.3891, lng: 39.8579, tz: 3, fajr: 18.5, isha: 0,    ishaMin: 90 },
  cairo:    { name: 'Cairo (القاهرة)',     lat: 30.0444, lng: 31.2357, tz: 2, fajr: 19.5, isha: 17.5, ishaMin: 0  },
  dubai:    { name: 'Dubai (دبي)',         lat: 25.2048, lng: 55.2708, tz: 4, fajr: 18.5, isha: 0,    ishaMin: 90 },
  istanbul: { name: 'Istanbul (إسطنبول)',  lat: 41.0082, lng: 28.9784, tz: 3, fajr: 18.0, isha: 17.0, ishaMin: 0  },
  london:   { name: 'London (لندن)',       lat: 51.5072, lng: -0.1276, tz: 0, fajr: 15.0, isha: 15.0, ishaMin: 0  }
};

function fmtTime(h) {
  const norm = ((h % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.round((norm - hh) * 60);
  const finalH = mm === 60 ? (hh + 1) % 24 : hh;
  const finalM = mm === 60 ? 0 : mm;
  return `${String(finalH).padStart(2, '0')}:${String(finalM).padStart(2, '0')}`;
}

export function calculatePrayerTimes(date, cityKey = 'riyadh') {
  const c = CITIES[cityKey] || CITIES.riyadh;
  const jd = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) + 2440587.5;
  const d = jd - 2451545.0;
  const g = rad((357.529 + 0.98560028 * d) % 360);
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = rad((q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360);
  const e = rad(23.439 - 0.00000036 * d);
  const RA = deg(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15;
  const decl = Math.asin(Math.sin(e) * Math.sin(L));
  let eqt = q / 15 - (((RA % 24) + 24) % 24);
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;

  const dhuhr = 12 + c.tz - c.lng / 15 - eqt;
  const ha = angle => {
    const cosH = (Math.sin(rad(angle)) - Math.sin(rad(c.lat)) * Math.sin(decl)) / (Math.cos(rad(c.lat)) * Math.cos(decl));
    return deg(Math.acos(Math.max(-1, Math.min(1, cosH)))) / 15;
  };

  const fajr = dhuhr - ha(-c.fajr);
  const sunrise = dhuhr - ha(-0.833);
  const asr = dhuhr + ha(deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(c.lat) - decl))))));
  const maghrib = dhuhr + ha(-0.833);
  const isha = c.ishaMin ? maghrib + c.ishaMin / 60 : dhuhr + ha(-c.isha);

  return {
    city: c.name,
    raw: { fajr, sunrise, dhuhr, asr, maghrib, isha },
    times: {
      fajr: fmtTime(fajr),
      sunrise: fmtTime(sunrise),
      dhuhr: fmtTime(dhuhr),
      asr: fmtTime(asr),
      maghrib: fmtTime(maghrib),
      isha: fmtTime(isha)
    }
  };
}

export function buildHourlyBlocks(prayerResult, isFastingDay = false) {
  const t = prayerResult.times;
  const blocks = [];
  if (isFastingDay) {
    blocks.push({ id: 'suhoor', range: `Before ${t.fajr}`, title: 'Suhoor & Tahajjud (السحور والقيام)', focus: 'Pre-dawn meal & intention for fasting' });
  }
  blocks.push(
    { id: 'fajr',    range: `${t.fajr} - ${t.sunrise}`,   title: 'Fajr -> Sunrise (وقت البركة)',        focus: 'Quran, Adhkar & highest-focus deep work' },
    { id: 'morning', range: `${t.sunrise} - ${t.dhuhr}`,  title: 'Sunrise -> Dhuhr (العمل الصباحي)',    focus: 'Core career / study execution blocks' },
    { id: 'dhuhr',   range: `${t.dhuhr} - ${t.asr}`,      title: 'Dhuhr -> Asr (الظهر والقيلولة)',      focus: 'Meetings, midday tasks & short Qailulah' },
    { id: 'asr',     range: `${t.asr} - ${t.maghrib}`,    title: isFastingDay ? 'Asr -> Maghrib (أذكار المساء وتجهيز الإفطار)' : 'Asr -> Maghrib (أذكار المساء ومراجعة اليوم)', focus: isFastingDay ? 'Wrap up light tasks, Dua before Iftar' : 'Light tasks, reading & evening Adhkar' },
    { id: 'maghrib', range: `${t.maghrib} - ${t.isha}`,   title: isFastingDay ? 'Maghrib -> Isha (الإفطار والعائلة)' : 'Maghrib -> Isha (العائلة والراحة)', focus: isFastingDay ? 'Iftar, Maghrib prayer & family time' : 'Dinner, family & rest' },
    { id: 'isha',    range: `${t.isha} - 23:00`,          title: 'Isha -> Sleep (تخطيط الغد والنوم)',   focus: 'Review goals, plan tomorrow & sleep early' }
  );
  return blocks;
}