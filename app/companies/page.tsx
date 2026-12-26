import type { Metadata } from "next";
import Link from "next/link";
import { CompanyLogo } from "@/components/companies/CompanyLogo";
import { ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import { codingLine, COMPANIES } from "@/content/companies";

export const metadata: Metadata = {
  title: "Company tests | Mahayuddh",
  description: "What each hiring test looks like, and what to practise for it.",
};

const GROUPS = [
  ["mass", "Hire in big numbers"],
  ["product", "Product companies"],
] as const;

const cols = "lg:grid-cols-[132px_minmax(0,1fr)_300px_72px]";

export default function CompaniesPage() {
  return (
    <div className={`mx-auto max-w-[1040px] ${sheetCls} ${sheetPad}`}>
      {/* The top bar already says it from md up. */}
      <h1 className="mb-2 font-display text-[28px] font-semibold leading-[34px] text-text-primary md:sr-only">Company tests</h1>
      <p className="text-[15px] leading-6 text-text-secondary">What each hiring test looks like, and what to practise for it.</p>
      {GROUPS.map(([group, title]) => (
        <section key={group} aria-labelledby={`${group}-h`} className="mt-8">
          <h2 id={`${group}-h`} className="mb-2 text-base font-semibold leading-6 text-text-primary">
            {title}
          </h2>
          <ul className={ruled}>
            {COMPANIES.filter((c) => c.group === group).map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/companies/${c.slug}`}
                  className={`group flex flex-col items-start gap-y-1 py-4 lg:grid lg:min-h-16 lg:items-center lg:gap-x-6 lg:py-2.5 ${cols}`}
                >
                  <CompanyLogo slug={c.slug} name={c.name} />
                  <span className="mt-1.5 text-base font-semibold leading-6 text-text-primary group-hover:text-pattern lg:mt-0">{c.test}</span>
                  <span className="text-[13px] leading-5 text-text-secondary tnum">
                    Coding: {codingLine(c)}
                  </span>
                  <span className="hidden text-right text-[13px] leading-5 text-text-secondary tnum lg:block">{c.rounds.length} rounds</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-8 text-[13px] leading-5 text-text-secondary">The logos belong to the companies. None of them runs or approves this page.</p>
    </div>
  );
}
