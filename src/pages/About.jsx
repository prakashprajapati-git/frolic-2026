import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, Users } from 'lucide-react';
import PageMasthead from '../components/shared/PageMasthead';
import { aboutData } from '../data/about';
import { branches } from '../data/branches';

const ORGANIZING_COMMITTEE = [
  {
    role: 'Festival Convenor',
    name: 'Aarav Sharma',
    unit: 'Student Sports Council',
    scope: 'Overall operations, branch coordination & opening/closing ceremonies.',
  },
  {
    role: 'Head of Fixtures & Scoring',
    name: 'Diya Nair',
    unit: 'Tournament Operations',
    scope: '3-day bracket scheduling, live score verification & leaderboard audits.',
  },
  {
    role: 'Chief Referee & Rules Lead',
    name: 'Rohan Verma',
    unit: 'Officiating & Fair Play',
    scope: 'Umpire panels, ID eligibility checks & separate division enforcement.',
  },
  {
    role: 'Grounds & Logistics Lead',
    name: 'Ananya Das',
    unit: 'Venue Management',
    scope: 'Court prep, equipment issue, medical desks & floodlit finals setup.',
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#0c0908] text-[#fbeee0]">
      <PageMasthead
        tag="OUR STORY"
        title="About"
        subtitle={aboutData.headline}
      />

      <section
        className="mx-auto w-full max-w-[2042px] space-y-20"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingBottom: 'clamp(64px, 6vw, 120px)',
        }}
      >
        {/* /OUR STORY Editorial Intro */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="font-helvetica text-xs font-medium uppercase tracking-[0.18em] text-[#e0341f]">
              {aboutData.eyebrow}
            </p>
            <h2 className="mt-4 font-display text-4xl uppercase leading-[0.95] text-[#ffecd8] sm:text-5xl">
              Intra-College.
              <span className="mt-2 block text-[#db1f17]">Inter-Branch.</span>
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p
              className="font-helvetica leading-[1.5] text-[#fbeee0]"
              style={{
                fontSize: 'clamp(16px, 1.4vw, 24px)',
                textIndent: 'clamp(0px, 3vw, 48px)',
              }}
            >
              {aboutData.summary}{' '}
              <span className="text-[#fbeee0]/50">
                Built purely around department pride, clean head-to-head and
                multi-branch competition, and unified campus energy.
              </span>
            </p>
          </div>
        </div>

        {/* 4 Core Pillars (#f5f1ea Paper Cards) */}
        <div>
          <p className="mb-6 font-condensed text-sm font-bold uppercase tracking-[0.18em] text-[#fbeee0]/65">
            /THE FOUR PILLARS
          </p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {aboutData.chapters.map((chapter) => (
              <article
                key={chapter.index}
                className="flex flex-col justify-between bg-[#f5f1ea] p-6 text-[#261f1c] shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
              >
                <div>
                  <h3 className="font-condensed text-3xl font-black uppercase leading-none text-[#261f1c]">
                    {chapter.title}
                  </h3>
                  <div
                    aria-hidden="true"
                    className="mt-3 h-1 w-10 bg-[#db1f17]"
                  />
                  <p className="mt-4 font-helvetica text-sm leading-[1.55] text-[rgba(38,31,28,0.8)]">
                    {chapter.body}
                  </p>
                </div>
                <p className="mt-8 font-helvetica text-xs font-medium tracking-[0.1em] text-[#261f1c]">
                  {chapter.footer}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* 3-Day Fest Format & Intra-College Rules */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <p className="font-condensed text-sm font-bold uppercase tracking-[0.18em] text-[#e0341f]">
              /3-DAY FEST FORMAT
            </p>
            <div className="grid grid-cols-2 gap-4">
              {aboutData.overviewMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="border border-[#332924] bg-[#171210] p-5"
                >
                  <p className="font-helvetica text-[11px] uppercase tracking-[0.14em] text-[#fbeee0]/55">
                    {metric.label}
                  </p>
                  <p className="mt-2 font-condensed text-3xl font-black uppercase text-[#ffecd8] sm:text-4xl">
                    {metric.value}
                  </p>
                  <p className="mt-2 font-helvetica text-xs leading-relaxed text-[#fbeee0]/65">
                    {metric.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* 7 Competing Branches Pill List */}
            <div className="border border-[#332924] bg-[#171210] p-5">
              <p className="font-condensed text-xs font-bold uppercase tracking-[0.16em] text-[#fbeee0]/60">
                Participating Branches
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {branches.map((branch) => (
                  <span
                    key={branch.code}
                    className="inline-flex items-center gap-2 border border-[#332924] bg-[#0c0908] px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#ffecd8]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: branch.accentColor }}
                    />
                    {branch.code}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="border border-[#332924] bg-[#171210] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <Shield className="h-4 w-4 text-[#e0341f]" aria-hidden="true" />
              <h2 className="font-condensed text-2xl font-black uppercase text-[#ffecd8]">
                Intra-College Championship Rules
              </h2>
            </div>

            <ul className="mt-6 space-y-3.5">
              {aboutData.intraCollegeRules.map((rule, idx) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 border-l-2 border-[#db1f17] bg-[#0c0908]/70 px-4 py-3 font-helvetica text-sm leading-relaxed text-[#fbeee0]/85"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#e0341f]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="mr-1.5 font-condensed text-xs uppercase tracking-wider text-[#fbeee0]/50">
                      0{idx + 1}.
                    </strong>
                    {rule}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Organizing Committee Leadership Cards */}
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-[#e0341f]" aria-hidden="true" />
              <h2 className="font-condensed text-sm font-bold uppercase tracking-[0.18em] text-[#fbeee0]/75">
                ORGANIZING COMMITTEE LEADERSHIP
              </h2>
            </div>

            <Link
              to="/teams"
              className="inline-flex items-center gap-2 border border-[#fbeee0]/25 px-4 py-2 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:text-[#e0341f]"
            >
              <span>View Branch Captains</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ORGANIZING_COMMITTEE.map((member) => (
              <article
                key={member.role}
                className="flex flex-col justify-between border border-[#332924] bg-[#171210] p-5 transition-colors hover:border-[#db1f17]"
              >
                <div>
                  <p className="font-condensed text-xs font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                    {member.role}
                  </p>
                  <h3 className="mt-2 font-display text-2xl uppercase leading-none text-[#ffecd8]">
                    {member.name}
                  </h3>
                  <p className="mt-1 font-helvetica text-[11px] uppercase tracking-wider text-[#fbeee0]/50">
                    {member.unit}
                  </p>
                </div>
                <p className="mt-4 border-t border-[#332924] pt-3 font-helvetica text-xs leading-relaxed text-[#fbeee0]/70">
                  {member.scope}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
