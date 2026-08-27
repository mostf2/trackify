import { makeRng } from '../utils/rng';
import { addDays, startOfDay, toISODate } from '../utils/dates';

// ══════════════════════════════════════════════
//  STATIC REFERENCE DATA
// ══════════════════════════════════════════════
export const CATEGORIES = [
  { id: 1, name: 'طعام',      nameEn: 'Food',          color: '#ffab00', icon: 'food' },
  { id: 2, name: 'مواصلات',   nameEn: 'Transport',     color: '#00e5ff', icon: 'transport' },
  { id: 3, name: 'ترفيه',     nameEn: 'Entertainment', color: '#d500f9', icon: 'fun' },
  { id: 4, name: 'تسوق',      nameEn: 'Shopping',      color: '#3d5afe', icon: 'shopping' },
  { id: 5, name: 'صحة',       nameEn: 'Health',        color: '#00bfa5', icon: 'health' },
  { id: 6, name: 'تعليم',     nameEn: 'Education',     color: '#40c4ff', icon: 'education' },
  { id: 7, name: 'فواتير',    nameEn: 'Bills',         color: '#ff1744', icon: 'bills' },
  { id: 8, name: 'أخرى',      nameEn: 'Other',         color: '#78909c', icon: 'other' },
  { id: 9, name: 'دخل',       nameEn: 'Income',        color: '#64dd17', icon: 'income', isIncome: true },
];

export const ACCOUNTS_SEED = [
  { id: 1, name: 'النقد',            type: 'cash',    color: '#00e676', opening: 900 },
  { id: 2, name: 'CIH Bank',         type: 'bank',    color: '#00d4ff', opening: 3800, isDefault: true },
  { id: 3, name: 'Attijariwafa',     type: 'bank',    color: '#ffab00', opening: 6200 },
  { id: 4, name: 'بطاقة Visa',       type: 'card',    color: '#b388ff', opening: 1200 },
  { id: 5, name: 'صندوق التوفير',    type: 'savings', color: '#ff1744', opening: 21000 },
];

const EXPENSE_POOL = {
  1: { descs: ['قهوة صباحية', 'غداء عمل', 'عشاء عائلي', 'بقالة أسبوعية', 'وجبة سريعة', 'خضروات وفواكه', 'مخبزة'], min: 20, max: 130, weight: 3.6 },
  2: { descs: ['وقود سيارة', 'تاكسي', 'تذكرة حافلة', 'صيانة السيارة', 'موقف السيارات'], min: 20, max: 160, weight: 1.9 },
  3: { descs: ['تذكرة سينما', 'حفلة موسيقية', 'لعبة فيديو', 'خروجة نهاية الأسبوع', 'مقهى مع أصدقاء'], min: 40, max: 190, weight: 0.9 },
  4: { descs: ['ملابس جديدة', 'أحذية', 'إلكترونيات', 'هدية عيد ميلاد', 'مستلزمات منزلية'], min: 100, max: 520, weight: 0.35 },
  5: { descs: ['زيارة طبيب', 'صيدلية', 'تأمين صحي', 'اشتراك نادي رياضي'], min: 60, max: 320, weight: 0.3 },
  6: { descs: ['دورة تدريبية أونلاين', 'كتب دراسية', 'اشتراك تعليمي'], min: 80, max: 260, weight: 0.18 },
  8: { descs: ['مصاريف متفرقة', 'تبرع خيري', 'رسوم بنكية'], min: 30, max: 150, weight: 0.4 },
};

const INCOME_DESCS = ['عمل حر (فريلانس)', 'مكافأة أداء', 'أرباح استثمار', 'هدية نقدية', 'استرداد مبلغ'];

