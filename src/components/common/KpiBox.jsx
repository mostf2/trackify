import React from 'react';
import { Icon } from '../../icons/IconSprite';
import { fmtMAD } from '../../utils/format';

function MomBadge({ current, previous }) {
  if (!previous) return null;
  const diff = current - previous;
  const pct = previous !== 0 ? (diff / previous) * 100 : 0;
  const cls = Math.abs(pct) < 1 ? 'flat' : pct > 0 ? 'up' : 'down';
  const arrow = cls === 'flat' ? '→' : cls === 'up' ? '▲' : '▼';
  return (
    <div className={`mom-badge ${cls}`}>
      {arrow} {Math.abs(pct).toFixed(1)}% مقارنة بالفترة السابقة
    </div>
  );
}

export function KpiBox({ tone, tag, icon, value, sub, label, momCurrent, momPrevious, predict, clickable, onClick }) {
  return (
    <div className={`kpi-box ${tone}`} style={clickable ? { cursor: 'pointer' } : undefined} onClick={onClick}>
      <div className="kpi-head">
        <div className="kpi-ico"><Icon name={icon} size={26} style={{ color: `var(--${tone === 'gold' ? 'gold' : tone === 'red' ? 'red' : tone === 'green' ? 'op-green' : tone === 'amber' ? 'amber' : 'cyan'})` }} /></div>
        <span className={`kpi-tag ${tone === 'cyan' ? '' : tone}`} style={tone === 'cyan' ? { background: 'var(--cyan-dim)', color: 'var(--cyan)', borderColor: 'rgba(0,212,255,0.25)' } : undefined}>{tag}</span>
      </div>
      <div className="kpi-val">{value}</div>
      {(momCurrent != null && momPrevious != null) && <MomBadge current={momCurrent} previous={momPrevious} />}
      {sub && <div className="kpi-sub">{sub}</div>}
      <div className="kpi-lbl">{label}</div>
      {predict && (
        <div className="kpi-predict">
          <span className="kpi-predict-val" style={{ color: 'var(--amber)' }}>{predict}</span>
          <span className="kpi-predict-lbl">متوقع نهاية الفترة</span>
        </div>
      )}
    </div>
  );
}
