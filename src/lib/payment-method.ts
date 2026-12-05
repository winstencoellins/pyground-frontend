import { getTranslations } from "next-intl/server";

/** Midtrans payment_type -> the name people know ("qris" -> "QRIS"); an unknown type shows its raw code. */
export async function getPaymentMethodName(locale: "id" | "en") {
  const t = await getTranslations({ locale, namespace: "Common.paymentMethods" });
  return (type: string | null | undefined) => {
    if (!type) return "—";
    const key = type as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : type.replaceAll("_", " ");
  };
}
