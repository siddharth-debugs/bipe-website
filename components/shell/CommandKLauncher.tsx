"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

/**
 * Loads the ⌘K palette only when someone asks for it.
 *
 * CommandK's search corpus is every ROUTES entry plus every BLOG_POSTS
 * post (lib/routes.ts + lib/blogPosts.ts) — ~250 KB of JavaScript, ~85 KB
 * over the wire, in a chunk of its own. ConditionalChrome used to mount it
 * with next/dynamic({ ssr: false }), which kept it out of the first bundle
 * but still fetched and evaluated it straight after hydration on every page
 * view, for a palette most visitors never open. On the homepage that chunk
 * was downloading while the hero photo (the LCP element) was still arriving
 * on a phone connection (mobile Lighthouse, Dec 2026).
 *
 * This component is the always-mounted part and is tiny: it listens for the
 * two ways the palette is opened — Cmd/Ctrl+K and the `bipe:cmdk-open`
 * event the Nav search button dispatches — and on the first one renders
 * <CommandK defaultOpen />, which pulls in the chunk and opens. From then on
 * CommandK owns both triggers itself (its own listeners), so these stand
 * down to avoid toggling twice.
 *
 * preloadCommandK() lets the search button start the download on intent
 * (hover, focus, touchstart), so by the time the click lands the chunk is
 * usually already in flight or done.
 */
const loadCommandK = () => import("./CommandK");

const CommandK = dynamic(() => loadCommandK().then((m) => m.CommandK), { ssr: false });

export function preloadCommandK(): void {
  void loadCommandK();
}

export function CommandKLauncher() {
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (requested) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setRequested(true);
      }
    };
    const onOpen = () => setRequested(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("bipe:cmdk-open", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("bipe:cmdk-open", onOpen);
    };
  }, [requested]);

  return requested ? <CommandK defaultOpen /> : null;
}
