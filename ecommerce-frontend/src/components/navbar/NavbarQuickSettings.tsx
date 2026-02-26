import { Coins, Globe, Palette, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useUpdateCurrentUser } from "@/features/users/api/use-update-current-user";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import CurrencySwitcher from "@/components/navbar/CurrencySwitcher";
import { useCurrencyStore } from "@/stores/currency.store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

type LanguageCode = "en" | "fr" | "ar";

const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
  { code: "ar", label: "AR" },
];

function NavbarQuickSettings() {
  const { i18n, t } = useTranslation();
  const updateCurrentUser = useUpdateCurrentUser();
  const currency = useCurrencyStore((state) => state.currency);
  const currentLang = (i18n.resolvedLanguage ||
    i18n.language ||
    "en") as LanguageCode;
  const isRtl = currentLang === "ar";
  const currentLangLabel = currentLang.toUpperCase();

  const handleChangeLanguage = async (lang: LanguageCode) => {
    await i18n.changeLanguage(lang);
    localStorage.setItem("app.language", lang);

    if (localStorage.getItem("token")) {
      void updateCurrentUser.mutateAsync({ language: lang }).catch(() => {
        // Keep UI responsive even when profile sync fails.
      });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition hover:bg-accent hover:text-foreground md:inline-flex"
          aria-label={t("settings.settings")}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-72 p-3">
        <DropdownMenuLabel className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {t("settings.settings")}
        </DropdownMenuLabel>
        <p className="px-1 pt-1 text-sm text-muted-foreground">
          {t("settings.language")}: {currentLangLabel} •{" "}
          {t("settings.currency")}: {currency}
        </p>

        <div className="mt-2 space-y-2 px-1 space-x-4">
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            {t("settings.language")}
          </p>
          <div className="inline-flex items-center rounded-full border border-border bg-background p-1 shadow-sm">
            {LANGUAGE_OPTIONS.map((option) => (
              <Button
                key={option.code}
                type="button"
                variant={currentLang === option.code ? "default" : "ghost"}
                size="sm"
                className="h-8 rounded-full px-3 text-sm"
                onClick={() => void handleChangeLanguage(option.code)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        <DropdownMenuSeparator className="my-3" />

        <div className="space-y-2 px-1 space-x-4">
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Coins className="h-3.5 w-3.5" />
            {t("settings.currency")}
          </p>
          <CurrencySwitcher />
        </div>

        <DropdownMenuSeparator className="my-3" />

        <div className="flex items-center justify-between px-1">
          <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Palette className="h-3.5 w-3.5" />
            {t("settings.currentTheme")}
          </p>
          <AnimatedThemeToggler className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-accent" />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default NavbarQuickSettings;
