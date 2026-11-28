import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import { allCourses } from "../../data";

export function generateStaticParams() {
  return allCourses.map((c) => ({ code: c.code }));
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
        <p className="mt-8 text-lg leading-relaxed text-stone-600">
          {course.description ?? "Details for this module are coming soon."}
        </p>
      </div>
    </main>
  );
}
