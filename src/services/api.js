/**
 * TRACKFLOW API SERVICE
 * Connects seamlessly to the backend API (/api or custom configured backend).
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const res = await fetch(url, config);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const err = new Error(errBody.error || `HTTP error ${res.status}`);
      err.status = res.status;
      err.data = errBody;
      throw err;
    }
    return await res.json();
  } catch (err) {
    console.error(`API Request failed: ${options.method || 'GET'} ${url}`, err);
    throw err;
  }
}

export const api = {
  // Accounts
  getAccounts: () => request('/accounts'),
  createAccount: (data) => request('/accounts', { method: 'POST', body: JSON.stringify(data) }),
  updateAccount: (id, data) => request(`/accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAccount: (id) => request(`/accounts/${id}`, { method: 'DELETE' }),

  // Expenses / Transactions
  getExpenses: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.append(k, v);
    });
    const qs = q.toString();
    return request(`/expenses${qs ? `?${qs}` : ''}`);
  },
  createExpense: (data) => request('/expenses', { method: 'POST', body: JSON.stringify(data) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => request('/categories'),
  createCategory: (data) => request('/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  // Budgets
  getBudgets: (params = {}) => {
    const q = new URLSearchParams();
    if (params.year) q.append('year', params.year);
    if (params.month) q.append('month', params.month);
    const qs = q.toString();
    return request(`/budgets${qs ? `?${qs}` : ''}`);
  },
  updateBudgets: (data) => request('/budgets', { method: 'PUT', body: JSON.stringify(data) }),
  updateBudgetItem: (id, data) => request(`/budgets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBudgetItem: (id) => request(`/budgets/${id}`, { method: 'DELETE' }),

  // Stats & Analytics
  getStats: (params = {}) => {
    const q = new URLSearchParams();
    if (params.year) q.append('year', params.year);
    if (params.month) q.append('month', params.month);
    const qs = q.toString();
    return request(`/stats${qs ? `?${qs}` : ''}`);
  },
  getDaily: (params = {}) => {
    const q = new URLSearchParams();
    if (params.year) q.append('year', params.year);
    if (params.month) q.append('month', params.month);
    const qs = q.toString();
    return request(`/daily${qs ? `?${qs}` : ''}`);
  },
  getMonthly: (months = 6) => request(`/monthly?months=${months}`),

  // Recurring Rules / Subscriptions
  getRecurring: () => request('/recurring'),
  createRecurring: (data) => request('/recurring', { method: 'POST', body: JSON.stringify(data) }),
  updateRecurring: (id, data) => request(`/recurring/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRecurring: (id) => request(`/recurring/${id}`, { method: 'DELETE' }),

  // Transfers
  getTransfers: (limit = 50) => request(`/transfers?limit=${limit}`),
  createTransfer: (data) => request('/transfers', { method: 'POST', body: JSON.stringify(data) }),
  deleteTransfer: (id) => request(`/transfers/${id}`, { method: 'DELETE' }),

  // Financial Goals
  getGoals: () => request('/goals'),
  createGoal: (data) => request('/goals', { method: 'POST', body: JSON.stringify(data) }),
  updateGoal: (id, data) => request(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteGoal: (id) => request(`/goals/${id}`, { method: 'DELETE' }),

  // Audit Logs
  getAudit: (limit = 50) => request(`/audit?limit=${limit}`),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (data) => request('/settings', { method: 'PUT', body: JSON.stringify(data) }),
};
