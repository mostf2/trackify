import React, { useEffect, useState } from 'react';
import { Icon } from '../../icons/IconSprite';
import { useApp } from '../../context/AppContext';
import PeriodSelector from './PeriodSelector';
import NotificationBell from './NotificationBell';
import AddTransactionModal from './AddTransactionModal';

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export default function Topbar() {
  const { theme, toggleTheme, fullscreen, toggleFullscreen } = useApp();
  const now = useClock();
  const [status, setStatus] = useState('CONNECTING');
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStatus('DB ONLINE'), 650);
    return () => clearTimeout(t);
  }, []);

  const p = (n) => String(n).padStart(2, '0');
  const clock = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
  const dateStr = `${p(now.getDate())}/${p(now.getMonth() + 1)}/${now.getFullYear()}`;

  return (
    <header className="topbar">
      <div className="logo-zone">
        <svg className="logo-hex" viewBox="0 0 40 40"><use href="#s-logo" /></svg>
        <div>
          <div className="logo-name">TRACK<em>FLOW</em></div>
          <div className="logo-tag">REACT // FULL ANALYTICS // v5.0</div>
        </div>
      </div>

      <div className="topbar-mid">
        <div className="pulse" />
        <span>{clock}</span>
        <span style={{ color: 'var(--t4)' }}>//</span>
        <span>{dateStr}</span>
        <span style={{ color: 'var(--t4)' }}>//</span>
        <span style={{ color: status === 'DB ONLINE' ? 'var(--op-green)' : 'var(--amber)', fontWeight: 600, letterSpacing: 1 }}>{status}</span>
      </div>

      <div className="topbar-right">
        {fullscreen && (
          <button type="button" className="fullscreen-exit" style={{ display: 'flex' }} onClick={toggleFullscreen}>
            <Icon name="exit-fs" size={13} /> خروج من ملء الشاشة
          </button>
        )}
        <PeriodSelector />
        <NotificationBell />
        <button type="button" className="theme-btn" onClick={toggleTheme} title="تبديل المظهر">
          <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={15} />
        </button>
        <button type="button" className="fullscreen-btn" onClick={toggleFullscreen} title="ملء الشاشة">
          <Icon name={fullscreen ? 'exit-fs' : 'fullscreen'} size={14} />
        </button>
        <button type="button" className="btn-log" onClick={() => setAddOpen(true)}>
          <Icon name="plus" size={13} />
          سجّل عملية
        </button>
      </div>

      <AddTransactionModal open={addOpen} onClose={() => setAddOpen(false)} />
    </header>
  );
}
