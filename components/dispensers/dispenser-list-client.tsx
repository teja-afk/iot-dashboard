"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { AssetList } from "@/components/common/asset-list";
import type { OverviewItem } from "@/types";
import { getFuelColor } from "@/lib/fuel-colors";
import { refreshDispensers } from "@/lib/station-actions";
import type { DispenserAsset } from "@/types";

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

function nozzlesPerRow(count: number): number {
  return count >= 4 ? 4 : count;
}

export default function DispenserListClient({
  initialDispensers,
  initialSoftwareBySerial,
  outletId,
}: {
  initialDispensers: DispenserAsset[];
  initialSoftwareBySerial: Record<string, string>;
  outletId: string;
}) {
  const [dispensers, setDispensers] =
    useState<DispenserAsset[]>(initialDispensers);
  const [softwareBySerial, setSoftwareBySerial] = useState<
    Record<string, string>
  >(initialSoftwareBySerial);
  const [pulsingChips, setPulsingChips] = useState<Set<string>>(new Set());
  const [pulsingCards, setPulsingCards] = useState<Set<string>>(new Set());
  const prevLatestRef = useRef<Record<string, string>>({});
  const pulseTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );
  const cardPulseTimersRef = useRef<
    Record<string, ReturnType<typeof setTimeout>>
  >({});

  useEffect(() => {
    const initial: Record<string, string> = {};
    initialDispensers.forEach((d) => {
      d.nozzles.forEach((n) => {
        if (n.latestTransaction?.datetime)
          initial[`${d.serialNumber}:${n.nozzleNumber}`] =
            n.latestTransaction.datetime;
      });
    });
    prevLatestRef.current = initial;
  }, [initialDispensers]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const fresh = await refreshDispensers(outletId);
        if (!fresh) return;
        const newDispensers = fresh.dispensers;
        const newSoftware = fresh.softwareBySerial;
        setDispensers(newDispensers);
        setSoftwareBySerial(newSoftware);

        const changedDispensers = new Set<string>();
        const changedChips: string[] = [];
        for (const d of newDispensers) {
          for (const n of d.nozzles) {
            const key = `${d.serialNumber}:${n.nozzleNumber}`;
            const prev = prevLatestRef.current[key];
            const curr = n.latestTransaction?.datetime;
            if (curr && prev && curr !== prev) {
              changedChips.push(key);
              changedDispensers.add(d.serialNumber);
            }
            if (curr) prevLatestRef.current[key] = curr;
          }
        }
        // Pulse the dispenser card first to grab attention
        changedDispensers.forEach((serial) => {
          setPulsingCards((s) => new Set(s).add(serial));
          if (cardPulseTimersRef.current[serial])
            clearTimeout(cardPulseTimersRef.current[serial]);
          cardPulseTimersRef.current[serial] = setTimeout(() => {
            setPulsingCards((s) => {
              const next = new Set(s);
              next.delete(serial);
              return next;
            });
          }, 1500);
        });
        // Then pulse the specific nozzle chip (multiple times, green)
        setTimeout(() => {
          changedChips.forEach((key) => {
            setPulsingChips((s) => new Set(s).add(key));
            if (pulseTimersRef.current[key])
              clearTimeout(pulseTimersRef.current[key]);
            pulseTimersRef.current[key] = setTimeout(() => {
              setPulsingChips((s) => {
                const next = new Set(s);
                next.delete(key);
                return next;
              });
            }, 2000);
          });
        }, 1500);
      } catch {
        // ignore
      }
    }, 5000);
    return () => {
      clearInterval(interval);
      Object.values(pulseTimersRef.current).forEach(clearTimeout);
      Object.values(cardPulseTimersRef.current).forEach(clearTimeout);
    };
  }, [outletId]);

  const now = Date.now();
  const items: OverviewItem[] = useMemo(() => {
    return dispensers.map((dispenser) => {
      const isOnline = dispenser.nozzles.some((nozzle) =>
        isWithinOnlineWindow(nozzle.latestTransaction?.datetime, now),
      );
      const perRow = nozzlesPerRow(dispenser.nozzles.length);
      const chipBasis =
        perRow < dispenser.nozzles.length
          ? `calc(${100 / perRow}% - ${((perRow - 1) * 6) / perRow}px)`
          : undefined;
      const softwareVersion = softwareBySerial[dispenser.serialNumber];
      const latestNozzleRecord = dispenser.nozzles
        .map((n) => n.latestTransaction?.datetime)
        .filter((d): d is string => Boolean(d))
        .sort()
        .pop();
      return {
        id: dispenser.serialNumber,
        name: dispenser.serialNumber,
        href: `/dispensers/${encodeURIComponent(dispenser.serialNumber)}`,
        status: isOnline ? "Online" : "Offline",
        statusTone: isOnline ? "good" : "warning",
        icon: "dispenser",
        visual: (
          <div className="flex min-h-15 items-center rounded-lg border border-[#dce9e5] bg-[#fbfdfc] p-2">
            {dispenser.nozzles.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {dispenser.nozzles.map((nozzle) => {
                  const fuel = getFuelColor(nozzle.product);
                  const key = `${dispenser.serialNumber}:${nozzle.nozzleNumber}`;
                  const pulsing = pulsingChips.has(key);
                  return (
                    <span
                      key={nozzle.id}
                      style={chipBasis ? { flexBasis: chipBasis } : undefined}
                      className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${fuel.bg} ${fuel.text} border ${fuel.ring} ${pulsing ? "ring-2 ring-emerald-400 animate-[pulse_0.4s_ease-in-out_4]" : ""}`}
                    >
                      Nozzle {nozzle.nozzleNumber}
                    </span>
                  );
                })}
              </div>
            ) : (
              <span className="text-xs text-slate-400">—</span>
            )}
          </div>
        ),
        metrics: [
          {
            label: "Total Transactions",
            value: dispenser.transactionCount.toLocaleString(),
          },
          {
            label: "Total Volume",
            value: `${dispenser.totalVolume.toLocaleString()} L`,
          },
        ],
        subtitle: softwareVersion
          ? `${dispenser.configuration ?? "—"} · Software: ${softwareVersion}`
          : `${dispenser.configuration ?? "—"}`,
        footer: `Latest record: ${latestNozzleRecord ?? dispenser.latestTransaction?.datetime ?? "—"}`,
      };
    });
  }, [dispensers, softwareBySerial, pulsingChips, pulsingCards, now]);

  return (
    <AssetList
      title="Dispenser overview"
      searchPlaceholder="Search dispenser serial no."
      items={items}
      reportsHref="/dispensers/reports"
      statusSummaryLabel="online"
      columns={4}
      singleColumnMobile
      pulsingIds={pulsingCards}
    />
  );
}
