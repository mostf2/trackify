import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import { fmtMAD, fmtPct } from '../utils/format';
import { bucketTransactions } from '../utils/aggregate';
import { WD_FULL } from '../utils/dates';

function InsightCard({ icon, color, label, value, desc }) {
  return (
    <div className="ins-card">
      <div className="ins-line" style={{ background: color }} />
      <div className="kpi-ico" style={{ marginBottom: 10 }}><Icon name={icon} size={24} style={{ color }} /></div>
      <div className="ins-lbl">{label}</div>
      <div className="ins-val" style={{ color }}>{value}</div>
      <div className="ins-desc">{desc}</div>
    </div>
  );
}

export default function Insights() {
  const { transactions, periodTransactions, period, kpis, categoryTotals, subscriptions } = useApp();

  const dailyBuckets = useMemo(
    () => bucketTransactions(transactions, { start: period.start, end: period.end, granularity: 'day', openingBalance: 0 }),
    [transactions, period]
  );

  const topDay = useMemo(() => {
    if (!dailyBuckets.length) return null;
    return dailyBuckets.reduce((max, d) => (d.expenses > (max?.expenses || 0) ? d : max), null);
  }, [dailyBuckets]);

  const topCategory = categoryTotals[0];
  const days = Math.max(1, Math.round((period.end - period.start) / 86400000) + 1);
  const dailyAvg = kpis.expense / days;
  const savingsRate = kpis.income > 0 ? (kpis.net / kpis.income) * 100 : 0;
  const subsTotal = subscriptions.filter((s) => s.active).reduce((s, x) => s + x.amount, 0);

  const busiestWeekday = useMemo(() => {
    const counts = new Array(7).fill(0);
    periodTransactions.forEach((t) => counts[t.date.getDay()]++);
    let maxIdx = 0;
    counts.forEach((c, i) => { if (c > counts[maxIdx]) maxIdx = i; });
    return { day: WD_FULL[maxIdx], count: counts[maxIdx] };
  }, [periodTransactions]);

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">الرؤى <em>التحليلية</em></div>
          <div className="pg-sub">// SMART INSIGHTS ENGINE // {period.label}</div>
        </div>
      </div>

      <div className="ins-grid">
        <InsightCard
          icon="ins" color="var(--red)"
          label="أعلى يوم إنفاق"
          value={topDay ? fmtMAD(topDay.expenses) : '—'}
          desc={topDay ? `سُجّل في ${topDay.label} — راقب هذا النمط لتفادي تكراره.` : 'لا توجد بيانات كافية بعد.'}
        />
        <InsightCard
          icon="cat" color={topCategory?.color || 'var(--amber)'}
          label="الفئة الأكثر استهلاكاً"
          value={topCategory ? topCategory.name : '—'}
          desc={topCategory ? `${fmtMAD(topCategory.total)} MAD خلال هذه الفترة — ${fmtPct((topCategory.total / (kpis.expense || 1)) * 100)} من إجمالي المصروف.` : 'لا توجد مصاريف مسجلة.'}
        />
        <InsightCard
          icon="chart" color="var(--cyan)"
          label="متوسط الإنفاق اليومي"
          value={`${fmtMAD(dailyAvg)} MAD`}
          desc={`بناءً على ${days} يوم في الفترة النشطة.`}
        />
        <InsightCard
          icon="wallet" color={savingsRate >= 20 ? 'var(--op-green)' : savingsRate >= 0 ? 'var(--amber)' : 'var(--red)'}
          label="معدل الادخار"
          value={fmtPct(savingsRate, 1)}
          desc={savingsRate >= 20 ? 'ممتاز! أنت ضمن أو فوق المعدل الموصى به (20%).' : savingsRate >= 0 ? 'معدل معقول، لكن يمكن تحسينه للوصول إلى 20%.' : 'تنبيه: مصروفك يفوق دخلك خلال هذه الفترة.'}
        />
        <InsightCard
          icon="sub" color="var(--purple)"
          label="الاشتراكات الشهرية"
          value={`${fmtMAD(subsTotal)} MAD`}
          desc={`${subscriptions.filter((s) => s.active).length} اشتراك نشط يُخصم تلقائياً كل شهر.`}
        />
        <InsightCard
          icon="calendar" color="var(--gold)"
          label="اليوم الأكثر نشاطاً"
          value={busiestWeekday.day}
          desc={`${busiestWeekday.count} عملية سُجّلت في هذا اليوم من الأسبوع.`}
        />
      </div>
    </div>
  );
}
