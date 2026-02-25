import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/services/api/auth";
import { useUpdateProfile } from "@/features/profile/api/use-update-profile";

const LANGUAGES = [
  { value: "en" as const, label: "English" },
  { value: "fr" as const, label: "Fran\u00e7ais" },
  { value: "ar" as const, label: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629" },
];

interface PreferencesFormProps {
  user: AuthUser;
}

export function PreferencesForm({ user }: PreferencesFormProps) {
  const updateProfile = useUpdateProfile();
  const [language, setLanguage] = useState<"en" | "fr" | "ar">(user.language ?? "en");

  const hasChanges = language !== (user.language ?? "en");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(
      { language },
      {
        onSuccess: () => toast.success("Preferences updated"),
        onError: (err: unknown) => {
          const message =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          toast.error(message || "Failed to update preferences");
        },
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferences</CardTitle>
        <CardDescription>Manage your language and display settings</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="language" className="text-sm font-medium">
              Language
            </label>
            <div className="flex gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() => setLanguage(lang.value)}
                  className={cn(
                    "rounded-md border px-4 py-2 text-sm font-medium transition-colors",
                    language === lang.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={!hasChanges || updateProfile.isPending}>
              {updateProfile.isPending && <LoaderCircle className="h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
