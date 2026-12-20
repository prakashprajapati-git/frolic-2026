import { Link, useLocation } from 'react-router-dom';

const VIDEO_BACKDROP_ROUTES = [
  '/events',
  '/schedule',
  '/leaderboard',
  '/live',
  '/feed',
  '/teams',
];

export default function Header({ onOpenMenu, menuOpen }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isLeaderboard = pathname === '/leaderboard';
  const isLive = pathname === '/live';
  const isFeed = pathname === '/feed';
  const hasVideoBackdrop = VIDEO_BACKDROP_ROUTES.includes(pathname);

  const renderActionButtons = () => (
    <>
      {!isLive && (
        <Link to="/live" className="frolic-hdr-btn frolic-live-cta">
          <span aria-hidden="true" className="frolic-btn-sheen frolic-sheen-1" />
          <span className="frolic-live-dot-wrap" aria-hidden="true">
            <span className="frolic-live-dot-ping" />
            <span className="frolic-live-dot-core" />
          </span>
          <span className="frolic-btn-label">LIVE CENTER</span>
        </Link>
      )}

      {!isFeed && (
        <Link to="/feed" className="frolic-hdr-btn frolic-feed-cta">
          <span aria-hidden="true" className="frolic-btn-sheen frolic-sheen-2" />
          <span aria-hidden="true" className="frolic-feed-star">
            ✦
          </span>
          <span className="frolic-btn-label">CAMPUS FEED</span>
        </Link>
      )}

      {!isLeaderboard && (
        <Link to="/leaderboard" className="frolic-hdr-btn frolic-lb-cta">
          <span aria-hidden="true" className="frolic-btn-sheen frolic-sheen-3" />
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="frolic-lb-icon"
          >
            <path d="M5 19h4v-7H5v7zm5 0h4V5h-4v14zm5 0h4v-10h-4v10z" />
          </svg>
          <span className="frolic-btn-label">LEADERBOARD</span>
        </Link>
      )}
    </>
  );

  return (
    <header
      className={
        isHome
          ? 'frolic-header absolute inset-x-0 top-0 z-30 text-[#ffecd8]'
          : hasVideoBackdrop
            ? 'frolic-header relative z-30 border-b border-[#fbeee0]/10 bg-[#0c0908]/60 text-[#ffecd8] backdrop-blur-md'
            : 'frolic-header relative z-30 border-b border-[#fbeee0]/10 bg-[#0c0908] text-[#ffecd8]'
      }
      style={{
        paddingLeft: 'clamp(14px, 2.3506vw, 48px)',
        paddingRight: 'clamp(14px, 2.3506vw, 48px)',
        paddingTop: 'clamp(14px, 1.8119vw, 34px)',
        paddingBottom: isHome ? '0px' : 'clamp(14px, 1.6vw, 30px)',
      }}
    >
      <style>{`
        /* Strictly GPU-composited (transform + opacity only) — zero repaint lag */
        @keyframes frolic-sheen-glide {
          0% { transform: translate3d(-150%, 0, 0) skewX(-22deg); opacity: 0; }
          10% { opacity: 1; }
          32% { transform: translate3d(290%, 0, 0) skewX(-22deg); opacity: 0; }
          100% { transform: translate3d(290%, 0, 0) skewX(-22deg); opacity: 0; }
        }
        @keyframes frolic-dot-ping {
          0% { transform: scale(1); opacity: 0.85; }
          75%, 100% { transform: scale(2.3); opacity: 0; }
        }
        @keyframes frolic-star-pulse {
          0%, 100% { transform: scale(1); opacity: 0.82; }
          50% { transform: scale(1.22); opacity: 1; }
        }

        /* Explicit responsive layout */
        .frolic-header .frolic-hdr-tagline {
          display: none;
        }
        .frolic-header .frolic-hdr-desktop-actions {
          display: none;
        }
        .frolic-header .frolic-hdr-mobile-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 10px;
          width: 100%;
        }

        @media (min-width: 768px) {
          .frolic-header .frolic-hdr-desktop-actions {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .frolic-header .frolic-hdr-mobile-actions {
            display: none !important;
          }
        }
        @media (min-width: 1280px) {
          .frolic-header .frolic-hdr-tagline {
            display: block;
          }
        }

        /* Shared Floating Translucent Glass Button Base */
        .frolic-header a.frolic-hdr-btn {
          position: relative;
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: 31px;
          padding: 0 9px;
          border-radius: 5px;
          overflow: hidden;
          text-decoration: none;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
          transition: background-color 180ms ease, border-color 180ms ease, transform 140ms ease;
        }
        .frolic-header a.frolic-hdr-btn:active {
          transform: translateY(1px);
        }
        .frolic-header .frolic-btn-label {
          position: relative;
          z-index: 2;
          white-space: nowrap;
          line-height: 1;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
        }

        /* Lightweight GPU Sheen */
        .frolic-header .frolic-btn-sheen {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 38%;
          pointer-events: none;
          will-change: transform, opacity;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 245, 230, 0.22) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: frolic-sheen-glide 5s ease-in-out infinite;
        }
        .frolic-header .frolic-sheen-1 { animation-delay: 0s; }
        .frolic-header .frolic-sheen-2 { animation-delay: 1.6s; }
        .frolic-header .frolic-sheen-3 { animation-delay: 3.2s; }

        /* 1. LIVE CENTER — Translucent Crimson Glass */
        .frolic-header a.frolic-live-cta {
          background-color: rgba(224, 52, 31, 0.20) !important;
          border: 1px solid rgba(224, 52, 31, 0.78);
          box-shadow:
            inset 0 1px 0 rgba(255, 236, 216, 0.24),
            0 6px 18px rgba(0, 0, 0, 0.36),
            0 0 14px rgba(224, 52, 31, 0.24);
          color: #ffecd8 !important;
        }
        .frolic-header a.frolic-live-cta .frolic-btn-label {
          color: #ffecd8 !important;
        }
        .frolic-header a.frolic-live-cta:hover {
          background-color: rgba(224, 52, 31, 0.85) !important;
          border-color: #f5b942;
          transform: translateY(-1px);
        }
        .frolic-header a.frolic-live-cta:hover .frolic-btn-label {
          color: #ffffff !important;
        }
        .frolic-header .frolic-live-dot-wrap {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 7px;
          height: 7px;
          flex-shrink: 0;
        }
        .frolic-header .frolic-live-dot-ping {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          background-color: #ff452e;
          animation: frolic-dot-ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .frolic-header .frolic-live-dot-core {
          position: relative;
          width: 5.5px;
          height: 5.5px;
          border-radius: 9999px;
          background-color: #ff452e;
        }
        .frolic-header a.frolic-live-cta:hover .frolic-live-dot-ping,
        .frolic-header a.frolic-live-cta:hover .frolic-live-dot-core {
          background-color: #ffffff;
        }

        /* 2. CAMPUS FEED — Translucent Amber-Gold Glass */
        .frolic-header a.frolic-feed-cta {
          background-color: rgba(245, 185, 66, 0.14) !important;
          border: 1px solid rgba(245, 185, 66, 0.56);
          border-left: 2.5px solid #f5b942;
          box-shadow:
            inset 0 1px 0 rgba(254, 243, 199, 0.20),
            0 6px 18px rgba(0, 0, 0, 0.34);
          color: #fde68a !important;
        }
        .frolic-header a.frolic-feed-cta .frolic-btn-label {
          color: #fde68a !important;
        }
        .frolic-header a.frolic-feed-cta:hover {
          background-color: rgba(245, 185, 66, 0.30) !important;
          border-color: #fde68a;
          transform: translateY(-1px);
        }
        .frolic-header a.frolic-feed-cta:hover .frolic-btn-label {
          color: #ffffff !important;
        }
        .frolic-header .frolic-feed-star {
          position: relative;
          z-index: 2;
          font-size: 9.5px;
          color: #f5b942;
          flex-shrink: 0;
          display: inline-block;
          animation: frolic-star-pulse 2.6s ease-in-out infinite;
        }

        /* 3. LEADERBOARD — Translucent Frosted Ivory Glass (Icon Always Visible) */
        .frolic-header a.frolic-lb-cta {
          background-color: rgba(251, 238, 224, 0.18) !important;
          border: 1px solid rgba(251, 238, 224, 0.62);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.32),
            0 6px 18px rgba(0, 0, 0, 0.34);
          color: #fbeee0 !important;
        }
        .frolic-header a.frolic-lb-cta .frolic-btn-label {
          color: #ffffff !important;
        }
        .frolic-header a.frolic-lb-cta:hover {
          background-color: rgba(251, 238, 224, 0.90) !important;
          border-color: #ffffff;
          transform: translateY(-1px);
        }
        .frolic-header a.frolic-lb-cta:hover .frolic-btn-label {
          color: #140c09 !important;
          text-shadow: none;
        }
        .frolic-header .frolic-lb-icon {
          position: relative;
          z-index: 2;
          display: block;
          width: 11px;
          height: 11px;
          flex-shrink: 0;
          color: #f5b942;
          transition: color 180ms ease;
        }
        .frolic-header a.frolic-lb-cta:hover .frolic-lb-icon {
          color: #e0341f;
        }

        /* Desktop sizing */
        @media (min-width: 768px) {
          .frolic-header a.frolic-hdr-btn {
            height: clamp(36px, 2.5vw, 44px);
            padding: 0 clamp(12px, 1.3vw, 20px);
            gap: 7px;
            font-size: clamp(10.5px, 0.84vw, 13.5px);
          }
          .frolic-header .frolic-lb-icon {
            width: 14px;
            height: 14px;
          }
          .frolic-header .frolic-feed-star {
            font-size: 10.5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .frolic-header .frolic-btn-sheen,
          .frolic-header .frolic-live-dot-ping,
          .frolic-header .frolic-feed-star {
            animation: none;
          }
        }
      `}</style>

      {/* Main Top Row */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="flex items-center"
          style={{ gap: 'clamp(16px, 3.6vw, 72px)' }}
        >
          <Link
            to="/"
            aria-label="FROLIC — home"
            className="transition-opacity hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <span
              role="img"
              aria-label="FROLIC 26"
              className={`block shrink-0 ${isHome ? 'bg-[#fbeee0]' : 'bg-current'}`}
              style={{
                width: 'clamp(92px, 8.2vw, 150px)',
                height: 'clamp(34px, 3.1vw, 56px)',
                WebkitMaskImage: "url('/images/frolic-lockup.png')",
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'left center',
                WebkitMaskSize: 'contain',
                maskImage: "url('/images/frolic-lockup.png')",
                maskRepeat: 'no-repeat',
                maskPosition: 'left center',
                maskSize: 'contain',
              }}
            />
          </Link>

          <p
            className="frolic-hdr-tagline whitespace-nowrap font-helvetica uppercase leading-[0.8]"
            style={{
              fontSize: 'clamp(12px, 1.05vw, 20px)',
              letterSpacing: '-0.04em',
            }}
          >
            // 3 DAYS · 8 BRANCHES
          </p>
        </div>

        <div
          className="flex items-center justify-end"
          style={{ gap: 'clamp(12px, 2.8vw, 48px)' }}
        >
          {/* Desktop / Tablet Action Buttons */}
          <div className="frolic-hdr-desktop-actions">{renderActionButtons()}</div>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className="inline-flex items-center justify-center p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="h-[clamp(22px,1.5671vw,32px)] w-[clamp(22px,1.5671vw,32px)]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="square"
                strokeLinejoin="round"
              >
                <path d="M0 16.5156H32" />
                <path d="M0 25.5156H14" />
              </g>
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Compact Floating Action Row */}
      <nav aria-label="Quick Arena Navigation" className="frolic-hdr-mobile-actions">
        {renderActionButtons()}
      </nav>
    </header>
  );
}