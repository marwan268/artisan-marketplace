import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CheckoutValues } from "@/features/orders/hooks/use-checkout-page";

interface CheckoutPaymentCardProps {
  form: UseFormReturn<CheckoutValues>;
}

function CheckoutPaymentCard({ form }: CheckoutPaymentCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <CardTitle>{t("checkout.paymentMethod")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3">
          <input type="radio" value="cod" className="h-4 w-4" {...form.register("paymentMethod")} />
          <div>
            <p className="text-sm font-medium">{t("checkout.cashOnDelivery")}</p>
            <p className="text-xs text-muted-foreground">{t("checkout.payOnArrival")}</p>
          </div>
        </label>
        <div className="space-y-1.5">
          <Label htmlFor="notes">{t("checkout.orderNotesOptional")}</Label>
          <Textarea
            id="notes"
            rows={4}
            placeholder={t("checkout.notesPlaceholder")}
            {...form.register("notes")}
          />
          {form.formState.errors.notes && (
            <p className="text-xs text-destructive">{form.formState.errors.notes.message}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default CheckoutPaymentCard;
