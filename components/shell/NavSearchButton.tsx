"use client";

import { useHydrated } from "@/lib/useHydrated";
import { preloadCommandK } from "./CommandKLauncher";

/**
 * NavSearchButton — visible affordance in the navbar that opens the ⌘K
 * palette. Imported by Nav.tsx so the keyboard shortcut isn't the only
 * discovery path (and mobile users have a tap target).
 *
 * Uses a custom DOM event instead of a shared context to avoid having to
 * wrap the app in another Provider just to communicate "open me".
 *
 * Lives in its own file (split out of CommandK.tsx, Jun 2026) so that the
 * heavy ⌘K palette can be lazy-loaded via next/dynamic in
 * ConditionalChrome WITHOUT this small, always-rendered button dragging
 * the palette's code back into the initial bundle. It carries its own
 * copy of the tiny SearchIcon for the same reason — a shared icon module
 * would re-couple the two and undo the code-split.
 *
 * Since Dec 2026 the palette chunk is fetched only on demand (see
 * CommandKLauncher). Hover / focus / touchstart here start that fetch a
 * beat before the click, so the palette still opens without a visible wait.
 */
function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, color: "var(--ink-3)" }}
    >
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M14 14L18 18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NavSearchButton() {
  // Reads false until hydration so the server HTML and the first client
  // paint agree on the shortcut hint; see lib/useHydrated.
  const hydrated = useHydrated();
  const isMac =
    hydrated &&
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPod|iPad/i.test(navigator.platform || navigator.userAgent);

  const open = () => {
    window.dispatchEvent(new CustomEvent("bipe:cmdk-open"));
  };

  return (
    <button
      type="button"
      onClick={open}
      onPointerEnter={preloadCommandK}
      onFocus={preloadCommandK}
      onTouchStart={preloadCommandK}
      className="nav-search-btn"
      aria-label="Search BIPE site (Command-K)"
      title="Search · ⌘K"
    >
      <SearchIcon />
      <span className="nav-search-btn-label">Search</span>
      <span className="nav-search-btn-kbd" aria-hidden="true">
        <kbd>{isMac ? "⌘" : "Ctrl"}</kbd>
        <kbd>K</kbd>
      </span>
    </button>
  );
}
