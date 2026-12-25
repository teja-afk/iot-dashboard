"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, AlertTriangle, Cpu, Plus, Edit3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFuelColor } from "@/lib/fuel-colors";
import { refreshDispenserNozzles } from "@/lib/station-actions";
import type {
  DispenserAsset,
  NozzleSummary,
  DispenserTransaction,
  NozzleErrorLog,
  NozzleCpuSpec,
  OutletId,
} from "@/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SetRateForm } from "@/components/set-rate/set-rate-form";
import { SetDensityForm } from "@/components/set-rate/set-density-form";

const NUMBER_LOCALE = "en-IN";

function formatNumber(value: number, unit = ""): string {
  return `${value.toLocaleString(NUMBER_LOCALE)}${unit}`;
}

function formatTotalizer(value: string, unit = ""): string {
  const parsed = Number(value.replace(/,/g, ""));
  if (!Number.isFinite(parsed))
    return value === "—" ? value : `${value}${unit}`;
  return `${parsed.toLocaleString(NUMBER_LOCALE, { maximumFractionDigits: 2 })}${unit}`;
}

type SheetAction = "rate" | "density";

const ONLINE_WINDOW_MS = 15 * 60 * 1000;

function isWithinOnlineWindow(
  datetime: string | undefined,
  now: number,
): boolean {
  if (!datetime) return false;
  const normalized = datetime.includes("T")
    ? datetime
    : datetime.replace(" ", "T");
  const timestamp = new Date(normalized).getTime();
  if (Number.isNaN(timestamp)) return false;
  return now - timestamp <= ONLINE_WINDOW_MS && timestamp <= now;
}

