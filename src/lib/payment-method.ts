import { getTranslations } from "next-intl/server";

/** The methods the checkout page offers, grouped as shown. Must match the API's PAYMENT_METHODS. */
export const METHOD_GROUPS = {
  va: [
    "VIRTUAL_ACCOUNT_BCA",
    "VIRTUAL_ACCOUNT_BANK_MANDIRI",
    "VIRTUAL_ACCOUNT_BRI",
    "VIRTUAL_ACCOUNT_BNI",
    "VIRTUAL_ACCOUNT_BANK_PERMATA",
    // Last: for anyone whose bank isn't listed above (a transfer from any bank).
    "VIRTUAL_ACCOUNT_DOKU",
  ],
} as const;
export type PaymentMethod = (typeof METHOD_GROUPS)[keyof typeof METHOD_GROUPS][number];

/** Each method's logo in public/payment (SVGs: banks' from Wikimedia Commons, DOKU's from doku.com). */
export const METHOD_LOGO: Record<PaymentMethod, string> = {
  VIRTUAL_ACCOUNT_BCA: "/payment/bca.svg",
  VIRTUAL_ACCOUNT_BANK_MANDIRI: "/payment/mandiri.svg",
  VIRTUAL_ACCOUNT_BRI: "/payment/bri.svg",
  VIRTUAL_ACCOUNT_BNI: "/payment/bni.svg",
  VIRTUAL_ACCOUNT_BANK_PERMATA: "/payment/permata.svg",
  VIRTUAL_ACCOUNT_DOKU: "/payment/doku.svg",
};

/** DOKU channel id -> the name people know ("VIRTUAL_ACCOUNT_BCA" -> "BCA Virtual Account"); unknown ids show raw. */
export async function getPaymentMethodName(locale: "id" | "en") {
  const t = await getTranslations({ locale, namespace: "Common.paymentMethods" });
  return (type: string | null | undefined) => {
    if (!type) return "—";
    const key = type as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : type.replaceAll("_", " ");
  };
}
