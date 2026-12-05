import "server-only";
import { cache } from "react";
import { serverApi } from "./api-server";

/**
 * GET /api/marketer for the visitor, deduped per request. `status` is 401 without a session and 403 when the
 * account isn't a marketer; `data` is null then.
 */
export const getMarketer = cache(async () => {
  const { data, error } = await (await serverApi()).api.marketer.get();
  return { data: error ? null : data, status: error?.status ?? 200 };
});
