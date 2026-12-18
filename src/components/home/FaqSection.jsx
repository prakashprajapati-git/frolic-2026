import { useState } from 'react';

const FROLIC_FAQS = [
  {
    id: 'what-is-frolic',
    question: 'What is FROLIC 2026?',
    answer:
      'FROLIC 2026 is the annual inter-branch sports festival hosted at R.V.S. College of Engineering and Technology (RVSCET), Jamshedpur, running from 21 to 23 December 2026.',
  },
  {
    id: 'branches-and-squads',
    question: 'How do the branches and squads compete?',
    answer:
      'Eight academic branches compete across six squads: CSE (Logical), ME (Torque), CE (Concreto), EEE (Power), ECE (Silicon), and MCA (Compiler — combining BBA, BCA, and MCA). Points from Boys, Girls, and Open events add directly to each squad’s overall championship tally.',
  },
  {
    id: 'point-system',
    question: 'How does the FROLIC 2026 point system work?',
    answer:
      'Points are calculated per player using 4 for 1st / Winner, 2 for 2nd / Runner-Up, and 1 for 3rd.\nKnockout team and indoor games (Cricket, Football, Tug of War, Volleyball, Basketball, Badminton Doubles, Carrom Doubles, Chess, and Table Tennis) award Winner (×4) and Runner-Up (×2) points only.\nTrack & Field (100m, 400m, 4×100m Relay), Shot Put, and Face Painting award 1st (×4), 2nd (×2), and 3rd (×1) points.',
  },
  {
    id: 'lineup-formats',
    question: 'Which events are part of FROLIC 2026?',
    answer:
      'The lineup spans Main Ground events (Cricket, Football, Tug of War), Court events (Basketball, Volleyball with 25-point sets including a 25-point decider, and 2v2 Badminton Doubles), Track & Field (Boys & Girls 100m, 400m, and 4×100m Relay plus Shot Put), Indoor events (Chess, 2v2 Carrom Doubles, Table Tennis), and Open Face Painting.',
  },
  {
    id: 'live-scores-and-schedule',
    question: 'When will exact match schedules, rosters, and live scores appear?',
    answer:
      'Official match fixtures, squad rosters, live scorecards, and championship standings update automatically on the website as draws are finalized and results are recorded during the festival.',
  },
];

export default function FaqSection() {
  const [openId, setOpenId] = useState(FROLIC_FAQS[0]?.id ?? null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="relative bg-[#0c0908] text-white">
      <div
        className="mx-auto w-full max-w-[2042px]"
        style={{
          paddingTop: 'clamp(56px, 4.7013vw, 96px)',
          paddingBottom: 'clamp(24px, 4.8972vw, 100px)',
        }}
      >
        <h2
          className="font-display leading-none text-white"
          style={{
            marginLeft: 'clamp(20px, 9.8923vw, 202px)',
            fontSize: 'clamp(56px, 7.3457vw, 150px)',
          }}
        >
          FAQ
        </h2>

        <div
          className="flex flex-col"
          style={{
            marginTop: 'clamp(44px, 7.5906vw, 155px)',
            marginLeft: 'clamp(20px, 10.382vw, 212px)',
            marginRight: 'clamp(20px, 10.431vw, 213px)',
            gap: 'clamp(30px, 3.428vw, 70px)',
          }}
        >
          {FROLIC_FAQS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className="flex flex-col"
                style={{ gap: 'clamp(14px, 1.3712vw, 28px)' }}
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-end justify-between gap-6 text-left transition-opacity duration-200 hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                    style={{ paddingInline: 'clamp(2px, 0.1959vw, 4px)' }}
                  >
                    <span
                      className="font-helvetica uppercase text-white"
                      style={{
                        fontSize: 'clamp(13px, 1.0774vw, 22px)',
                        letterSpacing: '0.0455em',
                        lineHeight: 1.18182,
                      }}
                    >
                      {item.question}
                    </span>

                    <span
                      className="shrink-0"
                      style={{
                        width: 'clamp(13px, 1.0284vw, 21px)',
                        height: 'clamp(13px, 1.0284vw, 21px)',
                      }}
                    >
                      <svg
                        viewBox="0 0 22.2531 22.2531"
                        fill="none"
                        aria-hidden="true"
                        className={`h-full w-full text-[#ffecd8] transition-transform duration-300 ease-field ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g
                          stroke="currentColor"
                          strokeWidth="1.25315"
                          strokeLinecap="square"
                          strokeLinejoin="round"
                        >
                          <path d="M11.1235 0.626573V21.6266" />
                          <path d="M21.6266 11.1235L0.626574 11.1235" />
                        </g>
                      </svg>
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  className="grid transition-[grid-template-rows,opacity] duration-400 ease-field motion-reduce:transition-none"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <p
                      className="whitespace-pre-line font-helvetica text-white/65"
                      style={{
                        paddingInline: 'clamp(2px, 0.1959vw, 4px)',
                        paddingBottom: 'clamp(6px, 0.4897vw, 10px)',
                        maxWidth: 'clamp(0px, 53.8688vw, 1100px)',
                        fontSize: 'clamp(12px, 0.9305vw, 19px)',
                        lineHeight: 1.6,
                      }}
                    >
                      {item.answer}
                    </p>
                  </div>
                </div>

                <div className="h-[2px] w-full bg-white/30" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}