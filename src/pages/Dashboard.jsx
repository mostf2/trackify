import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import { KpiBox } from '../components/common/KpiBox';
import Panel from '../components/common/Panel';
import AdvancedFlowChart from '../components/charts/AdvancedFlowChart';
import DonutChart from '../components/charts/DonutChart';
import RankedBarChart from '../components/charts/RankedBarChart';
import AccountBarChart from '../components/charts/AccountBarChart';
import SpendingHeatmap from '../components/charts/SpendingHeatmap';
import { ACCOUNT_ICON, ACCOUNT_TYPE_LABEL } from '../components/layout/navConfig';
import { fmtMAD, fmtMADFull } from '../utils/format';
import { bucketTransactions } from '../utils/aggregate';
import { formatDateTime } from '../utils/dates';

export default function Dashboard() {
  const {
    today, period, transactions, periodTransactions, kpis, prevKpis,
    totalWealth, accounts, categoryTotals, accountTotals, earliestDate: _e,
  } = useApp();

  const heatmapDays = useMemo(
    () => bucketTransactions(transactions, { start: period.start, end: period.end, granularity: 'day', openingBalance: 0 }),
    [transactions, period]
  );

  const recentTx = useMemo(() => transactions.slice(0, 8), [transactions]);
  const categoryMap = useApp().categories;
  const accountMap = useApp().accounts;

  const catById = (id) => categoryMap.find((c) => c.id === id);
  const accById = (id) => accountMap.find((a) => a.id === id);

  const stamp = `${formatDateTime(today)}`;

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">لوحة <em>التحكم</em></div>
          <div className="pg-sub">// OPERATIONS DASHBOARD // LIVE ANALYTICS — REACT v5</div>
        </div>
        <div className="pg-stamp">{stamp}<br />الفترة: {period.label}</div>
      </div>

      <div className="kpi-row">
        <KpiBox
          tone="red" tag="ACTIVE" icon="dash" value={`${fmtMAD(kpis.expense)}`}
          momCurrent={kpis.expense} momPrevious={prevKpis.expense}
          label="إجمالي المصروف"
          predict={period.type === 'month' ? `${fmtMAD(kpis.predictedExpense)} MAD` : undefined}
        />
        <KpiBox
          tone="green" tag="OK" icon="chart" value={`${fmtMAD(kpis.income)}`}
          momCurrent={kpis.income} momPrevious={prevKpis.income}
          label="إجمالي الدخل"
        />
        <KpiBox
          tone="amber" tag="BALANCE" icon="bud" value={`${fmtMAD(kpis.net)}`}
          label="صافي الفترة"
        />
        <KpiBox
          tone="cyan" tag="COUNT" icon="tx" value={kpis.count}
          label="عدد العمليات"
        />
        <KpiBox
          tone="gold" tag="TOTAL" icon="wallet" value={fmtMAD(totalWealth)}
          sub={`${accounts.length} حساب`} label="الثروة الإجمالية"
          clickable
        />
      </div>

      <div>
        <div style={{ fontFamily: 'var(--head)', fontSize: 'var(--fs-sm)', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--op-green)', marginBottom: 10, paddingRight: 2 }}>
          // الحسابات — نظرة سريعة
        </div>
        <div className="acc-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
          {accounts.map((a) => (
            <Link to="/accounts" key={a.id} className="acc-card" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: a.color }} />
              <div className="acc-card-head">
                <div>
                  <div className="acc-card-name">{a.name}</div>
                  <div className="acc-card-type" style={{ borderColor: `${a.color}44`, color: a.color }}>
                    <Icon name={ACCOUNT_ICON[a.type]} size={11} style={{ verticalAlign: '-2px', marginLeft: 3 }} />
                    {ACCOUNT_TYPE_LABEL[a.type]}
                  </div>
                </div>
              </div>
              <div className="acc-bal-row">
                <span className="acc-bal-val" style={{ color: a.color }}>{fmtMAD(a.balance)}</span>
                <span className="acc-bal-cur">MAD</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ══ ADVANCED FLOW CHART — replaces the old single line chart ══ */}
      <AdvancedFlowChart
        transactions={transactions}
        anchorEnd={period.end}
        earliestAvailable={_e}
        periodLabel={period.label}
        defaultRange="30d"
        defaultGranularity="day"
      />

      <div className="g65">
        <Panel title={<><Icon name="chart" size={14} /> مقارنة الفئات</>} badge="BAR">
          <RankedBarChart data={categoryTotals.map((c) => ({ name: c.name, value: c.total, color: c.color }))} />
        </Panel>
        <Panel title="التصنيفات" badge="DONUT">
          <DonutChart
            data={categoryTotals.map((c) => ({ name: c.name, value: c.total, color: c.color }))}
            centerLabel="TOTAL"
          />
        </Panel>
      </div>

      <div className="g2">
        <Panel title="حسب الحساب" badge="BY ACCOUNT">
          <AccountBarChart data={accountTotals.map((a) => ({ name: a.name, income: a.received, expense: a.spent }))} />
        </Panel>
        <Panel title="خريطة حرارة الإنفاق" badge="SPENDING HEATMAP">
          <SpendingHeatmap days={heatmapDays} />
        </Panel>
      </div>

      <div className="tx-wrap">
        <div className="tx-toolbar">
          <span style={{ fontFamily: 'var(--head)', fontSize: 'var(--fs-md)', fontWeight: 700, letterSpacing: 1, color: 'var(--t1)' }}>آخر العمليات</span>
          <span className="p-badge">RECENT LOG</span>
        </div>
        <table>
          <thead>
            <tr><th>#</th><th>الوصف</th><th>النوع</th><th>الحساب</th><th>الفئة</th><th>التاريخ</th><th>المبلغ</th></tr>
          </thead>
          <tbody>
            {recentTx.map((tx, i) => {
              const cat = catById(tx.categoryId);
              const acc = accById(tx.accountId);
              return (
                <tr key={tx.id}>
                  <td style={{ fontFamily: 'var(--mono)', color: 'var(--t4)' }}>{i + 1}</td>
                  <td className="tx-desc">{tx.description}</td>
                  <td><span className={`tx-type ${tx.type}`}>{tx.type === 'income' ? 'دخل' : 'مصروف'}</span></td>
                  <td className="tx-acc">{acc?.name || '—'}</td>
                  <td><span className="cat-pill" style={{ background: `${cat?.color}18`, color: cat?.color }}>{cat?.name}</span></td>
                  <td className="tx-date">{tx.date.toLocaleDateString('en-GB')}</td>
                  <td className={`tx-amt ${tx.type}`}>{tx.type === 'income' ? '+' : '-'}{fmtMAD(tx.amount)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
