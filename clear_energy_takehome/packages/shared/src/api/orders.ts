import { apiClient } from './client';
import type { Order } from '../types';

export interface FetchOrdersParams {
  customerId: string;
  limit?: number;
}

/**
 * GET /orders?customerId={id}&limit={n}
 * Returns the customer's recent orders.
 * The AbortSignal is forwarded so React Query can cancel on unmount.
 */
export async function fetchOrders(
  params: FetchOrdersParams,
  signal?: AbortSignal,
): Promise<Order[]> {
  const response = await apiClient.get<Order[]>('/orders', {
    params,
    signal,
  });
  return response.data;
}
