import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import PageMasthead from '../components/shared/PageMasthead';
import { faqs } from '../data/faq';

const TOPIC_FILTERS = [
  { id: 'ALL', label: 'ALL QUESTIONS' },
  { id: 'ELIGIBILITY', label: 'BRANCHES & ROSTERS' },
  { id: 'CATEGORIES', label: 'BOYS & GIRLS' },
  { id: 'SCORING', label: 'POINTS & SCHEDULE' },
];

function matchesTopic(item, topic) {
  if (topic === 'ALL') return true;
  const text = `${item.question} ${item.answer}`.toLowerCase();
  if (topic === 'ELIGIBILITY') {
    return (
      text.includes('branch') ||
      text.includes('squad') ||
      text.includes('bring') ||
      text.includes('id card')
    );
  }
  if (topic === 'CATEGORIES') {
    return text.includes('boys') || text.includes('girls') || text.includes('sports');
  }
  if (topic === 'SCORING') {
    return (
      text.includes('points') ||
      text.includes('leaderboard') ||
      text.includes('schedule') ||
      text.includes('scores')
    );
  }
  return true;
}

export default function FAQ() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('ALL');
  const [openId, setOpenId] = useState(faqs[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((item) => {
      if (!matchesTopic(item, topic)) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [query, topic]);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-[#0c0908] text-white">
      <PageMasthead
        tag="RULES & ANSWERS"
        title="FAQ"
        subtitle="Everything athletes, branch captains, and supporters need to know about intra-college rules, divisions, points, and matchday reporting."
      />

      <section
        className="mx-auto w-full max-w-[2042px]"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingBottom: 'clamp(64px, 6vw, 120px)',
        }}
      >
        {/* Search & Topic Filters */}
        <div className="mb-12 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#fbeee0]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search branches, Boys/Girls rules, points..."
              aria-label="Search frequently asked questions"
              className="w-full border border-[#332924] bg-[#171210] py-3.5 pl-11 pr-4 font-helvetica text-sm text-[#ffecd8] placeholder:text-[#fbeee0]/40 focus:border-[#db1f17] focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter FAQs by topic"
            className="flex flex-wrap items-center gap-2.5"
          >
            {TOPIC_FILTERS.map((tab) => {
              const isActive = topic === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setTopic(tab.id)}
                  className={`border px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                    isActive
                      ? 'border-[#db1f17] bg-[#db1f17] text-[#ffecd8]'
                      : 'border-[#332924] bg-[#171210] text-[#fbeee0]/75 hover:border-[#fbeee0]/40 hover:text-[#ffecd8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* SPIRIT Expandable Accordion Rows */}
        {filteredFaqs.length === 0 ? (
          <div className="border border-[#332924] bg-[#171210] p-10 text-center">
            <p className="font-condensed text-2xl font-bold uppercase text-[#ffecd8]">
              No matching questions found
            </p>
            <p className="mt-2 font-helvetica text-sm text-[#fbeee0]/65">
              Try clearing your search or switching back to All Questions.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTopic('ALL');
              }}
              className="mt-5 border border-[#fbeee0]/25 px-5 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:text-[#e0341f]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            className="flex flex-col"
            style={{ gap: 'clamp(28px, 3vw, 56px)' }}
          >
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-page-panel-${item.id}`;

              return (
                <div
                  key={item.id}
                  className="flex flex-col"
                  style={{ gap: 'clamp(14px, 1.3712vw, 28px)' }}
                >
                  <h2 className="m-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-end justify-between gap-6 text-left transition-opacity duration-200 hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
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
                  </h2>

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
        )}

        {/* Bottom Cross-Links */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border border-[#332924] bg-[#171210] p-6">
          <div>
            <p className="font-condensed text-lg font-bold uppercase text-[#ffecd8]">
              Ready for matchday?
            </p>
            <p className="mt-1 font-helvetica text-xs text-[#fbeee0]/65">
              Review sport-specific rulebooks or inspect live branch fixtures.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 border border-[#fbeee0]/25 px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:text-[#e0341f]"
            >
              <span>Sports &amp; Rules</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/schedule"
              className="inline-flex items-center gap-2 bg-white px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-[#261f1c] transition-colors hover:bg-[#ffecd8]"
            >
              <span>3-Day Schedule</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
