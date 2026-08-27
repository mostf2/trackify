import React from 'react';

export function Panel({ title, badge, chips, span2, children, bodyStyle, bodyClassName }) {
  return (
    <div className={'panel' + (span2 ? ' span2' : '')}>
      {(title || badge || chips) && (
        <div className="p-head">
          {title && <div className="p-title">{title}</div>}
          {chips ? chips : (badge && <span className="p-badge">{badge}</span>)}
        </div>
      )}
      <div className={bodyClassName || 'p-body'} style={bodyStyle}>
        {children}
      </div>
    </div>
  );
}

export default Panel;
