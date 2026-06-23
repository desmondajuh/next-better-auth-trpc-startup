  import getSymbolFromCurrency from "currency-symbol-map";
  // import currencyToSymbolMap from 'currency-symbol-map'
  

export function detectUserCurrency(): string {
  try {
    // 1️⃣ Try to get the currency from the user's locale
    const localeCurrency =
      Intl.NumberFormat().resolvedOptions().currency ||
      new Intl.NumberFormat().resolvedOptions().locale;

    // 2️⃣ If browser supports currency detection, use it
    if (typeof localeCurrency === "string" && localeCurrency.length === 3) {
      const supported = ["NGN", "GHS", "ZAR", "USD"];
      if (supported.includes(localeCurrency.toUpperCase())) {
        return localeCurrency.toUpperCase();
      }
    }

    // 3️⃣ Use region-based fallback (from locale)
    const locale = Intl.DateTimeFormat().resolvedOptions().locale || "";

    if (locale.includes("NG") || locale.includes("Nigeria")) return "NGN";
    if (locale.includes("GH") || locale.includes("Ghana")) return "GHS";
    if (locale.includes("ZA") || locale.includes("South Africa")) return "ZAR";

    // 4️⃣ If not matched, default to USD
    return "USD";
  } catch (error) {
    console.warn("Currency detection failed, defaulting to USD:", error);
    return "USD";
  }
}

export function getCurrencySymbol(code: string): string {
  const symbols: Record<string, string> = {
    USD: "$",
    NGN: "₦",
    GHS: "₵",
    KES: "KSh",
    ZAR: "R",
    EUR: "€",
    GBP: "£",
  };

  return symbols[code] || code;
}

export const useCurrency = (symbol: string) => {
  return getSymbolFromCurrency(symbol);
};


// Paystack Helpers

export function isPaystackSupported(currencyCode: string): boolean {
  return getPaystackSupportedCurrencies().includes(currencyCode.toUpperCase());
}

export function getPaystackSupportedCurrencies(): string[] {
  return ["NGN", "GHS", "ZAR", "USD"];
}

export function getPriceInCurrency(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plan: any,
  currencyCode: string,
  billingCycle: "monthly" | "yearly",
): string {
  // Check if plan has currency-specific pricing
  if (plan.currencyPrices && typeof plan.currencyPrices === "object") {
    const currencyPrice = plan.currencyPrices[currencyCode];
    if (currencyPrice) {
      return currencyPrice[billingCycle] || "0.00";
    }
  }

  // Fallback to base currency price
  return billingCycle === "monthly"
    ? plan.monthlyPrice?.toString() || "0.00"
    : plan.yearlyPrice?.toString() || "0.00";
}

export function getSmallestUnit(currencyCode: string): number {
  // Most currencies use 100 (cents, kobo, pesewas)
  // Some use different units
  const units: Record<string, number> = {
    USD: 100, // cents
    NGN: 100, // kobo
    GHS: 100, // pesewas
    ZAR: 100, // cents
    KES: 100, // cents
    EUR: 100, // cents
    GBP: 100, // pence
  };

  return units[currencyCode] || 100;
}

/**
 * Convert amount to smallest unit for payment processor
 */
export function toSmallestUnit(amount: number, currencyCode: string): number {
  const unit = getSmallestUnit(currencyCode);
  return Math.round(amount * unit);
}
