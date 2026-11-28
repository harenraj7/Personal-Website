import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import PhotoRow from "../../components/PhotoRow";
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
  const index = allCourses.findIndex((c) => c.code === code);
  if (index === -1) notFound();

  const course = allCourses[index];
  const prev = index > 0 ? allCourses[index - 1] : null;
  const next = index < allCourses.length - 1 ? allCourses[index + 1] : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Link
            href="/coursework"
            className="text-sm text-[#64748b] transition-colors hover:text-[#0f2c4d]"
          >
            ← Back to modules
          </Link>
          <p className="mt-6 font-mono text-xs uppercase tracking-wider text-[#64748b]">
            {course.semester}
          </p>
          <h1 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-[#0f2c4d] sm:text-3xl">
            {course.code}
          </h1>
          <p className="mt-1 text-lg font-medium text-[#334155]">{course.title}</p>

          {(course.professor || course.url) && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm">
              {course.professor && (
                <span className="rounded-lg border border-[#e2ddd3] bg-white px-3 py-1.5 text-[#475569]">
                  <span>Taught by </span>
                  <span className="font-medium text-[#0f2c4d]">{course.professor}</span>
                </span>
              )}
              {course.url && (
                <a
                  href={course.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#d6d0c4] bg-white px-3 py-1.5 font-medium text-[#1d4e89] transition-colors hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
                >
                  {getLinkLabel(course.url)} ↗
                </a>
              )}
            </div>
          )}

          <div className="mt-6 space-y-4">
            {(course.description ?? "Details for this module are coming soon.")
              .split(/\n\n+/)
              .map((paragraph, i) => (
                <p key={i} className="text-justify leading-relaxed text-[#475569]">
                  {paragraph}
                </p>
              ))}
          </div>

          {course.skills && course.skills.length > 0 && (
            <div className="mt-6">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748b]">
                Skills picked up
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {course.skills.map((skill) => (
                  <Link
                    key={skill}
                    href={`/skills?skill=${encodeURIComponent(skill)}`}
                    className="rounded-md border border-[#d6e0ec] bg-[#eef2f6] px-2.5 py-1 text-xs font-medium text-[#0f2c4d] transition-colors hover:border-[#0f2c4d] hover:bg-[#0f2c4d] hover:text-white"
                  >
                    {skill}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {course.photos && course.photos.length > 0 && <PhotoRow photos={course.photos} />}

          {(prev || next) && (
            <nav
              aria-label="Adjacent modules"
              className="mt-12 grid gap-3 border-t border-[#e2ddd3] pt-6 sm:grid-cols-2"
            >
              <div>
                {prev && (
                  <Link
                    href={`/coursework/${prev.code}`}
                    className="group block rounded-xl border border-[#e2ddd3] bg-white p-4 transition-colors hover:border-[#0f2c4d]/45"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748b]">
                      ← {prev.code}
                    </span>
                    <p className="mt-1 truncate text-sm font-medium text-[#0f2c4d] group-hover:text-[#1d4e89]">
                      {prev.title}
                    </p>
                  </Link>
                )}
              </div>
              <div>
                {next && (
                  <Link
                    href={`/coursework/${next.code}`}
                    className="group block rounded-xl border border-[#e2ddd3] bg-white p-4 text-right transition-colors hover:border-[#0f2c4d]/45"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748b]">
                      {next.code} →
                    </span>
                    <p className="mt-1 truncate text-sm font-medium text-[#0f2c4d] group-hover:text-[#1d4e89]">
                      {next.title}
                    </p>
                  </Link>
                )}
              </div>
            </nav>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
