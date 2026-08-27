import React from 'react';
import { useApp } from '../../context/AppContext';

export default function ToastHost() {
  const { toasts } = useApp();
  return (
    <>
      {toasts.map((t, i) => (
        <div
          key={t.id}
          className={'toast show' + (t.isError ? ' err' : ' ok')}
          style={{ bottom: 22 + i * 52 }}
        >
          {t.message}
        </div>
      ))}
    </>
  );
}
