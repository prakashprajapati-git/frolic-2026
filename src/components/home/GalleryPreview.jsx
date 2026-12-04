import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { galleryItems } from '../../data/gallery';

const CARD_PLACEMENTS = [
  { left: '48.3%', top: '47.9%', width: 'clamp(108px, 11.2vw, 230px)', radius: 'clamp(14px, 1.5vw, 30px)', opacity: 0.7, zIndex: 0 },
  { left: '29.5%', top: '54.1%', width: 'clamp(96px, 9.5vw, 195px)', radius: 'clamp(12px, 1.3vw, 26px)', opacity: 0.7, zIndex: 1 },
  { left: '41.4%', top: '55.8%', width: 'clamp(96px, 9.5vw, 195px)', radius: 'clamp(12px, 1.3vw, 26px)', opacity: 0.7, zIndex: 2 },
  { left: '34.7%', top: '62.5%', width: 'clamp(96px, 9.5vw, 195px)', radius: 'clamp(12px, 1.3vw, 26px)', opacity: 0.5, zIndex: 3 },
  { left: '55.5%', top: '63.6%', width: 'clamp(96px, 9.5vw, 195px)', radius: 'clamp(12px, 1.3vw, 26px)', opacity: 0.3, zIndex: 4 },
  { left: '27.7%', top: '25.3%', width: 'clamp(165px, 22.5vw, 460px)', radius: 'clamp(18px, 2.2vw, 44px)', opacity: 0.9, zIndex: 5 },
  { left: '7.3%', top: '13.4%', width: 'clamp(205px, 29.5vw, 602px)', radius: 'clamp(20px, 2.4vw, 48px)', opacity: 1, zIndex: 6 },
];

