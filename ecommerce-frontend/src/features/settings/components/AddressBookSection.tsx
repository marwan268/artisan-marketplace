import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import EditableSection from "@/features/settings/components/EditableSection";

const schema = z.object({
  addressLine1: z.string().trim().min(2, "Address is required."),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, "City is required."),
  state: z.string().trim().min(2, "State is required."),
  zipCode: z.string().trim().min(3, "ZIP code is required."),
  country: z.string().trim().min(2, "Country is required."),
});

type FormValues = z.infer<typeof schema>;

const KEY = "settings.address";

function AddressBookSection() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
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
    toast.success("Address saved locally.");
    setIsEditing(false);
  };

  return (
    <EditableSection
      title={t("settings.addressBook")}
      description="UI scaffold for now. Backend API can be connected later."
      isEditing={isEditing}
      onToggleEdit={() => setIsEditing((prev) => !prev)}
      summary={
        <div className="text-sm text-muted-foreground">
          <p>{values.addressLine1 || "No address saved yet."}</p>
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
                <FieldLabel htmlFor="settings-address-line-1">Address line 1</FieldLabel>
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
                <FieldLabel htmlFor="settings-address-line-2">Address line 2</FieldLabel>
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
                  <FieldLabel htmlFor="settings-city">City</FieldLabel>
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
                  <FieldLabel htmlFor="settings-state">State</FieldLabel>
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
                  <FieldLabel htmlFor="settings-zip-code">ZIP code</FieldLabel>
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
                <FieldLabel htmlFor="settings-country">Country</FieldLabel>
                <Input {...field} id="settings-country" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="flex items-center gap-2">
            <Button type="submit">Save address</Button>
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
