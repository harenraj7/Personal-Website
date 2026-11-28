import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import { allCourses } from "../../data";

export function generateStaticParams() {
  return allCourses.map((c) => ({ code: c.code }));
}

function getLinkLabel(url: string) {
  if (url.includes("nusmods.com")) return "View on NUSMods";
  if (url.includes("handbooks.uwa.edu.au")) return "View in UWA Handbook";
  return "Course details";
}

export default async function CoursePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const course = allCourses.find((c) => c.code === code);
  if (!course) notFound();

  return (
    <main className="min-h-screen">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 py-20">
        <Link href="/coursework" className="text-sm text-stone-500 transition hover:text-indigo-600">
          ← Back to coursework
        </Link>
        <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">{course.semester}</p>
        <h1 className="mt-2 text-5xl font-semibold tracking-tight sm:text-6xl">{course.code}</h1>
        <p className="mt-3 text-2xl font-medium text-stone-700">{course.title}</p>

        {(course.professor || course.url) && (
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
            {course.professor && (
              <span className="rounded-full border border-stone-200 bg-white px-4 py-1.5 text-stone-700">
                <span className="text-stone-400">Taught by </span>
                <span className="font-medium text-stone-900">{course.professor}</span>
              </span>
            )}
            {course.url && (
              <a
                href={course.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-1.5 font-medium text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
              >
                {getLinkLabel(course.url)} ↗
              </a>
            )}
          </div>
        )}

        <p className="mt-8 text-lg leading-relaxed text-stone-600">
          {course.description ?? "Details for this module are coming soon."}
        </p>
      </div>
    </main>
  );
}
