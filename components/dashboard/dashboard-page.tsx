"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  AlertTriangle,
  Building2,
  Cable,
  Calendar,
  CheckCircle2,
  Fuel,
  LayoutDashboard,
  RefreshCw,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { StationAnalytics, DateRangePreset } from "@/types";
import { refreshStationAnalytics } from "@/lib/station-actions";
import {
  DispensersChart,
  TankCompositionChart,
  StationActivityChart,
  TransactionsChart,
  VolumeChart,
  HourlyActivityChart,
  SalesChart,
  NozzlesChart,
} from "@/components/dashboard/charts";
import { DateRangeFilter } from "@/components/dashboard/date-range-filter";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StatCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-xl border border-[#dce9e5] bg-white p-2.5 shadow-[0_12px_40px_-28px_rgba(23,53,47,0.35)] sm:p-3">
      <div className="flex items-center justify-between">
        <span className="flex size-7 items-center justify-center rounded-lg bg-[#e8f6f1] text-[#16806c] [&>svg]:size-4">
          {icon}
        </span>
        <span className="text-[10px] text-[#2bb673]">Live</span>
      </div>
      <p className="mt-2 text-[10px] text-slate-500 sm:text-xs">{label}</p>
      <p className="mt-0.5 text-lg font-semibold tracking-tight text-[#17352f] sm:text-xl">{value}</p>
      <p className="mt-0.5 truncate text-[10px] text-slate-400">{detail}</p>
    </div>
  );
}

