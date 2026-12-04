export default function PageMasthead({ tag, title, subtitle }) {
  return (
    <section className="relative bg-[#0c0908] text-[#fbeee0]">
      <div
        className="mx-auto w-full max-w-[2042px]"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingTop: 'clamp(44px, 4.8vw, 96px)',
          paddingBottom: 'clamp(28px, 3.2vw, 56px)',
        }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p
              className="flex items-end"
              style={{ gap: 'clamp(8px, 0.6856vw, 14px)' }}
            >
              <span
                className="whitespace-nowrap font-helvetica font-medium uppercase leading-none text-[#fbeee0]/75"
                style={{
                  fontSize: 'clamp(11px, 0.95vw, 18px)',
                  letterSpacing: '0.14em',
                }}
              >
                /{tag}
              </span>
              <img
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
                src="/assets/images/rule.svg"
                style={{
                  width: 'clamp(28px, 2.7424vw, 56px)',
                  height: '1px',
                }}
              />
            </p>

            <h1
              className="mt-4 font-display font-black uppercase leading-[0.92] text-[#fbeee0]"
              style={{
                fontSize: 'clamp(48px, 6.5vw, 130px)',
                letterSpacing: '-0.02em',
              }}
            >
              {title}
            </h1>
          </div>

          {subtitle && (
            <p
              className="max-w-xl font-helvetica leading-[1.45] text-[#fbeee0]/65 lg:pb-2 lg:text-right"
              style={{ fontSize: 'clamp(13px, 1.05vw, 18px)' }}
            >
              {subtitle}
            </p>
          )}
        </div>

        <div
          aria-hidden="true"
          className="h-px w-full bg-white/15"
          style={{ marginTop: 'clamp(28px, 3vw, 52px)' }}
        />
      </div>
    </section>
  );
}
