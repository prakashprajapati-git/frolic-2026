import { useEffect, useRef } from 'react'

// Auto-imports every image placed inside frolic-app/src/assets/gallery/
const galleryModules = import.meta.glob(
  '/src/assets/gallery/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' },
)

const GALLERY_PHOTOS = Object.entries(galleryModules)
  .sort(([pathA], [pathB]) =>
    pathA.localeCompare(pathB, undefined, { numeric: true, sensitivity: 'base' }),
  )
  .map(([path, src], idx) => {
    const fileName = path
      .split('/')
      .pop()
      ?.replace(/\.[^/.]+$/, '')
      .replace(/[-_]+/g, ' ')
    return {
      id: `gallery-photo-${idx}`,
      src,
      alt: fileName ? `FROLIC RVSCET — ${fileName}` : `FROLIC RVSCET highlight ${idx + 1}`,
    }
  })

// Exact SPIRIT 8 depth trajectories — photos from src/assets/gallery/ rotate through these lanes
const MOTION_LANES = [
  {
    id: 'lane-1',
    startX: 0.48,
    startY: 0.78,
    endX: 0.16,
    endY: 0.45,
    startScale: 0.28,
    endScale: 1.08,
  },
  {
    id: 'lane-2',
    startX: 0.27,
    startY: 0.85,
    endX: -0.04,
    endY: 0.74,
    startScale: 0.27,
    endScale: 0.98,
  },
  {
    id: 'lane-3',
    startX: 0.77,
    startY: 0.88,
    endX: 0.79,
    endY: 0.78,
    startScale: 0.28,
    endScale: 1.06,
  },
  {
    id: 'lane-4',
    startX: 0.62,
    startY: 0.79,
    endX: 0.31,
    endY: 0.47,
    startScale: 0.28,
    endScale: 1.1,
  },
  {
    id: 'lane-5',
    startX: 0.71,
    startY: 0.8,
    endX: 0.45,
    endY: 0.49,
    startScale: 0.28,
    endScale: 1.1,
  },
  {
    id: 'lane-6',
    startX: 0.77,
    startY: 0.8,
    endX: 0.58,
    endY: 0.47,
    startScale: 0.28,
    endScale: 1.04,
  },
  {
    id: 'lane-7',
    startX: 0.43,
    startY: 0.84,
    endX: 0.04,
    endY: 0.66,
    startScale: 0.27,
    endScale: 1.0,
  },
  {
    id: 'lane-8',
    startX: 0.55,
    startY: 0.82,
    endX: 0.23,
    endY: 0.58,
    startScale: 0.28,
    endScale: 1.08,
  },
]

// Exact SPIRIT pacing: 1 new photo every 2.1s, active for 5.4s (2–3 visible at once, zero pause)
const STAGGER_MS = 2100
const ACTIVE_DURATION_MS = 5400
const CYCLE_DURATION_MS = MOTION_LANES.length * STAGGER_MS

function lerp(a, b, t) {
  return a + (b - a) * t
}

function getCardOpacity(u) {
  // Soft emerge from dark depth -> crisp full foreground -> brisk fade-out while still flying forward
  if (u < 0.18) return lerp(0, 0.55, u / 0.18)
  if (u < 0.44) return lerp(0.55, 1, (u - 0.18) / 0.26)
  if (u < 0.85) return 1
  return Math.max(0, 1 - (u - 0.85) / 0.15)
}

