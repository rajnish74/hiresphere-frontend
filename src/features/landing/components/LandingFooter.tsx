import React from "react";

import { Link } from "react-router-dom";

import { HireSphereLogo } from "@/components/common/HireSphereLogo";

const COLUMNS: { title: string; links: { to: string; label: string }[] }[] = [
  {
    title: "For candidates",
    links: [
      { to: "/jobs", label: "Find jobs" },
      { to: "/companies", label: "Browse companies" },
      { to: "/register", label: "Create your profile" },
    ],
  },
  {
    title: "For employers",
    links: [
      { to: "/register?role=recruiter", label: "Post a job" },
      { to: "/login", label: "Employer sign in" },
    ],
  },
  {
    title: "HireSphere",
    links: [
      { to: "/about", label: "About us" },
      { to: "/why-hiresphere", label: "Why HireSphere" },
    ],
  },
];

// Privacy / Terms links are intentionally absent until those pages exist:
// dead "#" links in a footer read as an unfinished product.

export const LandingFooter: React.FC = () => (
  <footer className="border-t border-slate-800 bg-slate-900 pb-10 pt-16 text-white">
    <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          <HireSphereLogo size="md" theme="dark" />
          <p className="max-w-sm text-xs font-normal leading-relaxed text-slate-400">
            HireSphere connects software engineers directly with verified
            employers. Salaries are shown upfront and every application has a
            visible status.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <nav
            key={col.title}
            aria-label={col.title}
            className="space-y-3 text-xs"
          >
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-white">
              {col.title}
            </h2>
            <ul className="flex flex-col gap-2 text-slate-400">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} HireSphere. All rights reserved.</p>
        <p>Built with Spring Boot &amp; React</p>
      </div>
    </div>
  </footer>
);
