export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

export const formatDate = (value?: string): string => {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
};
