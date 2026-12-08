import { ServiceRoute, serviceMetadata } from "@/components/service/route";
import { SocialPage } from "@/components/service/pages/social";

export const metadata = serviceMetadata("social");

export default function Page() {
  return <ServiceRoute serviceKey="social" Page={SocialPage} />;
}
