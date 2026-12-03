import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/events', label: 'Events' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/teams', label: 'Teams' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/posters', label: 'Posters' },
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
];

export default function MenuOverlay({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-arena-field text-arena-cream transition-opacity duration-300 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!isOpen}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div
        className="absolute inset-x-0 top-0 z-10 flex items-center justify-between"
        style={{
          paddingLeft: 'clamp(20px, 2.3506vw, 48px)',
          paddingRight: 'clamp(20px, 2.3506vw, 48px)',
          paddingTop: 'clamp(18px, 1.8119vw, 37px)',
        }}
      >
        <span
          className="font-helvetica uppercase text-[#fbeee0]/55"
          style={{
            fontSize: 'clamp(11px, 0.9794vw, 18px)',
            letterSpacing: '0.14em',
          }}
        >
          // FROLIC ARENA MENU
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          tabIndex={isOpen ? 0 : -1}
          className="inline-flex items-center gap-2 border border-[#fbeee0]/25 px-4 py-2 font-helvetica text-xs font-medium uppercase tracking-widest text-[#ffecd8] transition-colors hover:border-[#e0341f] hover:text-[#e0341f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
        >
          <span>Close</span>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav
        className="flex h-full flex-col gap-2 overflow-y-auto px-8 py-20 [justify-content:safe_center]"
        data-lenis-prevent="true"
        aria-label="Main navigation"
      >
        {NAV_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
            className="wordmark shrink-0 leading-[1.05] transition-colors hover:text-arena-red focus:outline-none focus-visible:text-arena-red aria-[current=page]:text-arena-red"
            style={{
              fontSize: 'max(26px, min(11vw, -16px + 8.6svh))',
            }}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
