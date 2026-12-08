import { ServiceRoute, serviceMetadata } from "@/components/service/route";
import { SeoPage } from "@/components/service/pages/seo";

export const metadata = serviceMetadata("seo");

export default function Page() {
  return <ServiceRoute serviceKey="seo" Page={SeoPage} />;
}
