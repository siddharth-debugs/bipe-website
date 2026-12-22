import type { Metadata } from "next";
import NoticesPage from "@/components/notices/NoticesPage";
import { metadataFor } from "@/lib/seo";

// Hindi twin of /notices — same template and data (lib/notices.ts).
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> { return metadataFor("hiNotices"); }

export default function Page() {
  return <NoticesPage lang="hi" />;
}
