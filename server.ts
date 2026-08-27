import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ───────────────────────────────────────────────
// DATA STORE & INITIAL SEEDING (matching MySQL schema)
// ───────────────────────────────────────────────
const DEMO_USER_ID = 1;

interface UserSettings {
  id: number;
  username: string;
  full_name: string;
  email: string;
  currency: string;
  locale: string;
  timezone: string;
  monthly_budget: number;
}

let userSettings: UserSettings = {
  id: DEMO_USER_ID,
  username: 'demo',
  full_name: 'مستخدم تجريبي',
  email: 'demo@trackflow.ma',
  currency: 'MAD',
  locale: 'ar-MA',
  timezone: 'Africa/Casablanca',
  monthly_budget: 5000.0,
};

interface Category {
  id: number;
  user_id: number | null;
  name_ar: string;
  name_en: string;
  color_hex: string;
  sort_order: number;
  is_system: number;
  is_active: number;
  icon_svg?: string;
  created_at: string;
}

let categories: Category[] = [
  { id: 1, user_id: null, name_ar: 'طعام', name_en: 'Food', color_hex: '#ffab00', sort_order: 1, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 2, user_id: null, name_ar: 'مواصلات', name_en: 'Transport', color_hex: '#00e5ff', sort_order: 2, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 3, user_id: null, name_ar: 'ترفيه', name_en: 'Entertainment', color_hex: '#d500f9', sort_order: 3, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 4, user_id: null, name_ar: 'تسوق', name_en: 'Shopping', color_hex: '#3d5afe', sort_order: 4, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 5, user_id: null, name_ar: 'صحة', name_en: 'Health', color_hex: '#00e676', sort_order: 5, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 6, user_id: null, name_ar: 'تعليم', name_en: 'Education', color_hex: '#40c4ff', sort_order: 6, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 7, user_id: null, name_ar: 'فواتير', name_en: 'Bills', color_hex: '#ff1744', sort_order: 7, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 8, user_id: null, name_ar: 'أخرى', name_en: 'Other', color_hex: '#78909c', sort_order: 8, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
  { id: 9, user_id: null, name_ar: 'دخل', name_en: 'Income', color_hex: '#64dd17', sort_order: 9, is_system: 1, is_active: 1, created_at: new Date().toISOString() },
];

interface Account {
  id: number;
  user_id: number;
  name: string;
  type: string;
  balance: number;
  currency: string;
  color_hex: string;
  is_default: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

let accounts: Account[] = [
  { id: 1, user_id: DEMO_USER_ID, name: 'النقد', type: 'cash', balance: 2500.0, currency: 'MAD', color_hex: '#00e676', is_default: 1, is_active: 1, created_at: '2026-01-01 00:00:00', updated_at: '2026-01-01 00:00:00' },
  { id: 2, user_id: DEMO_USER_ID, name: 'CIH Bank', type: 'bank', balance: 18000.0, currency: 'MAD', color_hex: '#00e5ff', is_default: 0, is_active: 1, created_at: '2026-01-01 00:00:00', updated_at: '2026-01-01 00:00:00' },
  { id: 3, user_id: DEMO_USER_ID, name: 'Attijariwafa', type: 'bank', balance: 9500.0, currency: 'MAD', color_hex: '#ffab00', is_default: 0, is_active: 1, created_at: '2026-01-01 00:00:00', updated_at: '2026-01-01 00:00:00' },
  { id: 4, user_id: DEMO_USER_ID, name: 'بطاقة Visa', type: 'card', balance: 5000.0, currency: 'MAD', color_hex: '#d500f9', is_default: 0, is_active: 1, created_at: '2026-01-01 00:00:00', updated_at: '2026-01-01 00:00:00' },
  { id: 5, user_id: DEMO_USER_ID, name: 'صندوق التوفير', type: 'savings', balance: 30000.0, currency: 'MAD', color_hex: '#ff1744', is_default: 0, is_active: 1, created_at: '2026-01-01 00:00:00', updated_at: '2026-01-01 00:00:00' },
];

interface Expense {
  id: number;
  uuid: string;
  user_id: number;
  account_id: number | null;
  category_id: number;
  tx_type: 'expense' | 'income';
  description: string;
  amount: number;
  currency: string;
  expense_date: string;
  expense_time?: string;
  payment_method: string;
  notes?: string | null;
  is_recurring: number;
  tags?: string[] | null;
  is_deleted: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

const now = new Date();
const currentYr = now.getFullYear();
const currentMo = String(now.getMonth() + 1).padStart(2, '0');

let expenses: Expense[] = [
  { id: 1, uuid: 'exp-1', user_id: 1, account_id: 1, category_id: 1, tx_type: 'expense', description: 'قهوة الصباح', amount: 35.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-01`, payment_method: 'cash', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-01 08:30:00`, updated_at: `${currentYr}-${currentMo}-01 08:30:00` },
  { id: 2, uuid: 'exp-2', user_id: 1, account_id: 2, category_id: 1, tx_type: 'expense', description: 'غداء مطعم', amount: 120.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-01`, payment_method: 'card', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-01 13:15:00`, updated_at: `${currentYr}-${currentMo}-01 13:15:00` },
  { id: 3, uuid: 'exp-3', user_id: 1, account_id: 2, category_id: 2, tx_type: 'expense', description: 'وقود السيارة', amount: 280.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-02`, payment_method: 'card', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-02 09:00:00`, updated_at: `${currentYr}-${currentMo}-02 09:00:00` },
  { id: 4, uuid: 'exp-4', user_id: 1, account_id: 4, category_id: 3, tx_type: 'expense', description: 'اشتراك نتفليكس', amount: 99.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-02`, payment_method: 'card', is_recurring: 1, is_deleted: 0, created_at: `${currentYr}-${currentMo}-02 10:00:00`, updated_at: `${currentYr}-${currentMo}-02 10:00:00` },
  { id: 5, uuid: 'exp-5', user_id: 1, account_id: 1, category_id: 1, tx_type: 'expense', description: 'بقالة أسبوعية', amount: 450.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-03`, payment_method: 'cash', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-03 16:30:00`, updated_at: `${currentYr}-${currentMo}-03 16:30:00` },
  { id: 6, uuid: 'exp-6', user_id: 1, account_id: 2, category_id: 7, tx_type: 'expense', description: 'فاتورة الكهرباء', amount: 320.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-03`, payment_method: 'transfer', is_recurring: 1, is_deleted: 0, created_at: `${currentYr}-${currentMo}-03 11:00:00`, updated_at: `${currentYr}-${currentMo}-03 11:00:00` },
  { id: 7, uuid: 'exp-7', user_id: 1, account_id: 4, category_id: 2, tx_type: 'expense', description: 'أوبر', amount: 45.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-04`, payment_method: 'card', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-04 18:20:00`, updated_at: `${currentYr}-${currentMo}-04 18:20:00` },
  { id: 8, uuid: 'exp-8', user_id: 1, account_id: 1, category_id: 5, tx_type: 'expense', description: 'دواء من الصيدلية', amount: 85.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-04`, payment_method: 'cash', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-04 19:40:00`, updated_at: `${currentYr}-${currentMo}-04 19:40:00` },
  { id: 9, uuid: 'exp-9', user_id: 1, account_id: 4, category_id: 4, tx_type: 'expense', description: 'ملابس', amount: 350.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-05`, payment_method: 'card', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-05 14:00:00`, updated_at: `${currentYr}-${currentMo}-05 14:00:00` },
  { id: 10, uuid: 'exp-10', user_id: 1, account_id: 1, category_id: 1, tx_type: 'expense', description: 'عشاء خارجي', amount: 180.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-05`, payment_method: 'cash', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-05 21:00:00`, updated_at: `${currentYr}-${currentMo}-05 21:00:00` },
  { id: 11, uuid: 'exp-11', user_id: 1, account_id: 2, category_id: 9, tx_type: 'income', description: 'راتب شهري', amount: 8500.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-01`, payment_method: 'transfer', is_recurring: 1, is_deleted: 0, created_at: `${currentYr}-${currentMo}-01 06:00:00`, updated_at: `${currentYr}-${currentMo}-01 06:00:00` },
  { id: 12, uuid: 'exp-12', user_id: 1, account_id: 2, category_id: 9, tx_type: 'income', description: 'عمل حر (فريلانس)', amount: 1400.0, currency: 'MAD', expense_date: `${currentYr}-${currentMo}-12`, payment_method: 'transfer', is_recurring: 0, is_deleted: 0, created_at: `${currentYr}-${currentMo}-12 10:00:00`, updated_at: `${currentYr}-${currentMo}-12 10:00:00` },
];

interface Budget {
  id: number;
  user_id: number;
  category_id: number;
  amount: number;
  period_type: string;
  period_year: number;
  period_month: number;
  alert_pct: number;
  is_active: number;
}

let budgets: Budget[] = [
  { id: 1, user_id: 1, category_id: 1, amount: 1200.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 80, is_active: 1 },
  { id: 2, user_id: 1, category_id: 2, amount: 600.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 80, is_active: 1 },
  { id: 3, user_id: 1, category_id: 3, amount: 400.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 75, is_active: 1 },
  { id: 4, user_id: 1, category_id: 4, amount: 800.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 80, is_active: 1 },
  { id: 5, user_id: 1, category_id: 5, amount: 300.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 85, is_active: 1 },
  { id: 6, user_id: 1, category_id: 6, amount: 300.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 85, is_active: 1 },
  { id: 7, user_id: 1, category_id: 7, amount: 900.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 90, is_active: 1 },
  { id: 8, user_id: 1, category_id: 8, amount: 500.0, period_type: 'monthly', period_year: currentYr, period_month: Number(currentMo), alert_pct: 80, is_active: 1 },
];

interface RecurringRule {
  id: number;
  user_id: number;
  category_id: number;
  description: string;
  amount: number;
  frequency: string;
  day_of_month: number | null;
  day_of_week: number | null;
  next_due: string;
  color_hex: string;
  is_active: number;
  last_run: string | null;
  created_at: string;
}

let recurringRules: RecurringRule[] = [
  { id: 1, user_id: 1, category_id: 3, description: 'Netflix', amount: 99.0, frequency: 'monthly', day_of_month: 5, day_of_week: null, next_due: `${currentYr}-${currentMo}-05`, color_hex: '#ff3d5a', is_active: 1, last_run: null, created_at: new Date().toISOString() },
  { id: 2, user_id: 1, category_id: 3, description: 'Spotify', amount: 49.0, frequency: 'monthly', day_of_month: 10, day_of_week: null, next_due: `${currentYr}-${currentMo}-10`, color_hex: '#00e676', is_active: 1, last_run: null, created_at: new Date().toISOString() },
  { id: 3, user_id: 1, category_id: 7, description: 'فاتورة الكهرباء', amount: 350.0, frequency: 'monthly', day_of_month: 20, day_of_week: null, next_due: `${currentYr}-${currentMo}-20`, color_hex: '#ffc107', is_active: 1, last_run: null, created_at: new Date().toISOString() },
  { id: 4, user_id: 1, category_id: 7, description: 'إيجار الشقة', amount: 3500.0, frequency: 'monthly', day_of_month: 1, day_of_week: null, next_due: `${currentYr}-${currentMo}-01`, color_hex: '#00d4ff', is_active: 1, last_run: null, created_at: new Date().toISOString() },
  { id: 5, user_id: 1, category_id: 7, description: 'اشتراك إنترنت', amount: 199.0, frequency: 'monthly', day_of_month: 15, day_of_week: null, next_due: `${currentYr}-${currentMo}-15`, color_hex: '#b388ff', is_active: 1, last_run: null, created_at: new Date().toISOString() },
  { id: 6, user_id: 1, category_id: 6, description: 'Adobe Creative Cloud', amount: 220.0, frequency: 'monthly', day_of_month: 8, day_of_week: null, next_due: `${currentYr}-${currentMo}-08`, color_hex: '#ff6d00', is_active: 1, last_run: null, created_at: new Date().toISOString() },
];

interface Transfer {
  id: number;
  user_id: number;
  from_account: number;
  to_account: number;
  amount: number;
  transfer_date: string;
  note: string | null;
  is_deleted: number;
  created_at: string;
  deleted_at: string | null;
}

let transfers: Transfer[] = [
  { id: 1, user_id: 1, from_account: 2, to_account: 1, amount: 800.0, transfer_date: `${currentYr}-${currentMo}-03`, note: 'سحب نقدي من الصراف الآلي', is_deleted: 0, created_at: new Date().toISOString(), deleted_at: null },
  { id: 2, user_id: 1, from_account: 2, to_account: 5, amount: 1000.0, transfer_date: `${currentYr}-${currentMo}-05`, note: 'تحويل ادخار شهري تلقائي', is_deleted: 0, created_at: new Date().toISOString(), deleted_at: null },
];

interface FinancialGoal {
  id: number;
  user_id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  frozen_amount: number;
  account_id: number | null;
  color_hex: string;
  emoji: string;
  deadline: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

let financialGoals: FinancialGoal[] = [
  { id: 1, user_id: 1, name: 'صندوق الطوارئ', target_amount: 25000.0, current_amount: 14200.0, frozen_amount: 14200.0, account_id: 5, color_hex: '#00e676', emoji: '🛡️', deadline: `${currentYr}-12-31`, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 2, user_id: 1, name: 'سيارة جديدة', target_amount: 90000.0, current_amount: 38500.0, frozen_amount: 0.0, account_id: 2, color_hex: '#00d4ff', emoji: '🚗', deadline: `${currentYr + 1}-06-30`, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 3, user_id: 1, name: 'رحلة عائلية', target_amount: 12000.0, current_amount: 4300.0, frozen_amount: 0.0, account_id: 3, color_hex: '#ffab00', emoji: '✈️', deadline: `${currentYr}-09-15`, is_active: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

interface AuditLog {
  id: number;
  user_id: number;
  action: string;
  entity_type: string;
  entity_id: number | null;
  old_data?: any;
  new_data?: any;
  ip_address: string | null;
  created_at: string;
}

let auditLogs: AuditLog[] = [];
let autoInc = 1000;

function writeAudit(req: express.Request, action: string, entityType: string, entityId: number | null, newData?: any) {
  const log: AuditLog = {
    id: ++autoInc,
    user_id: DEMO_USER_ID,
    action,
    entity_type: entityType,
    entity_id: entityId,
    new_data: newData ? JSON.stringify(newData) : null,
    ip_address: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    created_at: new Date().toISOString(),
  };
  auditLogs.unshift(log);
}

// ───────────────────────────────────────────────
// API ROUTES (matching router.php and api.php exactly)
// ───────────────────────────────────────────────
const api = express.Router();

// ── ACCOUNTS ──────────────────────────────────
api.get('/accounts', (req, res) => {
  const activeAccounts = accounts.filter((a) => a.is_active === 1);

  // Group transfers
  const trInMap: Record<number, number> = {};
  const trOutMap: Record<number, number> = {};
  transfers.filter((t) => !t.is_deleted).forEach((t) => {
    trInMap[t.to_account] = (trInMap[t.to_account] || 0) + Number(t.amount);
    trOutMap[t.from_account] = (trOutMap[t.from_account] || 0) + Number(t.amount);
  });

  // Group frozen goals
  const frozenMap: Record<number, number> = {};
  financialGoals.filter((g) => g.is_active && g.account_id).forEach((g) => {
    const accId = g.account_id!;
    frozenMap[accId] = (frozenMap[accId] || 0) + Number(g.frozen_amount || 0);
  });

  // Calculate stats for each account
  const rows = activeAccounts.map((a) => {
    const accExpenses = expenses.filter((e) => e.account_id === a.id && !e.is_deleted && e.payment_method !== 'transfer');
    const total_income = accExpenses.filter((e) => e.tx_type === 'income').reduce((s, e) => s + Number(e.amount), 0);
    const total_expense = accExpenses.filter((e) => e.tx_type === 'expense').reduce((s, e) => s + Number(e.amount), 0);
    const tx_count = accExpenses.length;

    const transfers_in = trInMap[a.id] || 0;
    const transfers_out = trOutMap[a.id] || 0;
    const frozen_for_goals = frozenMap[a.id] || 0;

    const real_balance = Math.round((Number(a.balance) + total_income - total_expense + transfers_in - transfers_out) * 100) / 100;
    const safe_to_spend = Math.round((real_balance - frozen_for_goals) * 100) / 100;

    return {
      ...a,
      total_income,
      total_expense,
      tx_count,
      transfers_in,
      transfers_out,
      frozen_for_goals,
      real_balance,
      safe_to_spend,
    };
  });

  res.json({ data: rows, has_transfers_table: true });
});

api.post('/accounts', (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(422).json({ error: 'MISSING_NAME' });

  const newId = ++autoInc;
  const newAccount: Account = {
    id: newId,
    user_id: DEMO_USER_ID,
    name: String(b.name).slice(0, 80),
    type: ['cash', 'bank', 'card', 'savings', 'other'].includes(b.type) ? b.type : 'cash',
    balance: parseFloat(b.balance || 0),
    currency: 'MAD',
    color_hex: b.color_hex || '#00e676',
    is_default: 0,
    is_active: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  accounts.push(newAccount);
  writeAudit(req, 'account.create', 'account', newId, { name: b.name, type: newAccount.type });
  res.status(201).json({ data: newAccount, message: 'ACCOUNT_CREATED' });
});

api.put('/accounts/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const acc = accounts.find((a) => a.id === id && a.user_id === DEMO_USER_ID);
  if (!acc) return res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });

  const b = req.body || {};
  if (b.name !== undefined) acc.name = b.name;
  if (b.type !== undefined) acc.type = b.type;
  if (b.balance !== undefined) acc.balance = parseFloat(b.balance);
  if (b.color_hex !== undefined) acc.color_hex = b.color_hex;
  if (b.is_default) {
    accounts.forEach((a) => { if (a.user_id === DEMO_USER_ID) a.is_default = 0; });
    acc.is_default = 1;
  }
  acc.updated_at = new Date().toISOString();

  writeAudit(req, 'account.update', 'account', id, b);
  res.json({ message: 'ACCOUNT_UPDATED' });
});

api.delete('/accounts/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const acc = accounts.find((a) => a.id === id && a.user_id === DEMO_USER_ID);
  if (acc) {
    acc.is_active = 0;
    acc.updated_at = new Date().toISOString();
  }
  writeAudit(req, 'account.delete', 'account', id, null);
  res.json({ message: 'ACCOUNT_DEACTIVATED' });
});

// ── EXPENSES / TRANSACTIONS ──────────────────
api.get('/expenses', (req, res) => {
  const year = parseInt(req.query.year as string, 10) || now.getFullYear();
  const month = parseInt(req.query.month as string, 10) || (now.getMonth() + 1);
  const cat = req.query.category ? parseInt(req.query.category as string, 10) : null;
  const acc = req.query.account ? parseInt(req.query.account as string, 10) : null;
  const type = ['income', 'expense'].includes(req.query.type as string) ? (req.query.type as string) : null;
  const q = (req.query.q as string || '').trim().toLowerCase();
  const limit = Math.min(parseInt(req.query.limit as string, 10) || 200, 500);

  let filtered = expenses.filter((e) => {
    if (e.user_id !== DEMO_USER_ID || e.is_deleted !== 0) return false;
    const [eY, eM] = e.expense_date.split('-').map(Number);
    if (eY !== year || eM !== month) return false;
    if (cat && e.category_id !== cat) return false;
    if (acc && e.account_id !== acc) return false;
    if (type && e.tx_type !== type) return false;
    if (q) {
      const cObj = categories.find((c) => c.id === e.category_id);
      const inDesc = e.description.toLowerCase().includes(q);
      const inCat = cObj?.name_ar.toLowerCase().includes(q) || cObj?.name_en.toLowerCase().includes(q);
      if (!inDesc && !inCat) return false;
    }
    return true;
  });

  filtered.sort((a, b) => new Date(b.expense_date).getTime() - new Date(a.expense_date).getTime() || b.id - a.id);
  const limited = filtered.slice(0, limit);

  const data = limited.map((e) => {
    const c = categories.find((catItem) => catItem.id === e.category_id);
    const a = accounts.find((accItem) => accItem.id === e.account_id);
    return {
      id: e.id,
      uuid: e.uuid,
      description: e.description,
      amount: e.amount,
      tx_type: e.tx_type,
      expense_date: e.expense_date,
      payment_method: e.payment_method,
      notes: e.notes || null,
      created_at: e.created_at,
      category_id: c?.id || e.category_id,
      category_name: c?.name_ar || '',
      color_hex: c?.color_hex || '#78909c',
      account_id: a?.id || null,
      account_name: a?.name || '',
      account_type: a?.type || 'cash',
      account_color: a?.color_hex || '#00e676',
    };
  });

  res.json({ data, count: filtered.length });
});

api.post('/expenses', (req, res) => {
  const b = req.body || {};
  if (!b.description) return res.status(422).json({ error: 'MISSING:description' });
  if (b.amount === undefined || parseFloat(b.amount) <= 0) return res.status(422).json({ error: 'INVALID_AMOUNT' });
  if (!b.category_id) return res.status(422).json({ error: 'MISSING:category_id' });
  if (!b.expense_date) return res.status(422).json({ error: 'MISSING:expense_date' });

  const amt = parseFloat(b.amount);
  const txType = ['income', 'expense'].includes(b.tx_type) ? b.tx_type : 'expense';
  const newId = ++autoInc;

  const newExp: Expense = {
    id: newId,
    uuid: `exp-${newId}`,
    user_id: DEMO_USER_ID,
    account_id: b.account_id ? parseInt(b.account_id, 10) : null,
    category_id: parseInt(b.category_id, 10),
    tx_type: txType,
    description: String(b.description).slice(0, 255),
    amount: amt,
    currency: 'MAD',
    expense_date: b.expense_date,
    payment_method: ['cash', 'card', 'transfer', 'other'].includes(b.payment_method) ? b.payment_method : 'cash',
    notes: b.notes || null,
    is_recurring: 0,
    is_deleted: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  expenses.push(newExp);

  const c = categories.find((catItem) => catItem.id === newExp.category_id);
  const a = accounts.find((accItem) => accItem.id === newExp.account_id);

  const responseData = {
    ...newExp,
    category_name: c?.name_ar || '',
    color_hex: c?.color_hex || '#00e676',
    account_name: a?.name || '',
    account_type: a?.type || 'cash',
    account_color: a?.color_hex || '#00e676',
  };

  writeAudit(req, 'expense.create', 'expense', newId, { description: b.description, amount: amt, tx_type: txType });
  res.status(201).json({ data: responseData, message: 'TX_CREATED' });
});

api.delete('/expenses/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const exp = expenses.find((e) => e.id === id && e.user_id === DEMO_USER_ID);
  if (exp) {
    exp.is_deleted = 1;
    exp.deleted_at = new Date().toISOString();
  }
  writeAudit(req, 'expense.delete', 'expense', id, null);
  res.json({ message: 'TX_DELETED', id });
});

// ── CATEGORIES ────────────────────────────────
api.get('/categories', (req, res) => {
  const rows = categories
    .filter((c) => c.is_active === 1 && (c.user_id === null || c.user_id === DEMO_USER_ID))
    .sort((a, b) => a.sort_order - b.sort_order);
  res.json({ data: rows });
});

api.post('/categories', (req, res) => {
  const b = req.body || {};
  if (!b.name_ar) return res.status(422).json({ error: 'MISSING_NAME_AR' });

  const maxOrd = categories.reduce((m, c) => Math.max(m, c.sort_order), 0) + 1;
  const newId = ++autoInc;
  const newCat: Category = {
    id: newId,
    user_id: DEMO_USER_ID,
    name_ar: String(b.name_ar).trim().slice(0, 60),
    name_en: String(b.name_en || b.name_ar).trim().slice(0, 60),
    color_hex: /^#[0-9a-fA-F]{6}$/.test(b.color_hex) ? b.color_hex : '#78909c',
    sort_order: maxOrd,
    is_system: 0,
    is_active: 1,
    created_at: new Date().toISOString(),
  };

  categories.push(newCat);
  writeAudit(req, 'category.create', 'category', newId, { name_ar: newCat.name_ar, color_hex: newCat.color_hex });
  res.status(201).json({ data: newCat, message: 'CATEGORY_CREATED' });
});

api.put('/categories/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const cat = categories.find((c) => c.id === id && c.is_active === 1);
  if (!cat || cat.is_system === 1) return res.status(403).json({ error: 'CANNOT_EDIT_SYSTEM_CATEGORY' });

  const b = req.body || {};
  if (b.name_ar) cat.name_ar = String(b.name_ar).trim().slice(0, 60);
  if (b.name_en) cat.name_en = String(b.name_en).trim().slice(0, 60);
  if (b.color_hex && /^#[0-9a-fA-F]{6}$/.test(b.color_hex)) cat.color_hex = b.color_hex;

  writeAudit(req, 'category.update', 'category', id, b);
  res.json({ message: 'CATEGORY_UPDATED' });
});

api.delete('/categories/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const cat = categories.find((c) => c.id === id && c.is_system === 0);
  if (!cat) return res.status(403).json({ error: 'CANNOT_DELETE_SYSTEM_CATEGORY' });

  cat.is_active = 0;
  writeAudit(req, 'category.delete', 'category', id, null);
  res.json({ message: 'CATEGORY_DELETED', id });
});

// ── BUDGETS ───────────────────────────────────
api.get('/budgets', (req, res) => {
  const year = parseInt(req.query.year as string, 10) || now.getFullYear();
  const month = parseInt(req.query.month as string, 10) || (now.getMonth() + 1);

  const catList = categories.filter((c) => c.is_active === 1);
  const rows = catList
    .map((c) => {
      const bud = budgets.find((b) => b.category_id === c.id && b.period_year === year && b.period_month === month && b.is_active === 1);
      const spent = expenses
        .filter((e) => e.category_id === c.id && !e.is_deleted && e.tx_type === 'expense' && e.expense_date.startsWith(`${year}-${String(month).padStart(2, '0')}`))
        .reduce((sum, e) => sum + Number(e.amount), 0);

      const budget_amount = bud ? Number(bud.amount) : 0;
      const remaining = budget_amount - spent;
      const used_pct = budget_amount > 0 ? Math.round((spent / budget_amount) * 1000) / 10 : 0;

      return {
        id: bud?.id || c.id,
        category_id: c.id,
        category_name: c.name_ar,
        color_hex: c.color_hex,
        budget_amount,
        spent_amount: spent,
        remaining,
        used_pct,
      };
    })
    .filter((r) => r.budget_amount > 0 || r.spent_amount > 0);

  res.json({ data: rows });
});

api.put('/budgets', (req, res) => {
  const b = req.body || {};
  const year = parseInt(b.year, 10) || now.getFullYear();
  const month = b.month !== undefined ? parseInt(b.month, 10) : now.getMonth() + 1;
  const items = b.budgets || [];

  if (!Array.isArray(items) || items.length === 0) return res.status(422).json({ error: 'MISSING_BUDGETS' });

  for (const item of items) {
    const catId = parseInt(item.category_id, 10);
    const amt = parseFloat(item.amount || 0);
    const alertPct = parseInt(item.alert_pct || 80, 10);

    const existing = budgets.find((bg) => bg.category_id === catId && bg.period_year === year && bg.period_month === month);
    if (existing) {
      existing.amount = amt;
      existing.alert_pct = alertPct;
    } else {
      budgets.push({
        id: ++autoInc,
        user_id: DEMO_USER_ID,
        category_id: catId,
        amount: amt,
        period_type: 'monthly',
        period_year: year,
        period_month: month,
        alert_pct: alertPct,
        is_active: 1,
      });
    }
    writeAudit(req, 'budget.update', 'budget', catId, { category_id: catId, amount: amt });
  }

  if (b.monthly_budget) {
    userSettings.monthly_budget = parseFloat(b.monthly_budget);
  }

  res.json({ message: 'BUDGETS_UPDATED' });
});

api.put('/budgets/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const bud = budgets.find((b) => b.id === id && b.user_id === DEMO_USER_ID);
  if (!bud) return res.status(404).json({ error: 'BUDGET_NOT_FOUND' });

  const b = req.body || {};
  if (b.amount !== undefined) bud.amount = parseFloat(b.amount);
  if (b.alert_pct !== undefined) bud.alert_pct = parseInt(b.alert_pct, 10);

  writeAudit(req, 'budget.update', 'budget', id, b);
  res.json({ message: 'BUDGET_ITEM_UPDATED' });
});

api.delete('/budgets/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  budgets = budgets.filter((b) => !(b.id === id && b.user_id === DEMO_USER_ID));
  writeAudit(req, 'budget.delete', 'budget', id, null);
  res.json({ message: 'BUDGET_DELETED', id });
});

// ── STATS & CHARTS ────────────────────────────
api.get('/stats', (req, res) => {
  const year = parseInt(req.query.year as string, 10) || now.getFullYear();
  const month = parseInt(req.query.month as string, 10) || (now.getMonth() + 1);

  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const monthExps = expenses.filter((e) => e.user_id === DEMO_USER_ID && !e.is_deleted && e.expense_date.startsWith(prefix));

  const regularExps = monthExps.filter((e) => e.payment_method !== 'transfer');
  const expenseList = regularExps.filter((e) => e.tx_type === 'expense');
  const incomeList = regularExps.filter((e) => e.tx_type === 'income');

  const total_expense = expenseList.reduce((s, e) => s + Number(e.amount), 0);
  const total_income = incomeList.reduce((s, e) => s + Number(e.amount), 0);
  const avg_tx = expenseList.length ? total_expense / expenseList.length : 0;
  const max_tx = expenseList.reduce((m, e) => Math.max(m, Number(e.amount)), 0);
  const transfer_count = monthExps.filter((e) => e.payment_method === 'transfer').length;

  const kpi = {
    tx_count: regularExps.length,
    total_expense,
    total_income,
    avg_tx,
    max_tx,
    transfer_count,
  };

  // Category breakdown
  const catMap: Record<number, { tx_count: number; total_expense: number; total_income: number }> = {};
  regularExps.forEach((e) => {
    if (!catMap[e.category_id]) catMap[e.category_id] = { tx_count: 0, total_expense: 0, total_income: 0 };
    catMap[e.category_id].tx_count++;
    if (e.tx_type === 'expense') catMap[e.category_id].total_expense += Number(e.amount);
    else catMap[e.category_id].total_income += Number(e.amount);
  });

  const catRows = categories
    .filter((c) => catMap[c.id])
    .map((c) => ({
      id: c.id,
      name_ar: c.name_ar,
      color_hex: c.color_hex,
      tx_count: catMap[c.id].tx_count,
      total_expense: catMap[c.id].total_expense,
      total_income: catMap[c.id].total_income,
    }))
    .sort((a, b) => b.total_expense - a.total_expense);

  // Account breakdown
  const accMap: Record<number, { spent: number; received: number }> = {};
  regularExps.forEach((e) => {
    if (e.account_id) {
      if (!accMap[e.account_id]) accMap[e.account_id] = { spent: 0, received: 0 };
      if (e.tx_type === 'expense') accMap[e.account_id].spent += Number(e.amount);
      else accMap[e.account_id].received += Number(e.amount);
    }
  });

  const accRows = accounts.filter((a) => a.is_active === 1).map((a) => ({
    id: a.id,
    name: a.name,
    type: a.type,
    color_hex: a.color_hex,
    balance: a.balance,
    spent: accMap[a.id]?.spent || 0,
    received: accMap[a.id]?.received || 0,
  }));

  res.json({
    kpi,
    monthly_budget: userSettings.monthly_budget,
    categories: catRows,
    accounts: accRows,
  });
});

api.get('/daily', (req, res) => {
  const year = parseInt(req.query.year as string, 10) || now.getFullYear();
  const month = parseInt(req.query.month as string, 10) || (now.getMonth() + 1);

  const daysInMonth = new Date(year, month, 0).getDate();
  const dayMap: Record<string, { expense_total: number; income_total: number; tx_count: number }> = {};

  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  expenses
    .filter((e) => e.user_id === DEMO_USER_ID && !e.is_deleted && e.expense_date.startsWith(prefix))
    .forEach((e) => {
      if (!dayMap[e.expense_date]) dayMap[e.expense_date] = { expense_total: 0, income_total: 0, tx_count: 0 };
      dayMap[e.expense_date].tx_count++;
      if (e.tx_type === 'expense') dayMap[e.expense_date].expense_total += Number(e.amount);
      else dayMap[e.expense_date].income_total += Number(e.amount);
    });

  const result = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    result.push({
      date: key,
      day: d,
      expense_total: dayMap[key]?.expense_total || 0,
      income_total: dayMap[key]?.income_total || 0,
    });
  }

  res.json({ data: result, days: daysInMonth });
});

api.get('/monthly', (req, res) => {
  const months = Math.min(parseInt(req.query.months as string, 10) || 6, 24);
  const map: Record<string, { yr: number; mo: number; total_expense: number; total_income: number; tx_count: number }> = {};

  expenses
    .filter((e) => e.user_id === DEMO_USER_ID && !e.is_deleted)
    .forEach((e) => {
      const [yr, mo] = e.expense_date.split('-').map(Number);
      const key = `${yr}-${String(mo).padStart(2, '0')}`;
      if (!map[key]) map[key] = { yr, mo, total_expense: 0, total_income: 0, tx_count: 0 };
      map[key].tx_count++;
      if (e.tx_type === 'expense') map[key].total_expense += Number(e.amount);
      else map[key].total_income += Number(e.amount);
    });

  const list = Object.values(map).sort((a, b) => a.yr - b.yr || a.mo - b.mo).slice(-months);
  res.json({ data: list });
});

// ── RECURRING RULES / SUBSCRIPTIONS ───────────
api.get('/recurring', (req, res) => {
  const today = new Date();
  const rows = recurringRules.map((r) => {
    const c = categories.find((catItem) => catItem.id === r.category_id);
    const due = new Date(r.next_due);
    const diffTime = due.getTime() - today.getTime();
    const days_left = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return {
      id: r.id,
      category_id: r.category_id,
      description: r.description,
      amount: Number(r.amount),
      frequency: r.frequency,
      day_of_month: r.day_of_month,
      day_of_week: r.day_of_week,
      next_due: r.next_due,
      last_run: r.last_run,
      is_active: r.is_active,
      created_at: r.created_at,
      color_hex: r.color_hex || c?.color_hex || '#b388ff',
      category_name: c?.name_ar || '',
      cat_color_hex: c?.color_hex || '#b388ff',
      days_left,
    };
  });

  res.json({ data: rows, count: rows.length });
});

api.post('/recurring', (req, res) => {
  const b = req.body || {};
  if (!b.description) return res.status(422).json({ error: 'MISSING_DESCRIPTION' });
  if (!b.amount || parseFloat(b.amount) <= 0) return res.status(422).json({ error: 'INVALID_AMOUNT' });
  if (!b.category_id) return res.status(422).json({ error: 'MISSING_CATEGORY' });

  const freq = ['daily', 'weekly', 'monthly', 'yearly'].includes(b.frequency) ? b.frequency : 'monthly';
  const dayOfMonth = b.day_of_month ? parseInt(b.day_of_month, 10) : null;
  const colorHex = /^#[0-9a-fA-F]{6}$/.test(b.color_hex) ? b.color_hex : '#b388ff';

  let nextDue = b.next_due;
  if (!nextDue) {
    const d = new Date();
    if (freq === 'monthly' && dayOfMonth) {
      if (d.getDate() >= dayOfMonth) d.setMonth(d.getMonth() + 1);
      d.setDate(dayOfMonth);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
    nextDue = d.toISOString().split('T')[0];
  }

  const newId = ++autoInc;
  const newRule: RecurringRule = {
    id: newId,
    user_id: DEMO_USER_ID,
    category_id: parseInt(b.category_id, 10),
    description: String(b.description).slice(0, 255),
    amount: parseFloat(b.amount),
    frequency: freq,
    day_of_month: dayOfMonth,
    day_of_week: b.day_of_week ? parseInt(b.day_of_week, 10) : null,
    next_due: nextDue,
    color_hex: colorHex,
    is_active: 1,
    last_run: null,
    created_at: new Date().toISOString(),
  };

  recurringRules.push(newRule);
  const c = categories.find((catItem) => catItem.id === newRule.category_id);

  const row = {
    ...newRule,
    category_name: c?.name_ar || '',
    cat_color_hex: c?.color_hex || '#b388ff',
    days_left: Math.ceil((new Date(nextDue).getTime() - new Date().getTime()) / 86400000),
  };

  writeAudit(req, 'recurring.create', 'recurring', newId, { description: b.description, amount: newRule.amount });
  res.status(201).json({ data: row, message: 'RECURRING_CREATED' });
});

api.put('/recurring/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const rule = recurringRules.find((r) => r.id === id && r.user_id === DEMO_USER_ID);
  if (!rule) return res.status(404).json({ error: 'RECURRING_NOT_FOUND' });

  const b = req.body || {};
  if (b.description !== undefined) rule.description = b.description;
  if (b.amount !== undefined) rule.amount = parseFloat(b.amount);
  if (b.frequency !== undefined) rule.frequency = b.frequency;
  if (b.day_of_month !== undefined) rule.day_of_month = parseInt(b.day_of_month, 10);
  if (b.next_due !== undefined) rule.next_due = b.next_due;
  if (b.color_hex !== undefined) rule.color_hex = b.color_hex;
  if (b.is_active !== undefined) rule.is_active = Number(b.is_active);

  res.json({ message: 'RECURRING_UPDATED' });
});

api.delete('/recurring/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  recurringRules = recurringRules.filter((r) => !(r.id === id && r.user_id === DEMO_USER_ID));
  writeAudit(req, 'recurring.delete', 'recurring', id, null);
  res.json({ message: 'RECURRING_DELETED', id });
});

// ── TRANSFERS ─────────────────────────────────
api.get('/transfers', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit as string, 10) || 50, 200);
  const activeTransfers = transfers.filter((t) => !t.is_deleted && t.user_id === DEMO_USER_ID);

  activeTransfers.sort((a, b) => new Date(b.transfer_date).getTime() - new Date(a.transfer_date).getTime() || b.id - a.id);
  const limited = activeTransfers.slice(0, limit);

  const rows = limited.map((t) => {
    const af = accounts.find((a) => a.id === t.from_account);
    const at = accounts.find((a) => a.id === t.to_account);
    return {
      id: t.id,
      from_account: t.from_account,
      to_account: t.to_account,
      amount: Number(t.amount),
      transfer_date: t.transfer_date,
      note: t.note,
      created_at: t.created_at,
      from_name: af?.name || '',
      from_color: af?.color_hex || '#00e676',
      from_type: af?.type || 'cash',
      to_name: at?.name || '',
      to_color: at?.color_hex || '#00e5ff',
      to_type: at?.type || 'bank',
    };
  });

  res.json({ data: rows, count: activeTransfers.length });
});

api.post('/transfers', (req, res) => {
  const b = req.body || {};
  if (!b.from_account || !b.to_account) return res.status(422).json({ error: 'MISSING_ACCOUNTS' });
  if (parseInt(b.from_account, 10) === parseInt(b.to_account, 10)) return res.status(422).json({ error: 'SAME_ACCOUNT' });

  const amt = parseFloat(b.amount || 0);
  if (amt <= 0) return res.status(422).json({ error: 'INVALID_AMOUNT' });

  const fromId = parseInt(b.from_account, 10);
  const toId = parseInt(b.to_account, 10);
  const fromAcc = accounts.find((a) => a.id === fromId && a.is_active);
  const toAcc = accounts.find((a) => a.id === toId && a.is_active);
  if (!fromAcc || !toAcc) return res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });

  const newId = ++autoInc;
  const newTransfer: Transfer = {
    id: newId,
    user_id: DEMO_USER_ID,
    from_account: fromId,
    to_account: toId,
    amount: amt,
    transfer_date: b.transfer_date || new Date().toISOString().split('T')[0],
    note: b.note ? String(b.note).slice(0, 255) : null,
    is_deleted: 0,
    created_at: new Date().toISOString(),
    deleted_at: null,
  };

  transfers.push(newTransfer);

  const row = {
    ...newTransfer,
    from_name: fromAcc.name,
    to_name: toAcc.name,
  };

  writeAudit(req, 'transfer.create', 'transfer', newId, { from: fromId, to: toId, amount: amt });
  res.status(201).json({ data: row, message: 'TRANSFER_CREATED' });
});

api.delete('/transfers/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const tr = transfers.find((t) => t.id === id && t.user_id === DEMO_USER_ID);
  if (!tr) return res.status(404).json({ error: 'TRANSFER_NOT_FOUND' });

  tr.is_deleted = 1;
  tr.deleted_at = new Date().toISOString();
  writeAudit(req, 'transfer.delete', 'transfer', id, null);
  res.json({ message: 'TRANSFER_DELETED', id });
});

// ── FINANCIAL GOALS ───────────────────────────
api.get('/goals', (req, res) => {
  const activeGoals = financialGoals.filter((g) => g.is_active === 1 && g.user_id === DEMO_USER_ID);
  const rows = activeGoals.map((g) => {
    const acc = accounts.find((a) => a.id === g.account_id);
    const target = Number(g.target_amount);
    const current = Number(g.current_amount);
    const pct = target > 0 ? Math.round((current / target) * 1000) / 10 : 0;

    return {
      id: g.id,
      name: g.name,
      target_amount: target,
      current_amount: current,
      frozen_amount: Number(g.frozen_amount),
      account_id: g.account_id,
      color_hex: g.color_hex,
      emoji: g.emoji,
      deadline: g.deadline,
      pct,
      account_name: acc?.name || '',
      account_color: acc?.color_hex || '#00e676',
      account_type: acc?.type || 'cash',
    };
  });

  res.json({ data: rows, count: rows.length });
});

api.post('/goals', (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(422).json({ error: 'MISSING_NAME' });
  if (!b.target_amount || parseFloat(b.target_amount) <= 0) return res.status(422).json({ error: 'INVALID_TARGET' });

  const target = parseFloat(b.target_amount);
  const current = parseFloat(b.current_amount || 0);
  const frozen = parseFloat(b.frozen_amount || 0);
  const accId = b.account_id ? parseInt(b.account_id, 10) : null;
  const color = /^#[0-9a-fA-F]{6}$/.test(b.color_hex) ? b.color_hex : '#ffd700';

  const newId = ++autoInc;
  const newGoal: FinancialGoal = {
    id: newId,
    user_id: DEMO_USER_ID,
    name: String(b.name).slice(0, 120),
    target_amount: target,
    current_amount: current,
    frozen_amount: frozen,
    account_id: accId,
    color_hex: color,
    emoji: b.emoji ? String(b.emoji).slice(0, 4) : '🎯',
    deadline: b.deadline || null,
    is_active: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  financialGoals.push(newGoal);
  const acc = accounts.find((a) => a.id === accId);

  const row = {
    ...newGoal,
    pct: target > 0 ? Math.round((current / target) * 1000) / 10 : 0,
    account_name: acc?.name || '',
    account_color: acc?.color_hex || '#00e676',
  };

  writeAudit(req, 'goal.create', 'goal', newId, { name: b.name, target });
  res.status(201).json({ data: row, message: 'GOAL_CREATED' });
});

api.put('/goals/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const goal = financialGoals.find((g) => g.id === id && g.user_id === DEMO_USER_ID && g.is_active === 1);
  if (!goal) return res.status(404).json({ error: 'GOAL_NOT_FOUND' });

  const b = req.body || {};
  if (b.name !== undefined) goal.name = b.name;
  if (b.target_amount !== undefined) goal.target_amount = parseFloat(b.target_amount);
  if (b.current_amount !== undefined) goal.current_amount = parseFloat(b.current_amount);
  if (b.frozen_amount !== undefined) goal.frozen_amount = parseFloat(b.frozen_amount);
  if (b.account_id !== undefined) goal.account_id = b.account_id ? parseInt(b.account_id, 10) : null;
  if (b.color_hex !== undefined) goal.color_hex = b.color_hex;
  if (b.emoji !== undefined) goal.emoji = b.emoji;
  if (b.deadline !== undefined) goal.deadline = b.deadline;
  goal.updated_at = new Date().toISOString();

  writeAudit(req, 'goal.update', 'goal', id, b);
  res.json({ message: 'GOAL_UPDATED' });
});

api.delete('/goals/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const goal = financialGoals.find((g) => g.id === id && g.user_id === DEMO_USER_ID);
  if (goal) goal.is_active = 0;
  writeAudit(req, 'goal.delete', 'goal', id, null);
  res.json({ message: 'GOAL_DELETED', id });
});

// ── AUDIT LOG ─────────────────────────────────
api.get('/audit', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit as string, 10) || 50, 200);
  res.json({ data: auditLogs.slice(0, limit) });
});

// ── SETTINGS ──────────────────────────────────
api.get('/settings', (req, res) => {
  res.json({ data: userSettings });
});

api.put('/settings', (req, res) => {
  const b = req.body || {};
  if (b.full_name !== undefined) userSettings.full_name = b.full_name;
  if (b.currency !== undefined) userSettings.currency = b.currency;
  if (b.locale !== undefined) userSettings.locale = b.locale;
  if (b.timezone !== undefined) userSettings.timezone = b.timezone;
  if (b.monthly_budget !== undefined) userSettings.monthly_budget = parseFloat(b.monthly_budget);
  res.json({ message: 'SETTINGS_UPDATED' });
});

// Mount router under /api and also /api/api.php
app.use('/api', api);
app.use('/api/api.php', api);

// ───────────────────────────────────────────────
// VITE INTEGRATION & SERVER START
// ───────────────────────────────────────────────
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TrackFlow server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
