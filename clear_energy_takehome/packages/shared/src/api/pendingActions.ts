import { apiClient } from './client';
import type { PendingAction } from '../types';

export interface FetchPendingActionsParams {
  adminId: string;
}

/**
 * GET /pending-actions?adminId={id}
 * Returns items pending an admin's action, sorted by SLA-breach risk.
 * The AbortSignal is forwarded so React Query can cancel on unmount.
 */
export async function fetchPendingActions(
  params: FetchPendingActionsParams,
  signal?: AbortSignal,
): Promise<PendingAction[]> {
  const response = await apiClient.get<PendingAction[]>('/pending-actions', {
    params,
    signal,
  });
  return response.data;
}
