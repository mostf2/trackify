import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { fmtMAD, fmtAxis } from '../../utils/format';

function PieTooltip({ active, payload }) {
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

export function AccountPieChart({ data, height = 190 }) {
  const filtered = data.filter((d) => d.value > 0);
  if (!filtered.length) return <div className="empty-state">// لا توجد بيانات //</div>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={filtered} dataKey="value" nameKey="name" outerRadius="78%" stroke="var(--card)" strokeWidth={2} isAnimationActive animationDuration={600}>
            {filtered.map((d, i) => <Cell key={i} fill={d.color} />)}
          </Pie>
          <Tooltip content={<PieTooltip />} />
          <Legend
            iconType="circle" iconSize={8}
            wrapperStyle={{ fontFamily: 'var(--ar)', fontSize: 11, color: 'var(--t2)' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function WdTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="flow-tooltip" dir="rtl">
      <div className="flow-tooltip-date">{label}</div>
      <div className="flow-tooltip-row">
        <span className="name"><span className="swatch" style={{ background: 'var(--cyan)' }} />متوسط الإنفاق</span>
        <span className="val">{fmtMAD(payload[0].value)} MAD</span>
      </div>
    </div>
  );
}

export function WeekdayChart({ data, height = 190 }) {
  if (!data.length) return <div className="empty-state">// لا توجد بيانات //</div>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(0,230,118,0.06)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: 'var(--t4)', fontFamily: 'var(--mono)', fontSize: 10 }} axisLine={{ stroke: 'rgba(0,230,118,0.12)' }} tickLine={false} />
          <YAxis tick={{ fill: 'var(--t4)', fontFamily: 'var(--mono)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} width={56} />
          <Tooltip content={<WdTooltip />} cursor={{ fill: 'rgba(0,212,255,0.06)' }} />
          <Bar dataKey="value" fill="var(--cyan)" fillOpacity={0.75} radius={[3, 3, 0, 0]} isAnimationActive animationDuration={600} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
