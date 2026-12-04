export default function HeroSection() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-black text-[#ffecd8] selection:bg-[#ffecd8] selection:text-black">
      {/* Atmospheric Obsidian Stadium Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% 42%, rgba(224, 52, 31, 0.22) 0%, rgba(120, 18, 12, 0.12) 38%, rgba(5, 3, 3, 0.92) 76%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              'conic-gradient(from 195deg at 50% 18%, transparent 0deg, rgba(255, 236, 216, 0.06) 24deg, transparent 52deg, rgba(224, 52, 31, 0.08) 140deg, transparent 190deg)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255, 236, 216, 0.65) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black"
        style={{ opacity: 0.3 }}
      />

      {/* Monumental FROLIC Centerpiece Wordmark */}
      <div className="pointer-events-none absolute inset-0 z-[8] flex items-center justify-center px-4">
        <h1
          className="pointer-events-auto text-[#ffecd8]"
          style={{ width: 'clamp(313px, 74.3879vw, 1519px)' }}
        >
          <div>
            <svg
              viewBox="0 0 2042 332"
              fill="none"
              aria-hidden="true"
              className="block h-auto w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g fill="currentColor" fillRule="evenodd" clipRule="evenodd">
                {/* F */}
                <path d="M98 60H334L327 98H146L136 154H294L287 192H129L115 272H61L98 60Z" />
                {/* R */}
                <path d="M385 60H564C634 60 672 84 665 129C660 162 629 183 586 191L644 272H579L526 195H435L421 272H367L385 60ZM442 157H544C584 157 608 146 612 126C615 107 596 97 556 97H452L442 157Z" />
                {/* O */}
                <path d="M895 57C995 57 1046 96 1034 166C1022 236 955 275 855 275C755 275 704 236 716 166C728 96 795 57 895 57ZM888 96C822 96 781 121 773 166C765 211 796 236 862 236C928 236 969 211 977 166C985 121 954 96 888 96Z" />
                {/* L */}
                <path d="M1112 60H1167L1136 234H1332L1325 272H1075L1112 60Z" />
                {/* I */}
                <path d="M1426 60H1482L1445 272H1389L1426 60Z" />
                {/* C */}
                <path d="M1964 126C1952 86 1906 57 1821 57C1710 57 1640 99 1627 166C1614 233 1669 275 1780 275C1867 275 1924 246 1949 198L1891 192C1873 221 1836 236 1787 236C1714 236 1677 209 1685 166C1693 123 1741 96 1814 96C1863 96 1894 110 1906 134L1964 126Z" />
              </g>
            </svg>
          </div>
          <span className="sr-only">
            FROLIC — Annual Inter-Branch Sports Festival
          </span>
        </h1>
      </div>

      {/* Bottom Frosted Blur Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] backdrop-blur-[50px]"
        style={{
          height: 'clamp(95px, 7.7375vw, 158px)',
          maskImage: 'linear-gradient(transparent, black 45%)',
          WebkitMaskImage: 'linear-gradient(transparent, black 45%)',
        }}
      />

      <div
        className="relative z-10 mt-auto flex items-center justify-between"
        style={{
          paddingLeft: 'clamp(20px, 2.3506vw, 48px)',
          paddingRight: 'clamp(20px, 2.3506vw, 48px)',
          paddingBottom: 'clamp(28px, 4.2116vw, 86px)',
          gap: 'clamp(24px, 2.9383vw, 60px)',
        }}
      >
        <p
          className="text-justify font-helvetica leading-[1.2]"
          style={{
            maxWidth: 'clamp(260px, 32.9579vw, 673px)',
            fontSize: 'clamp(11px, 1.1753vw, 24px)',
            letterSpacing: '-0.025em',
          }}
        >
          FROLIC is our college&apos;s Annual Inter-Branch Sports Festival.
          Three days of fierce competition across 7 branches, bringing campus
          energy and championship glory to every ground.
        </p>

        <div
          className="flex shrink-0 items-center"
          style={{ gap: 'clamp(16px, 1.9589vw, 40px)' }}
        >
          <svg
            viewBox="0 0 50 50"
            fill="none"
            aria-hidden="true"
            className="h-[clamp(22px,2.4486vw,50px)] w-[clamp(22px,2.4486vw,50px)]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32.8125 7.8125C36.0834 9.33801 38.8505 11.7661 40.7881 14.811C42.7258 17.8559 43.7534 21.3909 43.75 25C43.75 29.9728 41.7746 34.7419 38.2583 38.2583C34.7419 41.7746 29.9728 43.75 25 43.75C20.0272 43.75 15.2581 41.7746 11.7417 38.2583C8.22544 34.7419 6.25 29.9728 6.25 25C6.24662 21.3909 7.27422 17.8559 9.21187 14.811C11.1495 11.7661 13.9166 9.33801 17.1875 7.8125"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            viewBox="0 0 47 50"
            fill="none"
            aria-hidden="true"
            className="h-[clamp(22px,2.4486vw,50px)] w-[clamp(21px,2.3016vw,47px)]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="round"
            >
              <path d="M25 7.8125V42.1875" />
              <path d="M9.375 15.625L40.625 34.375" />
              <path d="M9.375 34.375L40.625 15.625" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
