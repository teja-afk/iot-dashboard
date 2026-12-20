import { AssetList } from "@/components/common/asset-list";
import { listDispensers } from "@/lib/data";
import { getSelectedOutletId } from "@/lib/station-cookie";
import type { OverviewItem } from "@/types";
import { getFuelColor } from "@/lib/fuel-colors";

const ONLINE_WINDOW_MS = 15 * 60 * 1000;

function isWithinOnlineWindow(datetime: string | undefined, now: number): boolean {
  if (!datetime) return false;
  const normalized = datetime.includes("T") ? datetime : datetime.replace(" ", "T");
  const timestamp = new Date(normalized).getTime();
  if (Number.isNaN(timestamp)) return false;
  return now - timestamp <= ONLINE_WINDOW_MS && timestamp <= now;
}

function nozzlesPerRow(count: number): number {
  return count >= 4 ? 4 : count;
}

export default async function DispenserListPage() {
  const outletId = await getSelectedOutletId();
  const dispensers = await listDispensers(outletId);
  const now = Date.now();

  const items: OverviewItem[] = dispensers.map((dispenser) => {
    const isOnline = isWithinOnlineWindow(dispenser.latestTransaction?.datetime, now);
    const perRow = nozzlesPerRow(dispenser.nozzles.length);
    const chipBasis =
      perRow < dispenser.nozzles.length
        ? `calc(${100 / perRow}% - ${((perRow - 1) * 6) / perRow}px)`
        : undefined;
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
              return (
                <span
                  key={nozzle.id}
                  style={chipBasis ? { flexBasis: chipBasis } : undefined}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${fuel.bg} ${fuel.text} border ${fuel.ring}`}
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
      { label: "Total Transactions", value: dispenser.transactionCount.toLocaleString() },
      { label: "Total Volume", value: `${dispenser.totalVolume.toLocaleString()} L` },
    ],
    subtitle: `${dispenser.configuration ?? "—"}`,
    footer: `Latest record: ${dispenser.latestTransaction?.datetime ?? "—"}`,
    };
  });

  return (
    <AssetList
      title="Dispenser overview"
      searchPlaceholder="Search dispenser serial no."
      items={items}
      reportsHref="/dispensers/reports"
      statusSummaryLabel="online"
      columns={4}
    />
  );
}
