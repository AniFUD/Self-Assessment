"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { PortalSidebar } from "@/components/layout/portal-sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { TRANSITION_FAST } from "@/lib/motion";
import { ReturnsHeader } from "./returns-header";
import { formatNaira } from "../fixtures/returns-filing-fixture";
import {
  RETURNS_LIST_FIXTURE,
  type TaxReturnRecord,
} from "../fixtures/returns-list-fixture";

export interface ReturnsListWorkspaceProps {
  initialReturns?: readonly TaxReturnRecord[];
}

export function ReturnsListWorkspace({
  initialReturns = RETURNS_LIST_FIXTURE,
}: ReturnsListWorkspaceProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [filingYear, setFilingYear] = React.useState("2026");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterYear, setFilterYear] = React.useState("");
  const [confirmedIds, setConfirmedIds] = React.useState<Record<string, boolean>>({});

  const availableYears = React.useMemo(
    () => Array.from(new Set(initialReturns.map((r) => r.year))),
    [initialReturns],
  );

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialReturns.filter((row) => {
      if (filterYear && row.year !== filterYear) return false;
      if (!q) return true;
      return (
        row.referenceId.toLowerCase().includes(q) ||
        row.year.includes(q) ||
        row.updatedDate.toLowerCase().includes(q)
      );
    });
  }, [initialReturns, searchQuery, filterYear]);

  return (
    <div data-ready="true" className="flex min-h-screen w-full bg-surface-canvas">
      <PortalSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-surface">
        <TopBar
          parentLabel="Assessments"
          parentHref="/returns"
          currentLabel="Assessment list"
          hideBrandOnDesktop
        />

        <main className="flex flex-1 flex-col">
          <ReturnsHeader
            year={filingYear}
            onYearChange={setFilingYear}
            summaryLabel="Statutory Total"
            summaryKobo={0}
            backHref="/returns"
          />

          <section aria-label="My Tax Returns" className="flex flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle py-2 pl-6 pr-4">
              <h2 className="text-[16px] font-medium leading-6 text-neutral-600">
                My Tax Returns
              </h2>

              <Link
                href={`/returns/file?year=${encodeURIComponent(filingYear)}`}
                className="inline-flex h-7 items-center justify-center gap-1 rounded-[4px] bg-brand-800 pl-2 pr-2.5 text-[14px] font-medium uppercase leading-none text-white transition-colors hover:bg-brand-900"
              >
                <Image
                  src="/assets/figma/7b88b852d5b57520.svg"
                  alt=""
                  aria-hidden="true"
                  width={14}
                  height={14}
                  unoptimized
                  className="h-[14px] w-[14px] shrink-0"
                />
                <span>FILE RETURNS</span>
              </Link>
            </div>

            <div className="flex flex-1 flex-col justify-between pt-4">
              <div className="flex flex-col gap-4">
                {/* Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pl-6 pr-4">
                  <div className="relative flex h-8 w-full max-w-[280px] items-center rounded-[4px] border border-border-subtle bg-surface px-2">
                    <Image
                      src="/assets/figma/8f5f423c1b86d771.svg"
                      alt=""
                      aria-hidden="true"
                      width={12}
                      height={12}
                      unoptimized
                      className="mr-1.5 h-3 w-3 shrink-0"
                    />
                    <label htmlFor="returns-search" className="sr-only">
                      Search returns
                    </label>
                    <input
                      id="returns-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-full bg-transparent text-[12px] leading-none text-neutral-900 placeholder:text-neutral-600 focus:outline-none"
                    />
                  </div>

                  <div className="relative flex h-8 w-[132px] items-center rounded-[4px] border border-border-subtle bg-surface px-2">
                    <label htmlFor="returns-filter-year" className="sr-only">
                      Filter year
                    </label>
                    <select
                      id="returns-filter-year"
                      value={filterYear}
                      onChange={(e) => setFilterYear(e.target.value)}
                      className="w-full cursor-pointer appearance-none bg-transparent pr-5 text-[12px] leading-none text-neutral-600 focus:outline-none"
                    >
                      <option value="">– Filter year –</option>
                      {availableYears.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    <Image
                      src="/assets/figma/b7741286f6828bbb.svg"
                      alt=""
                      aria-hidden="true"
                      width={12}
                      height={12}
                      unoptimized
                      className="pointer-events-none absolute right-2 h-3 w-3"
                    />
                  </div>
                </div>

                {/* Returns Table */}
                <div className="w-full overflow-x-auto pl-6 pr-4">
                  <table className="w-full min-w-[780px] border-collapse text-left">
                    <thead>
                      <tr className="h-10 border-b border-surface-muted bg-surface-canvas text-[12px] font-medium uppercase leading-none tracking-[-0.0084em] text-neutral-500">
                        <th scope="col" className="w-[96px] py-2 pl-3 pr-4 font-medium">
                          YEAR
                        </th>
                        <th scope="col" className="w-[240px] px-1 py-2 font-medium">
                          REF ID / CREATED DATE
                        </th>
                        <th scope="col" className="w-[160px] px-1 py-2 font-medium">
                          UPDATED DATE
                        </th>
                        <th scope="col" className="w-[200px] px-1 py-2 font-medium">
                          TOTAL INCOME (₦)
                        </th>
                        <th scope="col" className="w-[200px] px-1 py-2 font-medium">
                          TOTAL EXPENSES (₦)
                        </th>
                        <th scope="col" className="px-1 py-2 font-medium">
                          ACTION
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <AnimatePresence initial={false}>
                        {filtered.length === 0 ? (
                          <tr key="empty">
                            <td
                              colSpan={6}
                              className="py-10 text-center text-[14px] text-neutral-600"
                            >
                              No tax returns match your current filter.
                            </td>
                          </tr>
                        ) : (
                          filtered.map((row, idx) => {
                            const isConfirmed = Boolean(confirmedIds[row.id]);
                            return (
                              <motion.tr
                                key={row.id}
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ ...TRANSITION_FAST, delay: Math.min(idx * 0.025, 0.15) }}
                                className="h-[72px] border-b border-surface-muted bg-surface text-[14px] tracking-[-0.0084em] text-neutral-600 transition-colors hover:bg-surface-canvas/60"
                              >
                              <td className="py-2 pl-3 pr-6 align-middle">{row.year}</td>
                              <td className="px-1 py-2 align-middle">
                                <div className="flex flex-col gap-1.5 leading-none">
                                  <span className="font-medium text-neutral-600">
                                    {row.referenceId}
                                  </span>
                                  <span className="text-[12px] text-neutral-500">
                                    {row.createdDate} • {row.createdTime}
                                  </span>
                                </div>
                              </td>
                              <td className="px-1 py-2 align-middle">{row.updatedDate}</td>
                              <td className="px-1 py-2 align-middle tabular-nums">
                                {formatNaira(row.totalIncome)}
                              </td>
                              <td className="px-1 py-2 align-middle tabular-nums">
                                {formatNaira(row.totalExpenses)}
                              </td>
                              <td className="px-1 py-2 align-middle">
                                <div className="flex items-center gap-2 text-[12px] font-medium leading-none">
                                  <Link
                                    href={`/returns/file?year=${encodeURIComponent(row.year)}`}
                                    className="text-neutral-500 underline decoration-dotted underline-offset-2 hover:text-neutral-900"
                                  >
                                    View
                                  </Link>
                                  <span aria-hidden="true" className="text-border-strong">
                                    |
                                  </span>
                                  {isConfirmed ? (
                                    <span className="text-brand-900">Confirmed</span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmedIds((prev) => ({ ...prev, [row.id]: true }))
                                      }
                                      className="cursor-pointer text-brand-800 underline decoration-dotted underline-offset-2 hover:text-brand-900"
                                    >
                                      Confirm submission
                                    </button>
                                  )}
                                </div>
                              </td>
                              </motion.tr>
                            );
                          })
                        )}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              </div>

              <footer className="mt-4 flex w-full shrink-0 items-center justify-center border-t border-border-subtle bg-surface px-4 py-4">
                <p className="text-[14px] font-normal leading-5 text-neutral-600">
                  © eTax 2025. All rights reserved.
                </p>
              </footer>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
