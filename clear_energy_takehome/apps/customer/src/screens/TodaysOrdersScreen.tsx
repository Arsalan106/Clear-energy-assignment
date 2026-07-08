import React, { useReducer } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchOrders, OrderCard, formatPrice } from '@ce/shared';
import type { Order, OrderStatus } from '@ce/shared';

// ─── Filter logic ─────────────────────────────────────────────────────────────

type FilterKey = 'all' | 'active' | 'delivered' | 'returns';

const FILTER_LABELS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'returns', label: 'Returns' },
];

const ACTIVE_STATUSES: OrderStatus[] = ['placed', 'assigned', 'out_for_delivery'];
const DELIVERED_STATUSES: OrderStatus[] = ['delivered'];
const RETURN_STATUSES: OrderStatus[] = ['returned', 'cancelled'];

function filterOrders(orders: Order[], filter: FilterKey): Order[] {
  switch (filter) {
    case 'all':
      return orders;
    case 'active':
      return orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
    case 'delivered':
      return orders.filter((o) => DELIVERED_STATUSES.includes(o.status));
    case 'returns':
      return orders.filter((o) => RETURN_STATUSES.includes(o.status));
  }
}

// ─── Reducer for local filter state ──────────────────────────────────────────

type FilterAction = { type: 'SET_FILTER'; filter: FilterKey };

function filterReducer(_state: FilterKey, action: FilterAction): FilterKey {
  return action.filter;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

const CUSTOMER_ID = 'c-001';
const BRAND = '#0F766E';

export function TodaysOrdersScreen() {
  const [activeFilter, dispatch] = useReducer(filterReducer, 'all');

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['orders', CUSTOMER_ID],
    queryFn: ({ signal }) => fetchOrders({ customerId: CUSTOMER_ID }, signal),
  });

  const filteredOrders = data ? filterOrders(data, activeFilter) : [];

  // ── Loading state ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header />
        <View style={styles.centeredFill}>
          <ActivityIndicator size="large" color={BRAND} />
          <Text style={styles.loadingText}>Loading your orders…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────
  if (isError) {
    const msg =
      error && typeof error === 'object' && 'message' in error
        ? String((error as { message: string }).message)
        : 'Could not load orders. Please try again.';
    return (
      <SafeAreaView style={styles.container}>
        <Header />
        <View style={styles.centeredFill}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorMsg}>{msg}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header />

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {FILTER_LABELS.map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.chip,
              activeFilter === key ? styles.chipActive : styles.chipInactive,
            ]}
            onPress={() => dispatch({ type: 'SET_FILTER', filter: key })}
            accessibilityLabel={`Filter: ${label}`}
            accessibilityState={{ selected: activeFilter === key }}
          >
            <Text
              style={[
                styles.chipText,
                activeFilter === key
                  ? styles.chipTextActive
                  : styles.chipTextInactive,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Empty state */}
      {filteredOrders.length === 0 ? (
        <View style={styles.centeredFill}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyTitle}>No orders here</Text>
          <Text style={styles.emptyMsg}>
            {activeFilter === 'all'
              ? "You haven't placed any orders yet."
              : `No ${activeFilter} orders.`}
          </Text>
        </View>
      ) : (
        /* Success state */
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={BRAND}
            />
          }
          renderItem={({ item }) => (
            <View>
              <OrderCard variant="customer" data={item} />
              {/* Show price below the card */}
              <Text style={styles.priceLabel}>{formatPrice(item.amountPaise)}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function Header() {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>My Orders</Text>
      <Text style={styles.headerIcon}>🔍</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  headerIcon: {
    fontSize: 20,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  chipActive: {
    backgroundColor: '#0F766E',
  },
  chipInactive: {
    backgroundColor: '#f1f5f9',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#fff',
  },
  chipTextInactive: {
    color: '#475569',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  separator: {
    height: 10,
  },
  priceLabel: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
    marginLeft: 16,
    fontWeight: '600',
  },
  centeredFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 8,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
  errorEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  errorMsg: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
  },
  retryBtn: {
    marginTop: 16,
    backgroundColor: '#0F766E',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  emptyMsg: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
  },
});
