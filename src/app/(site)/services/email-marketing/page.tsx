import { ServiceRoute, serviceMetadata } from "@/components/service/route";
import { EmailPage } from "@/components/service/pages/email";

export const metadata = serviceMetadata("email");

export default function Page() {
  return <ServiceRoute serviceKey="email" Page={EmailPage} />;
}
