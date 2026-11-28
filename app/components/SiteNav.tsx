import Link from "next/link";
import { semesters, experiences } from "../data";

const linkCls =
  "hidden rounded-full px-3 py-1.5 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 md:inline-block";

export default function SiteNav() {
  return (
    <header className="sticky top-4 z-50 mx-auto mt-4 w-[calc(100%-2rem)] max-w-5xl">
      <nav className="flex items-center justify-between rounded-full border border-white/60 bg-white/70 px-3 py-2 shadow-lg shadow-stone-200/50 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2 pl-2 font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-stone-900 text-xs text-white">HR</span>
          <span className="hidden sm:inline">Haren Raj</span>
        </Link>
        <div className="flex items-center gap-1 text-sm">
          <Link href="/#about" className={linkCls}>About</Link>
          <Link href="/projects" className={linkCls}>Projects</Link>

          {/* Coursework dropdown */}
          <div className="group relative hidden md:block">
            <Link href="/coursework" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900">
              Coursework <span className="text-[10px] transition-transform group-hover:rotate-180">▾</span>
            </Link>
            <div className="invisible absolute left-1/2 top-full z-50 w-[22rem] -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="max-h-[70vh] overflow-y-auto rounded-3xl border border-stone-200 bg-white p-4 shadow-2xl">
                {semesters.map((s) => (
                  <div key={s.label} className="mb-3 last:mb-0">
                    <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-indigo-600">{s.label}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {s.courses.map((course) => (
                        <Link
                          key={course.code}
                          href={`/coursework/${course.code}`}
                          className="rounded-full border border-stone-200 px-2.5 py-1 text-xs text-stone-700 transition hover:border-indigo-600 hover:bg-indigo-600 hover:text-white"
                        >
                          {course.code}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Experience dropdown */}
          <div className="group relative hidden md:block">
            <Link href="/experience" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900">
              Experience <span className="text-[10px] transition-transform group-hover:rotate-180">▾</span>
            </Link>
            <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="rounded-3xl border border-stone-200 bg-white p-2 shadow-2xl">
                {experiences.map((e) => (
                  <Link
                    key={e.slug}
                    href={`/experience/${e.slug}`}
                    className="block rounded-2xl px-3 py-2 text-stone-700 transition hover:bg-stone-100"
                  >
                    {e.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link href="/extracurriculars" className={linkCls}>Extracurriculars</Link>
          <Link href="/#footer" className="rounded-full bg-stone-900 px-4 py-1.5 font-medium text-white transition hover:bg-indigo-600">
            Reach me
          </Link>
        </div>
      </nav>
    </header>
  );
}
