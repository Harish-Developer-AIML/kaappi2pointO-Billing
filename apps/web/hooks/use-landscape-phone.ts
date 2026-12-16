"use client";

import { useSyncExternalStore } from "react";

// A phone or tablet turned sideways. The POS then shows categories, menu and
// cart side by side, like on a computer, and keeps the bottom bar:
// - below the desktop layout (lg = 1024 px), any screen held sideways;
// - 1024-1366 px, only touch screens (tablets), which keep the phone/tablet
//   shell through the `touch-landscape` variant in app/globals.css. Keep the
//   second query in step with it.
const QUERY =
  "(orientation: landscape) and (min-width: 600px) and (max-width: 1023.98px), " +
  "(orientation: landscape) and (pointer: coarse) and (min-width: 1024px) and (max-width: 1366px)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function useLandscapePhone(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
