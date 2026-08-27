// ══════════════════════════════════════════════
//  DATE / PERIOD HELPERS — Arabic-first
// ══════════════════════════════════════════════

export const MN_FULL = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
export const MN_SHORT = ['ينا','فبر','مار','أبر','ماي','يون','يول','أغس','سبت','أكت','نوف','ديس'];
export const WD_FULL = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
export const WD_SHORT = ['أحد','اثن','ثلا','أرب','خمي','جمع','سبت'];

export function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseISODate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function addMonths(d, n) {
  const r = new Date(d);
  r.setMonth(r.getMonth() + n);
  return r;
}

export function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function endOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

export function startOfWeek(d) {
  // Saturday-start week (common Arabic/Moroccan convention: Sat-Sun-Mon...)
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = (day + 1) % 7; // days since Saturday
  return addDays(startOfDay(d), -diff);
}

export function startOfYear(d) {
  return new Date(d.getFullYear(), 0, 1);
}

export function daysBetween(a, b) {
  return Math.round((startOfDay(b) - startOfDay(a)) / 86400000);
}

export function formatDayLabel(d) {
  return `${d.getDate()} ${MN_SHORT[d.getMonth()]}`;
}

export function formatDayLabelFull(d) {
  return `${d.getDate()} ${MN_FULL[d.getMonth()]}`;
}

export function formatMonthLabel(d) {
  return `${MN_FULL[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatMonthShort(d) {
  return `${MN_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatWeekLabel(d) {
  const end = addDays(d, 6);
  return `${d.getDate()} - ${end.getDate()} ${MN_SHORT[end.getMonth()]}`;
}

export function formatDateTime(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// ── RANGE WINDOWS (relative to an anchor "end" date) ──
export const RANGE_DEFS = {
  '7d':  { label: '7 أيام',      days: 7 },
  '30d': { label: '30 يوم',      days: 30 },
  '3m':  { label: '3 أشهر',      days: 91 },
  '6m':  { label: '6 أشهر',      days: 182 },
  '1y':  { label: 'سنة كاملة',   days: 365 },
  'all': { label: 'كل السجل',    days: null },
};

export const GRANULARITY_DEFS = {
  day:   { label: 'يومي' },
  week:  { label: 'أسبوعي' },
  month: { label: 'شهري' },
  year:  { label: 'سنوي' },
};

export function getRangeStart(anchor, rangeKey, earliestAvailable) {
  const def = RANGE_DEFS[rangeKey] || RANGE_DEFS['30d'];
  if (def.days == null) return startOfDay(earliestAvailable || anchor);
  const start = addDays(startOfDay(anchor), -(def.days - 1));
  if (earliestAvailable && start < earliestAvailable) return startOfDay(earliestAvailable);
  return start;
}

// ── Build the last N month options for the header period selector ──
export function buildMonthOptions(count = 12, today = new Date()) {
  const opts = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    opts.push({
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: `${MN_SHORT[d.getMonth()]} ${d.getFullYear()}`,
      fullLabel: formatMonthLabel(d),
      start: startOfMonth(d),
      end: i === 0 ? startOfDay(today) : endOfMonth(d),
    });
  }
  return opts;
}
