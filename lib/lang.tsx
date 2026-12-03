"use client";

import React, { createContext, useContext } from "react";

export type Lang = "en" | "hi";

/**
 * The language of the page being shown — decided by the server, not by
 * the visitor's last click.
 *
 * Until Dec 2026 this was a localStorage preference behind an EN/हिं
 * toggle. The toggle only ever swapped the menu labels: every page body
 * was English, so on a narrow window (menu folded into ☰) clicking हिं
 * changed nothing visible and the owner reported it as broken.
 *
 * Now the site has real Hindi pages at their own URLs (/hi, /hi/admission,
 * …) and Hindi blog posts. The root layout that renders a page knows its
 * language and passes it here: app/(hi) says "hi", app/(site) says "en",
 * app/(blog) says whatever the post is. The EN/हिं switch in the nav is now
 * a link to the same page in the other language (lib/langTwins.ts), shown
 * only where that page exists.
 */
type LangCtx = { lang: Lang };

const Ctx = createContext<LangCtx>({ lang: "en" });

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={{ lang }}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  return useContext(Ctx);
}
