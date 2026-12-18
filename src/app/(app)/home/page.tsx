import { getIncidentStats } from "@/actions/incidents";
import { IncidentStatsDashboard } from "@/components/home/IncidentStatsDashboard";
import type { IncidentDashboardStats } from "@/types";

const EMPTY_STATS: IncidentDashboardStats = {
  totalIncidents: 0,
  analyzedIncidents: 0,
  classifiedIncidents: 0,
  selectedYear: new Date().getFullYear(),
  availableYears: [new Date().getFullYear()],
  groupStats: [],
  monthlyByYear: {
    [new Date().getFullYear()]: Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      label: `T${index + 1}`,
      count: 0,
    })),
  },
  causeStats: [],
  locationStats: [],
};

export default async function HomeStatsPage() {
  const result = await getIncidentStats();

  return (
    <IncidentStatsDashboard
      initialStats={result.success && result.data ? result.data : EMPTY_STATS}
      initialError={result.success ? null : (result.error ?? null)}
    />
  );
}