export function ComparisonCard({ comparison }: { comparison: StationAnalytics["comparison"] }) {
  if (!comparison) return null;
  const items = [
    { label: "Transactions", value: comparison.current.transactions.toLocaleString(), change: comparison.change.transactions },
    { label: "Volume (L)", value: comparison.current.volume.toLocaleString(), change: comparison.change.volume },
    { label: "Sales (₹)", value: comparison.current.amount.toLocaleString(), change: comparison.change.amount },
    { label: "Avg Txn (₹)", value: comparison.current.averageTransaction.toLocaleString(undefined, { maximumFractionDigits: 2 }), change: comparison.change.averageTransaction },
  ];
  return (
    <Card className="border-[#dce9e5] py-2">
      <CardHeader>
        <CardTitle className="text-sm text-[#17352f]">Period comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {items.map((item) => {
            const up = item.change.startsWith("+");
            const down = item.change.startsWith("-");
            return (
              <div key={item.label} className="rounded-lg border border-[#edf3f0] p-2">
                <p className="text-[10px] text-slate-500">{item.label}</p>
                <p className="mt-0.5 text-sm font-semibold text-[#17352f] sm:text-base">{item.value}</p>
                <div className="mt-1 flex items-center gap-1 text-xs">
                  {up && <TrendingUp className="size-3.5 text-emerald-600" />}
                  {down && <TrendingDown className="size-3.5 text-rose-600" />}
                  {!up && !down && <span className="size-3.5" />}
                  <span className={up ? "text-emerald-600" : down ? "text-rose-600" : "text-slate-500"}>
                    {item.change}
                  </span>
                  <span className="text-slate-400">vs previous period</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function AlertsList({ alerts }: { alerts: StationAnalytics["alerts"] }) {
  return (
    <div className="rounded-xl border border-[#dce9e5] bg-[#17352f] p-3 text-white shadow-[0_12px_40px_-28px_rgba(23,53,47,0.5)]">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8dd9c7]">
        Attention needed
      </p>
      <h2 className="mt-1.5 text-lg font-semibold">
        {alerts.length} equipment {alerts.length === 1 ? "alert" : "alerts"}
      </h2>
      {alerts.length > 0 ? (
        <ul className="mt-2 space-y-1 text-xs leading-5 text-[#b9d5ce] sm:text-sm">
          {alerts.slice(0, 5).map((alert) => (
            <li key={`${alert.equipment}-${alert.id}`}>
              <span className="font-semibold text-white">{alert.equipment} {alert.id}</span>{": "}
              {alert.issue}
            </li>
          ))}
          {alerts.length > 5 && <li>And {alerts.length - 5} more</li>}
        </ul>
      ) : (
        <p className="mt-2 text-sm leading-6 text-[#b9d5ce]">
          No active station or equipment alerts.
        </p>
      )}
      <Link
        className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#8dd9c7] sm:text-sm"
        href="/nozzles"
      >
        Review tanks <ArrowUpRight className="size-4" />
      </Link>
    </div>
  );
}

export function RecentTransactions({
  transactions,
}: {
  transactions: Array<{
    dispenserSerial: string;
    nozzleNumber: string;
    amount: number | null;
    volume: number | null;
    datetime: string;
  }>;
}) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Recent transactions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-500 border-b border-slate-100">
                <th className="pb-2 pr-4 font-normal">Dispenser</th>
                <th className="pb-2 pr-4 font-normal">Nozzle</th>
                <th className="pb-2 pr-4 font-normal text-right">Amount</th>
                <th className="pb-2 pr-4 font-normal text-right">Volume (L)</th>
                <th className="pb-2 font-normal">Time</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td className="p-4 text-center text-slate-400" colSpan={5}>
                    No transactions in range
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                    <tr key={`${tx.dispenserSerial}-${tx.nozzleNumber}-${tx.datetime}`}>
                      <td className="py-1.5 pr-4">{tx.dispenserSerial}</td>
                      <td className="py-1.5 pr-4">{tx.nozzleNumber}</td>
                      <td className="py-1.5 pr-4 text-right">
                        {tx.amount === null ? "—" : tx.amount.toLocaleString()}
                      </td>
                      <td className="py-1.5 pr-4 text-right">
                        {tx.volume === null ? "—" : tx.volume.toLocaleString()}
                      </td>
                      <td className="py-1.5">{tx.datetime}</td>
                    </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage({
  analytics,
  outletId,
  range,
  start,
  end,
}: {
  analytics: StationAnalytics;
  outletId: string;
  range: string;
  start?: string;
  end?: string;
}) {
  const [analyticsData, setAnalyticsData] = useState<StationAnalytics>(analytics);
  const station = analyticsData.station;
  const { totals, daily, hourly, dispensers, tanks, health, activeDispensers, comparison, nozzleMetrics } = analyticsData;

  const [refreshIntervalSec, setRefreshIntervalSec] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (refreshIntervalSec > 0 && outletId) {
      intervalRef.current = setInterval(async () => {
        try {
          const fresh = await refreshStationAnalytics(outletId, range as DateRangePreset, start, end);
          if (fresh) setAnalyticsData(fresh);
        } catch {
          // swallow refresh errors; next tick will retry
        }
      }, refreshIntervalSec * 1000);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [refreshIntervalSec, outletId, range, start, end]);

  return (
    <PageShell>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-[#17352f] sm:text-2xl">
              {station.name}
            </h1>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              Station {station.id} · {station.stateOffice} {station.divisionalOffice}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-[#cde4dd] bg-white px-2.5 py-1 text-[10px] font-medium shadow-sm sm:text-xs">
              <span className={`size-2 rounded-full ${station.active ? "bg-[#2bb673]" : "bg-amber-500"}`} />
              <span className={station.active ? "text-[#16806c]" : "text-amber-700"}>
                {station.active ? "All systems operational" : "Attention required"}
              </span>
            </div>
            <DateRangeFilter />
            <div className="flex items-center gap-2 rounded-full border border-[#cde4dd] bg-white px-2.5 py-1 text-[10px] font-medium shadow-sm sm:text-xs">
              <label className="flex items-center gap-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={refreshIntervalSec > 0}
                  onChange={(e) => {
                    if (e.target.checked) setRefreshIntervalSec(30);
                    else setRefreshIntervalSec(0);
                  }}
                  className="size-3.5 rounded border-[#dce9e5] text-[#16806c] focus:ring-[#16806c]"
                />
                <span className="text-slate-500">Auto-refresh</span>
              </label>
              <select
                value={refreshIntervalSec}
                onChange={(e) => setRefreshIntervalSec(Number(e.target.value))}
                className="rounded-md border border-[#dce4dd] bg-white px-2 py-1 text-[10px] font-medium focus-visible:ring-2 focus-visible:ring-[#16806c] outline-none"
              >
                <option value={0}>Off</option>
                <option value={5}>5s</option>
                <option value={10}>10s</option>
                <option value={30}>30s</option>
                <option value={60}>60s</option>
              </select>
              {refreshIntervalSec > 0 && (
                <RefreshCw className="size-3.5 animate-spin text-[#16806c]" aria-hidden="true" />
              )}
            </div>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard
            icon={<Calendar />}
            label="Transactions"
            value={totals.transactions.toLocaleString()}
            detail={`in selected range`}
          />
          <StatCard
            icon={<Fuel />}
            label="Volume dispensed"
            value={totals.volume.toLocaleString()}
            detail="Litres"
          />
          <StatCard
            icon={<LayoutDashboard />}
            label="Total sales"
            value={`₹ ${totals.amount.toLocaleString()}`}
            detail={`Avg ₹${totals.averageTransaction.toLocaleString(undefined, { maximumFractionDigits: 2 })} per transaction`}
          />
          <StatCard
            icon={<Cable />}
            label="Active dispensers"
            value={`${activeDispensers} / ${dispensers.registered}`}
            detail="With activity in range"
          />
          <StatCard
            icon={<Building2 />}
            label="Reporting tanks"
            value={`${health.tanksReporting} / ${health.totalTanks}`}
            detail="With live telemetry"
          />
          <StatCard
            icon={health.percentage >= 90 ? (<CheckCircle2 />) : (<AlertTriangle />)}
            label="Tank health"
            value={`${health.percentage}%`}
            detail={`Tank telemetry coverage`}
          />
        </section>

        <ComparisonCard comparison={comparison} />

        <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
          <StationActivityChart daily={daily} />
          <VolumeChart daily={daily} />
          <SalesChart daily={daily} />
          {hourly && hourly.length > 0 ? (
            <HourlyActivityChart hourly={hourly} />
          ) : (
            <TransactionsChart daily={daily} />
          )}
        </section>

        <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
          <DispensersChart dispensers={analyticsData.dispenserMetrics} />
          {nozzleMetrics && nozzleMetrics.length > 0 ? (
            <NozzlesChart nozzles={nozzleMetrics} />
          ) : (
            <DispensersChart dispensers={analyticsData.dispenserMetrics} />
          )}
          <TankCompositionChart tanks={tanks} />
          <div className="flex flex-col h-full">
            <AlertsList alerts={analyticsData.alerts} />
          </div>
        </section>

        <section>
          <RecentTransactions transactions={analyticsData.recentTransactions} />
        </section>
    </PageShell>
  );
}