// ══════════════════════════════════════════════
//  TRANSACTION GENERATION
//  ~13 months of daily activity ending "today"
// ══════════════════════════════════════════════
function generateTransactions(today, rng) {
  const start = addDays(startOfDay(today), -396); // ~13 months back
  const end = startOfDay(today);
  const tx = [];
  let id = 1;

  const push = (date, type, amount, categoryId, accountId, description, tags = []) => {
    tx.push({
      id: id++,
      date: new Date(date),
      type,
      amount: Math.round(amount * 10) / 10,
      categoryId,
      accountId,
      description,
      tags,
    });
  };

  const expenseCatIds = Object.keys(EXPENSE_POOL).map(Number);
  const expenseWeights = expenseCatIds.map((id2) => EXPENSE_POOL[id2].weight);
  const totalWeight = expenseWeights.reduce((a, b) => a + b, 0);
  const pickCategory = () => {
    let r = rng.next() * totalWeight;
    for (let i = 0; i < expenseCatIds.length; i++) {
      r -= expenseWeights[i];
      if (r <= 0) return expenseCatIds[i];
    }
    return expenseCatIds[0];
  };

  const pickAccount = (bias) => {
    // bias toward cash for daily spend, card lightly, bank for bills
    const r = rng.next();
    if (bias === 'daily') return r < 0.58 ? 1 : r < 0.78 ? 4 : 2;
    if (bias === 'bill') return r < 0.75 ? 2 : 3;
    return r < 0.5 ? 2 : 3;
  };

  let cursor = new Date(start);
  while (cursor <= end) {
    const day = cursor.getDate();
    const isFirstDayInRange = cursor.getTime() === start.getTime();

    // ── Monthly salary (day 1) ──
    if (day === 1 || (isFirstDayInRange && day <= 3)) {
      const salary = rng.range(7100, 8400);
      push(cursor, 'income', salary, 9, 2, 'راتب شهري', ['#دخل']);
    }
    // ── Rent (day 2) ──
    if (day === 2) {
      push(cursor, 'expense', rng.range(3200, 3400), 7, 2, 'إيجار الشقة', ['#فواتير', '#ضروري']);
    }
    // ── Electricity (day 6-8) ──
    if (day === 7) {
      push(cursor, 'expense', rng.range(200, 380), 7, 2, 'فاتورة الكهرباء', ['#فواتير']);
    }
    // ── Water (day 9) ──
    if (day === 9) {
      push(cursor, 'expense', rng.range(80, 150), 7, 2, 'فاتورة الماء', ['#فواتير']);
    }
    // ── Internet (day 10) ──
    if (day === 10) {
      push(cursor, 'expense', 199, 7, 2, 'اشتراك إنترنت', ['#فواتير']);
    }
    // ── Phone (day 12) ──
    if (day === 12) {
      push(cursor, 'expense', rng.range(100, 160), 7, 4, 'فاتورة الهاتف', ['#فواتير']);
    }
    // ── Subscriptions ──
    if (day === 5) push(cursor, 'expense', 99, 3, 4, 'اشتراك Netflix', ['#ترفيه']);
    if (day === 8) push(cursor, 'expense', 220, 6, 4, 'Adobe Creative Cloud', ['#تعليم']);
    if (day === 15) push(cursor, 'expense', 49, 3, 4, 'اشتراك Spotify', ['#ترفيه']);

    // ── Secondary / freelance income, more common mid-to-late month ──
    const midLate = day >= 13 && day <= 27;
    if (rng.chance(midLate ? 0.075 : 0.02)) {
      const acc = rng.chance(0.5) ? 1 : 2;
      push(cursor, 'income', rng.range(350, 1900), 9, acc, rng.pick(INCOME_DESCS), ['#دخل', '#عمل']);
    }

    // ── Daily small expenses (0-2 per day) ──
    const dailyCount = rng.chance(0.22) ? 0 : rng.chance(0.68) ? 1 : 2;
    for (let k = 0; k < dailyCount; k++) {
      const catId = pickCategory();
      const pool = EXPENSE_POOL[catId];
      const amt = rng.range(pool.min, pool.max);
      const acc = pickAccount('daily');
      push(cursor, 'expense', amt, catId, acc, rng.pick(pool.descs));
    }

    // ── Occasional bigger ticket item ──
    if (rng.chance(0.018)) {
      const catId = rng.pick([4, 5, 6]);
      const pool = EXPENSE_POOL[catId];
      push(cursor, 'expense', rng.range(pool.max * 0.7, pool.max * 1.3), catId, pickAccount('big'), rng.pick(pool.descs));
    }

    cursor = addDays(cursor, 1);
  }

  tx.sort((a, b) => b.date - a.date);
  return tx;
}

