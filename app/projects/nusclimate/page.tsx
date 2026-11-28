import Link from "next/link";
import Image from "next/image";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";

export default function NUSClimatePage() {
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
              LTA Project
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#0f2c4d] sm:text-3xl">
            NUSClimate (LTA Project)
          </h1>

          <p className="mt-5 text-justify leading-relaxed text-[#475569]">
            Overseen by a professor from NUS College, a group of friends and I embarked on a project
            in partnership with the Land Transport Authority (LTA) to study and improve Singaporean
            youths&apos; knowledge of climate change. Our project seeks to do this through the use
            of a prediction market, where youths can seek rewards by correctly answering questions
            about climate change. As of December 2025, NUSClimate wrapped up our pilot study and
            have conducted our post-study surveys and focus group discussions with our participants.
          </p>

          <h2 className="mt-10 font-serif text-lg font-semibold text-[#0f2c4d]">
            What the prediction market looks like
          </h2>

          <div className="mt-3 rounded-xl border border-[#e2ddd3] bg-white p-1.5 shadow-sm">
            <Image
              src="/images/prediction_market.png"
              alt="Prediction Market Screenshot"
              width={1600}
              height={900}
              className="w-full rounded-lg object-cover"
            />
          </div>

          <h2 className="mt-10 font-serif text-lg font-semibold text-[#0f2c4d]">
            and (part of) the team behind it
          </h2>

          <div className="mt-3 space-y-4">
            <div className="rounded-xl border border-[#e2ddd3] bg-white p-1.5 shadow-sm">
              <Image
                src="/images/IEX1.JPG"
                alt="NUSClimate team photo"
                width={1600}
                height={900}
                className="w-full rounded-lg object-cover"
              />
            </div>
            <div className="rounded-xl border border-[#e2ddd3] bg-white p-1.5 shadow-sm">
              <Image
                src="/images/nusclimate_presentation.jpg"
                alt="NUSClimate presentation team photo"
                width={1600}
                height={1200}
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
