import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import EditableSection from "@/features/settings/components/EditableSection";

type ThemePreference = "light" | "dark" | "system";

function AppearanceSection() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const currentTheme = (theme as ThemePreference) || "system";

  const summaryTheme = useMemo(() => {
    if (currentTheme === "system") {
      return `${t("settings.system")} (${resolvedTheme || t("settings.light")})`;
    }
    if (currentTheme === "dark") return t("settings.dark");
    if (currentTheme === "light") return t("settings.light");
    return t("settings.system");
  }, [currentTheme, resolvedTheme, t]);

  const onChangeTheme = (value: ThemePreference) => {
    setTheme(value);
    toast.success(t("settings.themeChanged", { value: t(`settings.${value}`) }));
  };

  return (
    <EditableSection
      title={t("settings.appearance")}
      description={t("settings.appearanceDescription")}
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <p className="text-sm text-muted-foreground">
          {t("settings.currentTheme")}: {summaryTheme}
        </p>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={currentTheme === "light" ? "default" : "outline"}
          onClick={() => onChangeTheme("light")}
        >
          {t("settings.light")}
        </Button>
        <Button
          type="button"
          variant={currentTheme === "dark" ? "default" : "outline"}
          onClick={() => onChangeTheme("dark")}
        >
          {t("settings.dark")}
        </Button>
        <Button
          type="button"
          variant={currentTheme === "system" ? "default" : "outline"}
          onClick={() => onChangeTheme("system")}
        >
          {t("settings.system")}
        </Button>
        <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
          {t("settings.done")}
        </Button>
      </div>
    </EditableSection>
  );
}

export default AppearanceSection;