function GalleryCard({ item, placement }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className="absolute aspect-[705/500] overflow-hidden bg-[#170f0d] will-change-transform"
      style={{
        left: placement.left,
        top: placement.top,
        width: placement.width,
        borderRadius: placement.radius,
        boxShadow: 'rgb(0, 0, 0) 4.97512px 4.97512px 0px 0px',
        zIndex: placement.zIndex,
        opacity: placement.opacity,
      }}
    >
      {/* Editorial Fallback Visual */}
      <div
        className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6"
        style={{
          background:
            'radial-gradient(circle at 80% 20%, rgba(224, 52, 31, 0.35), rgba(23, 15, 13, 0.95) 68%, #0c0908 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="border border-[#fbeee0]/25 bg-[#0c0908]/60 px-2 py-0.5 font-helvetica text-[9px] uppercase tracking-[0.14em] text-[#ffecd8] sm:text-[11px]">
            {item.sport}
          </span>
          <span className="font-helvetica text-[9px] uppercase tracking-[0.14em] text-[#fbeee0]/60 sm:text-[11px]">
            {item.day}
          </span>
        </div>

        <div>
          <p className="font-condensed text-sm font-black uppercase leading-tight text-[#ffecd8] sm:text-xl md:text-2xl">
            {item.title}
          </p>
          <p className="mt-1 hidden font-helvetica text-xs text-[#fbeee0]/65 sm:block">
            {item.caption}
          </p>
        </div>
      </div>

      {!imgFailed && (
        <img
          alt={item.title}
          decoding="async"
          loading="lazy"
          src={item.image}
          onError={() => setImgFailed(true)}
          className="relative z-10 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export default function GalleryPreview() {
  const displayItems = galleryItems.slice(0, CARD_PLACEMENTS.length);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative overflow-hidden bg-[#0c0908] text-white"
    >
      <div
        className="relative mx-auto w-full max-w-[2042px] overflow-hidden"
        style={{ height: 'clamp(560px, 53.428vw, 1091px)' }}
      >
        {/* Cascading Tilted / Layered Cards */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 isolate">
          {displayItems.map((item, idx) => (
            <GalleryCard
              key={item.id}
              item={item}
              placement={CARD_PLACEMENTS[idx]}
            />
          ))}
        </div>

        {/* Top & Bottom Atmospheric Gradient Overlays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5]"
          style={{
            height: 'clamp(110px, 11.7532vw, 240px)',
            backgroundImage:
              'linear-gradient(rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0.92) 18%, rgba(12, 9, 8, 0.68) 40%, rgba(12, 9, 8, 0.32) 68%, rgba(12, 9, 8, 0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5]"
          style={{
            height: 'clamp(130px, 13.712vw, 280px)',
            backgroundImage:
              'linear-gradient(to top, rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0.92) 18%, rgba(12, 9, 8, 0.68) 40%, rgba(12, 9, 8, 0.32) 68%, rgba(12, 9, 8, 0) 100%)',
          }}
        />

        {/* Top-Left Eyebrow */}
        <p
          className="absolute z-10"
          style={{
            left: 'clamp(20px, 10.382vw, 212px)',
            top: 'clamp(32px, 5.5338vw, 113px)',
          }}
        >
          <span
            className="flex items-end"
            style={{ gap: 'clamp(8px, 0.6856vw, 14px)' }}
          >
            <span
              className="whitespace-nowrap font-helvetica font-normal leading-none text-white [text-box:trim-both_cap_alphabetic]"
              style={{
                fontSize: 'clamp(11px, 1.0774vw, 22px)',
                letterSpacing: '-0.045em',
              }}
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

        {/* Top-Right Display Heading */}
        <h2
          id="gallery-heading"
          className="absolute z-10 whitespace-nowrap font-display font-black leading-none text-white [text-box:trim-both_cap_alphabetic]"
          style={{
            right: 'clamp(20px, 10.333vw, 211px)',
            top: 'clamp(56px, 4.7013vw, 96px)',
            fontSize: 'clamp(56px, 7.3457vw, 150px)',
          }}
        >
          Gallery
        </h2>

        {/* Bottom-Left Follow & View Full Gallery CTA */}
        <div
          className="absolute z-10 flex flex-wrap items-center"
          style={{
            left: 'clamp(20px, 10.382vw, 212px)',
            right: 'clamp(20px, 10.382vw, 212px)',
            bottom: 'clamp(28px, 4.2116vw, 86px)',
            gap: 'clamp(14px, 1.8vw, 32px)',
          }}
        >
          <div
            className="flex items-end"
            style={{ gap: 'clamp(6px, 0.4897vw, 10px)' }}
          >
            <span
              className="whitespace-nowrap font-helvetica font-normal leading-none text-white [text-box:trim-both_cap_alphabetic]"
              style={{
                fontSize: 'clamp(11px, 1.0774vw, 22px)',
                letterSpacing: '-0.045em',
              }}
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
            <ul
              className="flex items-center"
              style={{ gap: 'clamp(18px, 1.9589vw, 40px)' }}
            >
              <li className="flex">
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="FROLIC on Instagram"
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
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="FROLIC on YouTube"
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

          <Link
            to="/gallery"
            className="ml-auto inline-flex items-center gap-2 border border-[#fbeee0]/30 bg-[#0c0908]/80 px-4 py-2.5 font-helvetica text-xs font-medium uppercase tracking-wider text-[#ffecd8] backdrop-blur-sm transition-colors hover:border-[#e0341f] hover:text-[#e0341f]"
          >
            <span>View Full Gallery</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Right Margin Vertical Rule & Asterisk */}
        <div
          aria-hidden="true"
          className="absolute z-10 hidden flex-col items-center md:flex"
          style={{
            right: 'clamp(20px, 1.7591vw, 35.92px)',
            top: 'clamp(90px, 11.8511vw, 242px)',
          }}
        >
          <div
            className="flex w-0 items-center justify-center"
            style={{ height: 'clamp(240px, 30.4114vw, 621px)' }}
          >
            <img
              alt=""
              className="block flex-none rotate-90 max-w-none"
              src="/assets/images/rule-long.svg"
              style={{
                width: 'clamp(240px, 30.4114vw, 621px)',
                height: '1px',
              }}
            />
          </div>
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
  );
}
