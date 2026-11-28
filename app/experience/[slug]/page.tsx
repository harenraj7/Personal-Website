import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import SiteNav from "../../components/SiteNav";
import { experiences } from "../../data";

export function generateStaticParams() {
  return experiences.map((e) => ({ slug: e.slug }));
}

export default async function ExperiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exp = experiences.find((e) => e.slug === slug);
  if (!exp) notFound();

  return (
    <main className="min-h-screen">
      <SiteNav />
      <div className="mx-auto max-w-3xl px-6 py-20">
        <Link href="/experience" className="text-sm text-stone-500 transition hover:text-indigo-600">
          ← Back to experience
        </Link>
        <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">{exp.tag}</p>
        <h1 className="mt-2 text-5xl font-semibold tracking-tight sm:text-6xl">{exp.title}</h1>
        {exp.logo && (
          <Image src={exp.logo} alt={exp.title} width={240} height={96} className="mt-8 h-16 w-auto object-contain object-left" />
        )}
        <p className="mt-8 text-lg leading-relaxed text-stone-600">
          {exp.description ?? "Details for this experience are coming soon."}
        </p>
      </div>
    </main>
  );
}
