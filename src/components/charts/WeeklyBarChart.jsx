import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Legend } from 'recharts';
import { fmtAxis, fmtMAD } from '../../utils/format';

function WTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="flow-tooltip" dir="rtl">
      <div className="flow-tooltip-date">{label}</div>
      {payload.map((p) => (
        <div className="flow-tooltip-row" key={p.dataKey}>
          <span className="name"><span className="swatch" style={{ background: p.color }} />{p.name}</span>
          <span className="val">{fmtMAD(p.value)} MAD</span>
        </div>
      ))}
    </div>
  );
}

export default function WeeklyBarChart({ data, height = 220 }) {
  if (!data.length) return <div className="empty-state">// لا توجد بيانات //</div>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(0,230,118,0.06)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: 'var(--t4)', fontFamily: 'var(--mono)', fontSize: 10 }} axisLine={{ stroke: 'rgba(0,230,118,0.12)' }} tickLine={false} />
          <YAxis tick={{ fill: 'var(--t4)', fontFamily: 'var(--mono)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} width={56} />
          <Tooltip content={<WTooltip />} cursor={{ fill: 'rgba(0,230,118,0.05)' }} />
          <Legend wrapperStyle={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--t2)' }} iconType="circle" iconSize={8} />
          <Bar dataKey="income" name="دخل" fill="var(--op-green)" fillOpacity={0.8} radius={[3, 3, 0, 0]} isAnimationActive animationDuration={600} />
          <Bar dataKey="expenses" name="مصروف" fill="var(--red)" fillOpacity={0.8} radius={[3, 3, 0, 0]} isAnimationActive animationDuration={600} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
