import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const HEADLINE_WORDS =
  'From the first whistle to the final Medal, every number is built for'.split(' ')

const SUBCOPY_WORDS =
  'FROLIC brings students, branch squads and competitors from every department onto one campus. Here is what that looks like.'.split(
    ' ',
  )

// Small stats step by 1; large stats step by 1000
const ARENA_STATS = [
  {
    label: 'Participants',
    target: 2000,
    step: 1000,
    suffix: '+',
    zeroText: '0,000+',
    align: 'right',
    line1: 'Athletes, branch squads and volunteers',
    line2: 'filling every ground on campus.',
  },
  {
    label: 'Branches',
    target: 8,
    step: 1,
    suffix: '',
    zeroText: '0',
    align: 'left',
    line1: 'CSE, ME, CE, EEE, ECE, BBA, BCA and MCA',
    line2: 'battling for the overall championship.',
  },
  {
    label: 'Events',
    target: 15,
    step: 1,
    suffix: '+',
    zeroText: '0+',
    align: 'right',
    line1: 'Separate Boys and Girls divisions across',
    line2: 'field, court, track and board over three days.',
  },
  {
    label: 'Footfall',
    target: 5000,
    step: 1000,
    suffix: '+',
    zeroText: '0,000+',
    align: 'left',
    line1: 'Fans, classmates and supporters',
    line2: 'cheering from the stands.',
  },
]

function formatCountValue(rawValue, target, step, suffix, zeroText) {
  if (rawValue >= target - step * 0.05) {
    return `${target.toLocaleString('en-US')}${suffix}`
  }
  const stepped = Math.min(target, Math.floor(rawValue / step) * step)
  if (stepped === 0) return zeroText
  return `${stepped.toLocaleString('en-US')}${suffix}`
}

