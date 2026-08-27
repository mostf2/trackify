import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { fmtPct } from '../../utils/format';

export default function GaugeChart({ pct, height = 240 }) {
  const clamped = Math.min(100, Math.max(0, pct));
  const color = clamped > 80 ? 'var(--red)' : clamped > 60 ? 'var(--amber)' : 'var(--op-green)';
  const data = [{ value: clamped, fill: color }];

  return (
    <div style={{ position: 'relative', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          data={data}
          innerRadius="74%"
          outerRadius="100%"
          startAngle={225}
          endAngle={-45}
          barSize={16}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="value" background={{ fill: 'rgba(0,230,118,0.06)' }} cornerRadius={8} isAnimationActive animationDuration={800} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div style={{ position: 'absolute', top: '62%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}>
        <div style={{ fontFamily: 'var(--mono)', fontWeight: 600, fontSize: '1.9rem', color }}>{fmtPct(clamped)}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: '0.65rem', color: 'var(--t4)', letterSpacing: 1, marginTop: 4 }}>BUDGET USED</div>
      </div>
    </div>
  );
}
