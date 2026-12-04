import { buildLlmsFull } from "@/lib/llmsFull";

// /llms-full.txt — /llms.txt plus the full text of the data-built pages.
// Built in lib/llmsFull.ts; static like /llms.txt, regenerated on the
// same content:public tag.
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  return new Response(await buildLlmsFull(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
