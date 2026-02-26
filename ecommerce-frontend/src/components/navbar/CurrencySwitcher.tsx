import { useCurrencyStore, type AppCurrency } from "@/stores/currency.store";
import { cn } from "@/lib/utils";

interface CurrencySwitcherProps {
  className?: string;
}

const CURRENCIES: AppCurrency[] = ["MAD", "USD"];

function CurrencySwitcher({ className }: CurrencySwitcherProps) {
  const currency = useCurrencyStore((state) => state.currency);
  const setCurrency = useCurrencyStore((state) => state.setCurrency);

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-background p-1 shadow-sm",
        className,
      )}
    >
      {CURRENCIES.map((code) => (
        <button
          key={code}
          type="button"
          className={cn(
            "rounded-full px-3 py-1.5 text-sm font-semibold transition",
            currency === code
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
          onClick={() => setCurrency(code)}
          aria-pressed={currency === code}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

export default CurrencySwitcher;
