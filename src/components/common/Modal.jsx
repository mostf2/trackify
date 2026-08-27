import React, { useEffect } from 'react';
import { Icon } from '../../icons/IconSprite';

export default function Modal({ open, onClose, title, icon, children, wide = false, maxWidth }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="ov open" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className={wide ? 'modal-wide' : 'modal'} style={maxWidth ? { maxWidth } : undefined}>
        <div className="m-head">
          <div className="m-title">
            {icon && <Icon name={icon} size={14} />}
            {title}
          </div>
          <button type="button" className="m-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
