import Link from "next/link";
import Image from "next/image";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";
import { experiences } from "../data";

export default function ExperienceListPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <Link href="/" className="text-sm text-[#64748b] transition-colors hover:text-[#0f2c4d]">
            ← Back home
          </Link>
          <div className="mb-8 mt-6">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#0f2c4d] sm:text-4xl">
              Experience
            </h1>
            <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {experiences.map((e) => (
              <Link
                key={e.slug}
                href={`/experience/${e.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#e2ddd3] bg-white shadow-[0_1px_3px_rgba(15,44,77,0.04)] transition-all duration-200 hover:border-[#0f2c4d]/45 hover:shadow-[0_6px_20px_rgba(15,44,77,0.08)]"
              >
                {e.logo && (
                  <div className="flex h-32 items-center justify-center border-b border-[#efece5] bg-white px-6 py-5">
                    <div className="relative h-full w-full">
                      <Image
                        src={e.logo}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, 440px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="rounded bg-[#eef2f6] px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0f2c4d]">
                        {e.tag}
                      </span>
                      <span className="text-sm text-[#64748b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f2c4d]">
                        →
                      </span>
                    </div>
                    <h2 className="mt-3 font-serif text-xl font-semibold leading-snug tracking-tight text-[#0f2c4d]">
                      {e.title}
                    </h2>
                    {e.skills && e.skills.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {e.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded border border-[#e2ddd3] bg-[#f6f4ef] px-2 py-0.5 text-[11px] font-medium text-[#475569]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
