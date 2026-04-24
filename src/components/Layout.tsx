import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { BACKGROUNDS } from '../data/backgrounds';

export default function Layout() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search]);

  return (
    <div className="relative min-h-screen">
      {/* Full-viewport luxury photograph — more present now */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-20 bg-cover bg-center opacity-[0.42]"
        style={{ backgroundImage: `url(${BACKGROUNDS.layout})` }}
      />
      {/* Warm parchment wash — still enough to keep type comfortable but lets the photo hue through */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-canvas/82 via-canvas/75 to-forest-50/60"
      />
      {/* Brand gradient halo up top */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-brand-gradient opacity-[0.14] hero-shimmer"
      />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-8 md:px-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
