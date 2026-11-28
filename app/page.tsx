"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#school-work", label: "Work & skills" },
  { href: "#extracurriculars", label: "Extracurriculars" },
];

const photos = [
  { src: "/images/self-photo.JPG", alt: "BridgeClimb Sydney", span: "sm:col-span-2 sm:row-span-2" },
  { src: "/images/self-photo-4.jpg", alt: "Surfing at the beach", span: "" },
  { src: "/images/self-photo-6.jpg", alt: "Snowy mountains", span: "" },
];

const work = [
  {
    tag: "Module",
    title: "CS2040",
    body: "Optimised common computer science algorithms for specific problems and questions.",
  },
  {
    tag: "Module",
    title: "BT2102",
    body: "Utilised Tableau and SQL for a group project and presentation on a given e-commerce dataset.",
  },
  {
    tag: "Module",
    title: "CS2030",
    body: "Built a Java event simulator on the bases of functional and object-oriented programming.",
  },
  {
    tag: "Module",
    title: "CS1010A",
    body: "Learnt simple programming concepts through the use of Python.",
  },
  {
    tag: "Experience · 2 years",
    title: "The Digital and Intelligence Service",
    body: "Spent 2 years conducting open-source research and development for counter-terrorism military intelligence.",
    logo: "/images/DIS-LOGO-60e543.jpg",
  },
];

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">{eyebrow}</p>
      <h2 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-3 max-w-xl text-stone-500">{subtitle}</p>}
    </div>
  );
}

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

