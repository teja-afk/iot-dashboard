"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Cable,
  Database,
  FileChartColumn,
  Fuel,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageShell } from "@/components/layout/page-shell";
import type { OverviewItem } from "@/types";

const statusStyles: Record<OverviewItem["statusTone"], string> = {
  good: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  critical: "bg-rose-50 text-rose-700",
  info: "bg-sky-50 text-sky-700",
};

const iconMap = { tank: Database, dispenser: Fuel, nozzle: Cable };

export function AssetList({
  title,
  // description,
  searchPlaceholder,
  items,
  reportsHref,
  statusSummaryLabel = "healthy",
  columns = 3,
  singleColumnMobile = false,
  pulsingIds,
}: {
  title: string;
  // description: string;
  searchPlaceholder: string;
  items: OverviewItem[];
  reportsHref: string;
  statusSummaryLabel?: string;
  columns?: 3 | 4;
  singleColumnMobile?: boolean;
  pulsingIds?: Set<string>;
}) {
  const [query, setQuery] = useState("");
  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return items;
    return items.filter((item) =>
      `${item.id} ${item.name} ${item.subtitle ?? ""} ${item.status} ${item.metrics.map((metric) => metric.value).join(" ")}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [items, query]);

  return (
    <PageShell>
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#17352f] sm:text-2xl">
            {title}
          </h1>
          {/* <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{description}</p> */}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={reportsHref}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#cde4dd] bg-white px-2.5 text-xs font-medium text-[#16806c] transition-colors hover:bg-[#e8f6f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16806c] sm:h-9 sm:px-3 sm:text-sm"
          >
            <FileChartColumn aria-hidden="true" className="size-4" /> Reports
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
          <Badge className="border-[#cde4dd] bg-white px-2 py-1 text-xs text-[#16806c] sm:px-3 sm:py-1.5">
            <span className="size-2 rounded-full bg-emerald-500" />
            {items.length} assets ·{" "}
            {items.filter((item) => item.statusTone === "good").length}{" "}
            {statusSummaryLabel}
          </Badge>
        </div>
      </header>

      <div className="relative max-w-md">
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-8 bg-white pl-9 sm:h-9"
        />
      </div>

      {visibleItems.length > 0 ? (
        <section
          aria-label={`${title} list`}
          className={`grid gap-2 sm:gap-3 ${singleColumnMobile ? "grid-cols-1" : "grid-cols-2"} lg:grid-cols-3 xl:grid-cols-4`}
        >
          {visibleItems.map((item) => {
            const Icon = item.icon ? iconMap[item.icon] : undefined;
            return (
              <Link
                key={item.id}
                href={item.href}
                className="group block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16806c]"
              >
                <Card className={`h-full gap-2 border-[#dce9e5] py-2 transition-shadow group-hover:shadow-md ${pulsingIds?.has(item.id) ? "ring-2 ring-emerald-400 animate-pulse" : ""}`}>
                  <CardHeader className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 px-3 py-2">
                    {Icon ? (
                      <span className="row-span-2 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#e8f6f1] text-[#16806c]">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                    ) : null}
                    <div className="min-w-0">
                      <CardTitle className="truncate text-sm text-[#17352f]">
                        {item.name}
                      </CardTitle>
                      {item.subtitle ? (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {item.subtitle}
                        </p>
                      ) : null}
                      {!item.subtitle && item.id !== item.name && (
                        <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                          {item.id}
                        </p>
                      )}
                    </div>
                    <Badge
                      className={`${statusStyles[item.statusTone]} text-[10px]`}
                    >
                      {item.status}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    {item.visual ? (
                      <div className="mb-2">{item.visual}</div>
                    ) : item.progress !== undefined ? (
                      <div className="mb-2">
                        <div className="mb-2 flex justify-between text-xs text-slate-500">
                          <span>{item.progressLabel ?? "Capacity"}</span>
                          <span className="font-semibold text-[#17352f]">
                            {item.progress}%
                          </span>
                        </div>
                        <div
                          className="h-2 overflow-hidden rounded-full bg-slate-100"
                          role="progressbar"
                          aria-label={item.progressLabel ?? "Capacity"}
                          aria-valuenow={item.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="h-full rounded-full bg-[#16806c]"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    ) : null}
                    <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
                      {item.metrics.map((metric) => (
                        <div key={metric.label} className="min-w-0">
                          <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                            {metric.label}
                          </dt>
                          <dd className="mt-0.5 truncate text-xs font-medium text-[#17352f]">
                            {metric.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                  <CardFooter className="mt-auto justify-between border-[#edf3f0] px-3 pt-2 text-[10px] text-slate-500 sm:text-xs">
                    <span className="min-w-0 truncate">{item.footer}</span>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-[#c8ddd7] bg-white p-8 text-center text-sm text-slate-500">
          No Dispenser Serial matches “{query}”. Try another Serial No.
        </div>
      )}
    </PageShell>
  );
}

export function DetailCard({ title, value }: { title: string; value: string }) {
  return (
    <Card className="gap-0 border-[#dce9e5] py-0">
      <CardHeader className="border-b border-[#edf3f0] py-2">
        <CardTitle className="text-sm text-[#17352f]">{title}</CardTitle>
      </CardHeader>
      <CardContent className="py-3">
        <p className="text-sm text-slate-500">{value}</p>
      </CardContent>
    </Card>
  );
}
