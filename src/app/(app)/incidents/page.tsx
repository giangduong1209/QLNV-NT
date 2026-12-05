import { getSuCoDetail } from "@/actions/incidents";
import { getLookupData } from "@/actions/lookup";
import { getCurrentUser } from "@/lib/dal";
import { IncidentAnalysisForm } from "@/components/incidents/IncidentAnalysisForm";

interface IncidentsPageProps {
  searchParams: Promise<{ masuco?: string }>;
}

export default async function IncidentsPage({
  searchParams,
}: IncidentsPageProps) {
  const params = await searchParams;
  const rawMasuco = params?.masuco;
  const masuco = rawMasuco ? parseInt(rawMasuco, 10) : undefined;
  const validMasuco = masuco && !isNaN(masuco) ? masuco : undefined;

  const [user, lookupData, detailResult] = await Promise.all([
    getCurrentUser(),
    getLookupData(),
    validMasuco ? getSuCoDetail(validMasuco) : Promise.resolve(null),
  ]);

  return (
    <IncidentAnalysisForm
      initialData={detailResult?.data ?? null}
      lookupData={lookupData}
      userRole={user?.quyen ?? "user"}
    />
  );
}
