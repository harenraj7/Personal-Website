import Link from "next/link";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";
import ModulesExplorer from "../components/ModulesExplorer";
import { semesters } from "../data";

export default function CourseworkPage() {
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
              Modules
            </h1>
            <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />
            <p className="mt-3 text-[#475569]">This page consists of summaries and reviews of modules I&apos;ve taken in NUS. For anyone interested in my university education, it is a reflection of what I&apos;ve learnt in my coursework and the skills I&apos;ve picked up. For anyone reading this thinking of taking any of these modules, I hope this helps you make a more informed decision.</p>
          </div>
          <ModulesExplorer semesters={semesters} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
