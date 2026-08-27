import React from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { fmtMAD } from '../../utils/format';

function RTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0];
  return (
    <div className="flow-tooltip" dir="rtl">
      <div className="flow-tooltip-row">
        <span className="name"><span className="swatch" style={{ background: d.payload.color }} />{d.payload.name}</span>
        <span className="val">{fmtMAD(d.payload.value)} MAD</span>
      </div>
    </div>
  );
}

export default function RadialCategoryChart({ data, height = 220 }) {
  const filtered = data.filter((d) => d.value > 0).slice(0, 6).map((d) => ({ ...d, fill: d.color }));
  if (!filtered.length) return <div className="empty-state">// لا توجد بيانات //</div>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          data={filtered}
          innerRadius="22%"
          outerRadius="95%"
          startAngle={90}
          endAngle={-270}
        >
          <RadialBar dataKey="value" background={{ fill: 'rgba(255,255,255,0.04)' }} cornerRadius={3} isAnimationActive animationDuration={650} />
          <Tooltip content={<RTooltip />} />
          <Legend
            iconType="circle" iconSize={8} layout="vertical" verticalAlign="middle" align="right"
            wrapperStyle={{ fontFamily: 'var(--ar)', fontSize: 11, color: 'var(--t2)', right: 0 }}
            formatter={(_, entry) => entry?.payload?.name}
          />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
}
