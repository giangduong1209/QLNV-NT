import { IncidentReportForm } from "@/components/dashboard/IncidentReportForm";
import { getSuCoDetail } from "@/actions/incidents";
import { getLookupData } from "@/actions/lookup";

interface DashboardPageProps {
  searchParams: Promise<{ masuco?: string }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;
  const masucoRaw = params?.masuco;
  const masuco = masucoRaw ? parseInt(masucoRaw, 10) : undefined;
  const validMasuco = masuco && !isNaN(masuco) ? masuco : undefined;

  const [lookupData, detailResult] = await Promise.all([
    getLookupData(),
    validMasuco ? getSuCoDetail(validMasuco) : Promise.resolve(null),
  ]);

  return (
    <IncidentReportForm
      initialData={detailResult?.data ?? null}
      lookupData={lookupData}
      isNew={!validMasuco}
    />
  );
}
