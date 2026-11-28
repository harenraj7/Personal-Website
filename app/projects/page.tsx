import Link from "next/link";
import Image from "next/image";
import SiteNav from "../components/SiteNav";

const projects = [
  {
    href: "/projects/nusclimate",
    title: "NUSClimate",
    tag: "LTA Project",
    body: "An online prediction market built under LTA's supervision to study and improve Singaporean youths’ knowledge of climate change.",
    img: "/images/nusclimate_1_updated.jpg",
    tint: "from-emerald-100 to-sky-100",
  },
  {
    href: "/projects/academic-planner",
    title: "Sample Academic Planner",
    tag: "Excel · Automation",
    body: "Excel template to automatically and systematically track graduation requirements and calculate pre- and post- S/U CAPs.",
    img: "/images/excel_logo.png",
    tint: "from-lime-100 to-emerald-100",
  },
];

export default function ProjectsPage() {
  return (
    <main className="min-h-screen">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 py-20">
        <Link href="/" className="text-sm text-stone-500 transition hover:text-indigo-600">
          ← Back home
        </Link>
        <div className="mb-10 mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">Projects</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Things I&apos;ve built</h1>
          <p className="mt-3 max-w-xl text-stone-500">Personal and group projects. Click to see more.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-200"
            >
              <div className={`grid h-48 place-items-center bg-gradient-to-br ${p.tint}`}>
                <Image
                  src={p.img}
                  alt={p.title}
                  width={200}
                  height={200}
                  className="h-24 w-24 rounded-2xl bg-white object-contain p-2 shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-xs uppercase tracking-wider text-stone-400">{p.tag}</span>
                <div className="mt-2 flex items-start justify-between gap-4">
                  <h2 className="text-2xl font-semibold tracking-tight">{p.title}</h2>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 transition-all group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-white">
                    ↗
                  </span>
                </div>
                <p className="mt-3 leading-relaxed text-stone-600">{p.body}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
