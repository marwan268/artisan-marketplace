import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useUpdateCurrentUser } from "@/features/users/api/use-update-current-user";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type LanguageCode = "en" | "fr" | "ar";

const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
];

function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const updateCurrentUser = useUpdateCurrentUser();
  const currentLang = (i18n.resolvedLanguage || i18n.language || "en") as LanguageCode;
  const isRtl = currentLang === "ar";

  const handleChangeLanguage = async (lang: LanguageCode) => {
    await i18n.changeLanguage(lang);
    localStorage.setItem("app.language", lang);

    if (localStorage.getItem("token")) {
      void updateCurrentUser.mutateAsync({ language: lang }).catch(() => {
        // Keep language switch smooth even if profile sync fails.
      });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition hover:bg-accent"
          aria-label="Change language"
        >
          <Globe className="h-4 w-4" />
          {currentLang.toUpperCase()}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={isRtl ? "start" : "end"}
        className="w-40 text-start"
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.code}
            onClick={() => void handleChangeLanguage(option.code)}
            className={currentLang === option.code ? "font-semibold" : ""}
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default LanguageSwitcher;
