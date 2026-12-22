import type { Metadata } from "next";
import NoticesPage from "@/components/notices/NoticesPage";
import { metadataFor } from "@/lib/seo";

// Notices live in lib/notices.ts. Hourly revalidation moves a notice to
// "Past notices" the day after it expires, without a deploy.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> { return metadataFor("notices"); }

export default function Page() {
  return <NoticesPage lang="en" />;
}
