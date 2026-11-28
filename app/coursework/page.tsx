import Link from "next/link";
import SiteNav from "../components/SiteNav";
import { semesters } from "../data";

export default function CourseworkPage() {
  return (
    <main className="min-h-screen">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 py-20">
        <Link href="/" className="text-sm text-stone-500 transition hover:text-indigo-600">
          ← Back home
        </Link>
        <div className="mb-10 mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">Coursework</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Modules by semester</h1>
          <p className="mt-3 max-w-xl text-stone-500">Click a module to read more about it.</p>
        </div>
        <div className="space-y-4">
          {semesters.map((sem) => (
            <div key={sem.label} className="rounded-3xl border border-stone-200 bg-white p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-indigo-600">{sem.label}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {sem.courses.map((c) => (
                  <Link
                    key={c.code}
                    href={`/coursework/${c.code}`}
                    className="rounded-full border border-stone-200 px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:border-indigo-600 hover:bg-indigo-600 hover:text-white hover:shadow-md"
                  >
                    {c.code}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
