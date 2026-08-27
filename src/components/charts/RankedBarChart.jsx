import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, Tooltip, CartesianGrid, LabelList } from 'recharts';
import { fmtMAD } from '../../utils/format';

function BarTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0];
  return (
    <div className="flow-tooltip" dir="rtl">
      <div className="flow-tooltip-row">
        <span className="name"><span className="swatch" style={{ background: d.payload.color }} />{d.payload.name}</span>
        <span className="val">{fmtMAD(d.value)} MAD</span>
      </div>
    </div>
  );
}

export default function RankedBarChart({ data, height = 170 }) {
  const filtered = data.filter((d) => d.value > 0);
  if (!filtered.length) {
    return <div className="empty-state">// لا توجد بيانات لهذه الفترة //</div>;
  }
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={filtered} layout="vertical" margin={{ top: 4, right: 34, left: 4, bottom: 4 }}>
          <CartesianGrid stroke="rgba(0,230,118,0.06)" horizontal={false} />
          <XAxis type="number" hide />
          <YAxis
            type="category" dataKey="name" width={72}
            tick={{ fill: 'var(--t2)', fontFamily: 'var(--ar)', fontSize: 11 }}
            axisLine={false} tickLine={false}
          />
          <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(0,230,118,0.05)' }} />
          <Bar dataKey="value" radius={[0, 3, 3, 0]} isAnimationActive animationDuration={600} barSize={14}>
            {filtered.map((d, i) => <Cell key={i} fill={d.color} />)}
            <LabelList
              dataKey="value"
              position="right"
              formatter={(v) => fmtMAD(v)}
              style={{ fill: 'var(--t3)', fontFamily: 'var(--mono)', fontSize: 10 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
