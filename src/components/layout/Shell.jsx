import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import IconSprite from '../../icons/IconSprite';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import ToastHost from './ToastHost';
import { useApp } from '../../context/AppContext';

// Theme/fullscreen are applied on <body> (not a wrapper div) so the
// original body.light / body.fullscreen CSS selectors keep working as-is.
export default function Shell() {
  const { theme, fullscreen } = useApp();

  useEffect(() => {
    document.body.classList.toggle('light', theme === 'light');
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle('fullscreen', fullscreen);
  }, [fullscreen]);

  return (
    <>
      <IconSprite />
      <div className="shell">
        <Topbar />
        <Sidebar />
        <main className="main">
          <Outlet />
        </main>
      </div>
      <ToastHost />
    </>
  );
}
