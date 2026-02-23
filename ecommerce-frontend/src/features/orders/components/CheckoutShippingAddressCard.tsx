import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CheckoutValues } from "@/features/orders/hooks/use-checkout-page";

interface CheckoutShippingAddressCardProps {
  form: UseFormReturn<CheckoutValues>;
}

function CheckoutShippingAddressCard({ form }: CheckoutShippingAddressCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle>{t("checkout.shippingAddress")}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="firstName">{t("checkout.firstName")}</Label>
          <Input id="firstName" {...form.register("firstName")} />
          {form.formState.errors.firstName && (
            <p className="text-xs text-destructive">{form.formState.errors.firstName.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lastName">{t("checkout.lastName")}</Label>
          <Input id="lastName" {...form.register("lastName")} />
          {form.formState.errors.lastName && (
            <p className="text-xs text-destructive">{form.formState.errors.lastName.message}</p>
          )}
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="address">{t("checkout.address")}</Label>
          <Input id="address" {...form.register("address")} />
          {form.formState.errors.address && (
            <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="city">{t("checkout.city")}</Label>
          <Input id="city" {...form.register("city")} />
          {form.formState.errors.city && (
            <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="postalCode">{t("checkout.postalCode")}</Label>
          <Input id="postalCode" {...form.register("postalCode")} />
          {form.formState.errors.postalCode && (
            <p className="text-xs text-destructive">{form.formState.errors.postalCode.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="country">{t("checkout.country")}</Label>
          <Input id="country" {...form.register("country")} />
          {form.formState.errors.country && (
            <p className="text-xs text-destructive">{form.formState.errors.country.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">{t("checkout.phone")}</Label>
          <Input id="phone" {...form.register("phone")} />
          {form.formState.errors.phone && (
            <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
          )}
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="email">{t("checkout.email")}</Label>
          <Input id="email" type="email" {...form.register("email")} />
          {form.formState.errors.email && (
            <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default CheckoutShippingAddressCard;
