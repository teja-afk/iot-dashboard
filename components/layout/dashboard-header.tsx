"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { Clock } from "@/components/ui/clock";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

type BreadcrumbEntry = { label: string; href?: string };

const sectionLabels: Record<string, string> = {
  tank: "Tanks",
  tanks: "Tanks",
  dispensers: "Dispensers",
  nozzles: "Nozzles",
  stations: "Stations",
};

function formatSegment(segment: string) {
  if (segment === "reports") return "Reports";
  return decodeURIComponent(segment);
}

function getBreadcrumbs(pathname: string): BreadcrumbEntry[] {
  if (pathname === "/") return [{ label: "Station Overview" }];

  const segments = pathname.split("/").filter(Boolean);
  const section = segments[0];
  const sectionLabel = sectionLabels[section];
  if (!sectionLabel) return [{ label: "Station Overview", href: "/" }];

  const canonicalSectionPath = section === "tank" ? "/tanks" : `/${section}`;
  const entries: BreadcrumbEntry[] = [
    { label: sectionLabel, href: canonicalSectionPath },
  ];

  if (segments.length > 1) {
    const detail = segments.slice(1).map(formatSegment).join(" / ");
    entries.push({ label: detail });
  }

  return entries;
}

export function DashboardBreadcrumb() {
  const pathname = usePathname();

  // Only show breadcrumb on dispenser sub-pages (e.g. /dispensers/T2628482,
  // /dispensers/reports), not on the bare dispensers list page.
  if (!pathname.startsWith("/dispensers/")) return null;

  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <Breadcrumb className="min-w-0 flex-1 px-3 py-1.5 pb-3 sm:px-4 sm:pb-4">
      <BreadcrumbList className="flex-nowrap overflow-hidden text-xs sm:text-sm">
        {breadcrumbs.map((entry, index) => (
          <Fragment key={`${entry.label}-${index}`}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem className="min-w-0">
              {entry.href ? (
                <BreadcrumbLink render={<Link href={entry.href} />} className="truncate">
                  {entry.label}
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="truncate">{entry.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function DashboardHeader({
  currentStation,
}: {
  currentStation?: { id: string; name: string; retailOutletId: string };
}) {
  return (
    <header className="shrink-0 border-b border-[#dce9e5] bg-white/90">
      <div className="flex min-h-10 items-center justify-between gap-2 px-3 py-1.5 sm:gap-3 sm:px-4">
        {currentStation ? (
          <div className="min-w-0 flex items-center gap-1.5 rounded-md border border-[#b7d9cf] bg-[#e8f6f1] px-2 py-1 sm:max-w-64">
            <span className="truncate text-sm font-semibold text-[#12594e]">
              {currentStation.name}
            </span>
            <span className="hidden shrink-0 font-mono text-[10px] font-medium text-[#397866] lg:inline">
              {currentStation.retailOutletId}
            </span>
          </div>
        ) : null}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="inline-flex shrink-0 items-center font-mono text-xs font-semibold tabular-nums text-black sm:text-sm">
            <Clock />
          </div>
        </div>
      </div>
    </header>
  );
}
