/**
 * Shared media-query strings. Keep these in sync with the matching
 * `@media (max-width: 640px), (max-width: 900px) and (orientation: portrait)`
 * breakpoint used by globals.css / phone.module.css / card.module.css, and
 * with the `@media (max-width: 640px)` block in app/about/page.module.css.
 */
export const MOBILE_LAYOUT_QUERY =
  "(max-width: 640px), (max-width: 900px) and (orientation: portrait)";

export const ABOUT_MOBILE_QUERY = "(max-width: 640px)";

export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const queryCache = new Map<string, MediaQueryList>();

/** Lazily create and reuse MediaQueryList objects (browser only). */
export function getMediaQuery(query: string): MediaQueryList | null {
  if (typeof window === "undefined") return null;
  let mql = queryCache.get(query);
  if (!mql) {
    mql = window.matchMedia(query);
    queryCache.set(query, mql);
  }
  return mql;
}

export function prefersReducedMotion(): boolean {
  return getMediaQuery(REDUCED_MOTION_QUERY)?.matches ?? false;
}
