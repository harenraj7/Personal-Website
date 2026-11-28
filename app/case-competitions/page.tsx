import Link from "next/link";

export default function CaseCompetitionsPage() {
  return (
    <main className="min-h-screen bg-sky-50">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2 text-lg font-semibold text-white hover:bg-black/90"
        >
          <span aria-hidden>←</span>
          <span>Back</span>
        </Link>

        <h1 className="mt-6 text-4xl font-bold tracking-tight">Case Competitions</h1>
        {/* TODO: Add NUS-CHS case comp, Tiger Brokers case comp, whatever hackathons/case comps to come */}
        <p className="mt-4 text-gray-600">Coming soon!</p>
      </div>
    </main>
  );
}
