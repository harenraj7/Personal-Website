import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import { experiences } from "../../data";

export function generateStaticParams() {
  return experiences.map((e) => ({ slug: e.slug }));
}

export default async function ExperiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = experiences.findIndex((e) => e.slug === slug);
  if (index === -1) notFound();

  const exp = experiences[index];
  const prev = index > 0 ? experiences[index - 1] : null;
  const next = index < experiences.length - 1 ? experiences[index + 1] : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Link
            href="/experience"
            className="text-sm text-[#64748b] transition-colors hover:text-[#0f2c4d]"
          >
            ← Back to experience
          </Link>
          <div className="mt-6">
            <span className="inline-block rounded bg-[#eef2f6] px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0f2c4d]">
              {exp.tag}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#0f2c4d] sm:text-3xl">
            {exp.title}
          </h1>
          {exp.url && (
            <div className="mt-4">
              <a
                href={exp.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[#d6d0c4] bg-white px-3 py-1.5 text-sm font-medium text-[#1d4e89] transition-colors hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
              >
                Programme details ↗
              </a>
            </div>
          )}
          {exp.logo && (
            <div className="mt-6 flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-[#e2ddd3] bg-white p-6 shadow-[0_1px_3px_rgba(15,44,77,0.04)] sm:h-52">
              <div className="relative h-full w-full">
                <Image
                  src={exp.logo}
                  alt={exp.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-contain"
                  priority
                />
              </div>
            </div>
          )}
          <div className="mt-6 space-y-4">
            {(exp.description ?? "Details for this experience are coming soon.")
              .split(/\n\n+/)
              .map((paragraph, i) => (
                <p key={i} className="text-justify leading-relaxed text-[#475569]">
                  {paragraph}
                </p>
              ))}
          </div>

          {exp.skills && exp.skills.length > 0 && (
            <div className="mt-6">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748b]">
                Skills picked up
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {exp.skills.map((skill) => (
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

          {(prev || next) && (
            <nav
              aria-label="More experience"
              className="mt-12 grid gap-3 border-t border-[#e2ddd3] pt-6 sm:grid-cols-2"
            >
              <div>
                {prev && (
                  <Link
                    href={`/experience/${prev.slug}`}
                    className="group block rounded-xl border border-[#e2ddd3] bg-white p-4 transition-colors hover:border-[#0f2c4d]/45"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748b]">
                      ← Previous
                    </span>
                    <p className="mt-1 text-sm font-medium text-[#0f2c4d] group-hover:text-[#1d4e89]">
                      {prev.title}
                    </p>
                  </Link>
                )}
              </div>
              <div>
                {next && (
                  <Link
                    href={`/experience/${next.slug}`}
                    className="group block rounded-xl border border-[#e2ddd3] bg-white p-4 text-right transition-colors hover:border-[#0f2c4d]/45"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748b]">
                      Next →
                    </span>
                    <p className="mt-1 text-sm font-medium text-[#0f2c4d] group-hover:text-[#1d4e89]">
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
