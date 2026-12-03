import { Link } from 'react-router-dom';
import { sportNames } from '../../data/sports';

const LEFT_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Events' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/teams', label: 'Teams' },
];

const RIGHT_LINKS = [
  { to: '/gallery', label: 'Gallery' },
  { to: '/posters', label: 'Posters' },
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
];

export default function Footer() {
  const marqueeItems = [...sportNames, ...sportNames];

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-[#0c0908] text-[#fbeee0]"
    >
      <svg aria-hidden="true" className="absolute h-0 w-0" focusable="false">
        <defs>
          <clipPath id="spirit-footer-panel" clipPathUnits="objectBoundingBox">
            <path d="M0.017058,0.052209H0.324094C0.345416,0.052209 0.345416,0.0 0.366738,0.0H0.633263C0.654585,0.0 0.654585,0.052209 0.675906,0.052209H0.982942C0.994314,0.052209 0.999998,0.062918 0.999998,0.084337V0.967874C0.999998,0.989287 0.994314,1.000002 0.982942,1.000002H0.017058C0.005686,1.000002 0.0,0.989287 0.0,0.967874V0.084337C0.0,0.062918 0.005686,0.052209 0.017058,0.052209Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        className="relative mx-auto max-w-[2042px]"
        style={{
          paddingInline: 'clamp(10px, 0.8815vw, 18px)',
          paddingTop: 'clamp(8px, 0.9794vw, 20px)',
          paddingBottom: 'clamp(8px, 0.9794vw, 20px)',
        }}
      >
        <div
          className="relative bg-[#170f0d]"
          style={{ clipPath: 'url("#spirit-footer-panel")' }}
        >
          <img
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.8]"
            src="/assets/images/contours.svg"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 h-[60%] w-[75%] -translate-x-1/2 opacity-90"
            style={{
              background:
                'radial-gradient(ellipse at bottom center, rgba(224, 52, 31, 0.22) 0%, rgba(224, 52, 31, 0.05) 45%, transparent 72%)',
            }}
          />

          <div
            className="relative flex flex-col items-center"
            style={{ paddingTop: 'clamp(26px, 2.8404vw, 58px)' }}
          >
            <div
              className="flex items-center"
              style={{ gap: 'clamp(6px, 0.4897vw, 10px)' }}
            >
              <svg
                viewBox="0 0 120 42"
                fill="none"
                role="img"
                aria-label="FROLIC 2026 emblem"
                className="h-auto w-14 text-[#fbeee0] sm:w-20 md:w-[clamp(80px,8vw,120px)]"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M14 4H46L42.8 10.5H19.8L16.8 16.8H37.2L34 23.3H13.6L6.4 38H0L14 4Z"
                  fill="currentColor"
                />
                <path
                  d="M52 4H66.5L56.8 23.5H42.3L52 4Z"
                  fill="#E0341F"
                />
                <path
                  d="M72 4H120L116.5 11H84.5L81.2 17.6H109.5L106 24.5H77.7L71 38H56.5L72 4Z"
                  fill="currentColor"
                  fillOpacity="0.88"
                />
              </svg>
            </div>

            <h2
              className="mt-[0.5em] text-center font-display uppercase leading-[0.95] text-[#fbeee0]"
              style={{
                fontSize: 'clamp(30px, 5.142vw, 105px)',
                letterSpacing: '0.01em',
              }}
            >
              See you in the arena
            </h2>

            <div
              className="flex w-full items-start justify-between"
              style={{
                marginTop: 'clamp(28px, 2.4486vw, 50px)',
                paddingInline: 'clamp(14px, 4.6033vw, 94px)',
                paddingBottom: 'clamp(90px, 12vw, 220px)',
              }}
            >
              <nav aria-label="Pages">
                <ul
                  className="flex flex-col"
                  style={{ gap: 'clamp(10px, 1.3712vw, 28px)' }}
                >
                  {LEFT_LINKS.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="font-helvetica font-medium uppercase text-[#fbeee0] transition-colors hover:text-[#e0341f]"
                        style={{
                          fontSize: 'clamp(11px, 0.9794vw, 20px)',
                          letterSpacing: '0.01em',
                        }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav aria-label="Explore FROLIC">
                <ul
                  className="flex flex-col items-end"
                  style={{ gap: 'clamp(12px, 1.763vw, 36px)' }}
                >
                  {RIGHT_LINKS.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="whitespace-nowrap font-helvetica font-medium uppercase text-[#fbeee0] transition-colors hover:text-[#e0341f]"
                        style={{
                          fontSize: 'clamp(11px, 0.9794vw, 20px)',
                          letterSpacing: '0.01em',
                        }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          <div className="relative overflow-hidden border-t border-[#fbeee0]/10 py-5">
            <div className="flex w-max animate-marquee items-center gap-[clamp(16px,1.93vw,39px)]">
              {marqueeItems.map((sport, index) => (
                <span
                  key={`${sport}-${index}`}
                  className="flex shrink-0 items-center gap-[clamp(16px,1.93vw,39px)]"
                >
                  <span
                    className={`whitespace-nowrap font-helvetica font-medium uppercase ${
                      index % 2 === 0
                        ? 'text-[#fbeee0]/55'
                        : 'text-[#e0341f]/55'
                    }`}
                    style={{
                      fontSize: 'clamp(11px, 0.9794vw, 20px)',
                      letterSpacing: '0.02em',
                    }}
                  >
                    {sport}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[11px] text-[#fbeee0]/35"
                  >
                    ✦
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div
            className="relative flex flex-col gap-2 font-helvetica leading-[1.2] text-arena-cream/55 sm:flex-row sm:items-baseline sm:justify-between"
            style={{
              fontSize: 'clamp(11px, 0.7522vw, 15.36px)',
              paddingInline: 'clamp(14px, 1.763vw, 36px)',
              paddingTop: 'clamp(16px, 2.9383vw, 60px)',
              paddingBottom: 'clamp(12px, 1.0284vw, 21px)',
            }}
          >
            <p>© 2026 FROLIC. All rights reserved</p>
            <ul className="flex" style={{ gap: 'clamp(16px, 1.4691vw, 30px)' }}>
              <li>
                <Link
                  to="/about"
                  className="font-bold text-arena-cream underline-offset-4 transition-colors hover:underline focus:outline-none focus-visible:underline"
                >
                  Rules &amp; Format
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="font-bold text-arena-cream underline-offset-4 transition-colors hover:underline focus:outline-none focus-visible:underline"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
