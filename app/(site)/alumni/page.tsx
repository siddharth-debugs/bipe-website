import type { Metadata } from "next";
import { metadataFor } from "@/lib/seo";
import { getPageSection } from "@/lib/content";
import { PageIntro } from "@/components/shared/PageIntro";
import { AlumniView } from "./AlumniView";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("alumni");
}

export default async function Page() {
  const intro = await getPageSection("alumni", "intro");
  // The directory renders from the bundled TPO manifest
  // (lib/alumni-manifest.json, 1,363 records) — see the 29 May 2026 note
  // in <AlumniView />. The CMS alumni rows (getAlumni()) used to be mapped
  // and passed in as the `alumni` prop, which AlumniView deliberately
  // ignores. As a prop of a client component they were still serialised
  // into the page's inline React payload: ~230 KB of JSON on every
  // /alumni response that nothing rendered. Nothing is deleted — the rows
  // stay in the CMS. If the CMS override is ever re-enabled, pass AlumniView
  // only the fields it renders.
  return (
    <>
      <PageIntro section={intro} />
      <AlumniView />
    </>
  );
}
