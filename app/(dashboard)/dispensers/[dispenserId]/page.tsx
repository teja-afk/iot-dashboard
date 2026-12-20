import { notFound } from "next/navigation";
import DispenserDetailPage from "@/components/dispensers/dispenser-detail";
import {
  getDispenserBySerial,
  listNozzlesByDispenserId,
  listDispenserTransactions,
  listErrorLogs,
  listCpuSpecs,
} from "@/lib/data";
import { getSelectedOutletId } from "@/lib/station-cookie";

const ONLINE_WINDOW_MS = 15 * 60 * 1000;

function computeIsOnline(datetime: string | undefined): boolean {
  if (!datetime) return false;
  const normalized = datetime.includes("T") ? datetime : datetime.replace(" ", "T");
  const timestamp = new Date(normalized).getTime();
  const now = Date.now();
  if (Number.isNaN(timestamp) || timestamp > now) return false;
  return now - timestamp <= ONLINE_WINDOW_MS;
}

export default async function Page({
  params,
}: { params: Promise<{ dispenserId: string }> }) {
  const { dispenserId } = await params;
  const outletId = await getSelectedOutletId();

  const dispenser = await getDispenserBySerial(dispenserId, outletId);
  if (!dispenser) notFound();

  const [nozzles, activity, errorLogs, cpuSpecs] = await Promise.all([
    listNozzlesByDispenserId(dispenserId, outletId),
    listDispenserTransactions(dispenserId, outletId),
    listErrorLogs(dispenserId, undefined, outletId),
    listCpuSpecs(dispenserId, undefined, outletId),
  ]);

  return (
<DispenserDetailPage
        dispenserId={dispenserId}
        outletId={outletId}
        dispenser={dispenser}
        nozzles={nozzles}
        activity={activity}
        errorLogs={errorLogs}
        cpuSpecs={cpuSpecs}
      />
  );
}
