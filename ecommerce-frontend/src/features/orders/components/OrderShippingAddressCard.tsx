import type { UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ShippingAddress } from "@/services/api/orders";
import type { ShippingAddressValues } from "@/features/orders/hooks/use-order-details-page";

interface OrderShippingAddressCardProps {
  shippingAddress: ShippingAddress;
  canEditAddress: boolean;
  isEditingAddress: boolean;
  setIsEditingAddress: (value: boolean | ((prev: boolean) => boolean)) => void;
  addressForm: UseFormReturn<ShippingAddressValues>;
  onSubmitAddress: (values: ShippingAddressValues) => Promise<void>;
  isSaving: boolean;
}

function OrderShippingAddressCard({
  shippingAddress,
  canEditAddress,
  isEditingAddress,
  setIsEditingAddress,
  addressForm,
  onSubmitAddress,
  isSaving,
}: OrderShippingAddressCardProps) {
  return (
    <Card className="rounded-2xl border-border/70">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">Shipping Address</CardTitle>
          {canEditAddress && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditingAddress((prev) => !prev)}
            >
              {isEditingAddress ? "Cancel" : "Edit"}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-1 text-sm text-muted-foreground">
        {isEditingAddress ? (
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={addressForm.handleSubmit(onSubmitAddress)}
          >
            <div className="space-y-1">
              <Label htmlFor="shipping-first-name">First name</Label>
              <Input id="shipping-first-name" {...addressForm.register("firstName")} />
              {addressForm.formState.errors.firstName && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.firstName.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="shipping-last-name">Last name</Label>
              <Input id="shipping-last-name" {...addressForm.register("lastName")} />
              {addressForm.formState.errors.lastName && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.lastName.message}
                </p>
              )}
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="shipping-address">Address</Label>
              <Input id="shipping-address" {...addressForm.register("address")} />
              {addressForm.formState.errors.address && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.address.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="shipping-city">City</Label>
              <Input id="shipping-city" {...addressForm.register("city")} />
              {addressForm.formState.errors.city && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.city.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="shipping-postal-code">Postal code</Label>
              <Input id="shipping-postal-code" {...addressForm.register("postalCode")} />
              {addressForm.formState.errors.postalCode && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.postalCode.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="shipping-country">Country</Label>
              <Input id="shipping-country" {...addressForm.register("country")} />
              {addressForm.formState.errors.country && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.country.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="shipping-phone">Phone</Label>
              <Input id="shipping-phone" {...addressForm.register("phone")} />
              {addressForm.formState.errors.phone && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.phone.message}
                </p>
              )}
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="shipping-email">Email (optional)</Label>
              <Input id="shipping-email" {...addressForm.register("email")} />
              {addressForm.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {addressForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditingAddress(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save address"}
              </Button>
            </div>
          </form>
        ) : (
          <>
            <p>
              {shippingAddress.firstName} {shippingAddress.lastName}
            </p>
            <p>{shippingAddress.address}</p>
            <p>
              {shippingAddress.city}, {shippingAddress.postalCode}
            </p>
            <p>{shippingAddress.country}</p>
            <p>{shippingAddress.phone}</p>
            {shippingAddress.email && <p>{shippingAddress.email}</p>}
            {canEditAddress && (
              <p className="pt-2 text-xs text-muted-foreground">
                You can update this address while the order is pending.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default OrderShippingAddressCard;
