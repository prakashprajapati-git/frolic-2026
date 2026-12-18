import { Link, useLocation } from 'react-router-dom';

const VIDEO_BACKDROP_ROUTES = [
  '/events',
  '/schedule',
  '/leaderboard',
  '/live',
  '/teams',
];

export default function Header({ onOpenMenu, menuOpen }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isLeaderboard = pathname === '/leaderboard';
  const isLive = pathname === '/live';
  const hasVideoBackdrop = VIDEO_BACKDROP_ROUTES.includes(pathname);

  return (
    <header
      className={
        isHome
          ? 'absolute inset-x-0 top-0 z-30 flex items-center justify-between text-[#ffecd8]'
          : hasVideoBackdrop
            ? 'relative z-30 flex items-center justify-between border-b border-[#fbeee0]/10 bg-[#0c0908]/55 text-[#ffecd8] backdrop-blur-md'
            : 'relative z-30 flex items-center justify-between border-b border-[#fbeee0]/10 bg-[#0c0908] text-[#ffecd8]'
      }
      style={{
        paddingLeft: 'clamp(20px, 2.3506vw, 48px)',
        paddingRight: 'clamp(20px, 2.3506vw, 48px)',
        paddingTop: 'clamp(18px, 1.8119vw, 37px)',
        paddingBottom: isHome ? '0px' : 'clamp(18px, 1.8119vw, 37px)',
      }}
    >
      <div
        className="flex items-center"
        style={{ gap: 'clamp(20px, 4.2vw, 84px)' }}
      >
        <Link
          to="/"
          aria-label="FROLIC — home"
          className="transition-opacity hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <span
            role="img"
            aria-label="FROLIC 26"
            className={`block shrink-0 ${isHome ? 'bg-[#fbeee0]' : 'bg-current'}`}
            style={{
              width: 'clamp(96px, 8.2vw, 150px)',
              height: 'clamp(36px, 3.1vw, 56px)',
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
          className="hidden whitespace-nowrap font-helvetica uppercase leading-[0.8] md:block"
          style={{
            fontSize: 'clamp(12px, 1.1753vw, 24px)',
            letterSpacing: '-0.04em',
          }}
        >
          // 3 DAYS · 8 BRANCHES
        </p>
      </div>

      <div
        className="flex items-center justify-end"
        style={{ gap: 'clamp(16px, 4.2vw, 84px)' }}
      >
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {!isLive && (
            <Link
              to="/live"
              className="group flex items-center justify-center gap-2 border border-[#e0341f]/80 bg-[#0c0908]/60 font-helvetica font-medium uppercase leading-none text-[#ffecd8] backdrop-blur-sm transition-colors duration-200 hover:border-[#e0341f] hover:bg-[#e0341f] hover:text-[#fbeee0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
              style={{
                height: 'clamp(34px, 2.4486vw, 50px)',
                paddingInline: 'clamp(12px, 1.45vw, 28px)',
                fontSize: 'clamp(10px, 0.92vw, 18px)',
                letterSpacing: '-0.02em',
              }}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#e0341f] transition-colors duration-200 group-hover:bg-[#fbeee0]"
              />
              <span className="whitespace-nowrap">LIVE CENTER</span>
            </Link>
          )}

          {!isLeaderboard && (
            <Link
              to="/leaderboard"
              className="flex items-center justify-center bg-white font-helvetica font-medium uppercase leading-none text-[#4f4f4f] transition-colors hover:bg-[#ffecd8] focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
              style={{
                height: 'clamp(34px, 2.4486vw, 50px)',
                paddingInline: 'clamp(14px, 1.763vw, 36px)',
                fontSize: 'clamp(10px, 0.9794vw, 20px)',
                letterSpacing: '-0.04em',
              }}
            >
              LEADERBOARD
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Menu"
          aria-expanded={menuOpen}
          className="inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="h-[clamp(20px,1.5671vw,32px)] w-[clamp(20px,1.5671vw,32px)]"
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
    </header>
  );
}