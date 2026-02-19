import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EditableSectionProps {
  title: string;
  description?: string;
  summary: ReactNode;
  isEditing: boolean;
  onToggleEdit: () => void;
  children: ReactNode;
}

function EditableSection({
  title,
  description,
  summary,
  isEditing,
  onToggleEdit,
  children,
}: EditableSectionProps) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        <Button type="button" variant={isEditing ? "outline" : "default"} onClick={onToggleEdit}>
          {isEditing ? t("settings.cancel") : t("settings.edit")}
        </Button>
      </CardHeader>
      <CardContent>
        {summary}
        <div
          className={cn(
            "grid transition-all duration-300 ease-out",
            isEditing ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">{children}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default EditableSection;
