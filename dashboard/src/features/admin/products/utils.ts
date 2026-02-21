export const ITEMS_PER_PAGE = 20;
export const LOW_STOCK_THRESHOLD = 5;

export const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
  }).format(date);
};

export const formatPrice = (value: number) =>
  new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export function getStockStatus(quantity: number): "in_stock" | "low_stock" | "out_of_stock" {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
}

export const getStockBadgeClass = (status: "in_stock" | "low_stock" | "out_of_stock") => {
  switch (status) {
    case "in_stock":
      return "border-emerald-300 bg-emerald-50 text-emerald-700";
    case "low_stock":
      return "border-amber-300 bg-amber-50 text-amber-700";
    case "out_of_stock":
      return "border-rose-300 bg-rose-50 text-rose-700";
    default:
      return "border-muted bg-muted/20 text-muted-foreground";
  }
};

export const formatStockStatusLabel = (status: "in_stock" | "low_stock" | "out_of_stock") => {
  switch (status) {
    case "in_stock":
      return "In stock";
    case "low_stock":
      return "Low stock";
    case "out_of_stock":
      return "Out of stock";
    default:
      return "Unknown";
  }
};
