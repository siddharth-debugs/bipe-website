"use client";

import { useEffect, useState } from "react";

/**
 * When to start the third-party trackers (gtag.js, fbevents.js).
 *
 * Resolves once, at the EARLIEST of:
 *
 *   1. the visitor's first interaction — a tap, key press, scroll or wheel.
 *      Someone who is already using the page gets the trackers straight
 *      away, so their clicks and form submits are measured live;
 *   2. the window `load` event followed by an idle moment
 *      (requestIdleCallback, at most IDLE_TIMEOUT_MS). `load` waits for
 *      the hero photo — the homepage's Largest Contentful Paint — so
 *      nothing here competes with it for bandwidth on a slow connection;
 *   3. a hard cap of CAP_MS after the first caller asked, for pages whose
 *      `load` never settles (a stuck image, a dead third-party request).
 *
 * Why (Dec 2026 mobile Lighthouse, homepage): gtag.js (~180 KB) and
 * fbevents.js plus its config (~210 KB) were downloading inside the
 * window before the hero painted — on a 1.6 Mbps phone connection every
 * 100 KB fetched ahead of the photo is roughly half a second of LCP.
 *
 * Nothing is lost by waiting. Every tracker installs its queue stub up
 * front — window.dataLayer/gtag (GoogleAnalyticsBeacon), window.fbq
 * (MetaPixelBeacon), window.clarity (lib/analytics.ts) — so page views,
 * key events and Lead/Contact events fired before the library arrives
 * are queued and replayed in order when it loads.
 *
 * One shared promise: every tracker starts in the same moment, and the
 * listeners below are attached once per page load, not once per beacon.
 */
const CAP_MS = 5000;
const IDLE_TIMEOUT_MS = 2000;
const INTERACTION_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
};

let pending: Promise<void> | null = null;

export function afterLoadIdle(): Promise<void> {
  if (pending) return pending;
  pending = new Promise<void>((resolve) => {
    if (typeof window === "undefined") return; // never resolves on the server
    const w = window as IdleWindow;
    const listenerOpts: AddEventListenerOptions = { capture: true, passive: true };
    let done = false;

    const fire = () => {
      if (done) return;
      done = true;
      window.clearTimeout(cap);
      window.removeEventListener("load", onLoad);
      for (const ev of INTERACTION_EVENTS) window.removeEventListener(ev, fire, listenerOpts);
      resolve();
    };
    function onLoad() {
      // `load` can fire a frame BEFORE the hero photo is actually painted,
      // and an idle callback can run in that gap. Wait for the next frame
      // to be produced first (rAF, then a task after it), then for idle.
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          if (typeof w.requestIdleCallback === "function") {
            w.requestIdleCallback(fire, { timeout: IDLE_TIMEOUT_MS });
          } else {
            // Safari has no requestIdleCallback — a short timeout lets any
            // load handlers finish first.
            window.setTimeout(fire, 200);
          }
        }, 0);
      });
    }

    const cap = window.setTimeout(fire, CAP_MS);
    for (const ev of INTERACTION_EVENTS) window.addEventListener(ev, fire, listenerOpts);
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
  });
  return pending;
}

/** `true` once afterLoadIdle() has resolved; false during SSR + hydration. */
export function useAfterLoadIdle(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    void afterLoadIdle().then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}
