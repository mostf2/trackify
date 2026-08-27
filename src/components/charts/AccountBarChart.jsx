import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Legend } from 'recharts';
import { fmtMAD } from '../../utils/format';

function AccTooltip({ active, payload, label }) {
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

export default function AccountBarChart({ data, height = 170 }) {
  if (!data.length) return <div className="empty-state">// لا توجد بيانات //</div>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid stroke="rgba(0,230,118,0.06)" horizontal={false} />
          <XAxis type="number" hide />
          <YAxis
            type="category" dataKey="name" width={86}
            tick={{ fill: 'var(--t2)', fontFamily: 'var(--ar)', fontSize: 11 }}
            axisLine={false} tickLine={false}
          />
          <Tooltip content={<AccTooltip />} cursor={{ fill: 'rgba(0,230,118,0.05)' }} />
          <Legend
            wrapperStyle={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--t2)' }}
            iconType="circle" iconSize={8}
          />
          <Bar dataKey="expense" name="مصروف" fill="var(--red)" fillOpacity={0.75} radius={[0, 3, 3, 0]} barSize={9} isAnimationActive animationDuration={600} />
          <Bar dataKey="income" name="دخل" fill="var(--op-green)" fillOpacity={0.75} radius={[0, 3, 3, 0]} barSize={9} isAnimationActive animationDuration={600} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
