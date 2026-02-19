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
      return `system (${resolvedTheme || "light"})`;
    }
    return currentTheme;
  }, [currentTheme, resolvedTheme]);

  const onChangeTheme = (value: ThemePreference) => {
    setTheme(value);
    toast.success(`Theme changed to ${value}.`);
  };

  return (
    <EditableSection
      title={t("settings.appearance")}
      description="Theme preferences."
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={<p className="text-sm text-muted-foreground">Current theme: {summaryTheme}</p>}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={currentTheme === "light" ? "default" : "outline"}
          onClick={() => onChangeTheme("light")}
        >
          Light
        </Button>
        <Button
          type="button"
          variant={currentTheme === "dark" ? "default" : "outline"}
          onClick={() => onChangeTheme("dark")}
        >
          Dark
        </Button>
        <Button
          type="button"
          variant={currentTheme === "system" ? "default" : "outline"}
          onClick={() => onChangeTheme("system")}
        >
          System
        </Button>
        <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
          {t("settings.done")}
        </Button>
      </div>
    </EditableSection>
  );
}

export default AppearanceSection;
