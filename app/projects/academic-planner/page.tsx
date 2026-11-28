import Link from "next/link";
import Image from "next/image";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";

export default function AcademicPlannerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Link
            href="/projects"
            className="text-sm text-[#64748b] transition-colors hover:text-[#0f2c4d]"
          >
            ← Back to projects
          </Link>

          <div className="mt-6">
            <span className="inline-block rounded bg-[#eef2f6] px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0f2c4d]">
              Excel · Automation
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#0f2c4d] sm:text-3xl">
            Sample Academic Planner
          </h1>

          <p className="mt-5 text-justify leading-relaxed text-[#475569]">
            In an attempt to calculate my GPA and make my academic plan for university, I made my
            job 10 times as complicated as it needed to be. I created an excel sheet that helped me
            track the modules I needed to take to fulfil my graduation requirements and
            automatically calculate both my pre- and post- S/U CAPs.
          </p>

          <p className="mt-4 text-justify leading-relaxed text-[#475569]">
            But I didn’t do more work than I need to just for fun, I did it to make other people’s
            lives easier too. I’ve uploaded the template below for anyone who might find the sheet
            helpful. Small note, change the colour of each entry to match the colours of the 4
            categories at the bottom and run the macro titled “RefreshColourRouting” to
            automatically tabulate how many module credits fulfil each requirement.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e2ddd3] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,44,77,0.04)]">
            <div>
              <p className="font-mono text-sm font-medium text-[#0f2c4d]">
                sample_acad_planner.xlsm
              </p>
              <p className="mt-0.5 text-xs text-[#64748b]">Excel macro-enabled workbook</p>
            </div>
            <a
              className="inline-flex items-center rounded-lg bg-[#0f2c4d] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1a3f6b]"
              href="/images/sample_acad_planner.xlsm"
              download
            >
              Download template
            </a>
          </div>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-[#e2ddd3] bg-white p-1.5 shadow-sm">
              <Image
                src="/images/acad_planner1.png"
                alt="Modules"
                width={1600}
                height={900}
                className="w-full rounded-lg object-cover"
              />
            </div>
            <div className="rounded-xl border border-[#e2ddd3] bg-white p-1.5 shadow-sm">
              <Image
                src="/images/acad_planner2.png"
                alt="GPA calculation"
                width={1600}
                height={900}
                className="w-full rounded-lg object-cover"
              />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