// ══════════════════════════════════════════════
//  DERIVE ACCOUNT BALANCES FROM TRANSACTIONS + TRANSFERS
//  (transactions drive P&L; transfers only move balance
//  between the user's own accounts, no P&L effect)
// ══════════════════════════════════════════════
function deriveAccounts(transactions, transfers = []) {
  const map = new Map(ACCOUNTS_SEED.map((a) => [a.id, { ...a, balance: a.opening, totalIncome: 0, totalExpense: 0, txCount: 0 }]));
  for (const tx of transactions) {
    const acc = map.get(tx.accountId);
    if (!acc) continue;
    acc.txCount++;
    if (tx.type === 'income') { acc.balance += tx.amount; acc.totalIncome += tx.amount; }
    else { acc.balance -= tx.amount; acc.totalExpense += tx.amount; }
  }
  for (const tr of transfers) {
    const from = map.get(tr.fromAccountId);
    const to = map.get(tr.toAccountId);
    if (from) from.balance -= tr.amount;
    if (to) to.balance += tr.amount;
  }
  return Array.from(map.values()).map((a) => ({ ...a, balance: Math.round(a.balance) }));
}

// ══════════════════════════════════════════════
//  SUBSCRIPTIONS / RECURRING BILLS
// ══════════════════════════════════════════════
function generateSubscriptions(today) {
  const defs = [
    { description: 'Netflix', amount: 99, day: 5, color: '#ff3d5a', categoryId: 3 },
    { description: 'Spotify', amount: 49, day: 15, color: '#00e676', categoryId: 3 },
    { description: 'فاتورة الكهرباء', amount: 350, day: 7, color: '#ffc107', categoryId: 7 },
    { description: 'إيجار الشقة', amount: 3500, day: 2, color: '#00d4ff', categoryId: 7 },
    { description: 'اشتراك إنترنت', amount: 199, day: 10, color: '#b388ff', categoryId: 7 },
    { description: 'Adobe Creative Cloud', amount: 220, day: 8, color: '#ff6d00', categoryId: 6 },
  ];
  return defs.map((d, i) => {
    let next = new Date(today.getFullYear(), today.getMonth(), d.day);
    if (next < today) next = new Date(today.getFullYear(), today.getMonth() + 1, d.day);
    const daysLeft = Math.round((next - today) / 86400000);
    return { id: i + 1, ...d, frequency: 'monthly', active: true, daysLeft, nextDate: next };
  });
}

// ══════════════════════════════════════════════
//  FINANCIAL GOALS
// ══════════════════════════════════════════════
function generateGoals(today) {
  return [
    { id: 1, name: 'صندوق الطوارئ', categoryLabel: 'أمان مالي', current: 14200, target: 25000, color: '#00e676', deadline: new Date(today.getFullYear(), today.getMonth() + 4, 1) },
    { id: 2, name: 'سيارة جديدة', categoryLabel: 'اقتناء', current: 38500, target: 90000, color: '#00d4ff', deadline: new Date(today.getFullYear() + 1, 5, 1) },
    { id: 3, name: 'رحلة عائلية', categoryLabel: 'سفر', current: 4300, target: 12000, color: '#ffab00', deadline: new Date(today.getFullYear(), today.getMonth() + 2, 15) },
  ];
}

// ══════════════════════════════════════════════
//  MONTHLY BUDGET ALLOCATIONS (sums to the default
//  "budget ceiling" the advanced chart references)
// ══════════════════════════════════════════════
function generateBudgets() {
  return [
    { categoryId: 7, amount: 4200 },
    { categoryId: 1, amount: 2000 },
    { categoryId: 2, amount: 900 },
    { categoryId: 4, amount: 900 },
    { categoryId: 5, amount: 600 },
    { categoryId: 3, amount: 500 },
    { categoryId: 6, amount: 400 },
  ];
}