export default function Home() {
  const [isFootballOpen, setIsFootballOpen] = useState(false);
  const [isMentorshipOpen, setIsMentorshipOpen] = useState(false);
  const [isBactOpen, setIsBactOpen] = useState(false);
  const [isDebateOpen, setIsDebateOpen] = useState(false);

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background decoration */}
      <div className="bg-dots pointer-events-none absolute inset-x-0 top-0 h-[900px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-200/60 via-sky-200/50 to-fuchsia-200/50 blur-3xl" />

      {/* Sticky glass nav */}
      <header className="sticky top-4 z-50 mx-auto mt-4 w-[calc(100%-2rem)] max-w-5xl">
        <nav className="flex items-center justify-between rounded-full border border-white/60 bg-white/70 px-3 py-2 shadow-lg shadow-stone-200/50 backdrop-blur-xl">
          <a href="#" className="flex items-center gap-2 pl-2 font-semibold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-stone-900 text-xs text-white">HR</span>
            <span className="hidden sm:inline">Haren Raj</span>
          </a>
          <div className="flex items-center gap-1 text-sm">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hidden rounded-full px-3 py-1.5 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 md:inline-block"
              >
                {l.label}
              </a>
            ))}
            <a
              href="#footer"
              className="rounded-full bg-stone-900 px-4 py-1.5 font-medium text-white transition hover:bg-indigo-600"
            >
              Reach me
            </a>
          </div>
        </nav>
      </header>

      <div className="relative mx-auto max-w-5xl px-6">
        {/* Hero */}
        <section className="fade-up grid items-center gap-12 pb-24 pt-20 md:grid-cols-[1.3fr_1fr] md:pt-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs font-medium text-stone-600 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Based in Singapore · NUS
            </span>
            <h1 className="mt-6 text-6xl font-semibold leading-[0.95] tracking-tight sm:text-7xl">
              Haren{" "}
              <span className="font-serif font-normal italic text-indigo-600">Raj</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-stone-600">
              Business Analytics and NUS College Sophomore — passionate about music, sports, culture, and adventure.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-600"
              >
                See my work
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </a>
              <a
                href="https://www.linkedin.com/in/haren-raj-417625256/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-full border border-stone-300 bg-white/70 px-5 py-3 text-sm font-medium backdrop-blur transition hover:border-stone-900"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-3 rotate-3 rounded-[2rem] bg-gradient-to-br from-indigo-400 to-fuchsia-400 opacity-30 blur-xl" />
            <Image
              src="/images/self-photo-5.jpg"
              alt="Haren Raj"
              width={1200}
              height={1600}
              priority
              className="relative aspect-[4/5] w-full rotate-2 rounded-[2rem] border-4 border-white object-cover shadow-2xl transition-transform duration-500 hover:rotate-0"
            />
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-16">
          <SectionHeading
            eyebrow="01 — About me"
            title="A bit about me"
            subtitle="Hi! Welcome to my website. I’m Haren and I'm passionate about music, sports, culture, and adventure."
          />
          <div className="grid auto-rows-[220px] gap-4 sm:grid-cols-3">
            {photos.map((p) => (
              <div key={p.src} className={`group relative overflow-hidden rounded-3xl ${p.span}`}>
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 640px) 66vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="absolute bottom-4 left-4 translate-y-2 text-sm font-medium text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {p.alt}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-stone-600">
            But that&apos;s not what you&apos;re here to find out about. This website is meant to give whoever&apos;s
            reading an idea on what I&apos;ve been working on in my free time as well as the skills I&apos;ve
            developed along the way.
          </p>
        </section>

        {/* Projects */}
        <section id="projects" className="py-16">
          <SectionHeading eyebrow="02 — Projects" title="Things I've built" subtitle="Personal and group projects. Click to see more." />
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                href: "/projects/nusclimate",
                title: "NUSClimate",
                tag: "LTA Project",
                body: "An online prediction market built under LTA's supervision to study and improve Singaporean youths’ knowledge of climate change.",
                img: "/images/nusclimate_1_updated.jpg",
                tint: "from-emerald-100 to-sky-100",
              },
              {
                href: "/projects/academic-planner",
                title: "Sample Academic Planner",
                tag: "Excel · Automation",
                body: "Excel template to automatically and systematically track graduation requirements and calculate pre- and post- S/U CAPs.",
                img: "/images/excel_logo.png",
                tint: "from-lime-100 to-emerald-100",
              },
            ].map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-200"
              >
                <div className={`grid h-48 place-items-center bg-gradient-to-br ${p.tint}`}>
                  <Image
                    src={p.img}
                    alt={p.title}
                    width={200}
                    height={200}
                    className="h-24 w-24 rounded-2xl bg-white object-contain p-2 shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="font-mono text-xs uppercase tracking-wider text-stone-400">{p.tag}</span>
                  <div className="mt-2 flex items-start justify-between gap-4">
                    <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 transition-all group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-white">
                      ↗
                    </span>
                  </div>
                  <p className="mt-3 leading-relaxed text-stone-600">{p.body}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Work & skills */}
        <section id="school-work" className="py-16">
          <SectionHeading
            eyebrow="03 — Work & skills"
            title="Experience & coursework"
            subtitle="A glimpse into the work I've done and skills I've developed over the past few years. Scroll to see more →"
          />
          <div className="no-scrollbar -mx-6 snap-x snap-mandatory overflow-x-auto scroll-px-6 px-6 pb-4">
            <div className="flex w-max gap-4">
              {work.map((w) => (
                <div
                  key={w.title}
                  className="flex w-[300px] flex-none snap-start flex-col rounded-3xl border border-stone-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:w-[360px]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-indigo-700">
                      {w.tag}
                    </span>
                    {w.logo && (
                      <div className="relative h-9 w-[96px] flex-none">
                        <Image src={w.logo} alt="DIS" fill sizes="96px" className="object-contain object-right" />
                      </div>
                    )}
                  </div>
                  <h3 className="mt-6 text-2xl font-semibold leading-snug tracking-tight">{w.title}</h3>
                  <p className="mt-3 leading-relaxed text-stone-600">{w.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Extracurriculars */}
        <section id="extracurriculars" className="py-16">
          <SectionHeading eyebrow="04 — Extracurriculars" title="Beyond the classroom" />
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
        </section>
      </div>

      {/* Footer CTA */}
      <footer id="footer" className="relative mx-auto mb-6 mt-16 w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-[2.5rem] bg-stone-900 px-8 py-16 text-white sm:px-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="relative">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-300">Reach me</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
            Let&apos;s <span className="font-serif font-normal italic text-indigo-300">connect.</span>
          </h2>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="mailto:e1398538@u.nus.edu"
              className="rounded-full bg-white px-5 py-3 text-sm font-medium text-stone-900 transition hover:bg-indigo-200"
            >
              e1398538@u.nus.edu
            </a>
            <a
              href="https://www.linkedin.com/in/haren-raj-417625256/"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/30 px-5 py-3 text-sm font-medium transition hover:border-white hover:bg-white/10"
            >
              LinkedIn ↗
            </a>
          </div>
          <p className="mt-16 text-xs text-white/40">© {new Date().getFullYear()} Haren Raj</p>
        </div>
      </footer>
    </main>
  );
}
