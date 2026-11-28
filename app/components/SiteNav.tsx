"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { semesters, experiences } from "../data";

export default function SiteNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (prefix: string) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`);

  const linkClass = (active: boolean) =>
    `rounded-md px-3 py-1.5 text-[13.5px] font-medium transition-colors ${active
      ? "bg-[#e7ecf2] text-[#0f2c4d]"
      : "text-[#475569] hover:bg-[#ece9e1] hover:text-[#0f2c4d]"
    }`;

  return (
    <header className="sticky top-0 z-50 border-t-[3px] border-t-[#0f2c4d] border-b border-b-[#e2ddd3] bg-[#f6f4ef]/95 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="font-serif text-lg font-semibold tracking-tight text-[#0f2c4d] transition-colors hover:text-[#1d4e89]"
        >
          Haren Raj
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-1 md:flex">
          <Link href="/#about" className={linkClass(false)}>
            About
          </Link>

          <div className="group relative">
            <Link
              href="/experience"
              className={`${linkClass(isActive("/experience"))} inline-flex items-center gap-1`}
            >
              Experience
              <span className="text-[10px] text-[#64748b]">▾</span>
            </Link>
            <div className="invisible absolute left-0 top-full z-50 w-80 pt-2 opacity-0 transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="rounded-lg border border-[#e2ddd3] bg-white p-1.5 shadow-lg shadow-[#0f2c4d]/8">
                {experiences.map((e) => {
                  const activeItem = pathname === `/experience/${e.slug}`;
                  return (
                    <Link
                      key={e.slug}
                      href={`/experience/${e.slug}`}
                      className={`flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm transition-colors ${activeItem
                        ? "bg-[#eef2f7] font-medium text-[#0f2c4d]"
                        : "text-[#475569] hover:bg-[#f6f4ef] hover:text-[#0f2c4d]"
                        }`}
                    >
                      <span className="truncate">{e.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-[#64748b]">{e.tag}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="group relative">
            <Link
              href="/coursework"
              className={`${linkClass(isActive("/coursework"))} inline-flex items-center gap-1`}
            >
              Modules
              <span className="text-[10px] text-[#64748b]">▾</span>
            </Link>
            <div className="invisible absolute right-0 top-full z-50 w-[23rem] pt-2 opacity-0 transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="max-h-[70vh] overflow-y-auto rounded-lg border border-[#e2ddd3] bg-white p-4 shadow-lg shadow-[#0f2c4d]/8">
                {semesters.map((s) => (
                  <div key={s.label} className="mb-3 last:mb-0">
                    <p className="mb-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#64748b]">
                      {s.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {s.courses.map((course) => {
                        const activeCourse = pathname === `/coursework/${course.code}`;
                        return (
                          <Link
                            key={course.code}
                            href={`/coursework/${course.code}`}
                            className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors ${activeCourse
                              ? "border-[#0f2c4d] bg-[#0f2c4d] text-white"
                              : "border-[#e2ddd3] text-[#475569] hover:border-[#0f2c4d] hover:bg-[#0f2c4d] hover:text-white"
                              }`}
                          >
                            {course.code}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Link
            href="/extracurriculars"
            className={linkClass(isActive("/extracurriculars") || isActive("/case-competitions"))}
          >
            Extracurriculars
          </Link>

          <Link href="/projects" className={linkClass(isActive("/projects"))}>
            Projects
          </Link>

          <Link href="/skills" className={linkClass(isActive("/skills"))}>
            Skills
          </Link>

          <Link
            href="/#footer"
            className="ml-2 rounded-md bg-[#0f2c4d] px-3.5 py-1.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1a3f6b]"
          >
            Contact
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="rounded-md border border-[#d6d0c4] bg-white px-3 py-1 text-xs font-medium text-[#0f2c4d] md:hidden"
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e2ddd3] bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/#about"
              onClick={() => setMobileOpen(false)}
              className={linkClass(false)}
            >
              About
            </Link>
            <Link
              href="/experience"
              onClick={() => setMobileOpen(false)}
              className={linkClass(isActive("/experience"))}
            >
              Experience
            </Link>
            <Link
              href="/coursework"
              onClick={() => setMobileOpen(false)}
              className={linkClass(isActive("/coursework"))}
            >
              Modules
            </Link>
            <Link
              href="/extracurriculars"
              onClick={() => setMobileOpen(false)}
              className={linkClass(isActive("/extracurriculars") || isActive("/case-competitions"))}
            >
              Extracurriculars
            </Link>
            <Link
              href="/projects"
              onClick={() => setMobileOpen(false)}
              className={linkClass(isActive("/projects"))}
            >
              Projects
            </Link>
            <Link
              href="/skills"
              onClick={() => setMobileOpen(false)}
              className={linkClass(isActive("/skills"))}
            >
              Skills
            </Link>
            <Link
              href="/#footer"
              onClick={() => setMobileOpen(false)}
              className={linkClass(false)}
            >
              Contact
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
