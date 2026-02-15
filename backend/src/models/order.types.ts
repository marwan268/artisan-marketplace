export interface OrderQueryParams {
  page?: string;
  limit?: string;
  sort?: string;
  fields?: string;
  search?: string;
  status?: string;
  seller?: string;
  user?: string;
  startDate?: string;
  endDate?: string;
  isPaid?: string;
  isDelivered?: string;
  minTotal?: string;
  maxTotal?: string;
}
