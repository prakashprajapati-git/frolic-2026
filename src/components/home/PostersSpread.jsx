import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { posters } from '../../data/posters';

const POSTER_POSITIONS = [
  { left: '48.5%', top: '73.6%', rotate: -5.25, z: 0 },
  { left: '64.5%', top: '31.605%', rotate: 12, z: 1 },
  { left: '45.5%', top: '30.605%', rotate: -6, z: 2 },
  { left: '62.5%', top: '43.6%', rotate: 8, z: 3 },
  { left: '80.5%', top: '53.6%', rotate: 26, z: 4 },
  { left: '24.5%', top: '40.605%', rotate: -21, z: 5 },
  { left: '21.495%', top: '53.605%', rotate: -8.5, z: 6 },
  { left: '19.5%', top: '65.605%', rotate: -22, z: 7 },
  { left: '85.5%', top: '65.605%', rotate: 32, z: 8 },
  { left: '46.5%', top: '53.605%', rotate: -14, z: 9 },
];

function DraggablePoster({
  poster,
  initialPos,
  offset,
  zIndex,
  isDragging,
  onDragStart,
  onDragMove,
  onDragEnd,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      data-dragging={isDragging ? 'true' : 'false'}
      onPointerDown={(e) => onDragStart(e, poster.id)}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
      className="absolute aspect-[268.8/381] w-[21%] cursor-grab touch-none select-none overflow-hidden rounded-[1px] bg-black will-change-transform transition-opacity duration-240 ease-field data-[dragging=true]:cursor-grabbing"
      style={{
        left: initialPos.left,
        top: initialPos.top,
        zIndex,
        boxShadow:
          'rgba(0, 0, 0, 0.8) 0px clamp(8px, 1.5671vw, 32px) clamp(16px, 3.1342vw, 64px) calc(-1 * clamp(3px, 0.5877vw, 12px))',
        transform: `translate3d(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px), 0px) rotate(${initialPos.rotate}deg) scale(${isDragging ? 1.04 : 1})`,
      }}
    >
      {/* Editorial Dark Poster Fallback */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col justify-between border border-[#fbeee0]/15 p-[8%]"
        style={{
          background: `radial-gradient(circle at 75% 22%, ${poster.accent}55 0%, rgba(18, 12, 11, 0.96) 62%, #050303 100%)`,
        }}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="font-helvetica text-[clamp(6px,0.55vw,11px)] uppercase tracking-[0.16em] text-[#fbeee0]/65">
            FROLIC &apos;26
          </span>
          <span
            className="h-[clamp(4px,0.45vw,8px)] w-[clamp(4px,0.45vw,8px)] rounded-full"
            style={{ backgroundColor: poster.accent }}
          />
        </div>

        <div className="my-auto">
          <div
            aria-hidden="true"
            className="mb-[6%] h-[2px] w-[24%]"
            style={{ backgroundColor: poster.accent }}
          />
          <p className="font-display text-[clamp(12px,1.75vw,34px)] uppercase leading-[0.92] text-[#ffecd8]">
            {poster.sport}
          </p>
        </div>

        <p className="font-helvetica text-[clamp(6px,0.58vw,12px)] uppercase leading-tight tracking-[0.06em] text-[#fbeee0]/60">
          {poster.subtitle}
        </p>
      </div>

      {!imgFailed && (
        <img
          alt={poster.title}
          width="560"
          height="792"
          decoding="async"
          draggable="false"
          src={poster.image}
          onError={() => setImgFailed(true)}
          className="pointer-events-none relative z-10 h-full w-full select-none object-cover [-webkit-user-drag:none]"
        />
      )}
    </div>
  );
}

export default function PostersSpread() {
  const [offsets, setOffsets] = useState({});
  const [zOrders, setZOrders] = useState(() =>
    Object.fromEntries(
      posters.map((p, idx) => [p.id, POSTER_POSITIONS[idx]?.z ?? idx])
    )
  );
  const [draggingId, setDraggingId] = useState(null);
  const topZRef = useRef(posters.length + 1);
  const dragSessionRef = useRef(null);

  const handleDragStart = (event, posterId) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const currentOffset = offsets[posterId] ?? { x: 0, y: 0 };
    topZRef.current += 1;
    const nextZ = topZRef.current;

    dragSessionRef.current = {
      id: posterId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origX: currentOffset.x,
      origY: currentOffset.y,
    };

    setDraggingId(posterId);
    setZOrders((prev) => ({ ...prev, [posterId]: nextZ }));
  };

  const handleDragMove = (event) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== event.pointerId) return;

    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;

    setOffsets((prev) => ({
      ...prev,
      [session.id]: {
        x: session.origX + dx,
        y: session.origY + dy,
      },
    }));
  };

  const handleDragEnd = (event) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== event.pointerId) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragSessionRef.current = null;
    setDraggingId(null);
  };

  return (
    <section
      id="posters"
      aria-labelledby="posters-heading"
      className="relative w-full overflow-x-clip bg-[#0c0908] pt-[76px] text-white md:pt-[clamp(0px,4.2116vw,86px)]"
      style={{ paddingBottom: 'clamp(48px, 6.6112vw, 135px)' }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <div className="relative mx-auto max-w-[2042px]">
          <p
            className="absolute"
            style={{
              left: 'clamp(20px, 10.3575vw, 211.5px)',
              top: 'clamp(32px, 6.2194vw, 127px)',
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
            id="posters-heading"
            className="absolute whitespace-nowrap font-display font-black leading-none text-white [text-box:trim-both_cap_alphabetic]"
            style={{
              right: 'clamp(20px, 10.3575vw, 211.5px)',
              top: 'clamp(56px, 5.3869vw, 110px)',
              fontSize: 'clamp(56px, 7.3457vw, 150px)',
            }}
          >
            Posters
          </h2>
        </div>
      </div>

      {/* Draggable Scattered Posters Canvas */}
      <div
        role="group"
        aria-label="Event posters — drag any poster to move it"
        className="relative mx-auto aspect-[1280/1080]"
        style={{ width: 'clamp(340px, 62.6836vw, 1280px)' }}
      >
        {posters.map((poster, idx) => {
          const initialPos = POSTER_POSITIONS[idx % POSTER_POSITIONS.length];
          const offset = offsets[poster.id] ?? { x: 0, y: 0 };
          const zIndex = zOrders[poster.id] ?? initialPos.z;

          return (
            <DraggablePoster
              key={poster.id}
              poster={poster}
              initialPos={initialPos}
              offset={offset}
              zIndex={zIndex}
              isDragging={draggingId === poster.id}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
            />
          );
        })}
      </div>

      {/* View All Events CTA */}
      <div
        className="mx-auto flex max-w-[2042px] items-center justify-between gap-4 pt-6"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
        }}
      >
        <p className="font-helvetica text-xs uppercase tracking-[0.14em] text-[#fbeee0]/45">
          Drag any poster across the canvas
        </p>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 border border-[#fbeee0]/25 px-5 py-3 font-helvetica text-xs font-medium uppercase tracking-wider text-[#ffecd8] transition-colors hover:border-[#e0341f] hover:text-[#e0341f]"
        >
          <span>View All Events</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