// ══════════════════════════════════════════════
//  TRANSFERS (between own accounts)
//  Includes systematic monthly transfers that keep
//  the Card and Savings accounts realistic:
//   - CIH → Card: pays off exactly what the card spent
//     that month (how most people actually use a card)
//   - CIH → Savings: a small automatic monthly deposit
//  ...plus a handful of one-off manual transfers.
// ══════════════════════════════════════════════
function generateTransfers(today, rng, transactions) {
  const out = [];
  let id = 1;

  // group card (account 4) and cash (account 1) expense by year-month
  const cardByMonth = new Map();
  const cashByMonth = new Map();
  transactions.forEach((t) => {
    if (t.type !== 'expense') return;
    const key = `${t.date.getFullYear()}-${t.date.getMonth()}`;
    if (t.accountId === 4) cardByMonth.set(key, (cardByMonth.get(key) || 0) + t.amount);
    if (t.accountId === 1) cashByMonth.set(key, (cashByMonth.get(key) || 0) + t.amount);
  });

  const start = addDays(startOfDay(today), -396);
  let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  while (cursor <= today) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}`;

    const atmDate = new Date(cursor.getFullYear(), cursor.getMonth(), 3);
    const cashSpend = cashByMonth.get(key) || 0;
    if (cashSpend > 0 && atmDate <= today) {
      out.push({
        id: id++, date: atmDate, fromAccountId: 2, toAccountId: 1,
        amount: Math.round(cashSpend * 1.05), note: 'سحب نقدي من الصراف الآلي',
      });
    }

    const cardSpend = cardByMonth.get(key) || 0;
    const payoffDate = new Date(cursor.getFullYear(), cursor.getMonth(), 27);
    if (cardSpend > 0 && payoffDate <= today) {
      out.push({
        id: id++, date: payoffDate, fromAccountId: 2, toAccountId: 4,
        amount: Math.round(cardSpend), note: 'سداد بطاقة الائتمان الشهري',
      });
    }
    const savingsDate = new Date(cursor.getFullYear(), cursor.getMonth(), 28);
    if (savingsDate <= today) {
      out.push({
        id: id++, date: savingsDate, fromAccountId: 2, toAccountId: 5,
        amount: Math.round(rng.range(500, 1100)), note: 'تحويل ادخار شهري تلقائي',
      });
    }
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  }

  // a few one-off manual transfers for narrative variety
  for (let i = 0; i < 4; i++) {
    const date = addDays(today, -rng.int(5, 250));
    out.push({
      id: id++,
      date,
      fromAccountId: rng.pick([2, 3]),
      toAccountId: rng.pick([1, 5]),
      amount: Math.round(rng.range(300, 1800)),
      note: rng.pick(['دعم مصاريف', 'تجميع للسفر', 'تحويل احتياطي']),
    });
  }

  return out.sort((a, b) => b.date - a.date);
}

// ══════════════════════════════════════════════
//  AUDIT LOG — derived from the most recent activity
// ══════════════════════════════════════════════
function generateAudit(transactions, goals) {
  const rows = [];
  let id = 1;
  transactions.slice(0, 30).forEach((tx) => {
    rows.push({
      id: id++,
      date: tx.date,
      action: tx.type === 'income' ? 'expense.create' : 'expense.create',
      actionLabel: tx.type === 'income' ? 'إضافة دخل' : 'إضافة مصروف',
      cls: 'create',
      entity: 'transaction',
      detail: `${tx.description} — ${tx.amount.toLocaleString()} MAD`,
    });
  });
  goals.forEach((g) => {
    rows.push({
      id: id++,
      date: addDays(g.deadline, -120),
      action: 'goal.create',
      actionLabel: 'إنشاء هدف',
      cls: 'create',
      entity: 'goal',
      detail: `${g.name} — الهدف ${g.target.toLocaleString()} MAD`,
    });
  });
  return rows.sort((a, b) => b.date - a.date).slice(0, 40);
}

// ══════════════════════════════════════════════
//  PUBLIC ENTRY POINT
// ══════════════════════════════════════════════
export function generateSeedData(today = new Date()) {
  const rng = makeRng(20260826);
  const transactions = generateTransactions(today, rng);
  const transfers = generateTransfers(today, rng, transactions);
  const accounts = deriveAccounts(transactions, transfers);
  const subscriptions = generateSubscriptions(today);
  const goals = generateGoals(today);
  const budgets = generateBudgets();
  const auditLog = generateAudit(transactions, goals);

  const earliestDate = transactions.reduce(
    (min, t) => (t.date < min ? t.date : min),
    startOfDay(today)
  );

  return {
    categories: CATEGORIES,
    accounts,
    transactions,
    subscriptions,
    goals,
    budgets,
    transfers,
    auditLog,
    earliestDate,
  };
}
