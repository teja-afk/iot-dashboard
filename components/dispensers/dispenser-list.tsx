import { listDispensers, listCpuSpecs } from "@/lib/data";
import { getSelectedOutletId } from "@/lib/station-cookie";
import DispenserListClient from "@/components/dispensers/dispenser-list-client";

export default async function DispenserListPage() {
  const outletId = (await getSelectedOutletId()) ?? "";
  const [dispensers, cpuSpecs] = await Promise.all([
    listDispensers(outletId || undefined),
    listCpuSpecs(undefined, undefined, outletId || undefined),
  ]);
  const softwareBySerial: Record<string, string> = {};
  for (const spec of cpuSpecs) {
    if (spec.softwareVersion && !softwareBySerial[spec.serialNo]) {
      softwareBySerial[spec.serialNo] = spec.softwareVersion;
    }
  }
  return (
    <DispenserListClient
      initialDispensers={dispensers}
      initialSoftwareBySerial={softwareBySerial}
      outletId={outletId}
    />
  );
}