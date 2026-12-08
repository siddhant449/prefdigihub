import { ServiceRoute, serviceMetadata } from "@/components/service/route";
import { PerformancePage } from "@/components/service/pages/performance";

export const metadata = serviceMetadata("performance");

export default function Page() {
  return <ServiceRoute serviceKey="performance" Page={PerformancePage} />;
}
