"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SKILL_CATEGORIES, type SkillCategory, type SkillEntry } from "../data";

function formatSublabel(sublabel: string): string {
  return sublabel
    .replace("Semester ", "Sem ")
    .replace("Special Term", "Spec. Term");
}

export default function SkillsExplorer({ skills }: { skills: SkillEntry[] }) {
  const searchParams = useSearchParams();
  const initialSkill = searchParams.get("skill") ?? "";

  const [selectedSkill, setSelectedSkill] = useState<string>(initialSkill);
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | "ALL">("ALL");
  const [sourceFilter, setSourceFilter] = useState<"all" | "experience" | "module">("all");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    const expCount = skills.filter((s) => s.sources.some((src) => src.type === "experience")).length;
    const modCount = skills.filter((s) => s.sources.some((src) => src.type === "module")).length;
    return { total: skills.length, expCount, modCount };
  }, [skills]);

  const normalized = query.trim().toLowerCase();

  // Filter by source, search query, and deep-linked skill (before category tab filter so counts stay accurate)
  const baseFiltered = useMemo(() => {
    return skills
      .map((entry) => ({
        ...entry,
        sources: entry.sources.filter(
          (s) => sourceFilter === "all" || s.type === sourceFilter,
        ),
      }))
      .filter((entry) => {
        if (entry.sources.length === 0) return false;
        if (selectedSkill && entry.name !== selectedSkill) return false;
        if (!normalized) return true;
        return (
          entry.name.toLowerCase().includes(normalized) ||
          entry.category.toLowerCase().includes(normalized) ||
          entry.sources.some(
            (s) =>
              s.label.toLowerCase().includes(normalized) ||
              s.sublabel.toLowerCase().includes(normalized),
          )
        );
      });
  }, [skills, sourceFilter, selectedSkill, normalized]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of SKILL_CATEGORIES) {
      counts[cat.id] = 0;
    }
    for (const skill of baseFiltered) {
      counts[skill.category] = (counts[skill.category] ?? 0) + 1;
    }
    return counts;
  }, [baseFiltered]);

  const groupedSections = useMemo(() => {
    return SKILL_CATEGORIES.filter(
      (cat) => selectedCategory === "ALL" || cat.id === selectedCategory,
    )
      .map((cat) => ({
        ...cat,
        items: baseFiltered.filter((s) => s.category === cat.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [baseFiltered, selectedCategory]);

  const hasActiveFilters =
    Boolean(query) ||
    Boolean(selectedSkill) ||
    selectedCategory !== "ALL" ||
    sourceFilter !== "all";

  function resetFilters() {
    setQuery("");
    setSelectedSkill("");
    setSelectedCategory("ALL");
    setSourceFilter("all");
  }

  return (
    <div>
      {/* Executive summary strip — doubles as one-click source filter */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => {
            setSourceFilter("all");
            setSelectedSkill("");
          }}
          className={`flex flex-col rounded-xl border p-4 text-left transition-all ${
            sourceFilter === "all" && !selectedSkill
              ? "border-[#0f2c4d] bg-white shadow-[0_4px_14px_rgba(15,44,77,0.08)]"
              : "border-[#e2ddd3] bg-white/80 hover:border-[#0f2c4d]/40 hover:bg-white"
          }`}
        >
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#5a6577]">
            Total Verified Skills
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-serif text-2xl font-semibold text-[#0f2c4d]">
              {stats.total}
            </span>
            <span className="text-xs text-[#64748b]">
              across {SKILL_CATEGORIES.length} domains
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSourceFilter(sourceFilter === "experience" ? "all" : "experience");
            setSelectedSkill("");
          }}
          className={`flex flex-col rounded-xl border p-4 text-left transition-all ${
            sourceFilter === "experience"
              ? "border-[#9c6b2f] bg-[#fdf8ef] shadow-[0_4px_14px_rgba(156,107,47,0.12)]"
              : "border-[#e2ddd3] bg-white/80 hover:border-[#9c6b2f]/60 hover:bg-white"
          }`}
        >
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#8c5e25]">
            Applied in Work
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-serif text-2xl font-semibold text-[#0f2c4d]">
              {stats.expCount}
            </span>
            <span className="text-xs text-[#64748b]">backed by work roles</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSourceFilter(sourceFilter === "module" ? "all" : "module");
            setSelectedSkill("");
          }}
          className={`flex flex-col rounded-xl border p-4 text-left transition-all ${
            sourceFilter === "module"
              ? "border-[#1d4e89] bg-[#eef4fb] shadow-[0_4px_14px_rgba(29,78,137,0.10)]"
              : "border-[#e2ddd3] bg-white/80 hover:border-[#1d4e89]/50 hover:bg-white"
          }`}
        >
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#1d4e89]">
            Academic Coursework
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-serif text-2xl font-semibold text-[#0f2c4d]">
              {stats.modCount}
            </span>
            <span className="text-xs text-[#64748b]">from NUS &amp; exchange</span>
          </div>
        </button>
      </div>

      {/* Search & source filter toolbar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
              clipRule="evenodd"
            />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (selectedSkill) setSelectedSkill("");
            }}
            placeholder="Search skills, tools, module codes, or roles..."
            aria-label="Search skills"
            className="w-full rounded-lg border border-[#d6d0c4] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#141b24] placeholder:text-[#64748b] focus:border-[#0f2c4d] focus:outline-none"
          />
        </div>

        <div
          className="inline-flex shrink-0 rounded-lg border border-[#d6d0c4] bg-white p-1 text-xs font-medium"
          role="group"
          aria-label="Filter by source type"
        >
          {(
            [
              ["all", "All"],
              ["experience", "Work Experience"],
              ["module", "Coursework"],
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

      {/* Domain filter pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("ALL")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            selectedCategory === "ALL"
              ? "border-[#0f2c4d] bg-[#0f2c4d] text-white"
              : "border-[#d6d0c4] bg-white text-[#475569] hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
          }`}
        >
          All Domains ({baseFiltered.length})
        </button>
        {SKILL_CATEGORIES.map((cat) => {
          const count = categoryCounts[cat.id] ?? 0;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(active ? "ALL" : cat.id)}
              disabled={count === 0 && !active}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[#0f2c4d] bg-[#0f2c4d] text-white"
                  : count === 0
                    ? "cursor-not-allowed border-[#e2ddd3] bg-[#f6f4ef] text-[#94a3b8]"
                    : "border-[#d6d0c4] bg-white text-[#0f2c4d] hover:border-[#0f2c4d]/60 hover:bg-[#eef2f6]/60"
              }`}
            >
              {cat.id}{" "}
              <span className={active ? "text-white/75" : "text-[#64748b]"}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* Deep-linked skill banner */}
      {selectedSkill && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0f2c4d]/25 bg-[#eef2f6]/80 px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#5a6577]">
              Focused Skill
            </span>
            <span className="font-semibold text-[#0f2c4d]">{selectedSkill}</span>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[#1d4e89] underline underline-offset-4 hover:text-[#0f2c4d]"
          >
            Show all skills
          </button>
        </div>
      )}

      {/* Domain-grouped skill sections */}
      {groupedSections.length === 0 ? (
        <div className="rounded-xl border border-[#e2ddd3] bg-white px-5 py-10 text-center text-sm text-[#475569]">
          No matching skills found.{" "}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[#1d4e89] underline underline-offset-4 hover:text-[#0f2c4d]"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSections.map((group) => (
            <section
              key={group.id}
              className="overflow-hidden rounded-xl border border-[#e2ddd3] bg-white shadow-[0_1px_3px_rgba(15,44,77,0.04)]"
            >
              {/* Domain Header */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e2ddd3] bg-[#eef2f6]/70 px-5 py-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold tracking-tight text-[#0f2c4d]">
                    {group.id}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5a6577]">{group.description}</p>
                </div>
                <span className="rounded bg-white/85 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#475569] ring-1 ring-[#e2ddd3]">
                  {group.items.length} {group.items.length === 1 ? "skill" : "skills"}
                </span>
              </div>

              {/* Skills Grid inside Domain */}
              <div className="grid gap-3 p-4 md:grid-cols-2">
                {group.items.map((entry) => {
                  const hasWorkExp = entry.sources.some((s) => s.type === "experience");
                  return (
                    <div
                      key={entry.name}
                      className="flex flex-col justify-between rounded-lg border border-[#ebe7de] bg-[#faf9f6]/65 p-3.5 transition-colors hover:border-[#0f2c4d]/30 hover:bg-white"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[15px] font-semibold tracking-tight text-[#0f2c4d]">
                          {entry.name}
                        </h3>
                        {hasWorkExp ? (
                          <span className="shrink-0 rounded border border-[#e6d5b8] bg-[#fdf8ef] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#8c5e25]">
                            Work Exp
                          </span>
                        ) : entry.sources.length > 1 ? (
                          <span className="shrink-0 rounded bg-[#eef2f6] px-2 py-0.5 font-mono text-[10px] font-medium text-[#475569]">
                            {entry.sources.length} modules
                          </span>
                        ) : null}
                      </div>

                      <ul className="mt-2.5 space-y-1">
                        {entry.sources.map((src) => (
                          <li key={`${entry.name}-${src.href}`}>
                            <Link
                              href={src.href}
                              className="group flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-[#eef2f6]/75"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${
                                    src.type === "experience"
                                      ? "border border-[#e6d5b8] bg-[#fdf8ef] text-[#8c5e25]"
                                      : "border border-[#e2ddd3] bg-white text-[#5a6577]"
                                  }`}
                                >
                                  {src.type === "experience" ? "Role" : "Mod"}
                                </span>
                                <span className="truncate font-medium text-[#1e293b] group-hover:text-[#0f2c4d]">
                                  {src.label}
                                </span>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <span className="hidden font-mono text-[10px] text-[#64748b] sm:inline">
                                  {formatSublabel(src.sublabel)}
                                </span>
                                <span className="text-[#64748b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f2c4d]">
                                  →
                                </span>
                              </div>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
