"use server";

import { updateTag } from "next/cache";
import { getMe } from "@/lib/session";

/** After an admin saves pricing: drop the cached pass price so the landing and billing pages show the new one. */
export async function refreshPassPrice() {
  if ((await getMe())?.role !== "ADMIN") return;
  updateTag("pass-price");
}
