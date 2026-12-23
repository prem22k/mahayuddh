"use client";

import React from "react";
import { InlineText } from "@/components/notebook/RichText";

/** The steps of a pattern that never change. */
export function SameSteps({ steps }: { steps: string[] }) {
  return (
    <ol className="flex list-decimal flex-col gap-2 pl-5 text-base leading-[26px] text-text-primary marker:font-semibold marker:text-pattern">
      {steps.map((s, i) => (
        <li key={i} className="pl-1">
          <InlineText text={s} />
        </li>
      ))}
    </ol>
  );
}

/** A pattern: what stays the same, then the choices filled in for several questions. */
export function Recipe({ same, decide, rows }: { same: string[]; decide: string[]; rows: { question: string; picks: string[] }[] }) {
  return (
    <div className="flex flex-col gap-7">
      <div>
        <h3 className="mb-2.5 text-base font-semibold leading-6 text-text-primary">The same every time</h3>
        <SameSteps steps={same} />
      </div>
      <div>
        <h3 className="mb-2.5 text-base font-semibold leading-6 text-text-primary">What you decide</h3>
        {/* On phones each question becomes a block, with the choice's name beside its answer. */}
        <table className="w-full text-left text-[15px] leading-6 max-md:block">
          <thead className="max-md:hidden">
            <tr className="border-b border-hairline-strong">
              <th scope="col" className="w-[30%] py-2 pr-5 text-sm font-semibold text-text-secondary">
                Question
              </th>
              {decide.map((d) => (
                <th key={d} scope="col" className="py-2 pr-5 text-sm font-semibold text-text-secondary last:pr-0">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-md:block">
            {rows.map((r) => (
              <tr key={r.question} className="border-b border-hairline align-top max-md:block max-md:py-3.5">
                <th scope="row" className="py-3 pr-5 font-semibold text-text-primary max-md:block max-md:py-0 max-md:pr-0">
                  <InlineText text={r.question} />
                </th>
                {r.picks.map((p, i) => (
                  <td key={decide[i]} className="py-3 pr-5 text-text-primary last:pr-0 max-md:mt-1.5 max-md:block max-md:py-0 max-md:pr-0">
                    <span className="font-semibold text-text-secondary md:hidden">{decide[i]}: </span>
                    <InlineText text={p} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
