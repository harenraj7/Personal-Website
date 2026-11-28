"use client";

import { useState } from "react";

const EMAIL = "e1398538@u.nus.edu";

export default function SiteFooter() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in non-secure context; mailto link remains active.
    }
  }

  return (
    <footer id="footer" className="mt-20 border-t border-[#0a1d33] bg-[#0f2c4d] text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#cbd5e1]">
            Contact
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-white">
            Get in touch
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <a
              href={`mailto:${EMAIL}`}
              className="text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
            >
              {EMAIL}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-xs text-white/90 transition-colors hover:border-white/50 hover:bg-white/15"
            >
              {copied ? "Copied" : "Copy email"}
            </button>
            <a
              href="https://www.linkedin.com/in/haren-raj-417625256/"
              target="_blank"
              rel="noreferrer"
              className="text-[#dbe7f6] underline decoration-[#dbe7f6]/40 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
        <div className="text-xs text-[#94a3b8]">
          <p>Business Analytics &amp; NUS College</p>
          <p className="mt-1">© {new Date().getFullYear()} Haren Raj</p>
        </div>
      </div>
    </footer>
  );
}
