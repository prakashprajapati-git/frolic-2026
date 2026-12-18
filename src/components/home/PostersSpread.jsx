import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp']

// 13 custom FROLIC posters — spacious organic scatter with every title & subject readable
const EVENT_POSTERS = [
  // Top Band
  {
    id: 'badminton',
    label: 'Badminton',
    basePath: '/images/posters/badminton',
    x: -148,
    y: -62,
    r: -16,
    z: 3,
  },
  {
    id: 'frolic',
    label: 'FROLIC 26',
    basePath: '/images/posters/frolic',
    x: -36,
    y: -76,
    r: -6,
    z: 5,
  },
  {
    id: 'athletics',
    label: 'Athletics',
    basePath: '/images/posters/athletics',
    x: 78,
    y: -70,
    r: 10,
    z: 4,
  },

  // Wide Middle Band
  {
    id: 'table-tennis',
    label: 'Table Tennis',
    basePath: '/images/posters/table-tennis',
    x: -186,
    y: -14,
    r: -14,
    z: 6,
  },
  {
    id: 'cricket',
    label: 'Cricket',
    basePath: '/images/posters/cricket',
    x: -76,
    y: -6,
    r: -10,
    z: 9,
  },
  {
    id: 'basketball',
    label: 'Basketball',
    basePath: '/images/posters/basketball',
    x: 34,
    y: -12,
    r: 6,
    z: 10,
  },
  {
    id: 'volleyball',
    label: 'Volleyball',
    basePath: '/images/posters/volleyball',
    x: 138,
    y: -26,
    r: 17,
    z: 7,
  },
  {
    id: 'football',
    label: 'Football',
    basePath: '/images/posters/football',
    x: 220,
    y: 6,
    r: 24,
    z: 8,
  },

  // Lower / Front Band
  {
    id: 'carrom',
    label: 'Carrom',
    basePath: '/images/posters/carrom',
    x: -214,
    y: 42,
    r: -24,
    z: 8,
  },
  {
    id: 'tug-of-war',
    label: 'Tug of War',
    basePath: '/images/posters/tug-of-war',
    x: -136,
    y: 80,
    r: -26,
    z: 11,
  },
  {
    id: 'chess',
    label: 'Chess',
    basePath: '/images/posters/chess',
    x: -26,
    y: 78,
    r: -11,
    z: 13,
  },
  {
    id: 'shot-put',
    label: 'Shot Put',
    basePath: '/images/posters/shot-put',
    x: 82,
    y: 76,
    r: 12,
    z: 12,
  },
  {
    id: 'face-painting',
    label: 'Face Painting',
    basePath: '/images/posters/face-painting',
    x: 184,
    y: 74,
    r: 22,
    z: 11,
  },
]

function PosterImage({ basePath, alt }) {
  const [extIdx, setExtIdx] = useState(0)

  const handleError = () => {
    if (extIdx < EXTENSIONS.length - 1) {
      setExtIdx((prev) => prev + 1)
    }
  }

  return (
    <img
      src={`${basePath}${EXTENSIONS[extIdx]}`}
      alt={alt}
      draggable={false}
      loading="lazy"
      decoding="async"
      onError={handleError}
      className="h-full w-full object-cover object-center"
    />
  )
}

