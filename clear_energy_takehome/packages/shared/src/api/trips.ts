import { apiClient } from './client';
import type { TripStop } from '../types';

export interface FetchTripsParams {
  driverId: string;
}

/**
 * GET /trips?driverId={id}
 * Returns today's trip stops for the given driver, sorted by seq.
 * The AbortSignal is forwarded so React Query can cancel on unmount.
 */
export async function fetchTrips(
  params: FetchTripsParams,
  signal?: AbortSignal,
): Promise<TripStop[]> {
  const response = await apiClient.get<TripStop[]>('/trips', {
    params,
    signal,
  });
  return response.data;
}
