import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import Panel from '../components/common/Panel';
import AdvancedFlowChart from '../components/charts/AdvancedFlowChart';
import WeeklyBarChart from '../components/charts/WeeklyBarChart';
import RadialCategoryChart from '../components/charts/RadialCategoryChart';
import { AccountPieChart, WeekdayChart } from '../components/charts/AccountPieChart';
import DonutChart from '../components/charts/DonutChart';
import { bucketTransactions } from '../utils/aggregate';
import { WD_SHORT } from '../utils/dates';
import { fmtMAD } from '../utils/format';

export default function Analytics() {
  const { today, period, transactions, categoryTotals, accountTotals, categories, earliestDate } = useApp();

  // last 8 weeks of weekly totals, independent of header period (broader trend context)
  const weeklyData = useMemo(
    () => bucketTransactions(transactions, {
      start: new Date(today.getTime() - 8 * 7 * 86400000),
      end: today, granularity: 'week', openingBalance: 0,
    }),
    [transactions, today]
  );

  const weekdayData = useMemo(() => {
    const sums = [0, 0, 0, 0, 0, 0, 0];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    transactions.filter((t) => t.type === 'expense' && t.date >= period.start && t.date <= period.end).forEach((t) => {
      const d = t.date.getDay();
      sums[d] += t.amount; counts[d]++;
    });
    // Sat-first ordering to match the app's week convention
    const order = [6, 0, 1, 2, 3, 4, 5];
    return order.map((d) => ({ label: WD_SHORT[d], value: counts[d] ? sums[d] / counts[d] : 0 }));
  }, [transactions, period]);

  const incomeCat = categories.find((c) => c.isIncome);
  const incomeByCat = useMemo(() => {
    // breakdown of income sources by description clustering (simple heuristic) for the polar chart
    const map = new Map();
    transactions.filter((t) => t.type === 'income' && t.date >= period.start && t.date <= period.end).forEach((t) => {
      map.set(t.description, (map.get(t.description) || 0) + t.amount);
    });
    const palette = ['#00e676', '#00d4ff', '#ffab00', '#b388ff', '#ff3d5a', '#40c4ff'];
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value], i) => ({ name, value, color: palette[i % palette.length] }));
  }, [transactions, period]);

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">المبيانات <em>التحليلية</em></div>
          <div className="pg-sub">// ADVANCED ANALYTICS ENGINE // REAL-TIME CHARTING</div>
        </div>
        <div className="pg-stamp">الفترة النشطة<br /><span style={{ color: 'var(--op-green)' }}>{period.label}</span></div>
      </div>

      {/* ══ ADVANCED FLOW CHART — hero placement, control panel open by default ══ */}
      <AdvancedFlowChart
        transactions={transactions}
        anchorEnd={period.end}
        earliestAvailable={earliestDate}
        periodLabel={period.label}
        defaultOptionsOpen
        defaultRange="30d"
        defaultGranularity="day"
        defaultShowPredictions
        defaultShowBrush
      />

      <div className="g2">
        <Panel title={<><Icon name="chart" size={14} /> الاتجاه الأسبوعي</>} badge="8 WEEKS">
          <WeeklyBarChart data={weeklyData.map((w) => ({ label: w.label, income: w.income, expenses: w.expenses }))} />
        </Panel>
        <Panel title={<><Icon name="ins" size={14} /> توزيع مصادر الدخل</>} badge="POLAR">
          <RadialCategoryChart data={incomeByCat} />
        </Panel>
      </div>

      <div className="g3">
        <Panel title="توزيع حسب الحساب" badge="ACCOUNTS">
          <AccountPieChart data={accountTotals.map((a) => ({ name: a.name, value: a.spent, color: a.color }))} />
        </Panel>
        <Panel title="متوسط الإنفاق حسب اليوم" badge="WEEKDAY">
          <WeekdayChart data={weekdayData} />
        </Panel>
        <Panel title="حصص الفئات" badge="SHARE">
          <DonutChart
            data={categoryTotals.map((c) => ({ name: c.name, value: c.total, color: c.color }))}
            centerLabel="EXPENSES"
            centerColor="var(--red)"
          />
        </Panel>
      </div>
    </div>
  );
}
