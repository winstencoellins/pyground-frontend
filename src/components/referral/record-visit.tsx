"use client";

import { useEffect } from "react";
import { api } from "@/lib/api";

/**
 * Counts the visit and sets the 30-day referral cookie (through the /api rewrite, so it's first-party). Once per
 * browser tab session: a reload doesn't count as another click.
 */
export function RecordVisit({ handle }: { handle: string }) {
  useEffect(() => {
    const key = `pyg-ref-visit:${handle}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void api.api
      .referrals({ handle })
      .visit.post()
      .catch(() => {});
  }, [handle]);
  return null;
}
