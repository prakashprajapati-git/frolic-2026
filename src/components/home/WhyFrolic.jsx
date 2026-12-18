import { useEffect, useRef, useState } from 'react'

const CHAPTER_CARDS = [
  {
    id: '01',
    title: 'Purpose',
    body: 'Every flame starts with a reason to burn. Frolic exists to carry energy forward — turning a single spark of belief into something a whole community can hold.',
    left: '19.166%',
    top: 'clamp(0px, 15.1822vw, 310.02px)',
    restRotate: 7,
    hoverRotate: 2,
    hoverLift: '-73%',
    waveDelay: '0ms',
  },
  {
    id: '02',
    title: 'Culture',
    body: 'We’re shaped by the people who show up. Shared rituals, loud support and quiet respect — the everyday habits that make strangers feel like one team.',
    left: '38.605%',
    top: 'clamp(0px, 14.4138vw, 294.33px)',
    restRotate: -4,
    hoverRotate: 3,
    hoverLift: '-71%',
    waveDelay: '160ms',
  },
  {
    id: '03',
    title: 'Essence',
    body: 'The torch is passed, never dropped. We honour what came before us and keep it alive by handing it on — hand to hand, generation to generation.',
    left: '62.805%',
    top: 'clamp(0px, 16.3203vw, 333.26px)',
    restRotate: 3,
    hoverRotate: 2.5,
    hoverLift: '-77%',
    waveDelay: '320ms',
  },
  {
    id: '04',
    title: 'Legacy',
    body: 'Because moments matter more when they’re shared. Frolic gives every fan a reason to reach out, take the flame and make the next moment their own.',
    left: '84.145%',
    top: 'clamp(0px, 17.0539vw, 348.24px)',
    restRotate: -8,
    hoverRotate: 2.5,
    hoverLift: '-80%',
    waveDelay: '480ms',
  },
]

// Official FROLIC 2026 Day 1 kickoff: 21 December 2026 at 10:00 AM IST
const TARGET_DATE = new Date('2026-12-21T10:00:00+05:30').getTime()

