import { notFound } from "next/navigation";

/** Any URL no other route matches lands here, so it gets the localized [locale]/not-found page. */
export default function CatchAll() {
  notFound();
}