export default function GalleryPreview() {
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const imgRefs = useRef([])
  const lastPhotoIdxRef = useRef(
    MOTION_LANES.map((_, idx) =>
      GALLERY_PHOTOS.length > 0 ? idx % GALLERY_PHOTOS.length : -1,
    ),
  )
  const visibleStateRef = useRef(MOTION_LANES.map(() => false))
  const zIndexStateRef = useRef(MOTION_LANES.map(() => -1))

  useEffect(() => {
    const stageEl = stageRef.current
    if (!stageEl || GALLERY_PHOTOS.length === 0) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const totalPhotos = GALLERY_PHOTOS.length
    const laneCount = MOTION_LANES.length

    let disposed = false
    let rafId = null
    let isInView = true
    let startTime = null
    let pausedAt = null

    // Cached layout metrics — updated ONLY on resize, never inside requestAnimationFrame
    const metrics = {
      stageW: stageEl.clientWidth || window.innerWidth,
      stageH: stageEl.clientHeight || 760,
      cardW: 560,
      cardH: 397,
    }

    const syncLayoutMetrics = () => {
      metrics.stageW = stageEl.clientWidth || window.innerWidth
      metrics.stageH = stageEl.clientHeight || 760
      metrics.cardW = Math.min(720, Math.max(290, metrics.stageW * 0.39))
      metrics.cardH = metrics.cardW * (500 / 705)
      const radius = Math.min(48, Math.max(22, metrics.cardW * 0.068))

      cardRefs.current.forEach((el) => {
        if (!el) return
        el.style.width = `${metrics.cardW}px`
        el.style.height = `${metrics.cardH}px`
        el.style.borderRadius = `${radius}px`
      })
    }

    const preloadAndSwap = (laneIdx, photoIdx) => {
      lastPhotoIdxRef.current[laneIdx] = photoIdx
      const photo = GALLERY_PHOTOS[photoIdx]
      if (!photo) return

      const preloader = new Image()
      preloader.decoding = 'async'
      preloader.src = photo.src

      const commitSwap = () => {
        if (disposed || lastPhotoIdxRef.current[laneIdx] !== photoIdx) return
        const imgEl = imgRefs.current[laneIdx]
        if (imgEl && imgEl.src !== photo.src) {
          imgEl.src = photo.src
          imgEl.alt = photo.alt
        }
      }

      if (typeof preloader.decode === 'function') {
        preloader.decode().then(commitSwap).catch(commitSwap)
      } else {
        preloader.onload = commitSwap
        preloader.onerror = commitSwap
      }
    }

    const applyFrame = (elapsedMs) => {
      const { stageW, stageH, cardW, cardH } = metrics

      for (let idx = 0; idx < laneCount; idx += 1) {
        const el = cardRefs.current[idx]
        if (!el) continue

        const lane = MOTION_LANES[idx]
        const shifted = elapsedMs - idx * STAGGER_MS
        const cycle = Math.floor(shifted / CYCLE_DURATION_MS)
        const localMs = shifted - cycle * CYCLE_DURATION_MS
        const isVisible = localMs <= ACTIVE_DURATION_MS

        // Pre-decode and swap the next photo during the 11.4s hidden cooldown window
        const targetCycle = isVisible ? cycle : cycle + 1
        const launchSeq = targetCycle * laneCount + idx
        const photoIdx = ((launchSeq % totalPhotos) + totalPhotos) % totalPhotos

        if (lastPhotoIdxRef.current[idx] !== photoIdx) {
          preloadAndSwap(idx, photoIdx)
        }

        if (!isVisible) {
          if (visibleStateRef.current[idx]) {
            el.style.opacity = '0'
            el.style.visibility = 'hidden'
            visibleStateRef.current[idx] = false
          }
          continue
        }

        const u = localMs / ACTIVE_DURATION_MS
        // Pure continuous perspective acceleration — never slows down or freezes at full size
        const depth = Math.pow(u, 1.38)
        const scale = lerp(lane.startScale, lane.endScale, depth)
        const cx = lerp(lane.startX, lane.endX, depth) * stageW
        const cy = lerp(lane.startY, lane.endY, depth) * stageH
        const tx = cx - (cardW * scale) / 2
        const ty = cy - (cardH * scale) / 2

        const opacity = getCardOpacity(u)
        const zIndex = Math.round(u * 60)

        if (!visibleStateRef.current[idx]) {
          el.style.visibility = 'visible'
          visibleStateRef.current[idx] = true
        }
        if (zIndexStateRef.current[idx] !== zIndex) {
          el.style.zIndex = String(zIndex)
          zIndexStateRef.current[idx] = zIndex
        }

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
        el.style.opacity = opacity.toFixed(3)
      }
    }

    syncLayoutMetrics()

    // Seed initial phase so 2–3 cards are already gliding mid-flight on first paint
    const INITIAL_OFFSET = 3200
    applyFrame(INITIAL_OFFSET)

    const resizeObserver = new ResizeObserver(() => {
      syncLayoutMetrics()
      if (prefersReducedMotion) {
        applyFrame(INITIAL_OFFSET)
      }
    })
    resizeObserver.observe(stageEl)

    if (prefersReducedMotion) {
      return () => {
        disposed = true
        resizeObserver.disconnect()
      }
    }

    const tick = (now) => {
      if (startTime === null) startTime = now - INITIAL_OFFSET
      if (isInView) {
        applyFrame(now - startTime)
        rafId = requestAnimationFrame(tick)
      }
    }

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting
        if (isInView) {
          if (pausedAt !== null && startTime !== null) {
            startTime += performance.now() - pausedAt
            pausedAt = null
          }
          if (!rafId) rafId = requestAnimationFrame(tick)
        } else {
          pausedAt = performance.now()
          if (rafId) {
            cancelAnimationFrame(rafId)
            rafId = null
          }
        }
      },
      { threshold: 0.05 },
    )

    intersectionObserver.observe(stageEl)
    rafId = requestAnimationFrame(tick)

    return () => {
      disposed = true
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative overflow-hidden bg-[#0c0908] text-white"
    >
      <div
        ref={stageRef}
        className="relative mx-auto w-full max-w-[2042px] overflow-hidden"
        style={{
          height: 'clamp(560px, 53.428vw, 1091px)',
          contain: 'layout style paint',
        }}
      >
        {/* Exact SPIRIT 2–3 Card Staggered Depth Conveyor (Rotates through src/assets/gallery) */}
        {GALLERY_PHOTOS.length > 0 && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 isolate">
            {MOTION_LANES.map((lane, idx) => {
              const initialPhoto = GALLERY_PHOTOS[idx % GALLERY_PHOTOS.length]
              return (
                <div
                  key={lane.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el
                  }}
                  className="absolute left-0 top-0 origin-top-left overflow-hidden bg-[#16110f]"
                  style={{
                    boxShadow: 'rgb(0, 0, 0) 4.97512px 4.97512px 0px 0px',
                    willChange: 'transform, opacity',
                    contain: 'layout paint',
                    opacity: 0,
                    visibility: 'hidden',
                  }}
                >
                  <img
                    ref={(el) => {
                      imgRefs.current[idx] = el
                    }}
                    src={initialPhoto.src}
                    alt={initialPhoto.alt}
                    decoding="async"
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </div>
              )
            })}
          </div>
        )}

        {/* Top & Bottom Obsidian Fade Gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[105]"
          style={{
            height: 'clamp(110px, 11.7532vw, 240px)',
            backgroundImage:
              'linear-gradient(rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0.92) 18%, rgba(12, 9, 8, 0.68) 40%, rgba(12, 9, 8, 0.32) 68%, rgba(12, 9, 8, 0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[105]"
          style={{
            height: 'clamp(130px, 13.712vw, 280px)',
            backgroundImage:
              'linear-gradient(to top, rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0.92) 18%, rgba(12, 9, 8, 0.68) 40%, rgba(12, 9, 8, 0.32) 68%, rgba(12, 9, 8, 0) 100%)',
          }}
        />

        {/* Top-Left Eyebrow */}
        <p
          className="absolute z-[110]"
          style={{
            left: 'clamp(20px, 10.382vw, 212px)',
            top: 'clamp(32px, 5.5338vw, 113px)',
          }}
        >
          <span className="flex items-end" style={{ gap: 'clamp(8px, 0.6856vw, 14px)' }}>
            <span
              className="whitespace-nowrap font-helvetica font-normal leading-none text-white"
              style={{ fontSize: 'clamp(11px, 1.0774vw, 22px)', letterSpacing: '-0.045em' }}
            >
              /MEMORIES OF THE BATTLE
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

        {/* Top-Right Monumental Heading */}
        <h2
          id="gallery-heading"
          className="absolute z-[110] whitespace-nowrap font-display font-black leading-none text-white"
          style={{
            right: 'clamp(20px, 10.333vw, 211px)',
            top: 'clamp(56px, 4.7013vw, 96px)',
            fontSize: 'clamp(56px, 7.3457vw, 150px)',
          }}
        >
          Gallery
        </h2>

        {/* Bottom-Left Social Follow Bar */}
        <div
          className="absolute z-[110] flex items-end"
          style={{
            left: 'clamp(20px, 10.382vw, 212px)',
            bottom: 'clamp(28px, 4.2116vw, 86px)',
            gap: 'clamp(6px, 0.4897vw, 10px)',
          }}
        >
          <span
            className="whitespace-nowrap font-helvetica font-normal leading-none text-white"
            style={{ fontSize: 'clamp(11px, 1.0774vw, 22px)', letterSpacing: '-0.045em' }}
          >
            FOLLOW
          </span>
          <img
            alt=""
            aria-hidden="true"
            className="block max-w-none shrink-0"
            src="/assets/images/rule.svg"
            style={{ width: 'clamp(28px, 2.7424vw, 56px)', height: '1px' }}
          />
          <ul className="flex items-center" style={{ gap: 'clamp(18px, 1.9589vw, 40px)' }}>
            <li className="flex">
              <a
                href="#contact"
                aria-label="Instagram"
                className="relative block transition-opacity duration-300 hover:opacity-60"
                style={{
                  width: 'clamp(14px, 1.1753vw, 24px)',
                  height: 'clamp(14px, 1.1753vw, 24px)',
                }}
              >
                <img
                  alt=""
                  className="absolute left-0 top-0 block h-full w-full max-w-none"
                  src="/assets/images/instagram.svg"
                />
              </a>
            </li>
            <li className="flex">
              <a
                href="#contact"
                aria-label="YouTube"
                className="relative block transition-opacity duration-300 hover:opacity-60"
                style={{
                  width: 'clamp(14px, 1.1753vw, 24px)',
                  height: 'clamp(14px, 1.1753vw, 24px)',
                }}
              >
                <img
                  alt=""
                  className="absolute left-0 top-0 block h-full w-full max-w-none"
                  src="/assets/images/youtube.svg"
                />
              </a>
            </li>
          </ul>
        </div>

        {/* Right-Edge Vertical Rule + Asterisk */}
        <div
          aria-hidden="true"
          className="absolute z-[110] hidden flex-col items-center md:flex"
          style={{
            right: 'clamp(20px, 1.7591vw, 35.92px)',
            top: 'clamp(90px, 11.8511vw, 242px)',
          }}
        >
          <div
            className="w-px bg-white/80"
            style={{ height: 'clamp(240px, 30.4114vw, 621px)' }}
          />
          <div
            className="relative"
            style={{
              marginTop: 'clamp(8px, 0.6856vw, 14px)',
              width: 'clamp(16px, 1.3131vw, 26.8125px)',
              height: 'clamp(16px, 1.3131vw, 26.8125px)',
            }}
          >
            <img
              alt=""
              className="absolute inset-[-1.86%] block h-[103.72%] w-[103.72%] max-w-none"
              src="/assets/images/asterisk.svg"
            />
          </div>
        </div>
      </div>
    </section>
  )
}