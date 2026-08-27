import React from 'react';
import { NavLink } from 'react-router-dom';
import { Icon } from '../../icons/IconSprite';
import { useApp } from '../../context/AppContext';
import { NAV_ITEMS, ACCOUNT_ICON } from './navConfig';
import { fmtMAD } from '../../utils/format';

export default function Sidebar() {
  const { accounts, transactions, subscriptions, goals, totalWealth, budgets, kpis } = useApp();

  const badgeValue = {
    accounts: accounts.length,
    transactions: transactions.length,
    subscriptions: subscriptions.filter((s) => s.active).length,
    goals: goals.length,
  };

  const maxBal = Math.max(...accounts.map((a) => Math.abs(a.balance)), 1);
  const monthlyBudget = budgets.reduce((s, b) => s + b.amount, 0) || 8000;
  const budgetPct = Math.min(100, (kpis.expense / monthlyBudget) * 100);
  const budgetColor = budgetPct > 90 ? 'var(--red)' : budgetPct > 70 ? 'var(--amber)' : 'var(--op-green)';

  return (
    <nav className="sidebar">
      <div className="nav-sec">// NAVIGATION</div>
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.exact}
          className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
        >
          <Icon name={item.icon} className="n-ico" />
          {item.label}
          {item.badge && (
            <span
              className="n-badge"
              style={item.badgeColor === 'purple'
                ? { background: 'rgba(179,136,255,0.15)', color: 'var(--purple)' }
                : item.badgeColor === 'gold'
                ? { background: 'rgba(255,215,0,0.12)', color: 'var(--gold)' }
                : undefined}
            >
              {badgeValue[item.badge] ?? 0}
            </span>
          )}
        </NavLink>
      ))}

      <div className="nav-sep" />
      <div className="nav-sec">// الثروة الإجمالية</div>
      <div className="wealth-widget">
        <div className="wealth-lbl">TOTAL NET WORTH</div>
        <div className="wealth-val">{fmtMAD(totalWealth)} MAD</div>
        <div className="wealth-sub">{accounts.length} حساب نشط</div>
        <div className="wealth-accounts">
          {accounts.slice(0, 5).map((a) => (
            <div className="wealth-acc-row" key={a.id}>
              <span className="wealth-acc-name">{a.name}</span>
              <span className="wealth-acc-amt" style={{ color: a.color }}>{fmtMAD(a.balance)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="nav-sep" />
      <div className="nav-sec">// الحسابات</div>
      <div>
        {accounts.map((a) => (
          <div className="acc-mini" key={a.id}>
            <div className="acc-mini-top">
              <span className="acc-mini-name">
                <Icon name={ACCOUNT_ICON[a.type] || 'acc-other'} size={13} style={{ verticalAlign: 'middle', marginLeft: 4, color: a.color }} />
                {a.name}
              </span>
              <span className="acc-mini-bal" style={{ color: a.color }}>{fmtMAD(a.balance)}</span>
            </div>
            <div className="acc-mini-bar">
              <div className="acc-mini-fill" style={{ width: `${Math.max(4, (Math.abs(a.balance) / maxBal) * 100)}%`, background: a.color }} />
            </div>
          </div>
        ))}
      </div>

      <div className="nav-sep" />
      <div className="bm-box">
        <div className="bm-row">
          <span>الميزانية الشهرية</span>
          <span className="bm-pct" style={{ color: budgetColor }}>{budgetPct.toFixed(0)}%</span>
        </div>
        <div className="bm-track">
          <div className="bm-fill" style={{ width: `${budgetPct}%`, background: budgetColor }} />
        </div>
        <div className="bm-nums">{fmtMAD(kpis.expense)} / {fmtMAD(monthlyBudget)} MAD</div>
      </div>
    </nav>
  );
}
