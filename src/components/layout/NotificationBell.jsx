import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../../icons/IconSprite';
import { useApp } from '../../context/AppContext';
import { fmtMAD } from '../../utils/format';

export default function NotificationBell() {
  const { subscriptions, budgets, categoryTotals, goals } = useApp();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const notifications = useMemo(() => {
    const list = [];
    subscriptions.filter((s) => s.active && s.daysLeft <= 4).forEach((s) => {
      list.push({
        id: `sub-${s.id}`, icon: 'sub', color: 'var(--purple)',
        text: `اشتراك «${s.description}» يتجدد خلال ${s.daysLeft} ${s.daysLeft === 1 ? 'يوم' : 'أيام'} — ${fmtMAD(s.amount)} MAD`,
        time: 'اشتراكات',
      });
    });
    budgets.forEach((b) => {
      const cat = categoryTotals.find((c) => c.id === b.categoryId);
      if (!cat) return;
      const pct = (cat.total / b.amount) * 100;
      if (pct >= 80) {
        list.push({
          id: `bud-${b.categoryId}`, icon: 'bud', color: pct >= 100 ? 'var(--red)' : 'var(--amber)',
          text: `تجاوزت ${pct.toFixed(0)}% من ميزانية «${cat.name}» (${fmtMAD(cat.total)}/${fmtMAD(b.amount)})`,
          time: 'الميزانية',
        });
      }
    });
    goals.forEach((g) => {
      const pct = (g.current / g.target) * 100;
      if (pct >= 85) {
        list.push({
          id: `goal-${g.id}`, icon: 'goal', color: 'var(--gold)',
          text: `اقتربت من هدف «${g.name}» — ${pct.toFixed(0)}% مكتمل`,
          time: 'الأهداف',
        });
      }
    });
    return list;
  }, [subscriptions, budgets, categoryTotals, goals]);

  return (
    <div style={{ position: 'relative' }} ref={wrapRef}>
      <button type="button" className="notif-btn" onClick={() => setOpen((o) => !o)} title="الإشعارات">
        <Icon name="bell" size={16} />
        <span className={'notif-dot' + (notifications.length ? ' show' : '')} />
      </button>
      {open && (
        <div className="notif-panel open">
          <div className="notif-panel-head">
            <span>// الإشعارات</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: '0.6rem', color: 'var(--t4)' }}>{notifications.length}</span>
          </div>
          {notifications.length === 0 ? (
            <div className="notif-empty">// لا توجد إشعارات جديدة //</div>
          ) : (
            notifications.map((n) => (
              <div className="notif-item" key={n.id}>
                <div className="notif-ico" style={{ color: n.color, borderColor: n.color }}>
                  <Icon name={n.icon} size={14} />
                </div>
                <div>
                  <div className="notif-text">{n.text}</div>
                  <div className="notif-time">{n.time}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
