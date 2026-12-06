import { getTranslations } from "next-intl/server";

/** The methods the checkout page offers, grouped as shown. Must match the API's PAYMENT_METHODS. */
export const METHOD_GROUPS = {
  qris: ["QRIS"],
  va: [
    "VIRTUAL_ACCOUNT_BCA",
    "VIRTUAL_ACCOUNT_BANK_MANDIRI",
    "VIRTUAL_ACCOUNT_BRI",
    "VIRTUAL_ACCOUNT_BNI",
    "VIRTUAL_ACCOUNT_BANK_PERMATA",
  ],
  ewallet: ["EMONEY_SHOPEE_PAY", "EMONEY_OVO", "EMONEY_DANA"],
  card: ["CREDIT_CARD"],
} as const;
export type PaymentMethod = (typeof METHOD_GROUPS)[keyof typeof METHOD_GROUPS][number];

/** DOKU channel id -> the name people know ("VIRTUAL_ACCOUNT_BCA" -> "BCA Virtual Account"); unknown ids show raw. */
export async function getPaymentMethodName(locale: "id" | "en") {
  const t = await getTranslations({ locale, namespace: "Common.paymentMethods" });
  return (type: string | null | undefined) => {
    if (!type) return "—";
    const key = type as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : type.replaceAll("_", " ");
  };
}
