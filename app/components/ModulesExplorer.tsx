"use client";

import { useState } from "react";
import Link from "next/link";
import type { Semester } from "../data";

export default function ModulesExplorer({ semesters }: { semesters: Semester[] }) {
  const [query, setQuery] = useState("");
  const [selectedSem, setSelectedSem] = useState<string>("ALL");

  const normalized = query.trim().toLowerCase();

  const filteredSemesters = semesters
    .filter((s) => selectedSem === "ALL" || s.label === selectedSem)
    .map((s) => ({
      ...s,
      courses: s.courses.filter((c) => {
        if (!normalized) return true;
        return (
          c.code.toLowerCase().includes(normalized) ||
          c.title.toLowerCase().includes(normalized) ||
          (c.professor && c.professor.toLowerCase().includes(normalized)) ||
          (c.skills && c.skills.some((sk) => sk.toLowerCase().includes(normalized)))
        );
      }),
    }))
    .filter((s) => s.courses.length > 0);

  return (
    <div>
      {/* Filter & search controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by code, module title, or professor..."
          aria-label="Filter modules"
          className="w-full rounded-lg border border-[#d6d0c4] bg-white px-3.5 py-2 text-sm text-[#141b24] placeholder:text-[#64748b] focus:border-[#0f2c4d] focus:outline-none sm:flex-1"
        />
        <select
          value={selectedSem}
          onChange={(e) => setSelectedSem(e.target.value)}
          aria-label="Filter by semester"
          className="rounded-lg border border-[#d6d0c4] bg-white px-3 py-2 text-sm text-[#141b24] focus:border-[#0f2c4d] focus:outline-none"
        >
          <option value="ALL">All semesters ({semesters.length})</option>
          {semesters.map((s) => (
            <option key={s.label} value={s.label}>
              {s.label} ({s.courses.length})
            </option>
          ))}
        </select>
      </div>

      {filteredSemesters.length === 0 ? (
        <div className="rounded-xl border border-[#e2ddd3] bg-white px-5 py-8 text-center text-sm text-[#475569]">
          No modules match &ldquo;{query}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedSem("ALL");
            }}
            className="font-medium text-[#1d4e89] underline underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredSemesters.map((sem) => (
            <section
              key={sem.label}
              className="overflow-hidden rounded-xl border border-[#e2ddd3] bg-white shadow-[0_1px_3px_rgba(15,44,77,0.04)]"
            >
              <div className="flex items-center justify-between border-b border-[#e2ddd3] bg-[#eef2f6]/75 px-5 py-3">
                <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-[#0f2c4d]">
                  {sem.label}
                </h2>
                <span className="font-mono text-xs text-[#64748b]">
                  {sem.courses.length} {sem.courses.length === 1 ? "module" : "modules"}
                </span>
              </div>
              <div className="divide-y divide-[#efece5]">
                {sem.courses.map((c) => (
                  <Link
                    key={c.code}
                    href={`/coursework/${c.code}`}
                    className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#f6f4ef]/75"
                  >
                    <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
                      <span className="inline-block w-24 shrink-0 font-mono text-sm font-medium text-[#1d4e89]">
                        {c.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-[#141b24]">
                          {c.title}
                        </span>
                        {c.skills && c.skills.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {c.skills.map((skill) => (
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
                    <div className="flex shrink-0 items-center gap-3">
                      {c.description && (
                        <span className="hidden rounded border border-[#e6d5b8] bg-[#fdf8ef] px-2 py-0.5 text-[11px] font-medium text-[#8c5e25] sm:inline-block">
                          Notes
                        </span>
                      )}
                      <span className="text-sm text-[#64748b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f2c4d]">
                        →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
