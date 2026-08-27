import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import { fmtMAD } from '../utils/format';

export default function Transactions() {
  const { transactions, categories, accounts, deleteTransaction } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');

  const catById = (id) => categories.find((c) => c.id === id);
  const accById = (id) => accounts.find((a) => a.id === id);

  const filtered = useMemo(() => {
    let list = transactions;
    if (typeFilter !== 'all') list = list.filter((t) => t.type === typeFilter);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((t) =>
        t.description.toLowerCase().includes(q) ||
        catById(t.categoryId)?.name.includes(q) ||
        accById(t.accountId)?.name.toLowerCase().includes(q)
      );
    }
    const sorted = [...list].sort((a, b) => {
      let av, bv;
      if (sortKey === 'date') { av = a.date; bv = b.date; }
      else if (sortKey === 'amount') { av = a.amount; bv = b.amount; }
      else { av = a.description; bv = b.description; }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [transactions, typeFilter, query, sortKey, sortDir]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const exportCsv = () => {
    const header = ['التاريخ', 'الوصف', 'النوع', 'الفئة', 'الحساب', 'المبلغ'];
    const rows = filtered.map((t) => [
      t.date.toLocaleDateString('en-GB'),
      t.description,
      t.type === 'income' ? 'دخل' : 'مصروف',
      catById(t.categoryId)?.name || '',
      accById(t.accountId)?.name || '',
      t.amount,
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `trackflow-transactions-${Date.now()}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalIncome = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">سجل <em>المعاملات</em></div>
          <div className="pg-sub">// TRANSACTION LEDGER // {transactions.length} TOTAL RECORDS</div>
        </div>
        <div className="pg-stamp">
          دخل: <span style={{ color: 'var(--op-green)' }}>{fmtMAD(totalIncome)}</span> · مصروف: <span style={{ color: 'var(--red)' }}>{fmtMAD(totalExpense)}</span>
        </div>
      </div>

      <div className="tx-wrap">
        <div className="tx-toolbar">
          <div className="search-f">
            <Icon name="search" size={14} style={{ color: 'var(--t4)' }} />
            <input type="text" placeholder="بحث في الوصف، الفئة، الحساب..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="filter-bar">
            <button type="button" className={'f-chip' + (typeFilter === 'all' ? ' on' : '')} onClick={() => setTypeFilter('all')}>الكل</button>
            <button type="button" className={'f-chip income-chip' + (typeFilter === 'income' ? ' on' : '')} onClick={() => setTypeFilter('income')}>دخل</button>
            <button type="button" className={'f-chip expense-chip' + (typeFilter === 'expense' ? ' on' : '')} onClick={() => setTypeFilter('expense')}>مصروف</button>
          </div>
          <button type="button" className="export-btn" onClick={exportCsv}>
            <Icon name="export" size={13} /> تصدير CSV
          </button>
        </div>
        <div style={{ maxHeight: 640, overflowY: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th className="sort-th" onClick={() => toggleSort('description')}>الوصف {sortKey === 'description' && (sortDir === 'asc' ? '↑' : '↓')}</th>
                <th>النوع</th>
                <th>الحساب</th>
                <th>الفئة</th>
                <th className="sort-th" onClick={() => toggleSort('date')}>التاريخ {sortKey === 'date' && (sortDir === 'asc' ? '↑' : '↓')}</th>
                <th className="sort-th" onClick={() => toggleSort('amount')}>المبلغ {sortKey === 'amount' && (sortDir === 'asc' ? '↑' : '↓')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7}><div className="empty-state">// لا توجد نتائج مطابقة //</div></td></tr>
              )}
              {filtered.map((tx) => {
                const cat = catById(tx.categoryId);
                const acc = accById(tx.accountId);
                return (
                  <tr key={tx.id}>
                    <td className="tx-desc">
                      {tx.description}
                      {tx.tags?.length > 0 && (
                        <div className="tags-bar">
                          {tx.tags.map((t) => <span className="tag-pill" key={t}>{t}</span>)}
                        </div>
                      )}
                    </td>
                    <td><span className={`tx-type ${tx.type}`}>{tx.type === 'income' ? 'دخل' : 'مصروف'}</span></td>
                    <td className="tx-acc">{acc?.name || '—'}</td>
                    <td><span className="cat-pill" style={{ background: `${cat?.color}18`, color: cat?.color }}>{cat?.name}</span></td>
                    <td className="tx-date">{tx.date.toLocaleDateString('en-GB')}</td>
                    <td className={`tx-amt ${tx.type}`}>{tx.type === 'income' ? '+' : '-'}{fmtMAD(tx.amount)}</td>
                    <td>
                      <button type="button" className="del-btn" onClick={() => deleteTransaction(tx.id)} title="حذف">
                        <Icon name="del" size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