export default function DispenserDetailPage({
  dispenserId,
  outletId,
  dispenser,
  nozzles,
  activity,
  errorLogs,
  cpuSpecs,
}: {
  dispenserId: string;
  outletId?: OutletId;
  dispenser: DispenserAsset;
  nozzles: NozzleSummary[];
  activity: DispenserTransaction[];
  errorLogs: NozzleErrorLog[];
  cpuSpecs: NozzleCpuSpec[];
}) {
  if (!dispenser) return null;

  const [sheet, setSheet] = useState<{
    nozzle: NozzleSummary;
    type: SheetAction;
  } | null>(null);
  const [pulsingNozzleId, setPulsingNozzleId] = useState<string | null>(null);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevLatestRef = useRef<Record<string, string>>({});

  useEffect(() => {
    const initial: Record<string, string> = {};
    nozzles.forEach((n) => {
      if (n.latestTransaction?.datetime) initial[n.id] = n.latestTransaction.datetime;
    });
    prevLatestRef.current = initial;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const fresh = await refreshDispenserNozzles(dispenserId, outletId as string | undefined);
        if (!fresh) return;
        for (const n of fresh) {
          const prev = prevLatestRef.current[n.id];
          const curr = n.latestTransaction?.datetime;
          if (curr && prev && curr !== prev) {
            setPulsingNozzleId(n.id);
            if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
            pulseTimerRef.current = setTimeout(() => setPulsingNozzleId(null), 2000);
          }
          if (curr) prevLatestRef.current[n.id] = curr;
        }
      } catch {
        // ignore
      }
    }, 5000);
    return () => {
      clearInterval(interval);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, [dispenserId, outletId]);
  const isOnline = nozzles.some((nozzle) =>
    isWithinOnlineWindow(nozzle.latestTransaction?.datetime, Date.now()),
  );

  // Nozzle counts are 1/2/3/4/6/8 by dispenser configuration: keep a single
  // row up to 4 nozzles, then wrap the remainder onto the next row.
  const nozzleGridColumns = Math.min(Math.max(nozzles.length, 1), 4);
  const nozzleGridClass =
    nozzleGridColumns === 1
      ? "sm:grid-cols-1"
      : nozzleGridColumns === 2
        ? "sm:grid-cols-2"
        : nozzleGridColumns === 3
          ? "sm:grid-cols-3"
          : "sm:grid-cols-4";

  const nozzleItems = nozzles.map((nozzle) => {
    const latest = nozzle.latestTransaction;
    return {
      id: nozzle.id,
      name: `NZA ${nozzle.nozzleNumber}`,
      href: `/nozzles/${encodeURIComponent(nozzle.id)}`,
      statusTone: "info" as const,
      description: `DUA ${nozzle.dua}`,
      dispenserSerial: nozzle.dispenserSerial,
      nozzleNumber: nozzle.nozzleNumber,
      dua: nozzle.dua,
      metrics: [
        {
          label: "Volume",
          value:
            latest?.volume == null ? "—" : formatNumber(latest.volume, " L"),
        },
        {
          label: "Amount",
          value: latest?.amount == null ? "—" : formatNumber(latest.amount),
        },
        {
          label: "Unit Price",
          value:
            latest?.unitPrice == null ? "—" : formatNumber(latest.unitPrice, " Rs"),
        },
      ],
      product: nozzle.product,
      latestTransaction: nozzle.latestTransaction,
    };
  });

  const recentEvents = activity.slice(0, 8).map((transaction) => ({
    id: transaction.id,
    title: `Nozzle ${transaction.nozzleNumber} (DUA ${transaction.dua}) telemetry`,
    description: `Volume ${formatNumber(transaction.volume ?? 0, " L")} · amount ${formatNumber(transaction.amount ?? 0)} · receipt ${transaction.receiptNumber}`,
    time: transaction.datetime,
    kind: "info" as const,
    product: transaction.product,
  }));

  // Configuration from the dispensers collection, e.g. "2422", "1111".
  const configuration = dispenser.configuration ?? "—";

  return (
    <main className="min-h-[calc(100vh-2.75rem)] bg-[#f6f8f7] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6 pb-8 sm:pb-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-[#17352f]">
                {dispenser.serialNumber}
              </h1>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Configuration:{" "}
              <span className="font-medium text-[#17352f]">
                {configuration}
              </span>
              {cpuSpecs[0]?.softwareVersion ? (
                <>
                  {" · "}
                  Software:{" "}
                  <span className="font-medium text-[#17352f]">
                    {cpuSpecs[0].softwareVersion}
                  </span>
                </>
              ) : null}
            </p>
          </div>
          <Badge
            className={`ml-auto ${isOnline ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
          >
            {isOnline ? "Online" : "Offline"}
          </Badge>
        </div>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="gap-2 border-[#dce9e5] py-4">
            <CardContent className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Telemetry records
              </p>
              <p className="text-2xl font-semibold tracking-tight text-[#17352f]">
                {dispenser.transactionCount.toLocaleString(NUMBER_LOCALE)}
              </p>
            </CardContent>
          </Card>
          <Card className="gap-2 border-[#dce9e5] py-4">
            <CardContent className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Observed volume
              </p>
              <p className="text-2xl font-semibold tracking-tight text-[#17352f]">
                {formatNumber(dispenser.totalVolume, " L")}
              </p>
            </CardContent>
          </Card>
          <Card className="gap-2 border-[#dce9e5] py-4">
            <CardContent className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Observed amount
              </p>
              <p className="text-2xl font-semibold tracking-tight text-[#17352f]">
                {formatNumber(dispenser.totalAmount)}
              </p>
            </CardContent>
          </Card>
          <Card className="gap-2 border-[#dce9e5] py-4">
            <CardContent className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Observed nozzles
              </p>
              <p className="text-2xl font-semibold tracking-tight text-[#17352f]">
                {String(nozzles.length)}
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Observed nozzles in horizontal row-wise layout */}
        <Card className="gap-0 border-[#dce9e5] py-0">
          <CardContent className="py-5">
            {nozzleItems.length ? (
              <div className={`grid gap-4 ${nozzleGridClass}`}>
                {nozzleItems.map((item) => {
                  const itemFuel = getFuelColor(item.product);
                  return (
    <article
      key={item.id}
      className={`flex flex-col justify-between rounded-xl border border-[#dce9e5] bg-white p-4 shadow-sm transition-all hover:border-[#16806c]/40 hover:shadow-md ${
        pulsingNozzleId === item.id ? "ring-2 ring-emerald-400 animate-pulse" : ""
      }`}
    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={item.href}
                              className="block truncate font-semibold text-sm text-[#17352f] hover:text-[#16806c]"
                            >
                              {item.name}
                            </Link>
                            {item.description ? (
                              <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                {item.description}
                              </p>
                            ) : null}
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            {item.product ? (
                              <Badge
                                className={`${itemFuel.bg} ${itemFuel.text} border ${itemFuel.ring} text-[10px] inline-flex items-center gap-1`}
                              >
                                <span
                                  className={`size-1.5 rounded-full ${itemFuel.dot}`}
                                  aria-hidden="true"
                                />
                                {item.product}
                              </Badge>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-[#edf3f0] pt-3">
                        <div className="grid grid-cols-3 gap-2">
                          {item.metrics.map((metric) => (
                            <div key={metric.label} className="min-w-0">
                              <p className="text-[10px] uppercase tracking-wide text-slate-400 truncate">
                                {metric.label}
                              </p>
                              <p className="mt-0.5 text-xs font-semibold text-[#17352f] truncate">
                                {metric.value}
                              </p>
                            </div>
                          ))}
                        </div>
                        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
                          <div className="min-w-0">
                            <dt className="text-[10px] uppercase tracking-wide text-slate-400 truncate">
                              Amount totalizer
                            </dt>
                            <dd className="mt-0.5 truncate text-xs font-semibold text-[#17352f]">
                              {item.latestTransaction
                                ? formatTotalizer(
                                    item.latestTransaction.amountTotalizer,
                                  )
                                : "—"}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[10px] uppercase tracking-wide text-slate-400 truncate">
                              Volume totalizer
                            </dt>
                            <dd className="mt-0.5 truncate text-xs font-semibold text-[#17352f]">
                              {item.latestTransaction
                                ? formatTotalizer(
                                    item.latestTransaction.volumeTotalizer,
                                    " L",
                                  )
                                : "—"}
                            </dd>
                          </div>
                        </dl>
                        <div className="mt-3 flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setSheet({
                                nozzle: item as unknown as NozzleSummary,
                                type: "rate",
                              })
                            }
                            className="flex-1 text-[10px] px-2 py-1"
                          >
                            <Plus className="mr-1 h-3 w-3" /> Set Rate
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setSheet({
                                nozzle: item as unknown as NozzleSummary,
                                type: "density",
                              })
                            }
                            className="flex-1 text-[10px] px-2 py-1"
                          >
                            <Edit3 className="mr-1 h-3 w-3" /> Set Density
                          </Button>
                        </div>
                        <p
                          className="mt-1.5 truncate border-t border-[#edf3f0]/60 pt-1.5 text-[10px] text-slate-500 sm:text-xs"
                          title={item.latestTransaction?.datetime}
                        >
                          Latest record:{" "}
                          {item.latestTransaction?.datetime ?? "—"}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No nozzle numbers have been observed in telemetry for this
                dispenser.
              </p>
            )}
          </CardContent>
        </Card>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            {recentEvents.length > 0 ? (
              <Card className="gap-0 border-[#dce9e5] py-0">
                <CardHeader className="border-b border-[#edf3f0] py-4">
                  <CardTitle className="text-base text-[#17352f]">
                    Recent activity
                  </CardTitle>
                  <CardDescription>
                    Recent readings, service events, and equipment alerts.
                  </CardDescription>
                </CardHeader>
                <CardContent className="py-5">
                  <ol className="space-y-5">
                    {recentEvents.map((event) => {
                      const evFuel = getFuelColor(event.product);
                      return (
                        <li key={event.id} className="flex gap-3">
                          <span
                            className="mt-0.5 size-4 shrink-0 rounded-full bg-emerald-600"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                              <p className="text-sm font-medium text-[#17352f]">
                                {event.title}
                              </p>
                              <time className="text-xs text-slate-400">
                                {event.time}
                              </time>
                            </div>
                            <p className="mt-1 text-sm text-slate-500">
                              {event.description}
                            </p>
                            {event.product ? (
                              <span
                                className={`mt-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${evFuel.bg} ${evFuel.text}`}
                              >
                                <span
                                  className={`size-2 rounded-full ${evFuel.dot}`}
                                  aria-hidden="true"
                                />
                                {event.product}
                              </span>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </CardContent>
              </Card>
            ) : (
              <Card className="gap-0 border-[#dce9e5] py-0">
                <CardHeader className="border-b border-[#edf3f0] py-4">
                  <CardTitle className="text-base text-[#17352f]">
                    Recent telemetry
                  </CardTitle>
                  <CardDescription>
                    Latest records from dispenser_telemetry.
                  </CardDescription>
                </CardHeader>
                <CardContent className="py-5">
                  <p className="text-sm text-slate-500">
                    No telemetry records are available for this dispenser.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {/* <Card className="gap-0 border-[#dce9e5] py-0">
              <CardHeader className="border-b border-[#edf3f0] py-4">
                <CardTitle className="text-base text-[#17352f]">Inventory record</CardTitle>
              </CardHeader>
              <CardContent className="py-5">
                <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Dispenser ID</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.id}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Serial number</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.serialNumber}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Retail outlet</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.retailOutletId}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Batch number</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.batchNumber}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Configuration</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{configuration}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Customer type</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.customerType}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Created</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.createdAt}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Updated</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.updatedAt}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Latest telemetry</dt>
                    <dd className="mt-1 text-sm font-medium text-[#17352f]">{dispenser.latestTransaction?.datetime ?? "—"}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card> */}
            <Card className="gap-0 border-[#dce9e5] py-0">
              <CardHeader className="border-b border-[#edf3f0] py-4">
                <CardTitle className="flex items-center gap-2 text-base text-[#17352f]">
                  <Cpu aria-hidden="true" className="size-4" /> CPU
                  specification
                </CardTitle>
                <CardDescription>
                  ReadCPUSpecificationWithNewSrNo records for this dispenser.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-5">
                {cpuSpecs.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No CPU specifications recorded for this dispenser.
                  </p>
                ) : (
                  <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {cpuSpecs.slice(0, 3).map((spec) => (
                      <div key={spec.id} className="min-w-0 sm:col-span-2">
                        <p className="text-xs font-medium text-slate-500">
                          {spec.datetime}
                        </p>
                        <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          <div>
                            <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                              Hardware S/N
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#17352f]">
                              {spec.hardwareSrNo}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                              Software
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#17352f]">
                              {spec.softwareVersion}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                              WLMC CRC
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#17352f]">
                              {spec.wlmcCrc}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] uppercase tracking-wide text-slate-400">
                              Code CRC
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#17352f]">
                              {spec.codeCrc}
                            </dd>
                          </div>
                        </div>
                      </div>
                    ))}
                  </dl>
                )}
              </CardContent>
            </Card>
            <Card className="gap-0 border-[#dce9e5] py-0">
              <CardHeader className="border-b border-[#edf3f0] py-4">
                <CardTitle className="flex items-center gap-2 text-base text-[#17352f]">
                  <AlertTriangle aria-hidden="true" className="size-4" /> Error
                  logs
                </CardTitle>
                <CardDescription>
                  ReadErrorLog records for this dispenser.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-5">
                {errorLogs.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No error logs recorded for this dispenser.
                  </p>
                ) : (
                  <ul className="space-y-4">
                    {errorLogs.slice(0, 5).map((log) => (
                      <li key={log.id} className="flex gap-3">
                        <span
                          className="mt-0.5 size-4 shrink-0 rounded-full bg-rose-500"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <p className="text-sm font-medium text-[#17352f]">
                              Error {log.errorCode} · {log.description}
                            </p>
                            <time className="text-xs text-slate-400">
                              {log.datetime}
                            </time>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            Topic {log.topic} · DUA {log.dua}
                            {log.powerResetRequired === "YES"
                              ? " · power reset required"
                              : ""}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
            <Card className="gap-0 border-[#dce9e5] py-0">
              <CardHeader className="border-b border-[#edf3f0] py-4">
                <CardTitle className="text-base text-[#17352f]">
                  Transaction reports
                </CardTitle>
                <CardDescription>
                  Inspect telemetry events and reported transaction values.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-5">
                <p className="text-sm leading-6 text-slate-500">
                  Transaction history is sourced from dispenser_telemetry for
                  the configured retail outlet.
                </p>
                <Link
                  href="/dispensers/reports"
                  className="mt-4 inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium text-[#17352f] hover:bg-[#f5faf8]"
                >
                  Open dispenser reports{" "}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>

      {sheet && (
        <Sheet
          open={!!sheet}
          onOpenChange={(open) => {
            if (!open) setSheet(null);
          }}
        >
          <SheetContent side="right" className="sm:max-w-md">
            <SheetHeader>
              <SheetTitle>
                {sheet.type === "rate" ? "Set Rate" : "Set Density"}
              </SheetTitle>
              <SheetDescription>
                Nozzle {sheet.nozzle.nozzleNumber} (DUA {sheet.nozzle.dua}) ·{" "}
                {sheet.nozzle.product}
              </SheetDescription>
            </SheetHeader>
            {sheet.type === "rate" ? (
              <SetRateForm
                initialDispenserSrNo={sheet.nozzle.dispenserSerial}
                initialNozzleNumber={sheet.nozzle.nozzleNumber}
                initialDua={sheet.nozzle.dua}
                initialRoArea={dispenser.retailOutletId}
                initialProduct={sheet.nozzle.product}
                lockDetails
              />
            ) : (
              <SetDensityForm
                initialDispenserSrNo={sheet.nozzle.dispenserSerial}
                initialNozzleNumber={sheet.nozzle.nozzleNumber}
                initialDua={sheet.nozzle.dua}
                initialRoArea={dispenser.retailOutletId}
                initialProduct={sheet.nozzle.product}
                lockDetails
              />
            )}
            <SheetFooter>
              <Button type="button" size="sm" onClick={() => setSheet(null)}>
                Close
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </main>
  );
}
