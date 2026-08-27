import React from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import { formatDateTime } from '../utils/dates';

export default function Audit() {
  const { auditLog } = useApp();

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">سجل <em>العمليات</em></div>
          <div className="pg-sub">// SYSTEM AUDIT LOG // {auditLog.length} EVENTS</div>
        </div>
      </div>

      <div className="audit-table-wrap">
        <div className="audit-row header">
          <div>التاريخ والوقت</div>
          <div>الإجراء</div>
          <div>الكيان</div>
          <div>التفاصيل</div>
          <div></div>
        </div>
        {auditLog.length === 0 && <div className="empty-state">// لا توجد أحداث مسجلة //</div>}
        {auditLog.map((row) => (
          <div className="audit-row" key={row.id}>
            <div className="audit-time">{formatDateTime(row.date)}</div>
            <div className={`audit-action ${row.cls}`}>{row.actionLabel}</div>
            <div className="audit-entity">{row.entity}</div>
            <div style={{ color: 'var(--t2)', fontFamily: 'var(--ar)', fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.detail}</div>
            <div><Icon name={row.cls === 'delete' ? 'del' : row.cls === 'update' ? 'edit' : 'plus'} size={11} style={{ color: 'var(--t4)' }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
