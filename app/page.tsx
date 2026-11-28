import Link from "next/link";
import Image from "next/image";
import SiteNav from "./components/SiteNav";

const photos = [
  { src: "/images/self-photo.JPG", alt: "BridgeClimb Sydney", span: "sm:col-span-2 sm:row-span-2" },
  { src: "/images/self-photo-4.jpg", alt: "Learning how to surf in Cornwall", span: "" },
  { src: "/images/self-photo-6.jpg", alt: "Hiking in the Tirolean Alps", span: "" },
];

const sections = [
  {
    href: "/projects",
    eyebrow: "01 — Projects",
    title: "Things I've built",
    description: "Personal and group projects, including NUSClimate and my Academic Planner.",
  },
  {
    href: "/coursework",
    eyebrow: "02 — Coursework",
    title: "Modules by semester",
    description: "Modules I've taken across Business Analytics and NUS College.",
  },
  {
    href: "/experience",
    eyebrow: "03 — Experience",
    title: "Hands On Work",
    description: "The Digital and Intelligence Service, Nibble Network, and NUS BACT.",
  },
  {
    href: "/extracurriculars",
    eyebrow: "04 — Extracurriculars",
    title: "Beyond the classroom",
    description: "NUS College Football, Peer Mentorship, Student Ambassador, and case competitions.",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background decoration */}
      <div className="bg-dots pointer-events-none absolute inset-x-0 top-0 h-[900px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-200/60 via-sky-200/50 to-fuchsia-200/50 blur-3xl" />

      <SiteNav />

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
              Penultimate Business Analytics and NUS College Student — passionate about music, sports, culture, and adventure.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#explore"
                className="group inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-600"
              >
                Explore my work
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
          <div className="mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">About me</p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">A bit about me</h2>
            <p className="mt-3 max-w-xl text-stone-500">
              Hi! Welcome to my website. I’m Haren and I&apos;m passionate about music, sports, culture, and adventure.
            </p>
          </div>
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

        {/* Section links */}
        <section id="explore" className="py-16">
          <div className="mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">Explore</p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Where to next</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {sections.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="group flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-stone-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">{s.eyebrow}</span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 transition-all group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-white">
                      →
                    </span>
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold tracking-tight">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-stone-600">{s.description}</p>
                </div>
              </Link>
            ))}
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
