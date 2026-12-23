import type { Metadata } from "next";
import HindiPage from "@/components/hindi/HindiPage";
import { HI_PAGES } from "@/lib/hindiPages";
import { metadataFor } from "@/lib/seo";

// Hindi twin of /polytechnic-colleges-in-varanasi — content in lib/hindiPages.ts,
// the college list in lib/varanasiColleges.ts, layout in components/hindi/HindiPage.tsx.
export async function generateMetadata(): Promise<Metadata> { return metadataFor("hiVaranasiColleges"); }

export default function Page() {
  return <HindiPage data={HI_PAGES.hiVaranasiColleges} />;
}
