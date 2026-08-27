import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import GaugeChart from '../components/charts/GaugeChart';
import Panel from '../components/common/Panel';
import { fmtMAD, fmtPct } from '../utils/format';

export default function Budget() {
  const { categories, budgets, categoryTotals, updateBudget, period } = useApp();
  const [editingId, setEditingId] = useState(null);
  const [draftAmount, setDraftAmount] = useState('');

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = categoryTotals.reduce((s, c) => s + c.total, 0);
  const overallPct = totalBudget ? (totalSpent / totalBudget) * 100 : 0;

  const rows = useMemo(() => {
    return categories.filter((c) => !c.isIncome).map((c) => {
      const budget = budgets.find((b) => b.categoryId === c.id);
      const spent = categoryTotals.find((ct) => ct.id === c.id)?.total || 0;
      const amount = budget?.amount || 0;
      const pct = amount ? Math.min(999, (spent / amount) * 100) : 0;
      return { ...c, amount, spent, pct };
    }).sort((a, b) => b.amount - a.amount);
  }, [categories, budgets, categoryTotals]);

  // 50/30/20 rule: needs / wants / savings — approximate mapping from categories
  const needsIds = [7, 5, 2]; // bills, health, transport
  const wantsIds = [1, 3, 4]; // food, fun, shopping
  const totalExpense = categoryTotals.reduce((s, c) => s + c.total, 0) || 1;
  const needs = categoryTotals.filter((c) => needsIds.includes(c.id)).reduce((s, c) => s + c.total, 0);
  const wants = categoryTotals.filter((c) => wantsIds.includes(c.id)).reduce((s, c) => s + c.total, 0);
  const savingsAmt = Math.max(0, totalExpense - needs - wants);
  const rule = [
    { label: 'الأساسيات (Needs)', pct: (needs / totalExpense) * 100, target: 50, amount: needs, color: 'var(--op-green)' },
    { label: 'الكماليات (Wants)', pct: (wants / totalExpense) * 100, target: 30, amount: wants, color: 'var(--amber)' },
    { label: 'الادخار (Savings)', pct: (savingsAmt / totalExpense) * 100, target: 20, amount: savingsAmt, color: 'var(--cyan)' },
  ];

  const startEdit = (row) => { setEditingId(row.id); setDraftAmount(String(row.amount || '')); };
  const saveEdit = (id) => {
    const val = Number(draftAmount);
    if (!Number.isNaN(val) && val >= 0) updateBudget(id, val);
    setEditingId(null);
  };

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">إدارة <em>الميزانية</em></div>
          <div className="pg-sub">// BUDGET ALLOCATION ENGINE // {period.label}</div>
        </div>
      </div>

      <div className="budget-header-bar">
        <div>
          <div className="budget-total-lbl">إجمالي الميزانية الشهرية</div>
          <div className="budget-total-val" style={{ color: 'var(--op-green)' }}>{fmtMAD(totalBudget)} MAD</div>
        </div>
        <div>
          <div className="budget-total-lbl">إجمالي المصروف الفعلي</div>
          <div className="budget-total-val" style={{ color: overallPct > 90 ? 'var(--red)' : 'var(--t1)' }}>{fmtMAD(totalSpent)} MAD</div>
        </div>
        <div>
          <div className="budget-total-lbl">نسبة الاستهلاك</div>
          <div className="budget-total-val" style={{ color: overallPct > 90 ? 'var(--red)' : overallPct > 70 ? 'var(--amber)' : 'var(--op-green)' }}>{fmtPct(overallPct)}</div>
        </div>
      </div>

      <div className="g65">
        <Panel title="ميزانية كل فئة" badge={`${rows.length} فئات`}>
          <div className="bud-mgr-grid">
            {rows.map((r) => (
              <div className="bud-mgr-card" key={r.id}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: r.color }} />
                <div className="bud-mgr-top">
                  <div className="bud-mgr-cat">
                    <div className="bud-mgr-ico" style={{ borderColor: `${r.color}44`, color: r.color }}><Icon name={r.icon} size={15} /></div>
                    <div className="bud-mgr-name">{r.name}</div>
                  </div>
                  <button type="button" className="ico-btn edit" onClick={() => startEdit(r)}><Icon name="edit" size={12} /></button>
                </div>
                <div className="bud-mgr-body">
                  {editingId === r.id ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input className="f-in" type="number" autoFocus value={draftAmount} onChange={(e) => setDraftAmount(e.target.value)} style={{ padding: '6px 9px', fontSize: '0.8rem' }} />
                      <button type="button" className="submit-btn" onClick={() => saveEdit(r.id)} style={{ padding: '6px 12px', fontSize: '0.7rem' }}>✓</button>
                    </div>
                  ) : (
                    <div className="bud-progress-wrap">
                      <div className="bud-prog-nums">
                        <span className="bud-prog-spent">{fmtMAD(r.spent)} / {fmtMAD(r.amount)} MAD</span>
                        <span className="bud-prog-pct" style={{ color: r.pct > 100 ? 'var(--red)' : r.pct > 80 ? 'var(--amber)' : 'var(--op-green)' }}>{fmtPct(r.pct)}</span>
                      </div>
                      <div className="bud-prog-track">
                        <div className="bud-prog-fill" style={{ width: `${Math.min(100, r.pct)}%`, background: r.pct > 100 ? 'var(--red)' : r.pct > 80 ? 'var(--amber)' : r.color }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="مقياس الاستهلاك" badge="GAUGE">
          <GaugeChart pct={overallPct} />
        </Panel>
      </div>

      <div className="rule-card">
        <div className="rule-title"><Icon name="rule" size={16} /> قاعدة 50/30/20</div>
        <div className="rule-sub">// توزيع مثالي: أساسيات 50% — كماليات 30% — ادخار 20%</div>
        <div className="rule-bars">
          {rule.map((r) => (
            <div className="rule-bar-row" key={r.label}>
              <div className="rule-bar-head">
                <span className="rule-bar-lbl">{r.label}</span>
                <span className="rule-bar-nums">{fmtMAD(r.amount)} MAD — {fmtPct(r.pct, 1)}</span>
              </div>
              <div className="rule-track">
                <div className="rule-fill" style={{ width: `${Math.min(100, r.pct)}%`, background: r.color }} />
                <div className="rule-target" style={{ left: `${r.target}%` }} />
              </div>
              <div className="rule-bar-meta">
                <span>الهدف: {r.target}%</span>
                <span>{r.pct > r.target ? `أعلى بـ ${(r.pct - r.target).toFixed(1)} نقطة` : 'ضمن الهدف ✓'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
