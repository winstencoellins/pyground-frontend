import { useLocale } from "next-intl";

/**
 * The screen-reader text for a loading.tsx. Those render as client components: on the server, next-intl would
 * read the request headers there (loading.tsx gets no params), which breaks prerendering with cacheComponents.
 * Same words as App.loading in messages/*.json; the client provider carries no messages.
 */
export function useLoadingLabel() {
  return useLocale() === "en" ? "Loading…" : "Memuat…";
}