function getTimeRemaining() {
  const diff = Math.max(0, TARGET_DATE - Date.now())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  return {
    isLive: diff === 0,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

export default function WhyFrolic() {
  const [activeIndex, setActiveIndex] = useState(null)
  const [waveActive, setWaveActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining)
  const triggerRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Replay the 4-card wave jiggle every time the countdown/cards area enters view
  useEffect(() => {
    const node = triggerRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setWaveActive(entry.isIntersecting)
      },
      {
        threshold: 0.2,
        rootMargin: '-10% 0px -10% 0px',
      },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const units = [
    { label: 'Days', value: timeLeft.days, isAccent: false },
    { label: 'Hours', value: timeLeft.hours, isAccent: false },
    { label: 'Minutes', value: timeLeft.minutes, isAccent: false },
    { label: 'Seconds', value: timeLeft.seconds, isAccent: true },
  ]

  return (
    <section id="why-frolic" className="relative overflow-x-clip bg-[#0c0908] text-[#fbeee0]">
      <div className="relative mx-auto w-full max-w-[2042px]">
        {/* Top Editorial Heading Row */}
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
            <span className="text-[#fbeee0]">Where our campus plays with purpose.</span>
            <span className="text-[#fbeee0]/45">
              {' '}
              A legacy that lives on long after the final whistle.
            </span>
          </p>
        </div>

        {/* Trigger Wrapper for Cards + Countdown Pocket */}
        <div ref={triggerRef}>
          {/* 4 Tilted Pocket Cards — Stay Behind Countdown (z-10) & Slide Cleanly Above Lip */}
          <div
            className="relative"
            style={{
              marginTop: 'clamp(56px, 15.7689vw, 322px)',
              height: 'clamp(44px, 9.0108vw, 184px)',
            }}
          >
            {CHAPTER_CARDS.map((card, index) => {
              const isHovered = activeIndex === index
              return (
                <div
                  key={card.id}
                  className="absolute"
                  style={{
                    left: card.left,
                    top: card.top,
                    width: 'max(145px, 21.6308%)',
                    transform: 'translate(-50%, -50%)',
                    zIndex: isHovered ? 5 : 1,
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(null)}
                  onClick={() => setActiveIndex(isHovered ? null : index)}
                >
                  <div
                    className={waveActive && !isHovered ? 'animate-card-wave' : ''}
                    style={{ animationDelay: card.waveDelay }}
                  >
                    <div
                      role="region"
                      aria-label={`Chapter: ${card.title}`}
                      tabIndex={0}
                      className="relative aspect-[380/480] cursor-pointer overflow-hidden bg-[#f5f1ea] will-change-transform transform-gpu [backface-visibility:hidden] focus:outline-none focus:ring-2 focus:ring-[#db1f17]"
                      style={{
                        borderRadius: 'clamp(4px, 0.3413vw, 6.97px)',
                        transform: isHovered
                          ? `translateY(${card.hoverLift}) rotate(${card.hoverRotate}deg) scale(1.02)`
                          : `translateY(0px) rotate(${card.restRotate}deg) scale(1)`,
                        transition:
                          'transform 500ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                        boxShadow: isHovered
                          ? 'rgba(0, 0, 0, 0.65) 0px clamp(12px, 1.4vw, 28px) clamp(24px, 2.8vw, 56px) 0px'
                          : 'rgba(0, 0, 0, 0.45) 0px clamp(0px, 1.0245vw, 20.92px) clamp(0px, 2.2772vw, 46.5px) 0px',
                      }}
                    >
                      <p
                        className="absolute whitespace-nowrap font-condensed font-black uppercase leading-none text-[#261f1c]"
                        style={{
                          left: '8.94725%',
                          top: '7.91577%',
                          fontSize: 'clamp(16px, 2.8462vw, 58.12px)',
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {card.title}
                      </p>

                      <div
                        aria-hidden="true"
                        className="absolute bg-[#db1f17]"
                        style={{
                          left: '8.94725%',
                          top: '23.3315%',
                          width: '12.633%',
                          height: '1.04122%',
                          borderRadius: 'clamp(1px, 0.1709vw, 3.49px)',
                        }}
                      />

                      <p
                        className="absolute font-helvetica leading-[1.5] text-[rgba(38,31,28,0.78)] transition-opacity duration-500"
                        style={{
                          left: '8.94725%',
                          right: '8.94725%',
                          top: '29.5806%',
                          fontSize: 'clamp(9.5px, 1.4231vw, 29.06px)',
                          opacity: isHovered ? 1 : 0,
                        }}
                      >
                        {card.body}
                      </p>

                      <p
                        className="absolute whitespace-nowrap font-helvetica font-medium text-[#261f1c]"
                        style={{
                          left: '8.94725%',
                          top: '89.5753%',
                          fontSize: 'clamp(8px, 1.0245vw, 20.92px)',
                          letterSpacing: '0.08em',
                        }}
                      >
                        FROLIC ’26 — {card.id}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Countdown Box Acting as the Pocket Front (z-10) */}
          <div className="relative z-10 mx-auto will-change-transform" style={{ width: '96.0823%' }}>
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
                boxShadow: 'rgba(86, 84, 84, 0.5) 0px 0px 0px clamp(3px, 0.4897vw, 10px) inset',
              }}
            >
              <img
                alt=""
                aria-hidden="true"
                decoding="async"
                className="absolute max-w-none object-cover blur-[11px]"
                src="/assets/images/countdown-arena.jpg"
                style={{
                  left: '-2.54842%',
                  top: '-23.7781%',
                  width: '104.077%',
                  height: '144.122%',
                }}
              />
              <div aria-hidden="true" className="absolute -inset-1 bg-[rgba(10,5,5,0.45)]" />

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
                  {timeLeft.isLive ? 'The arena is live' : 'The arena opens in'}
                </p>

                <div
                  className="flex w-full items-start justify-between"
                  style={{ marginTop: 'clamp(22px, 3.379vw, 69px)' }}
                >
                  {units.map((unit, i) => (
                    <div key={unit.label} className="contents">
                      <div className="flex shrink-0 flex-col items-center">
                        <div
                          className="relative overflow-hidden text-center"
                          style={{
                            width: 'clamp(76px, 18.8541vw, 385px)',
                            height: 'clamp(52px, 12.7326vw, 260px)',
                          }}
                        >
                          <div className="absolute inset-0 overflow-hidden">
                            <span
                              className="absolute inset-0 block font-condensed font-black text-[#ffecd8]"
                              style={{
                                fontSize: 'clamp(46px, 11.2635vw, 230px)',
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
                            unit.isAccent ? 'text-[#f62b2b]' : 'text-[#ffecd8]/70'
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

                      {i < units.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="shrink-0 font-condensed font-black text-[#ffecd8]/45"
                          style={{
                            marginTop: 'clamp(5px, 1.1019vw, 22.5px)',
                            fontSize: 'clamp(30px, 7.3457vw, 150px)',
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
                  21.12.2026 · RVSCET JAMSHEDPUR
                </p>
              </div>
            </div>
          </div>
        </div>

        <div aria-hidden="true" style={{ height: 'clamp(4px, 0.4407vw, 9px)' }} />
      </div>
    </section>
  )
}