import { ServiceRoute, serviceMetadata } from "@/components/service/route";
import { AiPage } from "@/components/service/pages/ai";

export const metadata = serviceMetadata("ai");

export default function Page() {
  return <ServiceRoute serviceKey="ai" Page={AiPage} />;
}
