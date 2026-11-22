import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StationSelectButton } from "@/components/common/station-select-button";
import { getStationOverview, getStationById } from "@/lib/data";
import type { StationOption } from "@/types";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  // This is optional but helps with static generation
  return [];
}

export default async function StationOverviewPage({
  params,
}: {
  params: Promise<{ stationId: string }>;
}) {
  const { stationId } = await params;
  const station = await getStationById(stationId);

  if (!station) {
    notFound();
  }

  // Fetch station overview using the retailOutletId
  const overview = await getStationOverview(station.retailOutletId);

  const option: StationOption = {
    id: station.id,
    name: station.name,
    retailOutletId: station.retailOutletId,
    location: station.location,
    dealerName: station.dealerName,
    salesArea: station.salesArea,
    pincode: station.pincode,
    stateOffice: station.stateOffice,
    active: station.active,
  };

  return (
    <main className="min-h-[calc(100vh-2.75rem)] bg-[#f6f8f7] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Link href="/stations" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#16806c]">
          <span aria-hidden="true" className="size-4">←</span> Back to stations
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-[#17352f]">{station.name}</h1>
              <Badge className={station.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}>
                {station.active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="mt-2 font-mono text-sm text-slate-400">{station.id}</p>
            <p className="mt-2 text-sm text-slate-500">
              Retail outlet: {station.retailOutletId}
            </p>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Tanks</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-3xl font-semibold text-[#17352f]">{overview.health.totalTanks}</p>
              <p className="text-sm text-slate-500">
                {overview.health.tanksReporting} reporting · {overview.health.percentage}% coverage
              </p>
            </CardContent>
          </Card>
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Dispensers</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-3xl font-semibold text-[#17352f]">{overview.dispensers.registered}</p>
              <p className="text-sm text-slate-500">Registered</p>
            </CardContent>
          </Card>
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Nozzles</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-3xl font-semibold text-[#17352f]">{overview.nozzles.observed}</p>
              <p className="text-sm text-slate-500">Observed</p>
            </CardContent>
          </Card>
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Transactions Today</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-3xl font-semibold text-[#17352f]">{overview.transactions.today.toLocaleString()}</p>
              <p className="text-sm text-slate-500">
                {overview.transactions.comparison}
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Health & Activity */}
        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Health Status</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-[#17352f]">Telemetry Coverage</span>
                    <span className={`font-medium ${overview.health.percentage === 100 ? "text-emerald-600" : overview.health.percentage >= 50 ? "text-amber-600" : "text-rose-600"}`}>
                      {overview.health.percentage}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#16806c] transition-all duration-300"
                      style={{ width: `${overview.health.percentage}%` }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 rounded-lg bg-[#f5faf8]">
                    <p className="text-2xl font-semibold text-[#17352f]">{overview.health.tanksReporting}</p>
                    <p className="text-xs text-slate-500">Reporting</p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#f5faf8]">
                    <p className="text-2xl font-semibold text-[#17352f]">{overview.health.totalTanks - overview.health.tanksReporting}</p>
                    <p className="text-xs text-slate-500">Not Reporting</p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#f5faf8]">
                    <p className="text-2xl font-semibold text-[#17352f]">{overview.alerts.length}</p>
                    <p className="text-xs text-slate-500">Alerts</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Hourly Activity (Last 12 Hours)</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <div className="h-48">
                <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                  {overview.activity.length > 0 && (
                    <>
                      <defs>
                        <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#16806c" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#16806c" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d={(() => {
                          const maxCount = Math.max(...overview.activity.map((a) => a.count), 1);
                          const width = 400;
                          const height = 180;
                          const padding = 10;
                          const stepX = (width - 2 * padding) / (overview.activity.length - 1 || 1);
                          return overview.activity
                            .map((item, i) => {
                              const x = padding + i * stepX;
                              const y = height - padding - (item.count / maxCount) * (height - 2 * padding);
                              return `${i === 0 ? "M" : "L"} ${x} ${y}`;
                            })
                            .join(" ");
                        })()}
                        stroke="#16806c"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={(() => {
                          const maxCount = Math.max(...overview.activity.map((a) => a.count), 1);
                          const width = 400;
                          const height = 180;
                          const padding = 10;
                          const stepX = (width - 2 * padding) / (overview.activity.length - 1 || 1);
                          return (
                            "M " +
                            padding +
                            " " +
                            (height - padding) +
                            " " +
                            overview.activity
                              .map((item, i) => {
                                const x = padding + i * stepX;
                                const y = height - padding - (item.count / maxCount) * (height - 2 * padding);
                                return `L ${x} ${y}`;
                              })
                              .join(" ") +
                            ` L ${width - padding} ${height - padding} Z`
                          );
                        })()}
                        fill="url(#activityGradient)"
                      />
                      {overview.activity.map((item, i) => {
                        const maxCount = Math.max(...overview.activity.map((a) => a.count), 1);
                        const width = 400;
                        const height = 180;
                        const padding = 10;
                        const stepX = (width - 2 * padding) / (overview.activity.length - 1 || 1);
                        const x = padding + i * stepX;
                        const y = height - padding - (item.count / maxCount) * (height - 2 * padding);
                        return (
                          <g key={item.label}>
                            <circle cx={x} cy={y} r={3} fill="#16806c" />
                            <text x={x} y={height - 2} textAnchor="middle" fontSize="8" fill="#94a3b8">
                              {item.label}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  )}
                  {overview.activity.length === 0 && (
                    <text x="200" y="100" textAnchor="middle" fontSize="14" fill="#94a3b8">
                      No activity data
                    </text>
                  )}
                </svg>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Alerts */}
        {overview.alerts.length > 0 && (
          <section>
            <Card className="gap-0 border-[#dce9e5] py-0">
              <CardHeader className="border-b border-[#edf3f0] py-4">
                <CardTitle className="text-base text-[#17352f]">Alerts</CardTitle>
              </CardHeader>
              <CardContent className="py-5">
                <ul className="space-y-3">
                  {overview.alerts.map((alert) => (
                    <li key={alert.id} className="flex items-center gap-3 p-3 rounded-lg bg-rose-50 border border-rose-100">
                      <span className="size-2 rounded-full bg-rose-500 shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-rose-800">{alert.equipment}: {alert.issue}</p>
                        <p className="text-xs text-rose-600">Tank ID: {alert.id}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Station Details */}
        <section className="grid gap-6 lg:grid-cols-4">
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Location</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-sm text-slate-500">{station.location}</p>
            </CardContent>
          </Card>
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Dealer</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-sm text-slate-500">{station.dealerName}</p>
            </CardContent>
          </Card>
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Sales area</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-sm text-slate-500">{station.salesArea}</p>
            </CardContent>
          </Card>
          <Card className="gap-0 border-[#dce9e5] py-0">
            <CardHeader className="border-b border-[#edf3f0] py-4">
              <CardTitle className="text-base text-[#17352f]">Pincode</CardTitle>
            </CardHeader>
            <CardContent className="py-5">
              <p className="text-sm text-slate-500">{station.pincode}</p>
            </CardContent>
          </Card>
        </section>

        {/* Switch Station Button */}
        <div className="rounded-xl border border-[#dce9e5] bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-[#17352f] mb-4">View station dashboard</h2>
          <p className="mb-4 text-sm text-slate-500">
            Switch to this station and view its tank, dispenser, and nozzle data.
          </p>
          <StationSelectButton station={option} />
        </div>
      </div>
    </main>
  );
}