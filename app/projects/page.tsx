import Link from "next/link";
import Image from "next/image";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";

const projects = [
  {
    href: "/projects/nusclimate",
    title: "NUSClimate",
    tag: "LTA Project",
    body: "An online prediction market built under LTA's supervision to study and improve Singaporean youths’ knowledge of climate change.",
    img: "/images/nusclimate_1_updated.jpg",
  },
  {
    href: "/projects/academic-planner",
    title: "Sample Academic Planner",
    tag: "Excel · Automation",
    body: "Excel template to automatically and systematically track graduation requirements and calculate pre- and post- S/U CAPs.",
    img: "/images/excel_logo.png",
  },
];

export default function ProjectsPage() {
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
              Projects
            </h1>
            <div className="mt-2 h-[2px] w-10 bg-[#9c6b2f]" aria-hidden="true" />
            <p className="mt-3 text-[#475569]">Personal and group projects. Click to see more.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#e2ddd3] bg-white shadow-[0_1px_3px_rgba(15,44,77,0.04)] transition-all duration-200 hover:border-[#0f2c4d]/45 hover:shadow-[0_6px_20px_rgba(15,44,77,0.08)]"
              >
                <div className="flex h-44 items-center justify-center border-b border-[#efece5] bg-[#eef2f6]/65 p-6">
                  <Image
                    src={p.img}
                    alt={p.title}
                    width={200}
                    height={200}
                    className="h-24 w-24 rounded-lg border border-[#e2ddd3] bg-white object-contain p-2 shadow-sm"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded bg-[#eef2f6] px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0f2c4d]">
                      {p.tag}
                    </span>
                    <span className="text-sm text-[#64748b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f2c4d]">
                      →
                    </span>
                  </div>
                  <h2 className="mt-3 font-serif text-xl font-semibold tracking-tight text-[#0f2c4d]">
                    {p.title}
                  </h2>
                  <p className="mt-2 text-justify text-sm leading-relaxed text-[#475569]">{p.body}</p>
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
