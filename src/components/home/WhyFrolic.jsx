import { useEffect, useState } from 'react';
import { aboutData } from '../../data/about';

const DESKTOP_CARD_LAYOUT = [
  { left: '19.166%', top: 'clamp(0px, 15.1822vw, 310.02px)', rotate: '7deg' },
  { left: '38.605%', top: 'clamp(0px, 14.4138vw, 294.33px)', rotate: '-4deg' },
  { left: '62.805%', top: 'clamp(0px, 16.3203vw, 333.26px)', rotate: '3deg' },
  { left: '84.145%', top: 'clamp(0px, 17.0539vw, 348.24px)', rotate: '-8deg' },
];

function computeTimeLeft(targetIso) {
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function WhyFrolic() {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [timeLeft, setTimeLeft] = useState(() =>
    computeTimeLeft(aboutData.countdownTarget)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(aboutData.countdownTarget));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const countdownUnits = [
    { label: 'Days', value: timeLeft.days, isSeconds: false },
    { label: 'Hours', value: timeLeft.hours, isSeconds: false },
    { label: 'Minutes', value: timeLeft.minutes, isSeconds: false },
    { label: 'Seconds', value: timeLeft.seconds, isSeconds: true },
  ];

  return (
    <section
      id="why-frolic"
      className="relative overflow-x-clip bg-[#0c0908] text-[#fbeee0]"
    >
      <div className="relative mx-auto w-full max-w-[2042px]">
        {/* Top Header & Intro */}
        <div
          className="flex flex-col lg:flex-row lg:items-start lg:justify-between"
          style={{
            minHeight: 'clamp(0px, 27.4241vw, 560px)',
            paddingTop: 'clamp(44px, 3.526vw, 72px)',
            paddingLeft: 'clamp(20px, 2.6445vw, 54px)',
            paddingRight: 'clamp(20px, 2.9383vw, 60px)',
          }}
        >
          <div className="flex flex-col items-start">
            <p
              className="font-helvetica font-medium uppercase leading-none text-[#fbeee0]/70"
              style={{
                marginLeft: 'clamp(2px, 0.2938vw, 6px)',
                fontSize: 'clamp(10px, 0.7835vw, 16px)',
                letterSpacing: '0.14em',
              }}
            >
              /WHY FROLIC
            </p>
            <h2
              className="font-display leading-[0.92] text-[#fbeee0]"
              style={{
                marginTop: 'clamp(36px, 5.4848vw, 112px)',
                fontSize: 'clamp(40px, 4.4074vw, 90px)',
                letterSpacing: '-0.03em',
              }}
            >
              More than
              <span
                className="flex items-center"
                style={{
                  marginTop: 'clamp(10px, 1.2733vw, 26px)',
                  gap: 'clamp(14px, 2.2037vw, 45px)',
                }}
              >
                <span
                  className="block shrink-0 text-[#f62b2b]"
                  style={{
                    width: 'clamp(52px, 6.5622vw, 134px)',
                    height: 'clamp(27px, 3.428vw, 70px)',
                  }}
                >
                  <svg
                    viewBox="0 0 134 70"
                    fill="none"
                    aria-hidden="true"
                    className="h-full w-full"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect
                      x="2.11356"
                      y="2.11356"
                      width="129.773"
                      height="65.7729"
                      rx="32.8864"
                      stroke="currentColor"
                      strokeWidth="4.22713"
                    />
                    <path
                      d="M48 34.6719H86.2656M69.5244 51.4131L86.2656 34.6719L69.5244 17.9307"
                      stroke="currentColor"
                      strokeWidth="2.9895"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>Sports</span>
              </span>
            </h2>
          </div>

          <p
            className="w-full font-helvetica leading-[1.35] lg:w-[33.7904vw] lg:max-w-[690px]"
            style={{
              marginTop: 'clamp(28px, 11.6063vw, 237px)',
              fontSize: 'clamp(15px, 1.5671vw, 32px)',
              textIndent: 'clamp(0px, 4.4074vw, 90px)',
            }}
          >
            <span className="text-[#fbeee0]">
              Where seven branches play with purpose.
            </span>
            <span className="text-[#fbeee0]/45">
              {' '}
              A legacy that lives on long after the final whistle.
            </span>
          </p>
        </div>

        {/* Mobile 2x2 / Stacked Fallback (< 768px) */}
        <div className="mt-10 grid grid-cols-1 gap-5 px-5 pb-12 sm:grid-cols-2 md:hidden">
          {aboutData.chapters.map((chapter, idx) => (
            <div
              key={chapter.index}
              role="region"
              aria-label={`Chapter: ${chapter.title}`}
              className="relative flex aspect-[380/440] flex-col justify-between overflow-hidden rounded-[6px] bg-[#f5f1ea] p-6 text-[#261f1c] shadow-[0_14px_32px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-field hover:-translate-y-1"
            >
              <div>
                <p className="font-condensed text-2xl font-black uppercase leading-none text-[#261f1c]">
                  {chapter.title}
                </p>
                <div
                  aria-hidden="true"
                  className="mt-3 h-1 w-10 rounded-[2px] bg-[#db1f17]"
                />
                <p className="mt-4 font-helvetica text-sm leading-[1.5] text-[rgba(38,31,28,0.78)]">
                  {chapter.body}
                </p>
              </div>
              <p className="font-helvetica text-xs font-medium tracking-[0.08em] text-[#261f1c]">
                {chapter.footer}
              </p>
              <span className="sr-only">Card {idx + 1}</span>
            </div>
          ))}
        </div>

        {/* Desktop Tilted Paper Cards (>= 768px) */}
        <div
          className="relative hidden md:block"
          style={{
            marginTop: 'clamp(56px, 15.7689vw, 322px)',
            height: 'clamp(0px, 9.0108vw, 184px)',
          }}
        >
          {aboutData.chapters.map((chapter, idx) => {
            const layout = DESKTOP_CARD_LAYOUT[idx];
            const isHovered = hoveredIndex === idx;

            return (
              <div
                key={chapter.index}
                className="absolute"
                style={{
                  left: layout.left,
                  top: layout.top,
                  width: '21.6308%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: isHovered ? 20 : 1,
                }}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div
                  role="region"
                  aria-label={`Chapter: ${chapter.title}`}
                  tabIndex={0}
                  onFocus={() => setHoveredIndex(idx)}
                  onBlur={() => setHoveredIndex(null)}
                  className="relative aspect-[380/480] cursor-pointer overflow-hidden bg-[#f5f1ea] will-change-transform transform-gpu [backface-visibility:hidden] transition-[transform,box-shadow] duration-500 ease-field focus:outline-none focus:ring-2 focus:ring-[#db1f17] motion-reduce:transition-none"
                  style={{
                    borderRadius: 'clamp(0px, 0.3413vw, 6.97px)',
                    transform: isHovered
                      ? 'translateY(-16px) rotate(0deg) scale(1.03)'
                      : `translateY(0px) rotate(${layout.rotate}) scale(1)`,
                    boxShadow:
                      'rgba(0, 0, 0, 0.45) 0px clamp(0px, 1.0245vw, 20.92px) clamp(0px, 2.2772vw, 46.5px) 0px',
                  }}
                >
                  <p
                    className="absolute whitespace-nowrap font-condensed font-black uppercase leading-none text-[#261f1c]"
                    style={{
                      left: '8.94725%',
                      top: '7.91577%',
                      fontSize: 'clamp(0px, 2.8462vw, 58.12px)',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {chapter.title}
                  </p>
                  <div
                    aria-hidden="true"
                    className="absolute bg-[#db1f17]"
                    style={{
                      left: '8.94725%',
                      top: '23.3315%',
                      width: '12.633%',
                      height: '1.04122%',
                      borderRadius: 'clamp(0px, 0.1709vw, 3.49px)',
                    }}
                  />
                  <p
                    className="absolute font-helvetica leading-[1.5] text-[rgba(38,31,28,0.78)]"
                    style={{
                      left: '8.94725%',
                      right: '8.94725%',
                      top: '29.5806%',
                      fontSize: 'clamp(0px, 1.4231vw, 29.06px)',
                    }}
                  >
                    {chapter.body}
                  </p>
                  <p
                    className="absolute whitespace-nowrap font-helvetica font-medium text-[#261f1c]"
                    style={{
                      left: '8.94725%',
                      top: '89.5753%',
                      fontSize: 'clamp(0px, 1.0245vw, 20.92px)',
                      letterSpacing: '0.08em',
                    }}
                  >
                    {chapter.footer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Countdown Arena Card */}
        <div
          className="relative z-10 mx-auto will-change-transform"
          style={{ width: '96.0823%' }}
        >
          <img
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-x-0 w-full"
            src="/assets/images/countdown-lip.png"
            style={{
              top: 'calc(-1 * clamp(0px, 2.7914vw, 57px))',
              height: 'clamp(0px, 3.8198vw, 78px)',
            }}
          />

          <div
            id="countdown"
            className="relative overflow-hidden rounded-[clamp(12px,1.665vw,34px)] bg-[#0e0b0a] text-[#ffecd8]"
            style={{
              boxShadow:
                'rgba(86, 84, 84, 0.5) 0px 0px 0px clamp(3px, 0.4897vw, 10px) inset',
            }}
          >
            {/* Atmospheric Dark Arena Field Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 blur-[11px]"
              style={{
                background:
                  'radial-gradient(ellipse 75% 65% at 50% 48%, rgba(224, 52, 31, 0.25) 0%, rgba(120, 22, 16, 0.14) 45%, rgba(14, 11, 10, 0.96) 88%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute -inset-1 bg-[rgba(10,5,5,0.45)]"
            />

            <div
              className="relative flex flex-col items-center"
              style={{
                padding:
                  'clamp(26px, 3.428vw, 70px) clamp(14px, 4.2116vw, 86px) clamp(30px, 4.6523vw, 95px) clamp(14px, 3.2321vw, 66px)',
              }}
            >
              <p
                className="whitespace-nowrap font-helvetica font-medium uppercase leading-none text-[#ffecd8]/75"
                style={{
                  fontSize: 'clamp(10px, 1.2733vw, 26px)',
                  letterSpacing: '0.18em',
                }}
              >
                The arena opens in
              </p>

              <div
                className="flex w-full items-start justify-between"
                style={{ marginTop: 'clamp(22px, 3.379vw, 69px)' }}
              >
                {countdownUnits.map((unit, idx) => (
                  <div key={unit.label} className="contents">
                    <div className="flex shrink-0 flex-col items-center">
                      <div
                        className="relative overflow-hidden text-center"
                        style={{
                          width: 'clamp(64px, 18.8541vw, 385px)',
                          height: 'clamp(52px, 12.7326vw, 260px)',
                        }}
                      >
                        <div className="absolute inset-0 overflow-hidden">
                          <span
                            className="absolute inset-0 block font-condensed font-black text-[#ffecd8]"
                            style={{
                              fontSize: 'clamp(42px, 11.2635vw, 230px)',
                              lineHeight: 'clamp(52px, 12.7326vw, 260px)',
                              letterSpacing: '-0.04em',
                            }}
                          >
                            {unit.value}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`whitespace-nowrap font-helvetica font-medium uppercase leading-none ${
                          unit.isSeconds
                            ? 'text-[#f62b2b]'
                            : 'text-[#ffecd8]/70'
                        }`}
                        style={{
                          marginTop: 'clamp(6px, 0.8815vw, 18px)',
                          fontSize: 'clamp(9px, 1.0774vw, 22px)',
                          letterSpacing: '0.18em',
                        }}
                      >
                        {unit.label}
                      </span>
                    </div>

                    {idx < countdownUnits.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="shrink-0 font-condensed font-black text-[#ffecd8]/45"
                        style={{
                          marginTop: 'clamp(5px, 1.1019vw, 22.5px)',
                          fontSize: 'clamp(28px, 7.3457vw, 150px)',
                          lineHeight: 1.2,
                        }}
                      >
                        :
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div
                className="h-px w-full origin-left bg-[#ffecd8]/25"
                style={{ marginTop: 'clamp(16px, 1.9589vw, 40px)' }}
              />

              <p
                className="whitespace-nowrap font-helvetica uppercase leading-none text-[#ffecd8]/60"
                style={{
                  marginTop: 'clamp(26px, 6.5622vw, 134px)',
                  fontSize: 'clamp(9px, 1.0774vw, 22px)',
                  letterSpacing: '0.1em',
                }}
              >
                3 DAYS · 7 BRANCHES · BOYS &amp; GIRLS
              </p>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          style={{ height: 'clamp(4px, 0.4407vw, 9px)' }}
        />
      </div>
    </section>
  );
}
