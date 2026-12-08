import { ServiceRoute, serviceMetadata } from "@/components/service/route";
import { LeadsPage } from "@/components/service/pages/leads";

export const metadata = serviceMetadata("leads");

export default function Page() {
  return <ServiceRoute serviceKey="leads" Page={LeadsPage} />;
}
