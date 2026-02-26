export const formatDate = (value?: string): string => {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
};
