import Link from "next/link";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";

const competitions = [
  {
    name: "NUS-Tiger Brokers Case Competition",
    outcome: "Participation",
  },
  {
    name: "NUS-CHS Case Competition",
    outcome: "Participation",
  },
  {
    name: "Google Developer Group Hack4Good",
    outcome: "Participation",
  },
];

export default function CaseCompetitionsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Link
            href="/extracurriculars"
            className="text-sm text-[#64748b] transition-colors hover:text-[#0f2c4d]"
          >
            ← Back to extracurriculars
          </Link>

          <h1 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-[#0f2c4d]">
            Case Competitions
          </h1>
          <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />

          <ul className="mt-8 divide-y divide-[#efece5] rounded-xl border border-[#e2ddd3] bg-white shadow-[0_1px_3px_rgba(15,44,77,0.04)]">
            {competitions.map((comp) => (
              <li
                key={comp.name}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"
              >
                <span className="font-medium text-[#0f2c4d]">{comp.name}</span>
                <span className="rounded bg-[#eef2f6] px-2.5 py-0.5 font-mono text-xs font-medium text-[#0f2c4d]">
                  {comp.outcome}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
