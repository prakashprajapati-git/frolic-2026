import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import PageMasthead from '../components/shared/PageMasthead';
import { galleryItems } from '../data/gallery';

const GALLERY_FILTERS = [
  { id: 'ALL', label: 'ALL' },
  { id: 'CRICKET_FOOTBALL', label: 'CRICKET & FOOTBALL' },
  { id: 'COURT_SPORTS', label: 'COURT SPORTS' },
  { id: 'INDOOR_TRACK', label: 'INDOOR & TRACK' },
];

const SPORT_GROUPS = {
  CRICKET_FOOTBALL: ['Cricket', 'Football'],
  COURT_SPORTS: ['Volleyball', 'Basketball', 'Badminton'],
  INDOOR_TRACK: [
    'Chess',
    'Tug of War',
    'Table Tennis',
    'Shot Put',
    'Championship',
  ],
};

function GalleryImage({ item, className = '' }) {
  const [stage, setStage] = useState(item.localImage ? 'local' : 'remote');
  const src = stage === 'local' ? item.localImage : item.image;

  const handleError = () => {
    if (stage === 'local' && item.image) {
      setStage('remote');
    } else {
      setStage('fallback');
    }
  };

  if (stage === 'fallback' || !src) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-[#170f0d] p-6 text-center ${className}`}
        style={{
          background:
            'radial-gradient(circle at 70% 25%, rgba(224, 52, 31, 0.32), rgba(23, 15, 13, 0.96) 72%, #0c0908 100%)',
        }}
      >
        <span className="font-display text-2xl uppercase text-[#ffecd8]/80">
          {item.sport}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={item.title}
      loading="lazy"
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}

export default function Gallery() {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'ALL') return galleryItems;
    const allowed = SPORT_GROUPS[activeFilter] ?? [];
    return galleryItems.filter((item) => allowed.includes(item.sport));
  }, [activeFilter]);

  const activeItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      else if (event.key === 'ArrowLeft') showPrev();
      else if (event.key === 'ArrowRight') showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, showPrev, showNext]);

  return (
    <div className="min-h-screen bg-[#0c0908] text-[#fbeee0]">
      <PageMasthead
        tag="MEMORIES OF THE BATTLE"
        title="Gallery"
        subtitle="Highlights, floodlit battles, and podium moments from across all seven branches over three days of FROLIC."
      />

      <section
        className="mx-auto w-full max-w-[2042px]"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingBottom: 'clamp(64px, 6vw, 120px)',
        }}
      >
        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter gallery photos by sport group"
          className="mb-10 flex flex-wrap items-center gap-3"
        >
          {GALLERY_FILTERS.map((tab) => {
            const isActive = activeFilter === tab.id;
            const count =
              tab.id === 'ALL'
                ? galleryItems.length
                : galleryItems.filter((item) =>
                    (SPORT_GROUPS[tab.id] ?? []).includes(item.sport)
                  ).length;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveFilter(tab.id);
                  setLightboxIndex(null);
                }}
                className={`inline-flex items-center gap-2.5 border px-5 py-3 font-condensed text-sm font-bold uppercase tracking-[0.1em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8] ${
                  isActive
                    ? 'border-[#db1f17] bg-[#db1f17] text-[#ffecd8]'
                    : 'border-[#332924] bg-[#171210] text-[#fbeee0]/75 hover:border-[#fbeee0]/40 hover:text-[#ffecd8]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[11px] leading-none ${
                    isActive
                      ? 'bg-[#0c0908]/35 text-[#ffecd8]'
                      : 'bg-[#0c0908] text-[#fbeee0]/55'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Rounded White-Bordered SPIRIT-Style Gallery Grid */}
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative flex flex-col overflow-hidden rounded-[22px] border-2 border-[#f5f1ea]/80 bg-[#171210] text-left shadow-[5px_5px_0px_#000] transition-all duration-300 hover:-translate-y-1 hover:border-[#db1f17] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
            >
              <div className="relative aspect-[705/500] w-full overflow-hidden bg-black">
                <GalleryImage
                  item={item}
                  className="h-full w-full object-cover transition-transform duration-500 ease-field group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
                />

                <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                  <span className="border border-[#fbeee0]/30 bg-[#0c0908]/80 px-2.5 py-1 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-[#ffecd8] backdrop-blur-sm">
                    {item.sport} · {item.category}
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0c0908]/75 text-[#ffecd8] opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>

                <span className="absolute bottom-3 left-4 font-helvetica text-[11px] uppercase tracking-[0.14em] text-[#fbeee0]/75">
                  {item.day}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="font-condensed text-2xl font-black uppercase leading-tight text-[#ffecd8] transition-colors group-hover:text-[#e0341f]">
                    {item.title}
                  </h2>
                  <p className="mt-2 font-helvetica text-xs leading-relaxed text-[#fbeee0]/70 sm:text-sm">
                    {item.caption}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Fullscreen Lightbox Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-[22px] border-2 border-[#f5f1ea]/75 bg-[#171210] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-[#332924] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="bg-[#db1f17] px-2.5 py-1 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-[#ffecd8]">
                  {activeItem.sport}
                </span>
                <span className="font-helvetica text-xs uppercase tracking-[0.14em] text-[#fbeee0]/65">
                  {activeItem.day} · {activeItem.category}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#332924] bg-[#0c0908] text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:text-[#db1f17] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Image Stage */}
            <div className="relative aspect-[16/10] max-h-[68vh] w-full bg-black">
              <GalleryImage
                key={activeItem.id}
                item={activeItem}
                className="h-full w-full object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 border border-[#fbeee0]/25 bg-[#0c0908]/80 p-3 text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:bg-[#db1f17] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 border border-[#fbeee0]/25 bg-[#0c0908]/80 p-3 text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:bg-[#db1f17] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Caption Footer */}
            <div className="flex flex-col gap-2 border-t border-[#332924] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-condensed text-2xl font-black uppercase text-[#ffecd8]">
                  {activeItem.title}
                </h2>
                <p className="mt-1 font-helvetica text-xs text-[#fbeee0]/75 sm:text-sm">
                  {activeItem.caption}
                </p>
              </div>
              <span className="shrink-0 font-condensed text-sm font-bold uppercase tracking-[0.14em] text-[#fbeee0]/50">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(filteredItems.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
