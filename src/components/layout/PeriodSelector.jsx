import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { toISODate, parseISODate } from '../../utils/dates';

export default function PeriodSelector() {
  const { period, monthOptions, setPeriodMonth, setPeriodAll, setPeriodCustomRange, setPeriodPresetDays, today } = useApp();
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(toISODate(today));
  const [to, setTo] = useState(toISODate(today));
  const wrapRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const selectValue = period.type === 'month' ? period.value : period.type === 'all' ? 'all' : 'custom';

  const handleSelectChange = (e) => {
    const v = e.target.value;
    if (v === 'custom') { setOpen(true); return; }
    if (v === 'all') { setPeriodAll(); return; }
    setPeriodMonth(v);
  };

  const applyCustom = () => {
    if (!from || !to) return;
    setPeriodCustomRange(parseISODate(from), parseISODate(to));
    setOpen(false);
  };

  const applyPreset = (days) => {
    setPeriodPresetDays(days);
    setOpen(false);
  };

  return (
    <div className="date-range-wrap" ref={wrapRef}>
      <select
        className={'sel-month' + (period.type !== 'month' ? ' range-active' : '')}
        value={selectValue}
        onChange={handleSelectChange}
        title="اختر الفترة الزمنية"
      >
        {monthOptions.map((m) => (
          <option key={m.value} value={m.value}>{m.label}</option>
        ))}
        <option value="all">🌐 كل الفترات</option>
        <option value="custom">📅 نطاق مخصص...</option>
      </select>

      {open && (
        <div className="date-range-panel open">
          <div style={{ fontFamily: 'var(--mono)', fontSize: '0.6rem', letterSpacing: 2, color: 'var(--t3)', marginBottom: 10 }}>
            // CUSTOM DATE RANGE
          </div>
          <div className="dr-row">
            <div>
              <div className="dr-lbl">من تاريخ</div>
              <input className="f-in" type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ fontSize: '0.8rem', padding: '7px 10px' }} />
            </div>
            <div>
              <div className="dr-lbl">إلى تاريخ</div>
              <input className="f-in" type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ fontSize: '0.8rem', padding: '7px 10px' }} />
            </div>
          </div>
          <div className="date-range-btns" style={{ marginBottom: 10 }}>
            <button type="button" className="dr-preset" onClick={() => applyPreset(7)}>7 أيام</button>
            <button type="button" className="dr-preset" onClick={() => applyPreset(30)}>30 يوم</button>
            <button type="button" className="dr-preset" onClick={() => applyPreset(90)}>3 أشهر</button>
            <button type="button" className="dr-preset" onClick={() => { const o = monthOptions[0]; setPeriodMonth(o.value); setOpen(false); }}>هذا الشهر</button>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="submit-btn" onClick={applyCustom} style={{ flex: 1, padding: 8, fontSize: '0.75rem', letterSpacing: 2 }}>// تطبيق //</button>
            <button type="button" className="submit-btn" onClick={() => setOpen(false)} style={{ padding: '8px 12px', fontSize: '0.75rem', borderColor: 'var(--b-red)', color: 'var(--red)' }}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
