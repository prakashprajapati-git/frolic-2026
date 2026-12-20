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
        <Link to="/live" className="frolic-live-cta">
          <span aria-hidden="true" className="frolic-live-beam" />
          <span className="frolic-live-inner">
            <span aria-hidden="true" className="frolic-live-sheen" />
            <span className="frolic-live-dot-wrap" aria-hidden="true">
              <span className="frolic-live-dot-ping" />
              <span className="frolic-live-dot-core" />
            </span>
            <span className="frolic-btn-label">LIVE CENTER</span>
          </span>
        </Link>
      )}

      {!isFeed && (
        <Link to="/feed" className="frolic-feed-cta">
          <span aria-hidden="true" className="frolic-feed-beam" />
          <span className="frolic-feed-inner">
            <span aria-hidden="true" className="frolic-feed-accent" />
            <span aria-hidden="true" className="frolic-feed-sheen" />
            <span aria-hidden="true" className="frolic-feed-star">
              ✦
            </span>
            <span className="frolic-btn-label">CAMPUS FEED</span>
          </span>
        </Link>
      )}

      {!isLeaderboard && (
        <Link to="/leaderboard" className="frolic-lb-cta">
          <span aria-hidden="true" className="frolic-lb-sheen" />
          <svg
            viewBox="0 0 24 24"
            fill="#e0341f"
            aria-hidden="true"
            className="frolic-lb-icon"
          >
            <rect className="frolic-lb-bar frolic-lb-bar-1" x="5" y="12" width="4" height="7" rx="0.5" />
            <rect className="frolic-lb-bar frolic-lb-bar-2" x="10" y="5" width="4" height="14" rx="0.5" />
            <rect className="frolic-lb-bar frolic-lb-bar-3" x="15" y="9" width="4" height="10" rx="0.5" />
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
        @keyframes frolic-beam-spin {
          0% { transform: translate(-50%, -50%) rotate(0deg); }
          100% { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes frolic-beam-spin-reverse {
          0% { transform: translate(-50%, -50%) rotate(360deg); }
          100% { transform: translate(-50%, -50%) rotate(0deg); }
        }
        @keyframes frolic-live-glow {
          0%, 100% {
            box-shadow: 0 0 12px rgba(224, 52, 31, 0.45), 0 0 26px rgba(224, 52, 31, 0.18);
          }
          50% {
            box-shadow: 0 0 22px rgba(224, 52, 31, 0.78), 0 0 40px rgba(245, 185, 66, 0.34);
          }
        }
        @keyframes frolic-feed-glow {
          0%, 100% {
            box-shadow: 0 0 8px rgba(245, 185, 66, 0.18), 0 0 18px rgba(245, 185, 66, 0.08);
          }
          50% {
            box-shadow: 0 0 16px rgba(245, 185, 66, 0.42), 0 0 30px rgba(245, 185, 66, 0.18);
          }
        }
        @keyframes frolic-lb-glow {
          0%, 100% {
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(251, 238, 224, 0.35);
          }
          50% {
            box-shadow: 0 4px 18px rgba(251, 238, 224, 0.32), 0 0 22px rgba(245, 185, 66, 0.24);
          }
        }
        @keyframes frolic-sheen-sweep {
          0% { transform: translateX(-160%) skewX(-22deg); opacity: 0; }
          12% { opacity: 1; }
          36% { transform: translateX(280%) skewX(-22deg); opacity: 0; }
          100% { transform: translateX(280%) skewX(-22deg); opacity: 0; }
        }
        @keyframes frolic-dot-ping {
          0% { transform: scale(1); opacity: 0.85; }
          75%, 100% { transform: scale(2.4); opacity: 0; }
        }
        @keyframes frolic-star-twinkle {
          0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.85; }
          50% { transform: scale(1.28) rotate(22deg); opacity: 1; text-shadow: 0 0 8px rgba(245, 185, 66, 0.9); }
        }
        @keyframes frolic-accent-pulse {
          0%, 100% { opacity: 0.78; box-shadow: 0 0 6px rgba(245, 185, 66, 0.45); }
          50% { opacity: 1; box-shadow: 0 0 12px rgba(245, 185, 66, 0.95); }
        }
        @keyframes frolic-podium-pulse {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.68); }
        }

        /* Explicit responsive layout — immune to spirit.css overrides */
        .frolic-header .frolic-hdr-tagline {
          display: none;
        }
        .frolic-header .frolic-hdr-desktop-actions {
          display: none;
        }
        .frolic-header .frolic-hdr-mobile-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 12px;
          width: 100%;
        }

        @media (min-width: 768px) {
          .frolic-header .frolic-hdr-desktop-actions {
            display: flex;
            align-items: center;
            gap: 12px;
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

        .frolic-header .frolic-btn-label {
          position: relative;
          z-index: 2;
          white-space: nowrap;
          line-height: 1;
        }

        /* 1. LIVE CENTER — Orbiting Crimson & Gold Broadcast Light Border */
        .frolic-header a.frolic-live-cta {
          position: relative;
          display: inline-flex;
          flex: 1 1 0%;
          align-items: center;
          justify-content: center;
          height: clamp(36px, 2.55vw, 48px);
          padding: 1.5px;
          border-radius: 4px;
          overflow: hidden;
          text-decoration: none;
          animation: frolic-live-glow 2.6s ease-in-out infinite;
        }
        .frolic-header .frolic-live-beam {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 300%;
          aspect-ratio: 1 / 1;
          pointer-events: none;
          background: conic-gradient(
            from 0deg,
            rgba(224, 52, 31, 0.2) 0deg,
            rgba(224, 52, 31, 0.2) 210deg,
            #e0341f 270deg,
            #f5b942 315deg,
            #fff7ed 338deg,
            #e0341f 355deg,
            rgba(224, 52, 31, 0.2) 360deg
          );
          animation: frolic-beam-spin 2.6s linear infinite;
        }
        .frolic-header .frolic-live-inner {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          width: 100%;
          height: 100%;
          padding: 0 clamp(6px, 1.3vw, 22px);
          border-radius: 2.5px;
          overflow: hidden;
          background-color: rgba(22, 8, 6, 0.94);
          color: #ffecd8 !important;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: clamp(9.5px, 0.85vw, 14.5px);
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          transition: background-color 200ms ease, color 200ms ease;
        }
        .frolic-header .frolic-live-inner .frolic-btn-label {
          color: #ffecd8 !important;
        }
        .frolic-header a.frolic-live-cta:hover .frolic-live-inner {
          background-color: #e0341f;
        }
        .frolic-header a.frolic-live-cta:hover .frolic-btn-label {
          color: #ffffff !important;
        }
        .frolic-header .frolic-live-sheen {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 42%;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(253, 230, 138, 0.26) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: frolic-sheen-sweep 4s ease-in-out infinite;
        }
        .frolic-header .frolic-live-dot-wrap {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 8px;
          height: 8px;
          flex-shrink: 0;
        }
        .frolic-header .frolic-live-dot-ping {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          background-color: #e0341f;
          animation: frolic-dot-ping 1.4s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .frolic-header .frolic-live-dot-core {
          position: relative;
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          background-color: #e0341f;
          transition: background-color 200ms ease;
        }
        .frolic-header a.frolic-live-cta:hover .frolic-live-dot-ping,
        .frolic-header a.frolic-live-cta:hover .frolic-live-dot-core {
          background-color: #ffffff;
        }

        /* 2. CAMPUS FEED — Counter-Orbiting Amber Glass + Pulsing Gold Wire */
        .frolic-header a.frolic-feed-cta {
          position: relative;
          display: inline-flex;
          flex: 1 1 0%;
          align-items: center;
          justify-content: center;
          height: clamp(36px, 2.55vw, 48px);
          padding: 1.5px;
          border-radius: 4px;
          overflow: hidden;
          text-decoration: none;
          animation: frolic-feed-glow 3.4s ease-in-out infinite;
        }
        .frolic-header .frolic-feed-beam {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 300%;
          aspect-ratio: 1 / 1;
          pointer-events: none;
          background: conic-gradient(
            from 180deg,
            rgba(245, 185, 66, 0.22) 0deg,
            rgba(245, 185, 66, 0.22) 235deg,
            #f5b942 295deg,
            #fef3c7 328deg,
            #f5b942 350deg,
            rgba(245, 185, 66, 0.22) 360deg
          );
          animation: frolic-beam-spin-reverse 4.4s linear infinite;
        }
        .frolic-header .frolic-feed-inner {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          width: 100%;
          height: 100%;
          padding: 0 clamp(6px, 1.3vw, 22px);
          border-radius: 2.5px;
          overflow: hidden;
          background-color: rgba(24, 17, 8, 0.92);
          backdrop-filter: blur(10px);
          color: #fde68a !important;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: clamp(9.5px, 0.85vw, 14.5px);
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          transition: background-color 200ms ease, color 200ms ease;
        }
        .frolic-header .frolic-feed-accent {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background-color: #f5b942;
          pointer-events: none;
          animation: frolic-accent-pulse 2.6s ease-in-out infinite;
        }
        .frolic-header .frolic-feed-sheen {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 40%;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            rgba(245, 185, 66, 0) 0%,
            rgba(254, 243, 199, 0.2) 50%,
            rgba(245, 185, 66, 0) 100%
          );
          animation: frolic-sheen-sweep 5.2s ease-in-out 1.4s infinite;
        }
        .frolic-header a.frolic-feed-cta .frolic-btn-label {
          color: #fde68a !important;
        }
        .frolic-header a.frolic-feed-cta:hover .frolic-feed-inner {
          background-color: rgba(58, 40, 12, 0.96);
        }
        .frolic-header a.frolic-feed-cta:hover .frolic-btn-label {
          color: #ffffff !important;
        }
        .frolic-header .frolic-feed-star {
          position: relative;
          z-index: 2;
          font-size: 10px;
          color: #f5b942;
          flex-shrink: 0;
          display: inline-block;
          animation: frolic-star-twinkle 2.8s ease-in-out infinite;
        }

        /* 3. LEADERBOARD — Championship Ivory Plate + Metallic Glint + Live Podium Bars */
        .frolic-header a.frolic-lb-cta {
          position: relative;
          display: inline-flex;
          flex: 1 1 0%;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: clamp(36px, 2.55vw, 48px);
          padding: 0 clamp(6px, 1.4vw, 24px);
          border-radius: 3px;
          border: 1px solid rgba(251, 238, 224, 0.95);
          overflow: hidden;
          background-color: #fbeee0 !important;
          color: #140c09 !important;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: clamp(9.5px, 0.85vw, 14.5px);
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          text-decoration: none;
          animation: frolic-lb-glow 3.6s ease-in-out 0.8s infinite;
          transition: background-color 200ms ease, color 200ms ease, transform 150ms ease;
        }
        .frolic-header .frolic-lb-sheen {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 44%;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.78) 45%,
            rgba(245, 185, 66, 0.34) 62%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: frolic-sheen-sweep 4.8s ease-in-out 2.2s infinite;
        }
        .frolic-header a.frolic-lb-cta .frolic-btn-label {
          color: #140c09 !important;
        }
        .frolic-header a.frolic-lb-cta:hover {
          background-color: #ffffff !important;
          transform: translateY(-1px);
        }
        .frolic-header a.frolic-lb-cta:hover .frolic-btn-label {
          color: #000000 !important;
        }
        .frolic-header .frolic-lb-icon {
          position: relative;
          z-index: 2;
          width: 14px;
          height: 14px;
          flex-shrink: 0;
          display: none;
        }
        .frolic-header .frolic-lb-bar {
          transform-box: fill-box;
          transform-origin: bottom;
          animation: frolic-podium-pulse 2.2s ease-in-out infinite;
        }
        .frolic-header .frolic-lb-bar-1 { animation-delay: 0s; }
        .frolic-header .frolic-lb-bar-2 { animation-delay: 0.35s; }
        .frolic-header .frolic-lb-bar-3 { animation-delay: 0.7s; }

        @media (min-width: 768px) {
          .frolic-header a.frolic-live-cta,
          .frolic-header a.frolic-feed-cta,
          .frolic-header a.frolic-lb-cta {
            flex: 0 0 auto;
          }
          .frolic-header .frolic-lb-icon {
            display: block;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .frolic-header a.frolic-live-cta,
          .frolic-header .frolic-live-beam,
          .frolic-header .frolic-live-sheen,
          .frolic-header .frolic-live-dot-ping,
          .frolic-header a.frolic-feed-cta,
          .frolic-header .frolic-feed-beam,
          .frolic-header .frolic-feed-accent,
          .frolic-header .frolic-feed-sheen,
          .frolic-header .frolic-feed-star,
          .frolic-header a.frolic-lb-cta,
          .frolic-header .frolic-lb-sheen,
          .frolic-header .frolic-lb-bar {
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
          {/* Desktop / Tablet Action Buttons (Hidden on Mobile) */}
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

      {/* Mobile Action Dock (Hidden on Desktop >= 768px) */}
      <nav aria-label="Quick Arena Navigation" className="frolic-hdr-mobile-actions">
        {renderActionButtons()}
      </nav>
    </header>
  );
}