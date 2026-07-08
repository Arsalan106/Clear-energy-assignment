import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import type {
  Order,
  TripStop,
  PendingAction,
  OrderCardProps,
  OrderStatus,
  TripStopStatus,
  PendingActionCategory,
} from '../types';

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const BRAND = '#0F766E';
const BRAND_DARK = '#0E5D56';

// ─── Status helpers ───────────────────────────────────────────────────────────

function statusLabel(status: OrderStatus): string {
  switch (status) {
    case 'placed':
      return 'Placed';
    case 'assigned':
      return 'Assigned';
    case 'out_for_delivery':
      return 'Out for delivery';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled · Refund processed';
    case 'returned':
      return 'Returned';
  }
}

function statusColor(status: OrderStatus): string {
  switch (status) {
    case 'placed':
    case 'assigned':
      return '#6366f1'; // indigo
    case 'out_for_delivery':
      return '#059669'; // emerald
    case 'delivered':
      return '#64748b'; // slate
    case 'cancelled':
    case 'returned':
      return '#e11d48'; // rose
  }
}

// ─── Category helpers (admin) ─────────────────────────────────────────────────

interface CategoryMeta {
  label: string;
  color: string;
  bg: string;
}

const CATEGORY_META: Record<PendingActionCategory, CategoryMeta> = {
  cash: { label: 'Cash', color: '#059669', bg: '#ecfdf5' },
  mi_empty: { label: 'MI Empty', color: '#d97706', bg: '#fffbeb' },
  mi_full: { label: 'MI Full', color: '#d97706', bg: '#fffbeb' },
  prior_delivery: { label: 'Prior Delivery', color: '#0284c7', bg: '#f0f9ff' },
  unassigned: { label: 'Unassigned', color: '#7c3aed', bg: '#f5f3ff' },
  verification: { label: 'Verification', color: '#db2777', bg: '#fdf2f8' },
  branch_assign: { label: 'Branch Assign', color: '#ea580c', bg: '#fff7ed' },
  kyc: { label: 'KYC', color: '#e11d48', bg: '#fff1f2' },
};

function actionLabel(action: PendingAction['action']): string {
  switch (action) {
    case 'approve':
      return 'Approve';
    case 'route':
      return 'Route';
    case 'decide':
      return 'Decide';
    case 'assign':
      return 'Assign →';
    case 'remind':
      return 'Remind';
    case 'review':
      return 'Review';
  }
}

function formatAge(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

// ─── Customer variant ─────────────────────────────────────────────────────────

function CustomerCard({ data }: { data: Order }) {
  const color = statusColor(data.status);
  const dateStr = new Date(data.placedAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <View style={styles.customerCard}>
      <View style={styles.customerIconWrap}>
        {/* Cylinder placeholder (Lucide not available in RN) */}
        <View style={styles.cylinderIcon} />
      </View>
      <View style={styles.flex1}>
        <Text style={styles.orderId}>{data.id}</Text>
        <Text style={styles.skuName}>{data.sku.name}</Text>
        <Text style={[styles.statusText, { color }]}>
          {statusLabel(data.status)}
        </Text>
      </View>
      <Text style={styles.dateText}>{dateStr}</Text>
    </View>
  );
}

// ─── Driver variant ───────────────────────────────────────────────────────────

function DriverCard({ data }: { data: TripStop }) {
  const isActive = data.status === 'active';
  const isDone = data.status === 'done';

  const seqBgColor = isDone ? '#d1fae5' : isActive ? BRAND : '#f1f5f9';
  const seqTextColor = isDone ? BRAND_DARK : isActive ? '#fff' : '#475569';

  const cardStyle: ViewStyle[] = [styles.driverCard];
  if (isActive) {
    cardStyle.push(styles.driverCardActive);
  }

  return (
    <View style={cardStyle}>
      <View style={[styles.seqBadge, { backgroundColor: seqBgColor }]}>
        {isDone ? (
          <Text style={[styles.seqText, { color: BRAND_DARK }]}>✓</Text>
        ) : (
          <Text style={[styles.seqText, { color: seqTextColor }]}>
            {data.seq}
          </Text>
        )}
      </View>
      <View style={styles.flex1}>
        <Text
          style={[
            styles.orderId,
            { color: isActive ? BRAND : '#64748b' },
          ]}
        >
          {data.orderId}
        </Text>
        <Text style={styles.skuName}>
          {data.customerName} · {data.sku}
        </Text>
        <Text style={styles.addressText}>{data.address}</Text>
      </View>
      {isActive && data.etaMin != null && (
        <View style={styles.etaBadge}>
          <Text style={styles.etaText}>{data.etaMin} min</Text>
        </View>
      )}
    </View>
  );
}

// ─── Admin variant ────────────────────────────────────────────────────────────

function AdminCard({ data }: { data: PendingAction }) {
  const meta = CATEGORY_META[data.category];
  const isSlaBreached = data.ageMinutes > data.slaMinutes;
  const ageColor = isSlaBreached ? '#e11d48' : '#94a3b8';

  return (
    <View style={[styles.adminCard, { borderColor: meta.color + '40' }]}>
      <View style={styles.flex1}>
        <Text style={[styles.adminId, { color: meta.color }]}>{data.id}</Text>
        <Text style={styles.adminSummary} numberOfLines={2}>
          {data.summary}
        </Text>
        <Text style={[styles.adminAge, { color: ageColor }]}>
          {isSlaBreached ? '⚠ ' : ''}
          {formatAge(data.ageMinutes)}
          {isSlaBreached ? ' · SLA breached' : ` · SLA ${formatAge(data.slaMinutes)}`}
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.actionChip, { backgroundColor: meta.color }]}
        accessibilityLabel={`${actionLabel(data.action)} ${data.id}`}
      >
        <Text style={styles.actionChipText}>{actionLabel(data.action)}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Main export: one component, three variants ───────────────────────────────

export function OrderCard(props: OrderCardProps) {
  switch (props.variant) {
    case 'customer':
      return <CustomerCard data={props.data} />;
    case 'driver':
      return <DriverCard data={props.data} />;
    case 'admin':
      return <AdminCard data={props.data} />;
  }
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  flex1: { flex: 1 },

  // Customer
  customerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  customerIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#fff7ed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cylinderIcon: {
    width: 20,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#ea580c',
    opacity: 0.8,
  },
  orderId: {
    fontSize: 11,
    color: '#94a3b8',
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  skuName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 2,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  dateText: {
    fontSize: 11,
    color: '#94a3b8',
  },

  // Driver
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  driverCardActive: {
    borderWidth: 2,
    borderColor: BRAND,
  },
  seqBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seqText: {
    fontSize: 14,
    fontWeight: '700',
  },
  addressText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 1,
  },
  etaBadge: {
    backgroundColor: BRAND,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  etaText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },

  // Admin
  adminCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
    borderWidth: 1,
  },
  adminId: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  adminSummary: {
    fontSize: 12,
    color: '#334155',
    marginTop: 2,
  },
  adminAge: {
    fontSize: 10,
    marginTop: 2,
  },
  actionChip: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionChipText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});
