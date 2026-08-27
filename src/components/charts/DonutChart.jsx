import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { fmtMAD } from '../../utils/format';

function DonutTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0];
  return (
    <div className="flow-tooltip" dir="rtl">
      <div className="flow-tooltip-row">
        <span className="name"><span className="swatch" style={{ background: d.payload.color }} />{d.name}</span>
        <span className="val">{fmtMAD(d.value)} MAD</span>
      </div>
    </div>
  );
}

export default function DonutChart({ data, centerLabel = 'TOTAL', centerColor = 'var(--op-green)', height = 210 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const filtered = data.filter((d) => d.value > 0);

  if (!filtered.length) {
    return <div className="empty-state">// لا توجد بيانات لهذه الفترة //</div>;
  }

  return (
    <div style={{ position: 'relative', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={filtered}
            dataKey="value"
            nameKey="name"
            innerRadius="68%"
            outerRadius="92%"
            paddingAngle={2}
            stroke="var(--card)"
            strokeWidth={2}
            isAnimationActive
            animationDuration={600}
          >
            {filtered.map((d, i) => <Cell key={i} fill={d.color} />)}
          </Pie>
          <Tooltip content={<DonutTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: '1.05rem', color: centerColor }}>{Math.round(total).toLocaleString()}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: '0.58rem', color: 'var(--t4)', letterSpacing: 1 }}>{centerLabel}</div>
      </div>
    </div>
  );
}
