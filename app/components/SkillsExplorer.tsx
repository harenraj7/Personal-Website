"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { SkillEntry } from "../data";

export default function SkillsExplorer({ skills }: { skills: SkillEntry[] }) {
  const searchParams = useSearchParams();
  const initialSkill = searchParams.get("skill") ?? "";

  const [selectedSkill, setSelectedSkill] = useState<string>(initialSkill);
  const [sourceFilter, setSourceFilter] = useState<"all" | "experience" | "module">("all");
  const [query, setQuery] = useState("");

  const normalized = query.trim().toLowerCase();

  const visibleSkills = skills
    .map((entry) => ({
      ...entry,
      sources: entry.sources.filter(
        (s) => sourceFilter === "all" || s.type === sourceFilter
      ),
    }))
    .filter((entry) => {
      if (entry.sources.length === 0) return false;
      if (selectedSkill && entry.name !== selectedSkill) return false;
      if (!normalized) return true;
      return (
        entry.name.toLowerCase().includes(normalized) ||
        entry.sources.some((s) => s.label.toLowerCase().includes(normalized))
      );
    });

  return (
    <div>
      {/* Search & source filter bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (selectedSkill) setSelectedSkill("");
          }}
          placeholder="Search skills, modules, or roles..."
          aria-label="Search skills"
          className="w-full rounded-lg border border-[#d6d0c4] bg-white px-3.5 py-2 text-sm text-[#141b24] placeholder:text-[#64748b] focus:border-[#0f2c4d] focus:outline-none sm:flex-1"
        />
        <div className="inline-flex rounded-lg border border-[#d6d0c4] bg-white p-1 text-xs font-medium">
          {(
            [
              ["all", "All"],
              ["experience", "Experience"],
              ["module", "Modules"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setSourceFilter(val)}
              className={`rounded-md px-3 py-1.5 transition-colors ${
                sourceFilter === val
                  ? "bg-[#0f2c4d] text-white"
                  : "text-[#475569] hover:text-[#0f2c4d]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick skill tag cloud */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedSkill("")}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
            selectedSkill === ""
              ? "border-[#0f2c4d] bg-[#0f2c4d] text-white"
              : "border-[#e2ddd3] bg-white text-[#475569] hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
          }`}
        >
          All skills ({skills.length})
        </button>
        {skills.map((s) => {
          const active = selectedSkill === s.name;
          return (
            <button
              key={s.name}
              type="button"
              onClick={() => setSelectedSkill(active ? "" : s.name)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-[#0f2c4d] bg-[#0f2c4d] text-white"
                  : "border-[#e2ddd3] bg-white text-[#0f2c4d] hover:border-[#0f2c4d]/50 hover:bg-[#eef2f6]/60"
              }`}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      {/* Skill cards showing linked experiences & modules */}
      {visibleSkills.length === 0 ? (
        <div className="rounded-xl border border-[#e2ddd3] bg-white px-5 py-8 text-center text-sm text-[#475569]">
          No matching skills found.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedSkill("");
              setSourceFilter("all");
            }}
            className="font-medium text-[#1d4e89] underline underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visibleSkills.map((entry) => (
            <section
              key={entry.name}
              className="flex flex-col rounded-xl border border-[#e2ddd3] bg-white p-5 shadow-[0_1px_3px_rgba(15,44,77,0.04)]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#efece5] pb-3">
                <h2 className="font-serif text-lg font-semibold text-[#0f2c4d]">{entry.name}</h2>
                <span className="rounded bg-[#eef2f6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#475569]">
                  {entry.sources.length} {entry.sources.length === 1 ? "source" : "sources"}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {entry.sources.map((src) => (
                  <li key={`${entry.name}-${src.href}`}>
                    <Link
                      href={src.href}
                      className="group flex items-start justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-[#f6f4ef]"
                    >
                      <div className="min-w-0">
                        <span className="mr-2 inline-block rounded border border-[#e2ddd3] bg-[#f6f4ef] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                          {src.type === "experience" ? "Exp" : "Mod"}
                        </span>
                        <span className="text-sm font-medium text-[#141b24] group-hover:text-[#1d4e89]">
                          {src.label}
                        </span>
                      </div>
                      <span className="shrink-0 text-sm text-[#64748b] group-hover:text-[#0f2c4d]">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