export default function ArenaStats() {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const introBlockRef = useRef(null)
  const arenaBoxRef = useRef(null)
  const subcopyRef = useRef(null)
  const statBlockRefs = useRef([])
  const numberRefs = useRef([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Scrub tall vertical beam video from top (50% 0%) down to bottom floor (50% 100%)
      if (videoRef.current && sectionRef.current) {
        gsap.fromTo(
          videoRef.current,
          { objectPosition: '50% 0%' },
          {
            objectPosition: '50% 100%',
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        )
      }

      // 2. Headline + "The ARENA." box: word-by-word rise on scroll down, reverse word-by-word drop on scroll up
      if (introBlockRef.current) {
        const words = Array.from(introBlockRef.current.querySelectorAll('.word-rise'))
        const targets = arenaBoxRef.current ? [...words, arenaBoxRef.current] : words

        gsap.fromTo(
          targets,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: introBlockRef.current,
              start: 'top 92%',
              end: 'bottom 72%',
              scrub: 0.12,
            },
          },
        )
      }

      // 3. Left subcopy: word-by-word rise on scroll down, reverse word-by-word drop above bottom on scroll up
      if (subcopyRef.current) {
        const subWords = subcopyRef.current.querySelectorAll('.sub-word-rise')

        gsap.fromTo(
          subWords,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            stagger: 0.045,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: subcopyRef.current,
              start: 'top 93%',
              end: 'bottom 74%',
              scrub: 0.12,
            },
          },
        )
      }

      // 4. All 4 stat blocks: reverse-staggered drop above the bottom edge (top 64% -> top 87%) + one-way count-up
      // 4. All 4 stat blocks: anchor to `bottom` so they finish falling ~16% above the bottom edge
      // 4. All 4 stat blocks: drop zone shifted ~10-12% lower (vanishes at bottom 94%)
      // 4. All 4 stat blocks: each line & number fades smoothly through its own lower-viewport band
      ARENA_STATS.forEach((stat, index) => {
        const blockEl = statBlockRefs.current[index]
        const numEl = numberRefs.current[index]
        if (!blockEl || !numEl) return

        const items = blockEl.querySelectorAll('.stat-item')

        // Independent trigger per item:
        // Scrolling down -> rises & fades IN smoothly from center 96% to center 76%
        // Scrolling up   -> starts fading gently at center 76% and reaches 0 right near the bottom (center 96%)
        items.forEach((item) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 36 },
            {
              opacity: 1,
              y: 0,
              ease: 'power1.out',
              scrollTrigger: {
                trigger: item,
                start: 'center 96%',
                end: 'center 76%',
                scrub: 0.5,
              },
            },
          )
        })

        // One-way count-up on scroll down; resets silently AFTER the number finishes fading out at center 96%
        let countTween = null
        let hasCounted = false
        numEl.textContent = stat.zeroText

        const startCountUp = () => {
          if (countTween) countTween.kill()
          const counter = { val: 0 }
          numEl.textContent = stat.zeroText

          countTween = gsap.to(counter, {
            val: stat.target,
            duration: stat.step >= 1000 ? 1.0 : 1.2,
            ease: 'power2.out',
            onUpdate: () => {
              numEl.textContent = formatCountValue(
                counter.val,
                stat.target,
                stat.step,
                stat.suffix,
                stat.zeroText,
              )
            },
            onComplete: () => {
              numEl.textContent = `${stat.target.toLocaleString('en-US')}${stat.suffix}`
            },
          })
        }

        ScrollTrigger.create({
          trigger: numEl,
          start: 'center 92%',
          onEnter: () => {
            if (hasCounted) return
            hasCounted = true
            startCountUp()
          },
        })

        ScrollTrigger.create({
          trigger: numEl,
          start: 'center 98%',
          onLeaveBack: () => {
            if (countTween) countTween.kill()
            hasCounted = false
            numEl.textContent = stat.zeroText
          },
        })
      })
    }, sectionRef)

    let cancelled = false
    const refreshId = setTimeout(() => {
      if (!cancelled) ScrollTrigger.refresh()
    }, 150)

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh()
      })
    }

    return () => {
      cancelled = true
      clearTimeout(refreshId)
      ctx.revert()
    }
  }, [])

  return (
    <section id="arena" ref={sectionRef} className="relative bg-[#050303] text-[#fbeee0]">
      {/* Sticky Full-Viewport Video Background (Scrubbed Top -> Bottom on Scroll) */}
      <div className="sticky top-0 h-[100lvh] w-full overflow-hidden bg-[#050303]">
        <div className="absolute inset-0">
          <video
            ref={videoRef}
            className="h-full w-full object-cover [filter:brightness(0.9)_saturate(0.9)]"
            style={{ objectPosition: '50% 0%' }}
            src="/assets/media/spirit-beam-loop.mp4"
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            autoPlay
            muted
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,3,3,0)_35%,rgba(5,3,3,0.6)_100%)]"
        />
      </div>

      {/* Top & Bottom Obsidian Gradient Fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5]"
        style={{
          height: 'clamp(160px, 25.4652vw, 520px)',
          backgroundImage: 'linear-gradient(rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5]"
        style={{
          height: 'clamp(160px, 25.4652vw, 520px)',
          backgroundImage: 'linear-gradient(to top, rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0) 100%)',
        }}
      />

      {/* Scrolling Foreground Content */}
      <div className="relative z-10 -mt-[100lvh]">
        {/* Opening Headline & Subcopy */}
        <div
          className="flex min-h-[60svh] flex-col justify-between gap-12 md:min-h-svh"
          style={{
            paddingInline: 'clamp(20px, 2.9383vw, 60px)',
            paddingTop: 'clamp(72px, 10.284vw, 210px)',
            paddingBottom: 'clamp(40px, 5.8766vw, 120px)',
          }}
        >
          <div
            ref={introBlockRef}
            className="ml-auto"
            style={{ maxWidth: 'min(clamp(280px, 36.5328vw, 746px), 92vw)' }}
          >
            <h2
              className="text-left font-display leading-[0.95] text-[#fbeee0]"
              aria-label="From the first whistle to the final Medal, every number is built for"
              style={{
                fontSize: 'clamp(30px, 4.4074vw, 90px)',
                textShadow: 'rgba(0, 0, 0, 0.42) 0px 0px 40px',
              }}
            >
              <span aria-hidden="true">
                {HEADLINE_WORDS.map((word, idx) => (
                  <span
                    key={idx}
                    className="word-rise relative inline-block whitespace-pre will-change-transform"
                  >
                    {word}
                    {idx < HEADLINE_WORDS.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
            </h2>

            <div
              ref={arenaBoxRef}
              className="flex items-center justify-center border-[#fbeee0] will-change-transform"
              style={{
                marginTop: 'clamp(10px, 1.1019vw, 22.5px)',
                width: 'clamp(250px, 32.713vw, 668px)',
                maxWidth: '100%',
                height: 'clamp(44px, 4.8237vw, 98.5px)',
                borderWidth: '2px',
                borderRadius: 'clamp(6px, 0.4897vw, 10px)',
              }}
            >
              <span
                className="font-display leading-[0.95] text-[#e0341f]"
                style={{ fontSize: 'clamp(28px, 4.4012vw, 89.873px)' }}
              >
                The ARENA.
              </span>
            </div>
          </div>

          <p
            ref={subcopyRef}
            className="mr-auto max-w-[min(560px,86vw)] font-helvetica leading-[1.5] text-[#fbeee0]/[0.72]"
            aria-label={SUBCOPY_WORDS.join(' ')}
            style={{ fontSize: 'clamp(13px, 1.4691vw, 30px)' }}
          >
            <span aria-hidden="true">
              {SUBCOPY_WORDS.map((word, idx) => (
                <span
                  key={idx}
                  className="sub-word-rise relative inline-block whitespace-pre will-change-transform"
                >
                  {word}
                  {idx < SUBCOPY_WORDS.length - 1 ? ' ' : ''}
                </span>
              ))}
            </span>
          </p>
        </div>

        {/* Alternating Right / Left Stat Rows */}
        {ARENA_STATS.map((stat, index) => {
          const isRight = stat.align === 'right'
          return (
            <div
              key={stat.label}
              className="flex min-h-[50svh] items-center md:min-h-[80svh]"
              style={{
                paddingLeft: 'clamp(20px, 2.9383vw, 60px)',
                paddingRight: 'clamp(20px, 4.8972vw, 100px)',
              }}
            >
              <div
                ref={(el) => {
                  statBlockRefs.current[index] = el
                }}
                className={`relative flex max-w-[min(720px,88vw)] flex-col ${
                  isRight ? 'ml-auto items-end text-right' : 'mr-auto items-start text-left'
                }`}
                style={{
                  gap: 'clamp(6px, 0.4897vw, 10px)',
                  textShadow: 'rgba(0, 0, 0, 0.42) 0px 0px 30px',
                }}
              >
                <p
                  className="stat-item font-helvetica font-medium uppercase text-[#fbeee0] will-change-transform"
                  style={{
                    fontSize: 'clamp(11px, 1.0774vw, 22px)',
                    letterSpacing: '0.22em',
                  }}
                >
                  {stat.label}
                </p>

                <span
                  ref={(el) => {
                    numberRefs.current[index] = el
                  }}
                  className="stat-item block font-condensed font-black leading-[0.92] text-[#fbeee0] tabular-nums will-change-transform"
                  style={{ fontSize: 'clamp(52px, 9.3046vw, 190px)' }}
                >
                  {stat.zeroText}
                </span>

                <div
                  className="flex flex-col"
                  style={{ fontSize: 'clamp(13px, 1.4691vw, 30px)' }}
                >
                  <span className="stat-item font-helvetica leading-[1.5] text-[#fbeee0]/[0.72] will-change-transform">
                    {stat.line1}
                  </span>
                  <span className="stat-item font-helvetica leading-[1.5] text-[#fbeee0]/[0.72] will-change-transform">
                    {stat.line2}
                  </span>
                </div>
              </div>
            </div>
          )
        })}

        {/* Bottom Buffer so the Scrubbed Video Finishes on the Glowing Arena Floor */}
        <div aria-hidden="true" className="h-[35svh] md:h-[80svh]" />
      </div>
    </section>
  )
}