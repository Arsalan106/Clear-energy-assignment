// ─── Order (GET /orders) ─────────────────────────────────────────────────────

export interface OrderSku {
  code: string;
  name: string;
  qty?: number;
}

export type OrderStatus =
  | 'placed'
  | 'assigned'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  address: string;
  amountPaise: number;
  sku: OrderSku;
  status: OrderStatus;
  placedAt: string; // ISO 8601
  eta: string | null;
}

// ─── TripStop (GET /trips) ───────────────────────────────────────────────────

export type TripStopStatus = 'pending' | 'active' | 'done' | 'skipped';

export interface TripStop {
  seq: number;
  orderId: string;
  driverId: string;
  customerName: string;
  sku: string;
  address: string;
  distanceKm: number;
  status: TripStopStatus;
  etaMin: number | null;
}

// ─── PendingAction (GET /pending-actions) ────────────────────────────────────

export type PendingActionCategory =
  | 'mi_empty'
  | 'mi_full'
  | 'cash'
  | 'prior_delivery'
  | 'unassigned'
  | 'verification'
  | 'branch_assign'
  | 'kyc';

export type PendingActionPriority = 'low' | 'med' | 'high' | 'breached';

export type PendingActionVerb =
  | 'approve'
  | 'route'
  | 'decide'
  | 'assign'
  | 'remind'
  | 'review';

export interface PendingAction {
  id: string;
  adminId: string;
  category: PendingActionCategory;
  summary: string;
  priority: PendingActionPriority;
  ageMinutes: number;
  slaMinutes: number;
  action: PendingActionVerb;
}

// ─── API Error ───────────────────────────────────────────────────────────────

export interface ApiError {
  status: number | null; // null = network error
  message: string;
}

// ─── OrderCard discriminated-union props ─────────────────────────────────────

export type OrderCardProps =
  | { variant: 'customer'; data: Order }
  | { variant: 'driver'; data: TripStop }
  | { variant: 'admin'; data: PendingAction };
