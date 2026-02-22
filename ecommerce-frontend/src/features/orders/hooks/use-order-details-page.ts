import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

import { useGetOrder } from "@/features/orders/api/use-get-order";
import { useUpdateOrderShippingAddress } from "@/features/orders/api/use-update-order-shipping-address";
import { useBatchTranslation } from "@/features/translations/api/use-batch-translation";
import { getApiErrorMessage } from "@/services/api/errors";

const shippingAddressSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  address: z.string().trim().min(1, "Address is required"),
  city: z.string().trim().min(1, "City is required"),
  postalCode: z.string().trim().min(1, "Postal code is required"),
  country: z.string().trim().min(1, "Country is required"),
  phone: z.string().trim().min(1, "Phone is required"),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
});

export type ShippingAddressValues = z.infer<typeof shippingAddressSchema>;

function useOrderDetailsPage(id: string) {
  const { t, i18n } = useTranslation();
  const { data, isPending, isError } = useGetOrder(id);
  const updateAddressMutation = useUpdateOrderShippingAddress(id);
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  const order = data?.data?.order;
  const orderId = order?.id ?? order?._id ?? id;
  const canEditAddress = order?.status === "pending";

  const itemNames = (order?.orderItems ?? [])
    .map((item) => item.name)
    .filter(Boolean);
  const { t: translateDynamic } = useBatchTranslation(
    itemNames,
    i18n.resolvedLanguage || i18n.language || "en",
  );

  const addressForm = useForm<ShippingAddressValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      address: "",
      city: "",
      postalCode: "",
      country: "",
      phone: "",
      email: "",
    },
  });

  useEffect(() => {
    if (!order?.shippingAddress) return;
    addressForm.reset({
      firstName: order.shippingAddress.firstName ?? "",
      lastName: order.shippingAddress.lastName ?? "",
      address: order.shippingAddress.address ?? "",
      city: order.shippingAddress.city ?? "",
      postalCode: order.shippingAddress.postalCode ?? "",
      country: order.shippingAddress.country ?? "",
      phone: order.shippingAddress.phone ?? "",
      email: order.shippingAddress.email ?? "",
    });
  }, [addressForm, order?.shippingAddress]);

  const onSubmitAddress = async (values: ShippingAddressValues) => {
    try {
      await updateAddressMutation.mutateAsync({
        ...values,
        email: values.email || undefined,
      });
      toast.success("Shipping address updated.");
      setIsEditingAddress(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "errors.failedUpdateShippingAddress"));
    }
  };

  const getOrderItemProductId = (
    product: string | { _id?: string; id?: string } | undefined,
  ): string | null => {
    if (!product) return null;
    if (typeof product === "string") return product;
    return product._id ?? product.id ?? null;
  };

  const sellerLabel =
    typeof order?.seller === "string"
      ? order.seller
      : `${order?.seller?.firstName ?? ""} ${order?.seller?.lastName ?? ""}`.trim() ||
        order?.seller?.email ||
        "N/A";

  return {
    t,
    id,
    order,
    orderId,
    isPending,
    isError,
    sellerLabel,
    canEditAddress,
    isEditingAddress,
    setIsEditingAddress,
    translateDynamic,
    addressForm,
    updateAddressMutation,
    onSubmitAddress,
    getOrderItemProductId,
  };
}

export default useOrderDetailsPage;
