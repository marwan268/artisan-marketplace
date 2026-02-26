import { create } from "zustand";

export type AppCurrency = "MAD" | "USD";

const APP_CURRENCY_KEY = "app.currency";
const PREFS_KEY = "settings.profilePreferences";

const normalizeCurrency = (value?: string): AppCurrency => {
  const upper = value?.toUpperCase();
  return upper === "USD" ? "USD" : "MAD";
};

const readInitialCurrency = (): AppCurrency => {
  if (typeof window === "undefined") return "MAD";

  const direct = window.localStorage.getItem(APP_CURRENCY_KEY);
  if (direct) return normalizeCurrency(direct);

  try {
    const rawPrefs = window.localStorage.getItem(PREFS_KEY);
    if (!rawPrefs) return "MAD";
    const prefs = JSON.parse(rawPrefs) as { currency?: string };
    return normalizeCurrency(prefs.currency);
  } catch {
    return "MAD";
  }
};

const persistCurrency = (currency: AppCurrency) => {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(APP_CURRENCY_KEY, currency);

  try {
    const rawPrefs = window.localStorage.getItem(PREFS_KEY);
    const prefs = rawPrefs ? (JSON.parse(rawPrefs) as Record<string, unknown>) : {};
    window.localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        ...prefs,
        currency,
      }),
    );
  } catch {
    window.localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        currency,
      }),
    );
  }
};

interface CurrencyState {
  currency: AppCurrency;
  setCurrency: (currency: AppCurrency) => void;
}

export const useCurrencyStore = create<CurrencyState>((set) => ({
  currency: readInitialCurrency(),
  setCurrency: (currency) => {
    const next = normalizeCurrency(currency);
    persistCurrency(next);
    set({ currency: next });
  },
}));