export default function PostersSpread() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const anchorRefs = useRef([])
  const dragRefs = useRef([])
  const bloomRefs = useRef([])
  const dragOffsets = useRef(EVENT_POSTERS.map(() => ({ x: 0, y: 0 })))
  const activeDrag = useRef(null)
  const topZRef = useRef(30)

  const [draggingIdx, setDraggingIdx] = useState(null)

  useEffect(() => {
    const stageEl = stageRef.current
    if (!stageEl) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        EVENT_POSTERS.forEach((card, idx) => {
          const el = bloomRefs.current[idx]
          if (!el) return
          gsap.set(el, {
            xPercent: card.x,
            yPercent: card.y,
            rotation: card.r,
            scale: 1,
          })
        })
        return
      }

      // Slow, linear, inertia-smoothed center-outward bloom across the full scroll window
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageEl,
          start: 'top 92%',
          end: 'bottom 82%',
          scrub: 1.8,
        },
      })

      EVENT_POSTERS.forEach((card, idx) => {
        const el = bloomRefs.current[idx]
        if (!el) return

        // Subtle layer-by-layer ripple so outer and inner cards unfurl organically
        const delay = (idx % 4) * 0.045

        tl.fromTo(
          el,
          {
            xPercent: card.x * 0.04,
            yPercent: card.y * 0.04 + 6,
            rotation: card.r * 0.1,
            scale: 0.42,
          },
          {
            xPercent: card.x,
            yPercent: card.y,
            rotation: card.r,
            scale: 1,
            ease: 'none',
            duration: 0.86,
          },
          delay,
        )
      })
    }, sectionRef)

    let cancelled = false
    const refreshTimer = setTimeout(() => {
      if (!cancelled) ScrollTrigger.refresh()
    }, 150)

    return () => {
      cancelled = true
      clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [])

  const handlePointerDown = (idx, e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.preventDefault()

    topZRef.current += 1
    const anchorEl = anchorRefs.current[idx]
    if (anchorEl) anchorEl.style.zIndex = String(topZRef.current)

    const current = dragOffsets.current[idx]
    activeDrag.current = {
      idx,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: current.x,
      originY: current.y,
    }

    e.currentTarget.setPointerCapture(e.pointerId)
    setDraggingIdx(idx)
  }

  const handlePointerMove = (idx, e) => {
    const drag = activeDrag.current
    if (!drag || drag.idx !== idx || drag.pointerId !== e.pointerId) return

    const nx = drag.originX + (e.clientX - drag.startX)
    const ny = drag.originY + (e.clientY - drag.startY)
    dragOffsets.current[idx] = { x: nx, y: ny }

    const dragEl = dragRefs.current[idx]
    if (dragEl) {
      dragEl.style.transform = `translate3d(${nx}px, ${ny}px, 0px)`
    }
  }

  const handlePointerUp = (idx, e) => {
    const drag = activeDrag.current
    if (!drag || drag.idx !== idx || drag.pointerId !== e.pointerId) return

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    activeDrag.current = null
    setDraggingIdx(null)
  }

  return (
    <section
      id="events"
      ref={sectionRef}
      aria-labelledby="events-heading"
      className="relative overflow-x-clip bg-[#0c0908] text-white"
      style={{
        paddingTop: 'clamp(36px, 3.6vw, 72px)',
        paddingBottom: 'clamp(80px, 7.5vw, 152px)',
      }}
    >
      <div className="relative mx-auto w-full max-w-[2042px]">
        {/* Header Row — /FUN PART OF ARENA (left) + Events (right) */}
        <div
          className="pointer-events-none relative z-[60] flex items-start justify-between"
          style={{
            paddingLeft: 'clamp(20px, 10.382vw, 212px)',
            paddingRight: 'clamp(20px, 10.333vw, 211px)',
          }}
        >
          <p style={{ marginTop: 'clamp(10px, 1.8vw, 34px)' }}>
            <span className="flex items-end" style={{ gap: 'clamp(8px, 0.6856vw, 14px)' }}>
              <span
                className="whitespace-nowrap font-helvetica font-normal leading-none text-white"
                style={{ fontSize: 'clamp(11px, 1.0774vw, 22px)', letterSpacing: '-0.045em' }}
              >
                /FUN PART OF ARENA
              </span>
              <img
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
                src="/assets/images/rule.svg"
                style={{ width: 'clamp(28px, 2.7424vw, 56px)', height: '1px' }}
              />
            </span>
          </p>

          <h2
            id="events-heading"
            className="whitespace-nowrap font-display font-black leading-none text-white"
            style={{ fontSize: 'clamp(56px, 7.3457vw, 150px)' }}
          >
            Events
          </h2>
        </div>

        {/* Centered, Spacious, Slow-Blooming & Draggable Poster Stage */}
        <div
          ref={stageRef}
          className="relative mx-auto w-full"
          style={{
            height: 'clamp(460px, 52vw, 960px)',
            marginTop: 'clamp(-12px, -2.6vw, -52px)',
          }}
        >
          {EVENT_POSTERS.map((poster, idx) => {
            const isDragging = draggingIdx === idx

            return (
              <div
                key={poster.id}
                ref={(el) => {
                  anchorRefs.current[idx] = el
                }}
                className="pointer-events-none absolute"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: poster.z,
                  width: 'clamp(98px, 12.4vw, 242px)',
                }}
              >
                {/* Layer 1: Screen-Space Drag Offset */}
                <div
                  ref={(el) => {
                    dragRefs.current[idx] = el
                  }}
                  className="will-change-transform"
                >
                  {/* Layer 2: GSAP Slow Center-Outward Scroll-Scrubbed Bloom */}
                  <div
                    ref={(el) => {
                      bloomRefs.current[idx] = el
                    }}
                    className="pointer-events-auto will-change-transform"
                  >
                    {/* Layer 3: Draggable Poster Card */}
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`Drag ${poster.label} poster`}
                      onPointerDown={(e) => handlePointerDown(idx, e)}
                      onPointerMove={(e) => handlePointerMove(idx, e)}
                      onPointerUp={(e) => handlePointerUp(idx, e)}
                      onPointerCancel={(e) => handlePointerUp(idx, e)}
                      className={`group relative aspect-[3/4] w-full select-none touch-none overflow-hidden rounded-[2px] bg-[#14100e] transition-transform duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-[#db1f17] ${
                        isDragging
                          ? 'scale-[1.06] cursor-grabbing'
                          : 'cursor-grab hover:scale-[1.035]'
                      }`}
                      style={{
                        boxShadow: isDragging
                          ? '0 32px 68px rgba(0, 0, 0, 0.88), 0 0 0 1px rgba(251, 238, 224, 0.35)'
                          : '0 18px 44px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 255, 255, 0.07)',
                      }}
                    >
                      <PosterImage
                        basePath={poster.basePath}
                        alt={`${poster.label} — FROLIC 2026 Event Poster`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}