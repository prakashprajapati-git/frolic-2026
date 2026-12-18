import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sportNames } from '../../data/sports';

// Transparent WebP cutout takes priority for fast loading while keeping
// solid silhouettes that block the background glow, contours, and marquee.
const MASCOT_SOURCES = [
  '/images/footer-mascots.webp',
  '/images/footer-mascots.png',
  '/images/footer-mascots.jpg',
  '/images/mascots.png',
  '/images/mascots.jpg',
];

const LOCKUP_SOURCES = [
  '/images/frolic-lockup.png',
  '/images/frolic-lockup.webp',
  '/assets/images/frolic-lockup.png',
  '/images/frolic-logo.png',
];

const LEFT_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Events' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/teams', label: 'Teams' },
];

const RIGHT_LINKS = [
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
];

export default function Footer() {
  const marqueeItems = [...sportNames, ...sportNames];
  const [mascotSrcIdx, setMascotSrcIdx] = useState(0);
  const [mascotMissing, setMascotMissing] = useState(false);
  const [lockupIdx, setLockupIdx] = useState(0);

  const activeMascotSrc = MASCOT_SOURCES[mascotSrcIdx];
  const activeLockupSrc = LOCKUP_SOURCES[lockupIdx];
  const isTransparentCutout =
    activeMascotSrc.endsWith('.png') || activeMascotSrc.endsWith('.webp');

  useEffect(() => {
    let cancelled = false;
    const probe = new Image();
    probe.onerror = () => {
      if (!cancelled && lockupIdx < LOCKUP_SOURCES.length - 1) {
        setLockupIdx((prev) => prev + 1);
      }
    };
    probe.src = activeLockupSrc;
    return () => {
      cancelled = true;
    };
  }, [activeLockupSrc, lockupIdx]);

  const handleMascotError = () => {
    if (mascotSrcIdx < MASCOT_SOURCES.length - 1) {
      setMascotSrcIdx((prev) => prev + 1);
    } else {
      setMascotMissing(true);
    }
  };

  return (
    <footer
      id="contact"
      className="relative z-20 overflow-hidden bg-[#0c0908] text-[#fbeee0]"
    >
      <svg aria-hidden="true" className="absolute h-0 w-0" focusable="false">
        <defs>
          <clipPath id="spirit-footer-panel" clipPathUnits="objectBoundingBox">
            <path d="M0.017058,0.052209H0.324094C0.345416,0.052209 0.345416,0.0 0.366738,0.0H0.633263C0.654585,0.0 0.654585,0.052209 0.675906,0.052209H0.982942C0.994314,0.052209 0.999998,0.062918 0.999998,0.084337V0.967874C0.999998,0.989287 0.994314,1.000002 0.982942,1.000002H0.017058C0.005686,1.000002 0.0,0.989287 0.0,0.967874V0.084337C0.0,0.062918 0.005686,0.052209 0.017058,0.052209Z" />
          </clipPath>

          {/* Pure optical sharpen pass — keeps natural face visibility & original colors intact */}
          <filter id="frolic-mascot-sharpen" colorInterpolationFilters="sRGB">
            <feConvolveMatrix
              order="3"
              kernelMatrix="0 -0.32 0 -0.32 2.28 -0.32 0 -0.32 0"
              preserveAlpha="true"
            />
          </filter>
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
          className="relative overflow-hidden bg-[#120a08]"
          style={{ clipPath: 'url("#spirit-footer-panel")' }}
        >
          {/* Layer 0A: Deep Espresso-Mahogany Ambient Dome behind the silhouettes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 62% at 50% 60%, rgba(148, 44, 14, 0.34) 0%, rgba(86, 24, 10, 0.19) 44%, rgba(28, 11, 7, 0.08) 72%, rgba(18, 10, 8, 0) 100%)',
            }}
          />

          {/* Layer 0B: Concentrated Warm Backlight Behind the Center Hero Mascot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                'radial-gradient(ellipse 34% 40% at 51% 56%, rgba(206, 74, 20, 0.24) 0%, rgba(130, 36, 12, 0.08) 54%, rgba(18, 10, 8, 0) 100%)',
            }}
          />

          {/* Layer 0C: Crisp Topographic Contours Visible Behind & Around the Mascots */}
          <img
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-[0.65] mix-blend-screen"
            src="/assets/images/contours.svg"
          />

          {/* Subtle dark outer corner framing */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                'radial-gradient(ellipse 88% 82% at 50% 54%, rgba(0, 0, 0, 0) 56%, rgba(8, 4, 3, 0.62) 100%)',
            }}
          />

          {/* Layer 3 (Top): Emblem, Headline & Side Navigation Columns */}
          <div
            className="relative z-30 flex flex-col items-center"
            style={{ paddingTop: 'clamp(26px, 2.8404vw, 58px)' }}
          >
            <div
              className="flex items-center"
              style={{ gap: 'clamp(6px, 0.4897vw, 10px)' }}
            >
              <Link
                to="/"
                aria-label="FROLIC 2026 — home"
                className="transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fbeee0]"
              >
                <span
                  role="img"
                  aria-label="FROLIC 2026"
                  className="block shrink-0"
                  style={{
                    width: 'clamp(130px, 12vw, 220px)',
                    height: 'clamp(52px, 5vw, 90px)',
                    backgroundColor: '#fbeee0',
                    WebkitMaskImage: `url('${activeLockupSrc}')`,
                    WebkitMaskRepeat: 'no-repeat',
                    WebkitMaskPosition: 'center',
                    WebkitMaskSize: 'contain',
                    maskImage: `url('${activeLockupSrc}')`,
                    maskRepeat: 'no-repeat',
                    maskPosition: 'center',
                    maskSize: 'contain',
                  }}
                />
              </Link>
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
                paddingBottom: 'clamp(190px, 26vw, 520px)',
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

          {/* Layer 1: Sports Marquee — passes cleanly behind the solid cutout legs */}
          <div
            className="relative z-10 overflow-hidden"
            style={{
              paddingBlock: 'clamp(8px, 0.9vw, 18px)',
            }}
          >
            <div className="flex w-max animate-marquee items-center gap-[clamp(18px,2.2vw,44px)]">
              {marqueeItems.map((sport, index) => (
                <span
                  key={`${sport}-${index}`}
                  className="flex shrink-0 items-center gap-[clamp(18px,2.2vw,44px)]"
                >
                  <span
                    className={`whitespace-nowrap font-helvetica font-medium uppercase ${
                      index % 2 === 0
                        ? 'text-[#fbeee0]/65'
                        : 'text-[#e0341f]/75'
                    }`}
                    style={{
                      fontSize: 'clamp(11px, 0.9794vw, 20px)',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {sport}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[10px] text-[#fbeee0]/35"
                  >
                    ✦
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Layer 2: Solid Opaque Cutout Mascots (auto-switches off blend mode for .webp/.png) */}
          {!mascotMissing && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center ${
                isTransparentCutout ? '' : 'mix-blend-lighten'
              }`}
            >
              <img
                src={activeMascotSrc}
                alt=""
                loading="lazy"
                decoding="async"
                onError={handleMascotError}
                className="block w-[98%] max-w-[1820px] select-none object-contain object-bottom sm:w-[95%] lg:w-[92%]"
                style={{
                  filter:
                    'url(#frolic-mascot-sharpen) contrast(1.06) saturate(1.05)',
                }}
              />
            </div>
          )}

  {/* Layer 3 (Bottom): Copyright & Admin Left, Agency-Style Developer Credit Right */}
          <div
            className="relative z-30 flex flex-col gap-5 font-helvetica leading-[1.2] text-[#fbeee0]/65 sm:flex-row sm:items-end sm:justify-between"
            style={{
              paddingInline: 'clamp(14px, 1.763vw, 36px)',
              paddingTop: 'clamp(28px, 2.6vw, 52px)',
              paddingBottom: 'clamp(16px, 1.4vw, 28px)',
              background:
                'linear-gradient(to top, rgba(12, 9, 8, 0.96) 0%, rgba(12, 9, 8, 0.68) 58%, rgba(12, 9, 8, 0) 100%)',
              textShadow: '0 1px 8px rgba(0, 0, 0, 0.95)',
            }}
          >
            {/* Left Stack: Copyright + Clean Admin Portal Link */}
            <div className="flex flex-col items-start gap-2">
              <p
                className="text-[#fbeee0]/60"
                style={{ fontSize: 'clamp(11px, 0.74vw, 14px)' }}
              >
                © 2026 FROLIC — RVSCET JAMSHEDPUR. All rights reserved
              </p>

              <Link
                to="/admin/login"
                className="group inline-flex items-center gap-2 font-helvetica font-medium uppercase text-[#fbeee0]/85 transition-colors duration-300 hover:text-[#e0341f] focus:outline-none focus-visible:underline"
                style={{
                  fontSize: 'clamp(10px, 0.68vw, 12px)',
                  letterSpacing: '0.14em',
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#e0341f]"
                  style={{ boxShadow: '0 0 8px rgba(224, 52, 31, 0.9)' }}
                />
                <span>Admin Portal</span>
                <span
                  aria-hidden="true"
                  className="text-[#e0341f] transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>

            {/* Right Stack: Refined Studio-Style Signature */}
            <div className="flex flex-col items-start gap-1.5 sm:items-end sm:text-right">
              <span
                className="font-helvetica font-normal uppercase text-[#fbeee0]/50"
                style={{
                  fontSize: 'clamp(9.5px, 0.6vw, 11px)',
                  letterSpacing: '0.16em',
                }}
              >
                Designed &amp; Developed by
              </span>

              <a
                href="https://www.linkedin.com/in/prakash-kumar-prajapati-026101306/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Prakash Kumar Prajapati on LinkedIn"
                className="group relative inline-flex items-center gap-2 pb-1 font-helvetica font-semibold text-[#fbeee0] transition-colors duration-300 hover:text-white focus:outline-none focus-visible:text-white"
                style={{
                  fontSize: 'clamp(13px, 0.92vw, 16.5px)',
                  letterSpacing: '0.02em',
                }}
              >
                <span>Prakash Kumar Prajapati</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="shrink-0 text-[#fbeee0]/55 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-[#e0341f]"
                  style={{ width: '14px', height: '14px' }}
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 h-px w-full origin-right scale-x-0 bg-[#e0341f] transition-transform duration-300 group-hover:scale-x-100"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}