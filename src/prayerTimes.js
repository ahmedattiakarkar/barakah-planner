const rad = d => (d * Math.PI) / 180;
const deg = r => (r * 180) / Math.PI;

export const COUNTRIES = {
  sa: {
    name: 'Saudi Arabia (السعودية)',
    cities: {
      riyadh:  { name: 'Riyadh (الرياض)',   lat: 24.7136, lng: 46.6753, tz: 3, fajr: 18.5, isha: 0, ishaMin: 90 },
      makkah:  { name: 'Makkah (مكة)',      lat: 21.3891, lng: 39.8579, tz: 3, fajr: 18.5, isha: 0, ishaMin: 90 },
      madinah: { name: 'Madinah (المدينة)', lat: 24.4672, lng: 39.6111, tz: 3, fajr: 18.5, isha: 0, ishaMin: 90 },
      jeddah:  { name: 'Jeddah (جدة)',      lat: 21.4858, lng: 39.1925, tz: 3, fajr: 18.5, isha: 0, ishaMin: 90 },
      dammam:  { name: 'Dammam (الدمام)',   lat: 26.4207, lng: 50.0888, tz: 3, fajr: 18.5, isha: 0, ishaMin: 90 }
    }
  },
  eg: {
    name: 'Egypt (مصر)',
    cities: {
      cairo:      { name: 'Cairo (القاهرة)',         lat: 30.0444, lng: 31.2357, tz: 2, fajr: 19.5, isha: 17.5, ishaMin: 0 },
      alexandria: { name: 'Alexandria (الإسكندرية)', lat: 31.2001, lng: 29.9187, tz: 2, fajr: 19.5, isha: 17.5, ishaMin: 0 },
      mansoura:   { name: 'Mansoura (المنصورة)',     lat: 31.0409, lng: 31.3785, tz: 2, fajr: 19.5, isha: 17.5, ishaMin: 0 }
    }
  },
  ae: {
    name: 'UAE (الإمارات)',
    cities: {
      dubai:    { name: 'Dubai (دبي)',         lat: 25.2048, lng: 55.2708, tz: 4, fajr: 18.5, isha: 0, ishaMin: 90 },
      abudhabi: { name: 'Abu Dhabi (أبوظبي)',  lat: 24.4539, lng: 54.3773, tz: 4, fajr: 18.5, isha: 0, ishaMin: 90 }
    }
  },
  kw: {
    name: 'Kuwait (الكويت)',
    cities: {
      kuwait: { name: 'Kuwait City (الكويت)', lat: 29.3759, lng: 47.9774, tz: 3, fajr: 18.0, isha: 17.5, ishaMin: 0 }
    }
  },
  qa: {
    name: 'Qatar (قطر)',
    cities: {
      doha: { name: 'Doha (الدوحة)', lat: 25.2854, lng: 51.5310, tz: 3, fajr: 18.0, isha: 0, ishaMin: 90 }
    }
  },
  jo: {
    name: 'Jordan (الأردن)',
    cities: {
      amman: { name: 'Amman (عمّان)', lat: 31.9454, lng: 35.9284, tz: 3, fajr: 18.0, isha: 18.0, ishaMin: 0 }
    }
  },
  tr: {
    name: 'Turkey (تركيا)',
    cities: {
      istanbul: { name: 'Istanbul (إسطنبول)', lat: 41.0082, lng: 28.9784, tz: 3, fajr: 18.0, isha: 17.0, ishaMin: 0 },
      ankara:   { name: 'Ankara (أنقرة)',     lat: 39.9334, lng: 32.8597, tz: 3, fajr: 18.0, isha: 17.0, ishaMin: 0 }
    }
  },
  ma: {
    name: 'Morocco (المغرب)',
    cities: {
      casablanca: { name: 'Casablanca (الدار البيضاء)', lat: 33.5731, lng: -7.5898, tz: 1, fajr: 19.0, isha: 17.0, ishaMin: 0 },
      rabat:      { name: 'Rabat (الرباط)',             lat: 34.0209, lng: -6.8416, tz: 1, fajr: 19.0, isha: 17.0, ishaMin: 0 }
    }
  },
  uk: {
    name: 'United Kingdom (بريطانيا)',
    cities: {
      london:     { name: 'London (لندن)',         lat: 51.5072, lng: -0.1276, tz: 0, fajr: 15.0, isha: 15.0, ishaMin: 0 },
      birmingham: { name: 'Birmingham (برمنغهام)', lat: 52.4862, lng: -1.8904, tz: 0, fajr: 15.0, isha: 15.0, ishaMin: 0 }
    }
  },
  us: {
    name: 'United States (أمريكا)',
    cities: {
      newyork: { name: 'New York (نيويورك)', lat: 40.7128, lng: -74.0060, tz: -5, fajr: 15.0, isha: 15.0, ishaMin: 0 },
      chicago: { name: 'Chicago (شيكاغو)',   lat: 41.8781, lng: -87.6298, tz: -6, fajr: 15.0, isha: 15.0, ishaMin: 0 }
    }
  },
  my: {
    name: 'Malaysia (ماليزيا)',
    cities: {
      kl: { name: 'Kuala Lumpur (كوالالمبور)', lat: 3.1390, lng: 101.6869, tz: 8, fajr: 20.0, isha: 18.0, ishaMin: 0 }
    }
  },
  pk: {
    name: 'Pakistan (باكستان)',
    cities: {
      karachi:   { name: 'Karachi (كراتشي)',     lat: 24.8607, lng: 67.0011, tz: 5, fajr: 18.0, isha: 18.0, ishaMin: 0 },
      islamabad: { name: 'Islamabad (إسلام آباد)', lat: 33.6844, lng: 73.0479, tz: 5, fajr: 18.0, isha: 18.0, ishaMin: 0 }
    }
  }
};

// Flat city lookup for backward compatibility
export const CITIES = Object.values(COUNTRIES).reduce((acc, country) => {
  Object.entries(country.cities).forEach(([k, v]) => { acc[k] = v; });
  return acc;
}, {});

function fmtTime(h) {
  const norm = ((h % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.round((norm - hh) * 60);
  const finalH = mm === 60 ? (hh + 1) % 24 : hh;
  const finalM = mm === 60 ? 0 : mm;
  return `${String(finalH).padStart(2, '0')}:${String(finalM).padStart(2, '0')}`;
}

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function calculatePrayerTimesByCoords(date, loc) {
  const c = {
    name: loc.name || 'Custom Location',
    lat: Number(loc.lat),
    lng: Number(loc.lng),
    tz: Number(loc.tz),
    fajr: loc.fajr ?? 18.0,
    isha: loc.isha ?? 17.5,
    ishaMin: loc.ishaMin ?? 0
  };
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

export function calculatePrayerTimes(date, cityKeyOrLoc = 'riyadh') {
  if (cityKeyOrLoc && typeof cityKeyOrLoc === 'object') {
    return calculatePrayerTimesByCoords(date, cityKeyOrLoc);
  }
  return calculatePrayerTimesByCoords(date, CITIES[cityKeyOrLoc] || CITIES.riyadh);
}

export function getFastingDurationMinutes(times) {
  return Math.max(0, toMinutes(times.maghrib) - toMinutes(times.fajr));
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
