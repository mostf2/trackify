import {
  addDays, addMonths, startOfDay, startOfWeek, startOfMonth, startOfYear,
  formatDayLabel, formatWeekLabel, formatMonthShort, toISODate,
} from './dates';

// ══════════════════════════════════════════════
//  Bucket raw transactions into time-series points
//  for the AdvancedFlowChart, at a given granularity,
//  across [start, end], carrying a running cumulative
//  balance that starts from `openingBalance`.
// ══════════════════════════════════════════════
export function bucketTransactions(transactions, { start, end, granularity, openingBalance = 0 }) {
  const bucketKeyFns = {
    day: (d) => startOfDay(d),
    week: (d) => startOfWeek(d),
    month: (d) => startOfMonth(d),
    year: (d) => startOfYear(d),
  };
  const stepFns = {
    day: (d) => addDays(d, 1),
    week: (d) => addDays(d, 7),
    month: (d) => addMonths(d, 1),
    year: (d) => addMonths(d, 12),
  };
  const labelFns = {
    day: formatDayLabel,
    week: formatWeekLabel,
    month: formatMonthShort,
    year: (d) => String(d.getFullYear()),
  };

  const keyFn = bucketKeyFns[granularity] || bucketKeyFns.day;
  const stepFn = stepFns[granularity] || stepFns.day;
  const labelFn = labelFns[granularity] || labelFns.day;

  const firstBucket = keyFn(start);
  const lastBucket = keyFn(end);

  // pre-build ordered bucket slots
  const slots = [];
  const slotIndex = new Map();
  let cursor = firstBucket;
  let guard = 0;
  while (cursor <= lastBucket && guard < 4000) {
    const key = toISODate(cursor);
    slotIndex.set(key, slots.length);
    slots.push({
      key,
      date: new Date(cursor),
      label: labelFn(cursor),
      income: 0,
      expenses: 0,
    });
    cursor = stepFn(cursor);
    guard++;
  }

  // opening balance accrued strictly before `start`
  let runningBefore = openingBalance;
  for (const tx of transactions) {
    const txDate = startOfDay(tx.date);
    if (txDate < start) {
      runningBefore += tx.type === 'income' ? tx.amount : -tx.amount;
      continue;
    }
    if (txDate > end) continue;
    const key = toISODate(keyFn(txDate));
    const idx = slotIndex.get(key);
    if (idx == null) continue;
    if (tx.type === 'income') slots[idx].income += tx.amount;
    else slots[idx].expenses += tx.amount;
  }

  let running = runningBefore;
  const today = startOfDay(new Date());
  return slots.map((s) => {
    const netFlow = s.income - s.expenses;
    running += netFlow;
    return {
      ...s,
      netFlow,
      cumulative: Math.round(running * 100) / 100,
      income: Math.round(s.income * 100) / 100,
      expenses: Math.round(s.expenses * 100) / 100,
      isFuture: s.date > today,
    };
  });
}

// ══════════════════════════════════════════════
//  Simple linear-regression trend projection,
//  used for the "AI predictions" dashed continuation.
// ══════════════════════════════════════════════
export function linearTrend(values) {
  const n = values.length;
  if (n < 2) return { slope: 0, intercept: values[0] || 0 };
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (let i = 0; i < n; i++) {
    sumX += i; sumY += values[i]; sumXY += i * values[i]; sumXX += i * i;
  }
  const denom = n * sumXX - sumX * sumX;
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export function projectSeries(points, key, count, { sampleSize = 10, minZero = false } = {}) {
  const sample = points.slice(-sampleSize).map((p) => p[key]);
  const { slope, intercept } = linearTrend(sample);
  const baseIdx = sample.length - 1;
  const lastActual = points[points.length - 1][key];
  const out = [];
  for (let i = 1; i <= count; i++) {
    let v = intercept + slope * (baseIdx + i);
    // gentle damping so long horizons don't explode linearly forever
    const damp = 1 / (1 + i * 0.08);
    v = lastActual + (v - (intercept + slope * baseIdx)) * damp;
    if (minZero) v = Math.max(0, v);
    out.push(Math.round(v * 100) / 100);
  }
  return out;
}

export function average(arr) {
  if (!arr.length) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

// Build N future bucket slots continuing on from the last real point,
// used to host the dashed "AI prediction" segment.
export function extendBucketDates(lastDate, granularity, count) {
  const stepFns = {
    day: (d) => addDays(d, 1),
    week: (d) => addDays(d, 7),
    month: (d) => addMonths(d, 1),
    year: (d) => addMonths(d, 12),
  };
  const labelFns = {
    day: formatDayLabel,
    week: formatWeekLabel,
    month: formatMonthShort,
    year: (d) => String(d.getFullYear()),
  };
  const stepFn = stepFns[granularity] || stepFns.day;
  const labelFn = labelFns[granularity] || labelFns.day;
  const out = [];
  let cursor = stepFn(new Date(lastDate));
  for (let i = 0; i < count; i++) {
    out.push({ key: toISODate(cursor), date: new Date(cursor), label: labelFn(cursor) });
    cursor = stepFn(cursor);
  }
  return out;
}
