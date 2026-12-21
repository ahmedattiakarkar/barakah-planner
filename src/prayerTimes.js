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

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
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

export function buildHourlyBlocks(prayerResult, isFastingDay = false, workOpts = null) {
  const t = prayerResult.times;
  const isWork = Boolean(workOpts && workOpts.enabled);
  const wStart = (workOpts && workOpts.start) || '08:00';
  const wEnd = (workOpts && workOpts.end) || '17:00';
  const blocks = [];

  if (isFastingDay) {
    blocks.push({ id: 'suhoor', range: `Before ${t.fajr}`, title: 'Suhoor & Tahajjud (السحور والقيام)', focus: 'Pre-dawn meal & intention for fasting', isWork: false });
  }

  blocks.push({ id: 'fajr', range: `${t.fajr} - ${t.sunrise}`, title: 'Fajr -> Sunrise (وقت البركة والقرآن)', focus: 'Daily Quran Wird (QZ), Adhkar & deep focus', isWork: false });

  if (isWork) {
    const workEndBeforeMaghrib = toMinutes(wEnd) < toMinutes(t.maghrib);
    blocks.push(
      { id: 'prep',  range: `${t.sunrise} - ${wStart}`, title: 'Morning Prep & Commute (الاستعداد للعمل)', focus: 'Breakfast / commute / review top 3 work priorities', isWork: false },
      { id: 'work1', range: `${wStart} - ${t.dhuhr}`,   title: 'Work Shift 1: Morning Focus (العمل الصباحي)', focus: 'Deep work tasks before Dhuhr prayer', isWork: true },
      { id: 'dhuhr', range: `${t.dhuhr} - ${t.asr}`,    title: 'Work Shift 2 + Dhuhr Break (صلاة الظهر والعمل)', focus: 'Dhuhr prayer, lunch/rest & midday meetings', isWork: true }
    );
    if (workEndBeforeMaghrib) {
      blocks.push(
        { id: 'asr',     range: `${t.asr} - ${wEnd}`,     title: 'Work Wrap-up + Asr Prayer (صلاة العصر وإغلاق العمل)', focus: 'Asr prayer, finish tasks & close workday cleanly', isWork: true },
        { id: 'evening', range: `${wEnd} - ${t.maghrib}`, title: isFastingDay ? 'Post-Work & Pre-Iftar Dua (ما بعد العمل وتجهيز الإفطار)' : 'Post-Work & Evening Adhkar (أذكار المساء والعودة)', focus: isFastingDay ? 'Evening Adhkar, Dua & Iftar prep' : 'Commute, exercise & evening Adhkar', isWork: false }
      );
    } else {
      blocks.push(
        { id: 'asr', range: `${t.asr} - ${t.maghrib}`, title: 'Work Wrap-up + Asr -> Maghrib (العصر ونهاية العمل)', focus: isFastingDay ? 'Close work, Asr prayer & prepare for Iftar' : 'Close work, Asr prayer & evening Adhkar', isWork: true }
      );
    }
  } else {
    blocks.push(
      { id: 'morning', range: `${t.sunrise} - ${t.dhuhr}`, title: 'Sunrise -> Dhuhr (الفترة الصباحية)', focus: 'Personal projects, errands & family', isWork: false },
      { id: 'dhuhr',   range: `${t.dhuhr} - ${t.asr}`,     title: 'Dhuhr -> Asr (الظهر والقيلولة)', focus: 'Dhuhr prayer, lunch & Qailulah', isWork: false },
      { id: 'asr',     range: `${t.asr} - ${t.maghrib}`,   title: isFastingDay ? 'Asr -> Maghrib (أذكار المساء وتجهيز الإفطار)' : 'Asr -> Maghrib (أذكار المساء ومراجعة اليوم)', focus: isFastingDay ? 'Light tasks & Dua before Iftar' : 'Reading, rest & evening Adhkar', isWork: false }
    );
  }

  blocks.push(
    { id: 'maghrib', range: `${t.maghrib} - ${t.isha}`, title: isFastingDay ? 'Maghrib -> Isha (الإفطار والعائلة)' : 'Maghrib -> Isha (العائلة والراحة)', focus: isFastingDay ? 'Iftar, Maghrib prayer & family time' : 'Dinner, family & rest', isWork: false },
    { id: 'isha',    range: `${t.isha} - 23:00`,        title: 'Isha -> Sleep (المراجعة والتخطيط للنوم)', focus: 'Digital/social window, Quran review & plan tomorrow', isWork: false }
  );

  return blocks;
}
