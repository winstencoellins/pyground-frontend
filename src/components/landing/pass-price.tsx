import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

/** The access pass price in Rupiah from the API (the same config checkout charges). Cached for hours, refreshed on save. */
async function fetchPassPrice() {
  "use cache";
  cacheLife("hours");
  cacheTag("pass-price"); // dropped when an admin saves pricing (app/actions/pass-price.ts)
  const res = await fetch(`${process.env.API_URL ?? "http://localhost:3001"}/api/payments/pass`);
  const price = res.ok ? ((await res.json()) as { price?: unknown }).price : undefined;
  // Throwing (not returning null) so a failure isn't cached; the caller falls back.
  if (!Number.isInteger(price)) throw new Error(`pass price unavailable (${res.status})`);
  return price as number;
}

/**
 * Rendered per request, not at build time: the API isn't reachable while the web app builds (e.g. Railway's
 * private network). Wrap in <Suspense>; the landing page shell stays static.
 */
export async function PassPrice({ locale, fallback }: { locale: string; fallback: string }) {
  await connection();
  const price = await fetchPassPrice().catch((e) => {
    // No API (e.g. a landing-only deploy): show PASS_PRICE if set, else the fallback text.
    const fixed = Number(process.env.PASS_PRICE);
    if (Number.isInteger(fixed) && fixed > 0) return fixed;
    console.error(e);
    return null;
  });
  if (price === null) return <span className="text-[1.4rem]">{fallback}</span>;
  return <>Rp{price.toLocaleString(locale === "id" ? "id-ID" : "en-US")}</>;
}
