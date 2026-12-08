import { ServiceRoute, serviceMetadata } from "@/components/service/route";
import { WebdevPage } from "@/components/service/pages/webdev";

export const metadata = serviceMetadata("webdev");

export default function Page() {
  return <ServiceRoute serviceKey="webdev" Page={WebdevPage} />;
}
