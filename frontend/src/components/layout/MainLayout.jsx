import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function MainLayout() {
  const [mini, setMini] = useState(() => {
    try {
      return localStorage.getItem('payanam-sidebar-mini') === '1';
    } catch {
      return false;
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('payanam-sidebar-mini', mini ? '1' : '0');
    } catch {
      // Storage may be unavailable in private browsing.
    }
  }, [mini]);

  return (
    <div
      className={`min-h-screen lg:grid lg:transition-[grid-template-columns] lg:duration-200 ${
        mini ? 'lg:grid-cols-[76px_1fr]' : 'lg:grid-cols-[252px_1fr]'
      }`}
    >
      <Sidebar
        mini={mini}
        open={open}
        onToggle={() => setMini((value) => !value)}
        onClose={() => setOpen(false)}
      />

      <div
        className={`fixed inset-0 z-30 bg-ink/25 lg:hidden ${
          open ? 'block' : 'hidden'
        }`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <div className="min-w-0">
        <Topbar onMenu={() => setOpen(true)} />

        <div className="px-4 pb-12 pt-1 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
