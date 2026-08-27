import React, { createContext, useContext, useMemo, useState, useCallback, useRef } from 'react';
import { generateSeedData } from '../data/seed';
import { buildMonthOptions, startOfDay, addDays } from '../utils/dates';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const seed = useMemo(() => generateSeedData(today), [today]);

  const [categories, setCategories] = useState(seed.categories);
  const [accounts, setAccounts] = useState(seed.accounts);
  const [transactions, setTransactions] = useState(seed.transactions);
  const [subscriptions, setSubscriptions] = useState(seed.subscriptions);
  const [goals, setGoals] = useState(seed.goals);
  const [budgets, setBudgets] = useState(seed.budgets);
  const [transfers, setTransfers] = useState(seed.transfers);
  const [auditLog, setAuditLog] = useState(seed.auditLog);
  const nextId = useRef(100000);

  // ── THEME ──
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage?.getItem('tf_theme') || 'dark';
  });
  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try { window.localStorage?.setItem('tf_theme', next); } catch (e) { /* noop */ }
      return next;
    });
  }, []);

  // ── FULLSCREEN ──
  const [fullscreen, setFullscreen] = useState(false);
  const toggleFullscreen = useCallback(() => setFullscreen((f) => !f), []);

  // ── PERIOD (drives KPIs + charts, controlled from the header) ──
  const monthOptions = useMemo(() => buildMonthOptions(14, today), [today]);
  const [period, setPeriod] = useState(() => {
    const cur = buildMonthOptions(1, today)[0];
    return { type: 'month', value: cur.value, label: cur.fullLabel, start: cur.start, end: cur.end };
  });

  const setPeriodMonth = useCallback((value) => {
    const opt = monthOptions.find((m) => m.value === value);
    if (!opt) return;
    setPeriod({ type: 'month', value: opt.value, label: opt.fullLabel, start: opt.start, end: opt.end });
  }, [monthOptions]);

  const setPeriodAll = useCallback(() => {
    setPeriod({ type: 'all', value: 'all', label: 'كل الفترات', start: seed.earliestDate, end: today });
  }, [seed.earliestDate, today]);

  const setPeriodCustomRange = useCallback((start, end) => {
    setPeriod({
      type: 'range', value: 'custom',
      label: `${start.getDate()}/${start.getMonth() + 1} — ${end.getDate()}/${end.getMonth() + 1}`,
      start: startOfDay(start), end: startOfDay(end),
    });
  }, []);

  const setPeriodPresetDays = useCallback((days) => {
    const end = today;
    const start = addDays(today, -(days - 1));
    setPeriod({ type: 'range', value: `preset-${days}`, label: `آخر ${days} يوم`, start, end });
  }, [today]);

  // ── TOASTS ──
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, isError }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // ── DERIVED: transactions within the active period ──
  const periodTransactions = useMemo(() => {
    return transactions.filter((t) => t.date >= period.start && t.date <= addDays(period.end, 1));
  }, [transactions, period]);

  const kpis = useMemo(() => {
    let income = 0, expense = 0;
    for (const t of periodTransactions) {
      if (t.type === 'income') income += t.amount; else expense += t.amount;
    }
    const days = Math.max(1, Math.round((period.end - period.start) / 86400000) + 1);
    const daysElapsed = Math.min(days, Math.max(1, Math.round((today - period.start) / 86400000) + 1));
    const dailyAvgExpense = expense / daysElapsed;
    const predictedExpense = period.type === 'month' ? dailyAvgExpense * days : expense;
    return {
      income, expense, net: income - expense,
      count: periodTransactions.length,
      predictedExpense,
      days, daysElapsed,
    };
  }, [periodTransactions, period, today]);

  // previous-period comparison (same length, immediately before)
  const prevKpis = useMemo(() => {
    const span = period.end - period.start;
    const prevEnd = addDays(period.start, -1);
    const prevStart = new Date(prevEnd.getTime() - span);
    let income = 0, expense = 0;
    for (const t of transactions) {
      if (t.date >= prevStart && t.date <= addDays(prevEnd, 1)) {
        if (t.type === 'income') income += t.amount; else expense += t.amount;
      }
    }
    return { income, expense };
  }, [transactions, period]);

  const totalWealth = useMemo(() => accounts.reduce((s, a) => s + a.balance, 0), [accounts]);

  const categoryTotals = useMemo(() => {
    const map = new Map();
    for (const t of periodTransactions) {
      if (t.type !== 'expense') continue;
      map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount);
    }
    return categories
      .filter((c) => !c.isIncome)
      .map((c) => ({ ...c, total: map.get(c.id) || 0 }))
      .sort((a, b) => b.total - a.total);
  }, [periodTransactions, categories]);

  const accountTotals = useMemo(() => {
    const map = new Map();
    for (const t of periodTransactions) {
      const cur = map.get(t.accountId) || { spent: 0, received: 0 };
      if (t.type === 'income') cur.received += t.amount; else cur.spent += t.amount;
      map.set(t.accountId, cur);
    }
    return accounts.map((a) => ({ ...a, ...(map.get(a.id) || { spent: 0, received: 0 }) }));
  }, [periodTransactions, accounts]);

  // ── ACTIONS ──
  const addTransaction = useCallback((tx) => {
    const id = nextId.current++;
    setTransactions((list) => [{ id, ...tx }, ...list]);
    setAccounts((accs) => accs.map((a) => a.id === tx.accountId
      ? { ...a, balance: a.balance + (tx.type === 'income' ? tx.amount : -tx.amount), txCount: (a.txCount || 0) + 1 }
      : a));
    toast(tx.type === 'income' ? '// تم تسجيل الدخل بنجاح ✓' : '// تم تسجيل المصروف بنجاح ✓');
  }, [toast]);

  const deleteTransaction = useCallback((id) => {
    setTransactions((list) => {
      const tx = list.find((t) => t.id === id);
      if (tx) {
        setAccounts((accs) => accs.map((a) => a.id === tx.accountId
          ? { ...a, balance: a.balance - (tx.type === 'income' ? tx.amount : -tx.amount) }
          : a));
      }
      return list.filter((t) => t.id !== id);
    });
    toast('// تم حذف العملية');
  }, [toast]);

  const addAccount = useCallback((acc) => {
    const id = nextId.current++;
    setAccounts((accs) => [...accs, { id, txCount: 0, totalIncome: 0, totalExpense: 0, ...acc }]);
    toast('// تم إنشاء الحساب ✓');
  }, [toast]);

  const updateAccount = useCallback((id, patch) => {
    setAccounts((accs) => accs.map((a) => a.id === id ? { ...a, ...patch } : a));
    toast('// تم تحديث الحساب');
  }, [toast]);

  const deleteAccount = useCallback((id) => {
    setAccounts((accs) => accs.filter((a) => a.id !== id));
    toast('// تم حذف الحساب');
  }, [toast]);

  const addCategory = useCallback((cat) => {
    const id = nextId.current++;
    setCategories((cats) => [...cats, { id, ...cat }]);
    toast('// تم إنشاء التصنيف الجديد ✓');
  }, [toast]);

  const updateCategory = useCallback((id, patch) => {
    setCategories((cats) => cats.map((c) => c.id === id ? { ...c, ...patch } : c));
    toast('// تم تحديث التصنيف');
  }, [toast]);

  const deleteCategory = useCallback((id) => {
    setCategories((cats) => cats.filter((c) => c.id !== id));
    toast('// تم حذف التصنيف');
  }, [toast]);

  const addGoal = useCallback((goal) => {
    const id = nextId.current++;
    setGoals((g) => [...g, { id, current: 0, ...goal }]);
    toast('// تم إنشاء الهدف المالي ✓');
  }, [toast]);

  const contributeToGoal = useCallback((id, amount) => {
    setGoals((g) => g.map((x) => x.id === id ? { ...x, current: x.current + amount } : x));
    toast('// تم إضافة المبلغ للهدف ✓');
  }, [toast]);

  const deleteGoal = useCallback((id) => {
    setGoals((g) => g.filter((x) => x.id !== id));
    toast('// تم حذف الهدف');
  }, [toast]);

  const updateBudget = useCallback((categoryId, amount) => {
    setBudgets((list) => {
      const exists = list.some((b) => b.categoryId === categoryId);
      if (exists) return list.map((b) => b.categoryId === categoryId ? { ...b, amount } : b);
      return [...list, { categoryId, amount }];
    });
    toast('// تم حفظ الميزانية ✓');
  }, [toast]);

  const doTransfer = useCallback((fromId, toId, amount, note) => {
    if (fromId === toId || !amount) return;
    setAccounts((accs) => accs.map((a) => {
      if (a.id === fromId) return { ...a, balance: a.balance - amount };
      if (a.id === toId) return { ...a, balance: a.balance + amount };
      return a;
    }));
    setTransfers((list) => [{ id: nextId.current++, date: new Date(), fromAccountId: fromId, toAccountId: toId, amount, note }, ...list]);
    toast('// تم تنفيذ التحويل بنجاح ✓');
  }, [toast]);

  const addSubscription = useCallback((sub) => {
    const id = nextId.current++;
    setSubscriptions((list) => [...list, { id, active: true, ...sub }]);
    toast('// تم إضافة الاشتراك ✓');
  }, [toast]);

  const deleteSubscription = useCallback((id) => {
    setSubscriptions((list) => list.filter((s) => s.id !== id));
    toast('// تم حذف الاشتراك');
  }, [toast]);

  const value = {
    today,
    categories, accounts, transactions, subscriptions, goals, budgets, transfers, auditLog,
    theme, toggleTheme, fullscreen, toggleFullscreen,
    period, monthOptions, setPeriodMonth, setPeriodAll, setPeriodCustomRange, setPeriodPresetDays,
    periodTransactions, kpis, prevKpis, totalWealth, categoryTotals, accountTotals,
    toasts, toast,
    addTransaction, deleteTransaction,
    addAccount, updateAccount, deleteAccount,
    addCategory, updateCategory, deleteCategory,
    addGoal, contributeToGoal, deleteGoal,
    updateBudget, doTransfer,
    addSubscription, deleteSubscription,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
