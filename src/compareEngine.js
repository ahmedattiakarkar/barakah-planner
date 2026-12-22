// Side-by-Side Comparison Engine for Days, Weeks, Months, and Years
import { getFastingInfo } from './fastingCalendar.js';
import { calculatePrayerTimes, getFastingDurationMinutes } from './prayerTimes.js';

const pad2 = n => String(n).padStart(2, '0');
const dateKey = dt => `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;

function summarizeDayActivity(dt, dailyData = {}) {
  const ds = dailyData[dateKey(dt)];
  if (!ds) return { tasksTotal: 0, tasksDone: 0, quranDone: 0, checklistDone: 0 };
  let tasksTotal = 0, tasksDone = 0;
  Object.values(ds.tasks || {}).forEach(list => {
    list.forEach(t => { tasksTotal++; if (t.done) tasksDone++; });
  });
  const quranDone = Object.values(ds.quran || {}).filter(Boolean).length;
  const checklistDone = Object.values(ds.custom || {}).filter(Boolean).length;
  return { tasksTotal, tasksDone, quranDone, checklistDone };
}

export function getDayMetrics(dt, location = 'riyadh', dailyData = {}) {
  const fasting = getFastingInfo(dt);
  const prayers = calculatePrayerTimes(dt, location);
  const fastMins = getFastingDurationMinutes(prayers.times);
  const activity = summarizeDayActivity(dt, dailyData);
  return { dateKey: dateKey(dt), fasting, prayers: prayers.times, fastMins, ...activity };
}

export function compareDays(dateA, dateB, location = 'riyadh', dailyData = {}) {
  const a = getDayMetrics(dateA, location, dailyData);
  const b = getDayMetrics(dateB, location, dailyData);
  return {
    a,
    b,
    deltas: {
      fastMins: b.fastMins - a.fastMins,
      tasksDone: b.tasksDone - a.tasksDone,
      quranDone: b.quranDone - a.quranDone,
      checklistDone: b.checklistDone - a.checklistDone
    }
  };
}

export function getRangeMetrics(startDate, numDays, location = 'riyadh', dailyData = {}) {
  let fastingDays = 0, whiteDays = 0, totalFastMins = 0, tasksTotal = 0, tasksDone = 0, quranDone = 0, checklistDone = 0;
  const daily = [];
  for (let i = 0; i < numDays; i++) {
    const dt = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i, 12);
    const m = getDayMetrics(dt, location, dailyData);
    if (m.fasting.isFastingDay) fastingDays++;
    if ([13, 14, 15].includes(m.fasting.hijri.day) && !m.fasting.forbidden) whiteDays++;
    totalFastMins += m.fastMins;
    tasksTotal += m.tasksTotal;
    tasksDone += m.tasksDone;
    quranDone += m.quranDone;
    checklistDone += m.checklistDone;
    daily.push(m);
  }
  return {
    numDays,
    fastingDays,
    whiteDays,
    avgFastMins: Math.round(totalFastMins / numDays),
    tasksTotal,
    tasksDone,
    quranDone,
    checklistDone,
    daily
  };
}

export function compareWeeks(startA, startB, location = 'riyadh', dailyData = {}) {
  const a = getRangeMetrics(startA, 7, location, dailyData);
  const b = getRangeMetrics(startB, 7, location, dailyData);
  return {
    a,
    b,
    deltas: {
      fastingDays: b.fastingDays - a.fastingDays,
      avgFastMins: b.avgFastMins - a.avgFastMins,
      tasksDone: b.tasksDone - a.tasksDone,
      quranDone: b.quranDone - a.quranDone
    }
  };
}

export function compareMonths(yearA, monthA, yearB, monthB, location = 'riyadh', dailyData = {}) {
  const daysA = new Date(yearA, monthA + 1, 0).getDate();
  const daysB = new Date(yearB, monthB + 1, 0).getDate();
  const a = getRangeMetrics(new Date(yearA, monthA, 1, 12), daysA, location, dailyData);
  const b = getRangeMetrics(new Date(yearB, monthB, 1, 12), daysB, location, dailyData);
  return {
    a,
    b,
    deltas: {
      fastingDays: b.fastingDays - a.fastingDays,
      whiteDays: b.whiteDays - a.whiteDays,
      avgFastMins: b.avgFastMins - a.avgFastMins,
      tasksDone: b.tasksDone - a.tasksDone,
      quranDone: b.quranDone - a.quranDone
    }
  };
}

export function compareYears(yearA, yearB, location = 'riyadh', dailyData = {}) {
  const summarizeYear = y => {
    const months = [];
    let fastingDays = 0, whiteDays = 0, tasksDone = 0, quranDone = 0;
    for (let m = 0; m < 12; m++) {
      const days = new Date(y, m + 1, 0).getDate();
      const rm = getRangeMetrics(new Date(y, m, 1, 12), days, location, dailyData);
      fastingDays += rm.fastingDays;
      whiteDays += rm.whiteDays;
      tasksDone += rm.tasksDone;
      quranDone += rm.quranDone;
      months.push({ month: m + 1, fastingDays: rm.fastingDays, whiteDays: rm.whiteDays, avgFastMins: rm.avgFastMins, tasksDone: rm.tasksDone });
    }
    return { year: y, fastingDays, whiteDays, tasksDone, quranDone, months };
  };
  const a = summarizeYear(yearA);
  const b = summarizeYear(yearB);
  return {
    a,
    b,
    deltas: {
      fastingDays: b.fastingDays - a.fastingDays,
      whiteDays: b.whiteDays - a.whiteDays,
      tasksDone: b.tasksDone - a.tasksDone,
      quranDone: b.quranDone - a.quranDone
    }
  };
}
