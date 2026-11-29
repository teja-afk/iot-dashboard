import { SetRateForm } from "@/components/set-rate/set-rate-form"
import { getSelectedOutletId } from "@/lib/station-cookie"
import { getStationByOutletId } from "@/lib/data"

export default async function SetRatePage() {
  const outletId = await getSelectedOutletId()
  const station = outletId ? await getStationByOutletId(outletId) : null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Set Rate</h1>
        <p className="text-muted-foreground">
          {station
            ? `Configure rates for ${station.name} (${station.retailOutletId})`
            : "Configure dispenser rates for the selected station"}
        </p>
      </div>
      <SetRateForm />
    </div>
  )
}