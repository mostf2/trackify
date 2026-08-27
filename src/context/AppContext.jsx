import React, { createContext, useContext, useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { generateSeedData } from '../data/seed';
import { buildMonthOptions, startOfDay, addDays, toISODate, parseISODate } from '../utils/dates';
import { api } from '../services/api';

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
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);
  const nextId = useRef(100000);

  // ── TOASTS ──
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, isError }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // ── FETCH INITIAL DATA FROM BACKEND ──
  const loadBackendData = useCallback(async () => {
    try {
      setLoading(true);
      const [catsRes, accsRes, expsRes, budsRes, recsRes, transRes, goalsRes, auditRes] = await Promise.allSettled([
        api.getCategories(),
        api.getAccounts(),
        api.getExpenses({ limit: 500 }),
        api.getBudgets(),
        api.getRecurring(),
        api.getTransfers(100),
        api.getGoals(),
        api.getAudit(50),
      ]);

      let connected = false;

      if (catsRes.status === 'fulfilled' && catsRes.value?.data) {
        connected = true;
        const mappedCats = catsRes.value.data.map((c) => ({
          id: c.id,
          name: c.name_ar,
          nameEn: c.name_en,
          color: c.color_hex,
          icon: c.name_en?.toLowerCase().includes('food') || c.name_ar === 'طعام' ? 'food'
            : c.name_en?.toLowerCase().includes('transport') || c.name_ar === 'مواصلات' ? 'transport'
            : c.name_en?.toLowerCase().includes('fun') || c.name_ar === 'ترفيه' ? 'fun'
            : c.name_en?.toLowerCase().includes('shopping') || c.name_ar === 'تسوق' ? 'shopping'
            : c.name_en?.toLowerCase().includes('health') || c.name_ar === 'صحة' ? 'health'
            : c.name_en?.toLowerCase().includes('education') || c.name_ar === 'تعليم' ? 'education'
            : c.name_en?.toLowerCase().includes('bills') || c.name_ar === 'فواتير' ? 'bills'
            : c.name_en?.toLowerCase().includes('income') || c.name_ar === 'دخل' ? 'income'
            : 'other',
          isIncome: c.name_en === 'Income' || c.name_ar === 'دخل' || c.id === 9,
          sortOrder: c.sort_order,
        }));
        setCategories(mappedCats);
      }

      if (accsRes.status === 'fulfilled' && accsRes.value?.data) {
        connected = true;
        const mappedAccs = accsRes.value.data.map((a) => ({
          id: a.id,
          name: a.name,
          type: a.type,
          color: a.color_hex,
          balance: typeof a.real_balance === 'number' ? a.real_balance : parseFloat(a.balance || 0),
          realBalance: a.real_balance,
          safeToSpend: a.safe_to_spend,
          totalIncome: a.total_income || 0,
          totalExpense: a.total_expense || 0,
          txCount: a.tx_count || 0,
          isDefault: Boolean(a.is_default),
        }));
        setAccounts(mappedAccs);
      }

      if (expsRes.status === 'fulfilled' && expsRes.value?.data) {
        connected = true;
        const mappedExps = expsRes.value.data.map((e) => ({
          id: e.id,
          uuid: e.uuid,
          description: e.description,
          amount: parseFloat(e.amount),
          type: e.tx_type,
          categoryId: e.category_id,
          accountId: e.account_id,
          date: parseISODate(e.expense_date),
          paymentMethod: e.payment_method,
          notes: e.notes,
          tags: e.tags || [],
        }));
        if (mappedExps.length > 0) {
          setTransactions(mappedExps);
        }
      }

      if (budsRes.status === 'fulfilled' && budsRes.value?.data) {
        connected = true;
        const mappedBuds = budsRes.value.data.map((b) => ({
          id: b.id,
          categoryId: b.category_id,
          amount: parseFloat(b.budget_amount || b.amount || 0),
          spent: parseFloat(b.spent_amount || 0),
          pct: parseFloat(b.used_pct || 0),
        }));
        setBudgets(mappedBuds);
      }

      if (recsRes.status === 'fulfilled' && recsRes.value?.data) {
        connected = true;
        const mappedRecs = recsRes.value.data.map((r) => ({
          id: r.id,
          description: r.description,
          amount: parseFloat(r.amount),
          categoryId: r.category_id,
          frequency: r.frequency,
          day: r.day_of_month || 1,
          color: r.color_hex || '#b388ff',
          active: Boolean(r.is_active),
          daysLeft: r.days_left ?? 0,
          nextDate: r.next_due ? parseISODate(r.next_due) : new Date(),
        }));
        setSubscriptions(mappedRecs);
      }

      if (transRes.status === 'fulfilled' && transRes.value?.data) {
        connected = true;
        const mappedTrans = transRes.value.data.map((t) => ({
          id: t.id,
          fromAccountId: t.from_account,
          toAccountId: t.to_account,
          amount: parseFloat(t.amount),
          date: parseISODate(t.transfer_date),
          note: t.note || '',
        }));
        setTransfers(mappedTrans);
      }

      if (goalsRes.status === 'fulfilled' && goalsRes.value?.data) {
        connected = true;
        const mappedGoals = goalsRes.value.data.map((g) => ({
          id: g.id,
          name: g.name,
          target: parseFloat(g.target_amount || g.target || 0),
          current: parseFloat(g.current_amount || g.current || 0),
          frozenAmount: parseFloat(g.frozen_amount || 0),
          accountId: g.account_id,
          color: g.color_hex || '#00e676',
          categoryLabel: g.emoji || '🎯 هدف',
          deadline: g.deadline ? parseISODate(g.deadline) : null,
        }));
        setGoals(mappedGoals);
      }

      if (auditRes.status === 'fulfilled' && auditRes.value?.data) {
        const mappedAudit = auditRes.value.data.map((a) => ({
          id: a.id,
          date: new Date(a.created_at),
          action: a.action,
          actionLabel: a.action.includes('create') ? 'إنشاء' : a.action.includes('update') ? 'تعديل' : 'حذف',
          cls: a.action.includes('delete') ? 'delete' : a.action.includes('update') ? 'update' : 'create',
          entity: a.entity_type,
          detail: a.new_data ? JSON.stringify(a.new_data) : a.action,
        }));
        if (mappedAudit.length > 0) setAuditLog(mappedAudit);
      }

      setBackendConnected(connected);
    } catch (err) {
      console.warn('Backend fetch error, falling back to local state:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBackendData();
  }, [loadBackendData]);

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

  // ── ACTIONS WITH BACKEND PERSISTENCE ──
  const addTransaction = useCallback(async (tx) => {
    const tempId = nextId.current++;
    const newTx = { id: tempId, ...tx };
    setTransactions((list) => [newTx, ...list]);
    setAccounts((accs) => accs.map((a) => a.id === tx.accountId
      ? { ...a, balance: a.balance + (tx.type === 'income' ? tx.amount : -tx.amount), txCount: (a.txCount || 0) + 1 }
      : a));
    toast(tx.type === 'income' ? '// تم تسجيل الدخل بنجاح ✓' : '// تم تسجيل المصروف بنجاح ✓');

    try {
      const res = await api.createExpense({
        description: tx.description,
        amount: tx.amount,
        category_id: tx.categoryId,
        account_id: tx.accountId,
        tx_type: tx.type,
        expense_date: toISODate(tx.date),
        payment_method: tx.paymentMethod || 'cash',
        notes: tx.notes || null,
      });
      if (res?.data?.id) {
        setTransactions((list) => list.map((t) => t.id === tempId ? { ...t, id: res.data.id } : t));
      }
    } catch (err) {
      console.warn('Could not sync transaction to backend:', err);
    }
  }, [toast]);

  const deleteTransaction = useCallback(async (id) => {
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

    try {
      await api.deleteExpense(id);
    } catch (err) {
      console.warn('Could not delete transaction on backend:', err);
    }
  }, [toast]);

  const addAccount = useCallback(async (acc) => {
    const tempId = nextId.current++;
    const newAcc = { id: tempId, txCount: 0, totalIncome: 0, totalExpense: 0, ...acc };
    setAccounts((accs) => [...accs, newAcc]);
    toast('// تم إنشاء الحساب ✓');

    try {
      const res = await api.createAccount({
        name: acc.name,
        type: acc.type,
        balance: acc.balance,
        color_hex: acc.color,
      });
      if (res?.data?.id) {
        setAccounts((accs) => accs.map((a) => a.id === tempId ? { ...a, id: res.data.id } : a));
      }
    } catch (err) {
      console.warn('Could not sync account to backend:', err);
    }
  }, [toast]);

  const updateAccount = useCallback(async (id, patch) => {
    setAccounts((accs) => accs.map((a) => a.id === id ? { ...a, ...patch } : a));
    toast('// تم تحديث الحساب');

    try {
      await api.updateAccount(id, {
        name: patch.name,
        type: patch.type,
        balance: patch.balance,
        color_hex: patch.color,
        is_default: patch.isDefault ? 1 : 0,
      });
    } catch (err) {
      console.warn('Could not update account on backend:', err);
    }
  }, [toast]);

  const deleteAccount = useCallback(async (id) => {
    setAccounts((accs) => accs.filter((a) => a.id !== id));
    toast('// تم حذف الحساب');

    try {
      await api.deleteAccount(id);
    } catch (err) {
      console.warn('Could not delete account on backend:', err);
    }
  }, [toast]);

  const addCategory = useCallback(async (cat) => {
    const tempId = nextId.current++;
    const newCat = { id: tempId, ...cat };
    setCategories((cats) => [...cats, newCat]);
    toast('// تم إنشاء التصنيف الجديد ✓');

    try {
      const res = await api.createCategory({
        name_ar: cat.name,
        name_en: cat.nameEn || cat.name,
        color_hex: cat.color,
      });
      if (res?.data?.id) {
        setCategories((cats) => cats.map((c) => c.id === tempId ? { ...c, id: res.data.id } : c));
      }
    } catch (err) {
      console.warn('Could not sync category to backend:', err);
    }
  }, [toast]);

  const updateCategory = useCallback(async (id, patch) => {
    setCategories((cats) => cats.map((c) => c.id === id ? { ...c, ...patch } : c));
    toast('// تم تحديث التصنيف');

    try {
      await api.updateCategory(id, {
        name_ar: patch.name,
        name_en: patch.nameEn,
        color_hex: patch.color,
      });
    } catch (err) {
      console.warn('Could not update category on backend:', err);
    }
  }, [toast]);

  const deleteCategory = useCallback(async (id) => {
    setCategories((cats) => cats.filter((c) => c.id !== id));
    toast('// تم حذف التصنيف');

    try {
      await api.deleteCategory(id);
    } catch (err) {
      console.warn('Could not delete category on backend:', err);
    }
  }, [toast]);

  const addGoal = useCallback(async (goal) => {
    const tempId = nextId.current++;
    const newGoal = { id: tempId, current: 0, ...goal };
    setGoals((g) => [...g, newGoal]);
    toast('// تم إنشاء الهدف المالي ✓');

    try {
      const res = await api.createGoal({
        name: goal.name,
        target_amount: goal.target,
        current_amount: goal.current || 0,
        frozen_amount: goal.frozenAmount || 0,
        account_id: goal.accountId || null,
        color_hex: goal.color,
        emoji: goal.emoji || '🎯',
        deadline: goal.deadline ? toISODate(goal.deadline) : null,
      });
      if (res?.data?.id) {
        setGoals((g) => g.map((x) => x.id === tempId ? { ...x, id: res.data.id } : x));
      }
    } catch (err) {
      console.warn('Could not sync goal to backend:', err);
    }
  }, [toast]);

  const contributeToGoal = useCallback(async (id, amount) => {
    setGoals((g) => g.map((x) => x.id === id ? { ...x, current: x.current + amount } : x));
    toast('// تم إضافة المبلغ للهدف ✓');

    try {
      const goal = goals.find((x) => x.id === id);
      if (goal) {
        await api.updateGoal(id, {
          current_amount: (goal.current || 0) + amount,
        });
      }
    } catch (err) {
      console.warn('Could not contribute to goal on backend:', err);
    }
  }, [goals, toast]);

  const deleteGoal = useCallback(async (id) => {
    setGoals((g) => g.filter((x) => x.id !== id));
    toast('// تم حذف الهدف');

    try {
      await api.deleteGoal(id);
    } catch (err) {
      console.warn('Could not delete goal on backend:', err);
    }
  }, [toast]);

  const updateBudget = useCallback(async (categoryId, amount) => {
    setBudgets((list) => {
      const exists = list.some((b) => b.categoryId === categoryId);
      if (exists) return list.map((b) => b.categoryId === categoryId ? { ...b, amount } : b);
      return [...list, { categoryId, amount }];
    });
    toast('// تم حفظ الميزانية ✓');

    try {
      const year = period.start.getFullYear();
      const month = period.start.getMonth() + 1;
      await api.updateBudgets({
        year,
        month,
        budgets: [{ category_id: categoryId, amount, alert_pct: 80 }],
      });
    } catch (err) {
      console.warn('Could not sync budget to backend:', err);
    }
  }, [period.start, toast]);

  const doTransfer = useCallback(async (fromId, toId, amount, note) => {
    if (fromId === toId || !amount) return;
    setAccounts((accs) => accs.map((a) => {
      if (a.id === fromId) return { ...a, balance: a.balance - amount };
      if (a.id === toId) return { ...a, balance: a.balance + amount };
      return a;
    }));
    const tempId = nextId.current++;
    const newTrans = { id: tempId, date: new Date(), fromAccountId: fromId, toAccountId: toId, amount, note };
    setTransfers((list) => [newTrans, ...list]);
    toast('// تم تنفيذ التحويل بنجاح ✓');

    try {
      const res = await api.createTransfer({
        from_account: fromId,
        to_account: toId,
        amount,
        transfer_date: toISODate(new Date()),
        note,
      });
      if (res?.data?.id) {
        setTransfers((list) => list.map((t) => t.id === tempId ? { ...t, id: res.data.id } : t));
      }
    } catch (err) {
      console.warn('Could not sync transfer to backend:', err);
    }
  }, [toast]);

  const addSubscription = useCallback(async (sub) => {
    const tempId = nextId.current++;
    const newSub = { id: tempId, active: true, ...sub };
    setSubscriptions((list) => [...list, newSub]);
    toast('// تم إضافة الاشتراك ✓');

    try {
      const res = await api.createRecurring({
        description: sub.description,
        amount: sub.amount,
        category_id: sub.categoryId,
        frequency: sub.frequency || 'monthly',
        day_of_month: sub.day || 1,
        color_hex: sub.color || '#b388ff',
      });
      if (res?.data?.id) {
        setSubscriptions((list) => list.map((s) => s.id === tempId ? { ...s, id: res.data.id } : s));
      }
    } catch (err) {
      console.warn('Could not sync subscription to backend:', err);
    }
  }, [toast]);

  const deleteSubscription = useCallback(async (id) => {
    setSubscriptions((list) => list.filter((s) => s.id !== id));
    toast('// تم حذف الاشتراك');

    try {
      await api.deleteRecurring(id);
    } catch (err) {
      console.warn('Could not delete subscription on backend:', err);
    }
  }, [toast]);

  const value = {
    today,
    categories, accounts, transactions, subscriptions, goals, budgets, transfers, auditLog,
    loading, backendConnected, loadBackendData,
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
