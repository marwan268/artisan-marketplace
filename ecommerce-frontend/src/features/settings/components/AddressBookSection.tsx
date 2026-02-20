import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import EditableSection from "@/features/settings/components/EditableSection";

const KEY = "settings.address";

function AddressBookSection() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const schema = useMemo(
    () =>
      z.object({
        addressLine1: z.string().trim().min(2, t("settings.addressRequired")),
        addressLine2: z.string().trim().optional(),
        city: z.string().trim().min(2, t("settings.cityRequired")),
        state: z.string().trim().min(2, t("settings.stateRequired")),
        zipCode: z.string().trim().min(3, t("settings.zipRequired")),
        country: z.string().trim().min(2, t("settings.countryRequired")),
      }),
    [t],
  );
  type FormValues = z.infer<typeof schema>;
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
    },
  });

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (!stored) return;
    try {
      form.reset(JSON.parse(stored));
    } catch {
      // Ignore invalid local storage.
    }
  }, [form]);

  const values = form.watch();

  const onSubmit = (data: FormValues) => {
    localStorage.setItem(KEY, JSON.stringify(data));
    toast.success(t("settings.addressSaved"));
    setIsEditing(false);
  };

  return (
    <EditableSection
      title={t("settings.addressBook")}
      description={t("settings.addressBookDescription")}
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <div className="text-sm text-muted-foreground">
          <p>{values.addressLine1 || t("settings.noAddressSaved")}</p>
          {values.addressLine1 && (
            <p>
              {values.city}, {values.state} {values.zipCode}, {values.country}
            </p>
          )}
        </div>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="addressLine1"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="settings-address-line-1">
                  {t("settings.addressLine1")}
                </FieldLabel>
                <Input {...field} id="settings-address-line-1" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="addressLine2"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="settings-address-line-2">
                  {t("settings.addressLine2")}
                </FieldLabel>
                <Input {...field} id="settings-address-line-2" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Controller
              name="city"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-city">{t("settings.city")}</FieldLabel>
                  <Input {...field} id="settings-city" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="state"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-state">{t("settings.state")}</FieldLabel>
                  <Input {...field} id="settings-state" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="zipCode"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="settings-zip-code">{t("settings.zipCode")}</FieldLabel>
                  <Input {...field} id="settings-zip-code" aria-invalid={fieldState.invalid} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <Controller
            name="country"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="settings-country">{t("settings.country")}</FieldLabel>
                <Input {...field} id="settings-country" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="flex items-center gap-2">
            <Button type="submit">{t("settings.saveAddress")}</Button>
            <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
              {t("settings.done")}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </EditableSection>
  );
}

export default AddressBookSection;
