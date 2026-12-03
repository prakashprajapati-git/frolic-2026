import { Link, useLocation } from 'react-router-dom';

export default function Header({ onOpenMenu, menuOpen }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <header
      className={
        isHome
          ? 'absolute inset-x-0 top-0 z-30 flex items-center justify-between text-[#ffecd8]'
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
        style={{ gap: 'clamp(20px, 5.8276vw, 119px)' }}
      >
        <Link
          to="/"
          aria-label="FROLIC — home"
          className="transition-opacity hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <svg
            viewBox="0 0 46 22"
            fill="none"
            role="img"
            aria-label="FROLIC"
            className="h-auto w-[clamp(28px,2.2037vw,45px)]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g fill="currentColor">
              <path d="M9.6 0H34.5L32.1 4.4H12.9L10.8 8.4H27.2L24.8 12.8H8.4L3.5 22H0L9.6 0Z" />
              <path d="M36.8 0H46L39.8 11.4H30.6L36.8 0Z" fill="#E0341F" />
              <path d="M27.6 15.6H37.4L33.9 22H24.1L27.6 15.6Z" />
            </g>
          </svg>
        </Link>

        <p
          className="whitespace-nowrap font-helvetica uppercase leading-[0.8]"
          style={{
            fontSize: 'clamp(12px, 1.1753vw, 24px)',
            letterSpacing: '-0.04em',
          }}
        >
          // 3 DAYS · 7 BRANCHES
        </p>
      </div>

      <div
        className="flex items-center justify-end"
        style={{ gap: 'clamp(16px, 5.8276vw, 119px)' }}
      >
        <Link
          to="/leaderboard"
          className="flex items-center justify-center bg-white font-helvetica font-medium uppercase leading-none text-[#4f4f4f] transition-colors hover:bg-[#ffecd8]"
          style={{
            height: 'clamp(34px, 2.4486vw, 50px)',
            paddingInline: 'clamp(16px, 1.763vw, 36px)',
            fontSize: 'clamp(11px, 0.9794vw, 20px)',
            letterSpacing: '-0.04em',
          }}
        >
          LEADERBOARD
        </Link>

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
