import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import Panel from '../components/common/Panel';
import GaugeChart from '../components/charts/GaugeChart';
import { fmtMAD, fmtPct } from '../utils/format';
import { bucketTransactions } from '../utils/aggregate';
import { addMonths } from '../utils/dates';

export default function Freedom() {
  const { transactions, accounts, totalWealth, today } = useApp();

  const monthlyAvgExpense = useMemo(() => {
    const start = addMonths(today, -6);
    const buckets = bucketTransactions(transactions, { start, end: today, granularity: 'month', openingBalance: 0 });
    const withData = buckets.filter((b) => b.expenses > 0);
    if (!withData.length) return 0;
    return withData.reduce((s, b) => s + b.expenses, 0) / withData.length;
  }, [transactions, today]);

  const liquidSavings = accounts.filter((a) => a.type === 'savings' || a.type === 'bank' || a.type === 'cash').reduce((s, a) => s + Math.max(0, a.balance), 0);
  const runwayMonths = monthlyAvgExpense > 0 ? liquidSavings / monthlyAvgExpense : 0;
  const fiNumber = monthlyAvgExpense * 12 * 25; // 4% rule
  const fiProgress = fiNumber > 0 ? Math.min(100, (totalWealth / fiNumber) * 100) : 0;

  const runwayColor = runwayMonths >= 6 ? 'var(--op-green)' : runwayMonths >= 3 ? 'var(--amber)' : 'var(--red)';

  const tips = [
    { color: 'green', ico: '💡', text: <>هدف صندوق الطوارئ المثالي هو تغطية <b>3 إلى 6 أشهر</b> من مصاريفك الأساسية. أنت حالياً عند <b>{runwayMonths.toFixed(1)} شهر</b>.</> },
    { color: 'amber', ico: '📊', text: <>قاعدة <b>4%</b> تقول إنك تحتاج لثروة تعادل <b>25 ضعف</b> مصروفك السنوي لتحقيق الاستقلال المالي.</> },
    { color: 'cyan', ico: '🎯', text: <>رفع معدل الادخار من دخلك بنسبة <b>5%</b> إضافية يمكن أن يقلص سنوات الوصول للاستقلال المالي بشكل ملحوظ.</> },
    { color: 'gold', ico: '⚡', text: <>راجع اشتراكاتك الشهرية بانتظام — إلغاء اشتراك واحد غير مستخدم يوفر أحياناً أكثر من <b>1,000 MAD</b> سنوياً.</> },
  ];

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">الحرية <em>المالية</em></div>
          <div className="pg-sub">// FINANCIAL INDEPENDENCE TRACKER</div>
        </div>
      </div>

      <div className="kpi-row" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className={`kpi-box ${runwayMonths >= 6 ? 'green' : runwayMonths >= 3 ? 'amber' : 'red'}`}>
          <div className="kpi-head">
            <div className="kpi-ico"><Icon name="freedom" size={26} style={{ color: runwayColor }} /></div>
            <span className={`kpi-tag ${runwayMonths >= 6 ? 'green' : runwayMonths >= 3 ? 'amber' : 'red'}`}>RUNWAY</span>
          </div>
          <div className="kpi-val" style={{ color: runwayColor }}>{runwayMonths.toFixed(1)} شهر</div>
          <div className="kpi-lbl">مدة الصمود بالسيولة الحالية</div>
        </div>
        <div className="kpi-box gold">
          <div className="kpi-head">
            <div className="kpi-ico"><Icon name="target" size={26} style={{ color: 'var(--gold)' }} /></div>
            <span className="kpi-tag gold">FI NUMBER</span>
          </div>
          <div className="kpi-val" style={{ color: 'var(--gold)' }}>{fmtMAD(fiNumber)}</div>
          <div className="kpi-lbl">رقم الاستقلال المالي (قاعدة 4%)</div>
        </div>
        <div className="kpi-box cyan">
          <div className="kpi-head">
            <div className="kpi-ico"><Icon name="wallet" size={26} style={{ color: 'var(--cyan)' }} /></div>
            <span className="kpi-tag" style={{ background: 'var(--cyan-dim)', color: 'var(--cyan)', borderColor: 'rgba(0,212,255,0.25)' }}>WEALTH</span>
          </div>
          <div className="kpi-val" style={{ color: 'var(--cyan)' }}>{fmtMAD(totalWealth)}</div>
          <div className="kpi-lbl">صافي الثروة الحالية</div>
        </div>
      </div>

      <div className="g65">
        <Panel title="نصائح لتسريع الاستقلال المالي" badge="TIPS">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tips.map((t, i) => (
              <div className={`fi-tip ${t.color}`} key={i}>
                <div className="fi-tip-ico">{t.ico}</div>
                <div className="fi-tip-txt">{t.text}</div>
              </div>
            ))}
          </div>
          <div className="fi-hint">
            // المعطيات محسوبة بناءً على متوسط ٦ أشهر من المصاريف الفعلية وأرصدة حساباتك الحالية.
          </div>
        </Panel>
        <Panel title="التقدم نحو الاستقلال المالي" badge="PROGRESS">
          <GaugeChart pct={fiProgress} />
        </Panel>
      </div>
    </div>
  );
}
