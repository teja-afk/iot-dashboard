"use client";

import { useState, useTransition } from "react";
import { Monitor, CheckCircle, AlertCircle } from "lucide-react";
import { StationList } from "@/components/dashboard/station-list";
import { GlobalStationSearch } from "@/components/common/global-station-search";
import type { StationRecord } from "@/types";
import { fetchDashboardStationPage } from "@/lib/station-actions";

type StationPage = {
  stations: StationRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

const ROWS_PER_PAGE_OPTIONS = [25, 50, 100] as const;

interface DashboardPageProps {
  totalCount: number;
  onlineCount: number;
  offlineCount: number;
  initialStationPage: StationPage;
}

export function DashboardClient({ totalCount, onlineCount, offlineCount, initialStationPage }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<"total" | "online" | "offline">("total");
  const [stationPage, setStationPage] = useState(initialStationPage);
  const [pageSize, setPageSize] = useState(initialStationPage.pageSize || 25);
  const [isPending, startTransition] = useTransition();

  const stats = [
    { key: "total" as const, icon: Monitor, label: "Total Stations", value: totalCount, bg: "bg-[#16806c]", iconColor: "text-white" },
    { key: "online" as const, icon: CheckCircle, label: "Stations Online", value: onlineCount, bg: "bg-emerald-600", iconColor: "text-white" },
    { key: "offline" as const, icon: AlertCircle, label: "Stations Offline", value: offlineCount, bg: "bg-rose-600", iconColor: "text-white" },
  ];

  const titles = {
    total: "All Stations",
    online: "Stations Online",
    offline: "Stations Offline",
  };

  const firstItem = stationPage.total === 0 ? 0 : (stationPage.page - 1) * stationPage.pageSize + 1;
  const lastItem = Math.min(stationPage.page * stationPage.pageSize, stationPage.total);
  const visiblePages = getVisiblePages(stationPage.page, stationPage.totalPages);

  function loadStations(status: "total" | "online" | "offline", page: number, size: number) {
    startTransition(async () => {
      const result = await fetchDashboardStationPage(page, status === "total" ? "all" : status, size);
      setStationPage(result);
      setPageSize(result.pageSize);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-2 sm:gap-3">
        <GlobalStationSearch />
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map((stat) => (
          <button
            key={stat.key}
            onClick={() => {
              setActiveTab(stat.key);
              loadStations(stat.key, 1, pageSize);
            }}
            className={`flex items-center gap-2 rounded-lg border p-2 text-left transition-all sm:gap-3 sm:p-3 ${
              activeTab === stat.key
                ? "border-[#16806c] shadow-lg ring-2 ring-[#16806c]/20"
                : "border-[#dce9e5] hover:border-[#16806c]/50 hover:shadow-sm"
            }`}
            aria-pressed={activeTab === stat.key}
          >
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-10 sm:rounded-xl ${stat.bg} ${stat.iconColor}`}>
              <stat.icon className="size-4 sm:size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-medium text-slate-500 sm:text-xs">{stat.label}</p>
              <p className="text-lg font-semibold tracking-tight text-[#17352f] sm:text-2xl">{stat.value.toLocaleString("en-IN")}</p>
            </div>
          </button>
        ))}
      </div>

      <StationList
        title={titles[activeTab]}
        stations={stationPage.stations}
        total={stationPage.total}
        isPending={isPending}
      />

      {/* Pagination fixed at the bottom of the page */}
      <div className="sticky bottom-0 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between border-t border-[#dce9e5] bg-white/90 backdrop-blur px-3 py-2 sm:px-4 sm:py-2.5 shadow-sm">
        <div className="grid w-full gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          {/* Left: Rows per page */}
          <div className="flex items-center gap-2 sm:order-1">
            <label className="text-[10px] sm:text-xs text-slate-500">Rows per page</label>
            <select
              value={pageSize}
              onChange={(e) => {
                const size = Number(e.target.value) as (typeof ROWS_PER_PAGE_OPTIONS)[number];
                if (!ROWS_PER_PAGE_OPTIONS.includes(size)) return;
                loadStations(activeTab, 1, size);
              }}
              className="rounded-md border border-[#dce9e5] bg-white px-2 py-1 text-[10px] sm:text-xs font-medium focus-visible:ring-2 focus-visible:ring-[#16806c] outline-none"
            >
              {ROWS_PER_PAGE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          {/* Center: Showing x-y of z */}
          <div className="text-center sm:order-2">
            <p className="text-[10px] sm:text-xs text-slate-500">
              Showing <span className="font-medium text-[#31534b]">{firstItem.toLocaleString("en-IN")}–{lastItem.toLocaleString("en-IN")}</span> of <span className="font-medium text-[#31534b]">{stationPage.total.toLocaleString("en-IN")}</span>
            </p>
          </div>

          {/* Right: page navigation */}
          <nav aria-label="Station pagination" className="flex items-center gap-1 sm:order-3 justify-end">
            <button
              type="button"
              onClick={() => loadStations(activeTab, 1, pageSize)}
              disabled={stationPage.page <= 1 || isPending}
              className="rounded-md border border-[#dce9e5] px-2 py-1 text-[10px] sm:text-xs font-medium text-[#31534b] hover:bg-[#f5faf8] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="First page"
            >
              |&lt;
            </button>
            <button
              type="button"
              onClick={() => loadStations(activeTab, stationPage.page - 1, pageSize)}
              disabled={stationPage.page <= 1 || isPending}
              className="rounded-md border border-[#dce9e5] px-2 py-1 text-[10px] sm:text-xs font-medium text-[#31534b] hover:bg-[#f5faf8] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              &lt;
            </button>
            {visiblePages.map((page, index) => {
              if (typeof page !== "number") {
                return (
                  <span key={`ellipsis-${index}`} className="px-1.5 text-[10px] sm:text-xs text-slate-500">
                    …
                  </span>
                );
              }
              const isActive = page === stationPage.page;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => loadStations(activeTab, page, pageSize)}
                  disabled={isPending}
                  className={`rounded-md border border-[#dce9e5] px-2 py-1 text-[10px] sm:text-xs font-medium ${
                    isActive
                      ? "bg-[#16806c] text-white border-[#16806c]"
                      : "text-[#31534b] hover:bg-[#f5faf8]"
                  }`}
                >
                  {page}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => loadStations(activeTab, stationPage.page + 1, pageSize)}
              disabled={stationPage.page >= stationPage.totalPages || isPending}
              className="rounded-md border border-[#dce9e5] px-2 py-1 text-[10px] sm:text-xs font-medium text-[#31534b] hover:bg-[#f5faf8] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              &gt;
            </button>
            <button
              type="button"
              onClick={() => loadStations(activeTab, stationPage.totalPages, pageSize)}
              disabled={stationPage.page >= stationPage.totalPages || isPending}
              className="rounded-md border border-[#dce9e5] px-2 py-1 text-[10px] sm:text-xs font-medium text-[#31534b] hover:bg-[#f5faf8] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Last page"
            >
              &gt;|
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

function getVisiblePages(currentPage: number, totalPages: number): (number | string)[] {
  const maxVisible = 5;
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  const pages: (number | string)[] = [];
  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push("...");
  }
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages) {
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
  }
  return pages;
}