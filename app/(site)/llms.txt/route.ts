import { buildLlmsTxt } from "@/lib/llmsTxt";

// The body is built in lib/llmsTxt.ts (shared with /llms-full.txt).
// Route handlers are dynamic by default in Next 15+; this content is
// data-derived, so force static prerender (served like a file, with
// tag-based revalidation via the content:public fetch inside).
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  return new Response(await buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
