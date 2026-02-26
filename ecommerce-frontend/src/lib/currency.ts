import { useTranslation } from "react-i18next";

import type { AppCurrency } from "@/stores/currency.store";
import { useCurrencyStore } from "@/stores/currency.store";

const MAD_TO_USD_RATE = Number(import.meta.env.VITE_MAD_TO_USD_RATE ?? "0.1");

const resolveLocale = (language: string, currency: AppCurrency): string => {
  if (currency === "MAD") {
    if (language === "ar") return "ar-MA";
    if (language === "fr") return "fr-MA";
    return "fr-MA";
  }

  if (language === "ar") return "ar";
  if (language === "fr") return "fr-FR";
  return "en-US";
};

export const convertFromMad = (valueMad: number, currency: AppCurrency): number => {
  if (!Number.isFinite(valueMad)) return 0;
  if (currency === "USD") return valueMad * MAD_TO_USD_RATE;
  return valueMad;
};

export const formatCurrencyFromMad = (
  valueMad: number,
  currency: AppCurrency,
  language: string,
): string => {
  const value = convertFromMad(valueMad, currency);
  return new Intl.NumberFormat(resolveLocale(language, currency), {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

export const useCurrencyFormatter = () => {
  const { i18n } = useTranslation();
  const currency = useCurrencyStore((state) => state.currency);
  const language = i18n.resolvedLanguage || i18n.language || "en";

  return {
    currency,
    formatCurrency: (valueMad: number) =>
      formatCurrencyFromMad(valueMad, currency, language),
  };
};

