const ARENA_STATS = [
  {
    label: 'Branches',
    value: '07',
    line1: 'CSE, ME, CE, EEE, ECE, BCA & MCA',
    line2: 'battling for the championship trophy.',
    align: 'right',
  },
  {
    label: 'Sports',
    value: '09+',
    line1: 'Team & individual events across',
    line2: 'separate Boys and Girls divisions.',
    align: 'left',
  },
  {
    label: 'Days',
    value: '03',
    line1: 'Non-stop fixtures from opening whistle',
    line2: 'to final podium ceremony.',
    align: 'right',
  },
  {
    label: 'Competitors',
    value: '1,000+',
    line1: 'Athletes, captains and supporters',
    line2: 'filling every ground on campus.',
    align: 'left',
  },
];

export default function ArenaStats() {
  return (
    <section id="arena" className="relative bg-[#050303] text-[#fbeee0]">
      {/* Sticky Atmospheric Crimson Beam Backdrop */}
      <div className="sticky top-0 h-[100lvh] w-full overflow-hidden bg-[#050303]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 72% at 50% 62%, rgba(224, 52, 31, 0.24) 0%, rgba(155, 22, 16, 0.14) 38%, rgba(5, 3, 3, 0.92) 78%, #050303 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[75%]"
          style={{
            background:
              'conic-gradient(from 180deg at 50% 100%, transparent 0deg, rgba(255, 236, 216, 0.05) 18deg, rgba(224, 52, 31, 0.16) 44deg, transparent 78deg, rgba(224, 52, 31, 0.1) 295deg, transparent 360deg)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,3,3,0)_35%,rgba(5,3,3,0.6)_100%)]"
        />
      </div>

      {/* Top & Bottom Section Gradient Blends */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5]"
        style={{
          height: 'clamp(160px, 25.4652vw, 520px)',
          backgroundImage:
            'linear-gradient(rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5]"
        style={{
          height: 'clamp(160px, 25.4652vw, 520px)',
          backgroundImage:
            'linear-gradient(to top, rgb(12, 9, 8) 0%, rgba(12, 9, 8, 0) 100%)',
        }}
      />

      {/* Foreground Scrolling Editorial & Stats */}
      <div className="relative z-10 -mt-[100lvh]">
        <div
          className="flex min-h-[60svh] flex-col justify-between gap-12 md:min-h-svh"
          style={{
            paddingInline: 'clamp(20px, 2.9383vw, 60px)',
            paddingTop: 'clamp(72px, 10.284vw, 210px)',
            paddingBottom: 'clamp(40px, 5.8766vw, 120px)',
          }}
        >
          <div
            className="ml-auto"
            style={{ maxWidth: 'min(clamp(280px, 36.5328vw, 746px), 92vw)' }}
          >
            <h2
              className="text-left font-display leading-[0.95] text-[#fbeee0]"
              style={{
                fontSize: 'clamp(30px, 4.4074vw, 90px)',
                textShadow: 'rgba(0, 0, 0, 0.42) 0px 0px 40px',
              }}
            >
              From the first whistle to the final Medal, every number is built
              for
            </h2>
            <div
              className="flex items-center justify-center border border-[#fbeee0]"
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
            className="mr-auto max-w-[min(560px,86vw)] font-helvetica leading-[1.5] text-[#fbeee0]/[0.72]"
            style={{ fontSize: 'clamp(13px, 1.4691vw, 30px)' }}
          >
            FROLIC brings students, branch squads and supporters from every
            department onto one campus ground. Here is what that looks like.
          </p>
        </div>

        {ARENA_STATS.map((stat) => {
          const isRight = stat.align === 'right';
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
                className={`relative flex max-w-[min(720px,88vw)] flex-col ${
                  isRight
                    ? 'ml-auto items-end text-right'
                    : 'mr-auto items-start text-left'
                }`}
                style={{
                  gap: 'clamp(6px, 0.4897vw, 10px)',
                  textShadow: 'rgba(0, 0, 0, 0.42) 0px 0px 30px',
                }}
              >
                <p
                  className="font-helvetica font-medium uppercase text-[#fbeee0]"
                  style={{
                    fontSize: 'clamp(11px, 1.0774vw, 22px)',
                    letterSpacing: '0.22em',
                  }}
                >
                  {stat.label}
                </p>
                <span
                  className="block font-condensed font-black leading-[0.92] text-[#fbeee0]"
                  style={{ fontSize: 'clamp(52px, 9.3046vw, 190px)' }}
                >
                  {stat.value}
                </span>
                <div
                  className="flex flex-col"
                  style={{ fontSize: 'clamp(13px, 1.4691vw, 30px)' }}
                >
                  <span className="font-helvetica leading-[1.5] text-[#fbeee0]/[0.72]">
                    {stat.line1}
                  </span>
                  <span className="font-helvetica leading-[1.5] text-[#fbeee0]/[0.72]">
                    {stat.line2}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        <div aria-hidden="true" className="h-[35svh] md:h-[80svh]" />
      </div>
    </section>
  );
}
