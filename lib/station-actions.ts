"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { STATION_COOKIE_NAME } from "@/lib/station-cookie";
import {
  getStationAnalytics,
  listCpuSpecs,
  listDispensers,
  listNozzlesByDispenserId,
  listStationsPage,
  searchStations,
  type StationStatusFilter,
} from "@/lib/data";
import type { DateRangePreset } from "@/types";
import type { StationOption } from "@/types";

export async function setSelectedOutletId(outletId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(STATION_COOKIE_NAME, outletId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

/**
 * Searches stations by id or name and returns the matching options so the
 * header search can offer them without loading every station client-side.
 */
export async function searchStationOptions(
  query: string,
): Promise<StationOption[]> {
  const stations = await searchStations(query, 20);
  return stations.map((station) => ({
    id: station.id,
    name: station.name,
    retailOutletId: station.retailOutletId,
    location: station.location,
    dealerName: station.dealerName,
    salesArea: station.salesArea,
    pincode: station.pincode,
    stateOffice: station.stateOffice,
    active: station.active,
  }));
}

export async function fetchDashboardStationPage(
  page: number,
  status: StationStatusFilter,
  pageSize: number = 25,
) {
  return listStationsPage(page, pageSize, status);
}

/**
 * Selects a station and refreshes every page that renders station-scoped data
 * so the overview, tanks, dispensers and nozzles views all reflect it.
 */
export async function selectStation(outletId: string): Promise<void> {
  await setSelectedOutletId(outletId);
  revalidatePath("/", "layout");
}

/** Selects a station from the network dashboard and opens its overview. */
export async function selectStationAndView(formData: FormData): Promise<void> {
  const outletId = formData.get("outletId");
  if (typeof outletId !== "string" || !outletId.trim()) return;

  await setSelectedOutletId(outletId);
  revalidatePath("/", "layout");
  redirect("/");
}

/**
 * Re-fetches station analytics for auto-refresh. Accepts the same inputs the
 * dashboard server component resolves so the client can poll for fresh data.
 */
export async function refreshStationAnalytics(
  outletId: string,
  range: DateRangePreset,
  start?: string,
  end?: string,
) {
  return getStationAnalytics(outletId, range, start, end);
}

export async function refreshDispenserNozzles(dispenserId: string, outletId?: string) {
  return listNozzlesByDispenserId(dispenserId, outletId);
}

export async function refreshDispensers(outletId?: string) {
  const [dispensers, cpuSpecs] = await Promise.all([
    listDispensers(outletId),
    listCpuSpecs(undefined, undefined, outletId),
  ]);
  const softwareBySerial = new Map<string, string>();
  for (const spec of cpuSpecs) {
    if (spec.softwareVersion && !softwareBySerial.has(spec.serialNo)) {
      softwareBySerial.set(spec.serialNo, spec.softwareVersion);
    }
  }
  return { dispensers, softwareBySerial: Object.fromEntries(softwareBySerial) };
}
