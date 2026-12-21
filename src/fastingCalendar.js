// Umm al-Qura Hijri + Sunnah Fasting Engine (zero external dependencies)

export function getHijriDate(date) {
  const safeDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric'
  }).formatToParts(safeDate);

  return {
    day: Number(parts.find(p => p.type === 'day').value),
    month: Number(parts.find(p => p.type === 'month').value),
    year: Number(parts.find(p => p.type === 'year').value)
  };
}

export function getFastingInfo(date) {
  const hijri = getHijriDate(date);
  const dow = date.getDay(); // 1 = Monday, 4 = Thursday

  // Forbidden fasting days: 1 Shawwal (Eid al-Fitr) & 10-13 Dhul-Hijjah (Eid al-Adha + Tashriq)
  const isEidFitr = hijri.month === 10 && hijri.day === 1;
  const isEidAdhaOrTashriq = hijri.month === 12 && hijri.day >= 10 && hijri.day <= 13;

  if (isEidFitr || isEidAdhaOrTashriq) {
    return {
      isFastingDay: false,
      forbidden: true,
      reasons: [isEidFitr ? 'Eid al-Fitr (Forbidden)' : 'Eid al-Adha / Tashriq (Forbidden)'],
      hijri
    };
  }

  if (hijri.month === 9) {
    return { isFastingDay: true, forbidden: false, reasons: ['Ramadan (Obligatory)'], hijri };
  }

  const reasons = [];
  if (dow === 1) reasons.push('Monday (الإثنين)');
  if (dow === 4) reasons.push('Thursday (الخميس)');
  if ([13, 14, 15].includes(hijri.day)) reasons.push(`White Day (${hijri.day} Hijri)`);

  return { isFastingDay: reasons.length > 0, forbidden: false, reasons, hijri };
}

export function getMonthFastingPlan(year, monthIndex) {
  const days = [];
  const dt = new Date(year, monthIndex, 1, 12);
  while (dt.getMonth() === monthIndex) {
    const info = getFastingInfo(dt);
    days.push({ date: new Date(dt), ...info });
    dt.setDate(dt.getDate() + 1);
  }
  return days;
}

export function getYearFastingSummary(year) {
  let totalFastingDays = 0;
  const byMonth = [];
  for (let m = 0; m < 12; m++) {
    const plan = getMonthFastingPlan(year, m);
    const fastingCount = plan.filter(d => d.isFastingDay).length;
    totalFastingDays += fastingCount;
    byMonth.push({ month: m + 1, fastingCount, totalDays: plan.length });
  }
  return { year, totalFastingDays, byMonth };
}