"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import SiteNav from "../components/SiteNav";

function Accordion({
  title,
  icon,
  open,
  onToggle,
  children,
}: {
  title: string;
  icon?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className={`h-fit rounded-3xl border bg-white p-5 transition-all duration-300 ${
        open ? "border-indigo-200 shadow-lg shadow-indigo-100" : "border-stone-200 hover:border-stone-300 hover:shadow-md"
      }`}
    >
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-4 text-left" aria-expanded={open}>
        {icon ? (
          <Image src={icon} alt="" width={96} height={96} className="h-12 w-12 shrink-0 rounded-xl border border-stone-100 bg-white object-contain p-1" />
        ) : (
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-2xl">🏆</div>
        )}
        <span className="flex-1 text-lg font-semibold leading-snug">{title}</span>
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-lg transition-all duration-300 ${
            open ? "rotate-45 border-indigo-600 bg-indigo-600 text-white" : "border-stone-300 text-stone-500"
          }`}
        >
          +
        </span>
      </button>
      <div className="accordion" data-open={open}>
        <div>
          <div className="pt-4 leading-relaxed text-stone-600">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function ExtracurricularsPage() {
  const [isFootballOpen, setIsFootballOpen] = useState(false);
  const [isMentorshipOpen, setIsMentorshipOpen] = useState(false);
  const [isBactOpen, setIsBactOpen] = useState(false);
  const [isDebateOpen, setIsDebateOpen] = useState(false);

  return (
    <main className="min-h-screen">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 py-20">
        <Link href="/" className="text-sm text-stone-500 transition hover:text-indigo-600">
          ← Back home
        </Link>
        <div className="mb-10 mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">Extracurriculars</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Beyond the classroom</h1>
        </div>
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Accordion
            title="NUS College Football"
            icon="/images/footballnet.jpeg"
            open={isFootballOpen}
            onToggle={() => setIsFootballOpen((v) => !v)}
          >
            <p>
              As part of NUS College’s Football team, I was fielded for NUS’ Inter Faculty and Inter College Games in
              AY 24/25. Our team even managed to clinch silver medals for the Inter College Games. I’m looking forward
              to competing more with this team.
            </p>
            <div className="mt-4 grid gap-3">
              <Image src="/images/Football_1.JPEG" alt="NUS College Football photo 1" width={1600} height={1200} className="w-full rounded-2xl object-cover" />
              <Image src="/images/Football_2.JPG" alt="NUS College Football photo 2" width={1600} height={1200} className="w-full rounded-2xl object-cover" />
            </div>
          </Accordion>

          <Accordion
            title="NUS College Peer Mentorship Programme"
            icon="/images/nusc_logo.png"
            open={isMentorshipOpen}
            onToggle={() => setIsMentorshipOpen((v) => !v)}
          >
            <p>
              NUS College runs a programme every year where incoming freshmen are paired with a senior taking a similar
              programme to help answer any questions regarding university, campus life, their major or NUS College.
            </p>
            <p className="mt-4">
              As someone who benefitted from this programme greatly as a freshman, I decided to join it in my sophomore
              year as the Faculty Coordinator for the School of Computing. I matched mentees to mentors, coordinated with
              professors, and trained mentors on how to advise their mentees. I also had the privilege of taking my own
              mentees under my wing and being their mentor.
            </p>
            <p className="mt-4">
              For more information on this programme, click the link{" "}
              <a
                className="font-medium text-indigo-600 underline underline-offset-4"
                href="https://nuscollege.nus.edu.sg/academics/peer-mentoring/"
                target="_blank"
                rel="noreferrer"
              >
                here
              </a>
              !
            </p>
          </Accordion>

          <Accordion
            title="School of Computing Student Ambassador"
            icon="/images/NUS-Computing-logo-full.jpg"
            open={isBactOpen}
            onToggle={() => setIsBactOpen((v) => !v)}
          >
            <p>
              Answered questions to prospective students and concerned parents about Business Analytics and School of
              Computing at NUS&apos; Open House, giving them an idea of career prospects and what to expect as a student.
            </p>
          </Accordion>

          <Accordion title="Competitions" open={isDebateOpen} onToggle={() => setIsDebateOpen((v) => !v)}>
            Click{" "}
            <Link href="/case-competitions" className="font-medium text-indigo-600 underline underline-offset-4">
              here
            </Link>{" "}
            to see more
          </Accordion>
        </div>
      </div>
    </main>
  );
}
