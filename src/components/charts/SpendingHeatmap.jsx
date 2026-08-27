import React, { useState } from 'react';
import { fmtMAD } from '../../utils/format';

export default function SpendingHeatmap({ days }) {
  if (!days.length) return <div className="empty-state">// لا توجد بيانات //</div>;
  const maxVal = Math.max(...days.map((d) => d.expenses), 1);
  const [tip, setTip] = useState(null);

  const colorFor = (d) => {
    if (d.isFuture) return 'rgba(255,255,255,0.03)';
    const ratio = d.expenses / maxVal;
    if (ratio === 0) return 'rgba(0,230,118,0.06)';
    if (ratio < 0.25) return 'rgba(0,230,118,0.28)';
    if (ratio < 0.5) return 'rgba(255,193,7,0.45)';
    if (ratio < 0.75) return 'rgba(255,61,90,0.55)';
    return 'rgba(255,61,90,0.9)';
  };

  return (
    <div className="heatmap-wrap" style={{ position: 'relative' }}>
      <div className="hm-labels">
        {days.map((d) => <div className="hm-lbl" key={d.key}>{d.date.getDate()}</div>)}
      </div>
      <div className="heatmap-grid">
        {days.map((d) => (
          <div
            key={d.key}
            className="hm-cell"
            style={{ background: colorFor(d) }}
            onMouseEnter={(e) => setTip({ x: e.clientX, y: e.clientY, text: `${d.label}: ${fmtMAD(d.expenses)} MAD` })}
            onMouseMove={(e) => setTip((t) => t && ({ ...t, x: e.clientX, y: e.clientY }))}
            onMouseLeave={() => setTip(null)}
          />
        ))}
      </div>
      {tip && (
        <div className="hm-tip" style={{ left: tip.x + 12, top: tip.y - 30 }}>{tip.text}</div>
      )}
    </div>
  );
}
