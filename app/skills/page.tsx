import { Suspense } from "react";
import Link from "next/link";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";
import SkillsExplorer from "../components/SkillsExplorer";
import { allSkills } from "../data";

export default function SkillsPage() {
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
              Skills
            </h1>
            <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />
            <p className="mt-3 max-w-2xl text-[#475569]">
              Technical, analytical, and professional capabilities backed by work experience and NUS
              coursework. Select any role or module to inspect the context.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="rounded-xl border border-[#e2ddd3] bg-white p-6 text-sm text-[#64748b]">
                Loading skills...
              </div>
            }
          >
            <SkillsExplorer skills={allSkills} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
