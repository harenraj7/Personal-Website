"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";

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
      className={`h-fit rounded-xl border bg-white p-5 shadow-[0_1px_3px_rgba(15,44,77,0.04)] transition-colors ${
        open ? "border-[#0f2c4d]/50" : "border-[#e2ddd3] hover:border-[#c8c2b4]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 text-left"
        aria-expanded={open}
      >
        {icon ? (
          <Image
            src={icon}
            alt=""
            width={96}
            height={96}
            className="h-11 w-11 shrink-0 rounded-lg border border-[#e2ddd3] bg-white object-contain p-1"
          />
        ) : (
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-[#d6e0ec] bg-[#eef2f6] text-[#0f2c4d]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
        )}
        <span className="flex-1 font-serif text-lg font-semibold leading-snug text-[#0f2c4d]">
          {title}
        </span>
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-md border text-base transition-all duration-200 ${
            open
              ? "rotate-45 border-[#0f2c4d] bg-[#0f2c4d] text-white"
              : "border-[#e2ddd3] text-[#64748b]"
          }`}
        >
          +
        </span>
      </button>
      <div className="accordion" data-open={open}>
        <div>
          <div className="pt-4 text-justify text-sm leading-relaxed text-[#475569]">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function ExtracurricularsPage() {
  const [isFootballOpen, setIsFootballOpen] = useState(false);
  const [isMentorshipOpen, setIsMentorshipOpen] = useState(false);
  const [isAmbassadorOpen, setIsAmbassadorOpen] = useState(false);
  const [isCompetitionsOpen, setIsCompetitionsOpen] = useState(false);

  const allOpen = isFootballOpen && isMentorshipOpen && isAmbassadorOpen && isCompetitionsOpen;

  function toggleAll() {
    const next = !allOpen;
    setIsFootballOpen(next);
    setIsMentorshipOpen(next);
    setIsAmbassadorOpen(next);
    setIsCompetitionsOpen(next);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <Link href="/" className="text-sm text-[#64748b] transition-colors hover:text-[#0f2c4d]">
            ← Back home
          </Link>
          <div className="mb-8 mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#0f2c4d] sm:text-4xl">
                Extracurriculars
              </h1>
              <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />
            </div>
            <button
              type="button"
              onClick={toggleAll}
              className="rounded-md border border-[#d6d0c4] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
            >
              {allOpen ? "Collapse all" : "Expand all"}
            </button>
          </div>
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Accordion
              title="NUS College Football"
              icon="/images/footballnet.jpeg"
              open={isFootballOpen}
              onToggle={() => setIsFootballOpen((v) => !v)}
            >
              <p>
                As part of NUS College’s Football team, I was fielded for NUS’ Inter Faculty and
                Inter College Games in AY 24/25. Our team even managed to clinch silver medals for
                the Inter College Games. I’m looking forward to competing more with this team.
              </p>
              <div className="mt-4 grid gap-3">
                <Image
                  src="/images/Football_1.JPEG"
                  alt="NUS College Football photo 1"
                  width={1600}
                  height={1200}
                  className="w-full rounded-lg border border-[#e2ddd3] object-cover"
                />
                <Image
                  src="/images/Football_2.JPG"
                  alt="NUS College Football photo 2"
                  width={1600}
                  height={1200}
                  className="w-full rounded-lg border border-[#e2ddd3] object-cover"
                />
              </div>
            </Accordion>

            <Accordion
              title="NUS College Peer Mentorship Programme"
              icon="/images/nusc_logo.png"
              open={isMentorshipOpen}
              onToggle={() => setIsMentorshipOpen((v) => !v)}
            >
              <p>
                NUS College runs a programme every year where incoming freshmen are paired with a
                senior taking a similar programme to help answer any questions regarding university,
                campus life, their major or NUS College.
              </p>
              <p className="mt-3">
                As someone who benefitted from this programme greatly as a freshman, I decided to
                join it in my sophomore year as the Faculty Coordinator for the School of Computing.
                I matched mentees to mentors, coordinated with professors, and trained mentors on
                how to advise their mentees. I also had the privilege of taking my own mentees under
                my wing and being their mentor.
              </p>
              <p className="mt-3">
                For more information on this programme, click{" "}
                <a
                  className="font-medium text-[#1d4e89] underline underline-offset-4"
                  href="https://nuscollege.nus.edu.sg/academics/peer-mentoring/"
                  target="_blank"
                  rel="noreferrer"
                >
                  here
                </a>
                .
              </p>
            </Accordion>

            <Accordion
              title="School of Computing Student Ambassador"
              icon="/images/NUS-Computing-logo-full.jpg"
              open={isAmbassadorOpen}
              onToggle={() => setIsAmbassadorOpen((v) => !v)}
            >
              <p>
                Answered questions to prospective students and concerned parents about Business
                Analytics and School of Computing at NUS&apos; Open House, giving them an idea of
                career prospects and what to expect as a student.
              </p>
            </Accordion>

            <Accordion
              title="Competitions"
              open={isCompetitionsOpen}
              onToggle={() => setIsCompetitionsOpen((v) => !v)}
            >
              <Link
                href="/case-competitions"
                className="inline-flex items-center gap-1.5 font-medium text-[#1d4e89] underline underline-offset-4 hover:text-[#0f2c4d]"
              >
                View case competitions and hackathons →
              </Link>
            </Accordion>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
