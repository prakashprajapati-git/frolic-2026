import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import MenuOverlay from './MenuOverlay';
import Footer from './Footer';

export default function Layout() {
  const { pathname, hash } = useLocation();
  const [menuOpenedPath, setMenuOpenedPath] = useState(null);
  const menuOpen = menuOpenedPath === pathname;

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0c0908] text-[#fbeee0] selection:bg-[#ffecd8] selection:text-black">
      <Header
        onOpenMenu={() => setMenuOpenedPath(pathname)}
        menuOpen={menuOpen}
      />
      <MenuOverlay
        isOpen={menuOpen}
        onClose={() => setMenuOpenedPath(null)}
      />
      <main className="relative">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
