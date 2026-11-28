import Link from "next/link";
import Image from "next/image";
import SiteNav from "./components/SiteNav";
import SiteFooter from "./components/SiteFooter";
import AboutGallery from "./components/AboutGallery";
import { experiences, allCourses } from "./data";

const sections = [
  {
    href: "/experience",
    title: "Experience",
    meta: `${experiences.length} roles`,
    description:
      "The Digital and Intelligence Service, Nibble Network, NUS BACT, and Teaching Assistant at NUS SoC.",
  },
  {
    href: "/coursework",
    title: "Modules",
    meta: `${allCourses.length} modules`,
    description: "Modules taken during my NUS candidacy.",
  },
  {
    href: "/extracurriculars",
    title: "Extracurriculars",
    meta: "4 activities",
    description:
      "NUS College Football, Peer Mentorship, Student Ambassador, and case competitions.",
  },
  {
    href: "/projects",
    title: "Projects",
    meta: "2 projects",
    description:
      "Personal and group projects, including NUSClimate and my Academic Planner.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6">
          {/* Hero */}
          <section className="grid items-center gap-12 pb-16 pt-12 md:grid-cols-[1.35fr_1fr] md:pb-20 md:pt-16">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-[1px] w-6 bg-[#9c6b2f]" aria-hidden="true" />
                <p className="font-mono text-xs uppercase tracking-wider text-[#5a6577]">
                  Singapore · National University of Singapore
                </p>
              </div>
              <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight text-[#0f2c4d] sm:text-6xl">
                Haren Raj
              </h1>
              <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-[#475569]">
                <a
                  href="https://www.comp.nus.edu.sg/programmes/ug/ba/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#cbd5e1] underline-offset-4 transition-colors hover:text-[#0f2c4d] hover:decoration-[#0f2c4d]"
                >
                  NUS Business Analytics
                </a>{" "}
                |{" "}
                <a
                  href="https://nuscollege.nus.edu.sg/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#cbd5e1] underline-offset-4 transition-colors hover:text-[#0f2c4d] hover:decoration-[#0f2c4d]"
                >
                  NUS College
                </a>{" "}
                |{" "}
                <a
                  href="https://www.moe.gov.sg/sgis"
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#cbd5e1] underline-offset-4 transition-colors hover:text-[#0f2c4d] hover:decoration-[#0f2c4d]"
                >
                  SgIS
                </a>{" "}
                Scholar
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#explore"
                  className="rounded-lg bg-[#0f2c4d] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1a3f6b]"
                >
                  Explore my work
                </a>
                <a
                  href="https://www.linkedin.com/in/haren-raj-417625256/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-[#d6d0c4] bg-white px-5 py-2.5 text-sm font-medium text-[#0f2c4d] transition-colors hover:border-[#0f2c4d]"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>

            <div className="mx-auto w-full max-w-xs sm:max-w-[300px]">
              <div className="rounded-xl border border-[#dcd6ca] bg-white p-2 shadow-[0_6px_24px_rgba(15,44,77,0.08)]">
                <Image
                  src="/images/self-photo-5.jpg"
                  alt="Haren Raj"
                  width={1200}
                  height={1600}
                  priority
                  className="aspect-[4/5] w-full rounded-lg object-cover object-[center_20%]"
                />
              </div>
            </div>
          </section>

          {/* About */}
          <section id="about" className="border-t border-[#e2ddd3] py-14">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0f2c4d]">
              About
            </h2>
            <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />
            <p className="mt-5 text-justify leading-relaxed text-[#475569]">
              Hi! Welcome to my website. I’m Haren and I&apos;m passionate about music, sports,
              culture, and adventure.
            </p>
            <AboutGallery />
            <p className="mt-6 text-justify leading-relaxed text-[#475569]">
              But if you&apos;re here then you&apos;re probably more interested in my university and career work. I&apos;m a penultimate NUS Business Analytics student who is also a part of NUS College, NUS&apos; Honours College. I&apos;m also proud and very grateful to be on an SgIS-MOE scholarship.
            </p>
            <p className="mt-6 text-justify leading-relaxed text-[#475569]">
              While most people have LinkedIn for this stuff, designing my own website gave me more room for creativity and to add other things. Not to mention this was also a fun side project for me to pass time and keep my WebDev skills sharp.
            </p>

            <p className="mt-6 text-justify leading-relaxed text-[#475569]">
              Have fun looking around, and ask the assistant in the bottom right or contact me at the bottom of the page if you need to know more.
            </p>

          </section>

          {/* Section links */}
          <section id="explore" className="border-t border-[#e2ddd3] py-14">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0f2c4d]">
              Explore
            </h2>
            <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {sections.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="group flex flex-col justify-between rounded-xl border border-[#e2ddd3] bg-white p-6 shadow-[0_1px_3px_rgba(15,44,77,0.04)] transition-all duration-200 hover:border-[#0f2c4d]/45 hover:shadow-[0_6px_20px_rgba(15,44,77,0.08)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-serif text-xl font-semibold tracking-tight text-[#0f2c4d]">
                        {s.title}
                      </h3>
                      <span className="rounded bg-[#eef2f6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#475569]">
                        {s.meta}
                      </span>
                    </div>
                    <p className="mt-2.5 text-justify text-sm leading-relaxed text-[#475569]">
                      {s.description}
                    </p>
                  </div>
                  <p className="mt-5 text-xs font-semibold text-[#1d4e89] group-hover:underline group-hover:underline-offset-4">
                    View {s.title.toLowerCase()} →
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
