import Link from "next/link";
import Image from "next/image";
import SiteNav from "../components/SiteNav";
import { experiences } from "../data";

export default function ExperienceListPage() {
  return (
    <main className="min-h-screen">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 py-20">
        <Link href="/" className="text-sm text-stone-500 transition hover:text-indigo-600">
          ← Back home
        </Link>
        <div className="mb-10 mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">Experience</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Hands On Work</h1>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {experiences.map((e) => (
            <Link
              key={e.slug}
              href={`/experience/${e.slug}`}
              className="group flex flex-col rounded-3xl border border-stone-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-200"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-indigo-700">
                  {e.tag}
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 transition-all group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-white">
                  ↗
                </span>
              </div>
              <h2 className="mt-6 text-xl font-semibold leading-snug tracking-tight">{e.title}</h2>
              {e.logo && (
                <div className="relative mt-4 h-9 w-[110px]">
                  <Image src={e.logo} alt="" fill sizes="110px" className="object-contain object-left" />
                </div>
              )}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
