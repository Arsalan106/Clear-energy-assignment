import React from 'react';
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
import { fetchTrips, OrderCard } from '@ce/shared';
import type { TripStop } from '@ce/shared';

const DRIVER_ID = 'd-101';
const BRAND = '#0F766E';

export function TodaysTripScreen() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['trips', DRIVER_ID],
    queryFn: ({ signal }) => fetchTrips({ driverId: DRIVER_ID }, signal),
  });

  const activeStop = data?.find((s) => s.status === 'active');
  const stopsCount = data?.length ?? 0;

  // ── Loading state ─────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header stopsCount={0} activeStop={undefined} />
        <View style={styles.centeredFill}>
          <ActivityIndicator size="large" color={BRAND} />
          <Text style={styles.loadingText}>Loading today's trip…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (isError) {
    const msg =
      error && typeof error === 'object' && 'message' in error
        ? String((error as { message: string }).message)
        : 'Could not load trip. Please try again.';
    return (
      <SafeAreaView style={styles.container}>
        <Header stopsCount={0} activeStop={undefined} />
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

  // ── Empty state ───────────────────────────────────────────────────────────
  if (!data || data.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Header stopsCount={0} activeStop={undefined} />
        <View style={styles.centeredFill}>
          <Text style={styles.emptyEmoji}>🚛</Text>
          <Text style={styles.emptyTitle}>No stops today</Text>
          <Text style={styles.emptyMsg}>You have no assigned deliveries for today.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header stopsCount={stopsCount} activeStop={activeStop} />

      {/* Decorative map placeholder (as per mockup note) */}
      <MapPlaceholder activeStop={activeStop} />

      {/* Stops list — success state */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.orderId}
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
          <OrderCard variant="driver" data={item} />
        )}
      />
    </SafeAreaView>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Header({
  stopsCount,
  activeStop,
}: {
  stopsCount: number;
  activeStop: TripStop | undefined;
}) {
  return (
    <View style={styles.header}>
      <Text style={styles.headerBack}>←</Text>
      <Text style={styles.headerTitle}>Today's route</Text>
      {stopsCount > 0 && (
        <View style={styles.stopsChip}>
          <Text style={styles.stopsChipText}>{stopsCount} stops</Text>
        </View>
      )}
    </View>
  );
}

function MapPlaceholder({ activeStop }: { activeStop: TripStop | undefined }) {
  return (
    <View style={styles.mapContainer}>
      {/* Static SVG route line */}
      <View style={styles.mapLine} />
      <View style={styles.truckBadge}>
        <Text style={styles.truckEmoji}>🚛</Text>
      </View>
      {activeStop && activeStop.etaMin != null && (
        <View style={styles.etaOverlay}>
          <View style={styles.etaDot} />
          <Text style={styles.etaOverlayText}>
            ETA next stop ·{' '}
            <Text style={styles.etaOverlayBrand}>{activeStop.etaMin} min</Text>
          </Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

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
    gap: 12,
  },
  headerBack: {
    fontSize: 20,
    color: '#475569',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  stopsChip: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  stopsChipText: {
    color: BRAND,
    fontSize: 11,
    fontWeight: '700',
  },
  // Map placeholder
  mapContainer: {
    height: 160,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  mapLine: {
    position: 'absolute',
    width: '80%',
    height: 3,
    backgroundColor: BRAND,
    opacity: 0.4,
    borderStyle: 'dashed',
    borderWidth: 0,
  },
  truckBadge: {
    backgroundColor: BRAND,
    borderRadius: 9999,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  truckEmoji: {
    fontSize: 24,
  },
  etaOverlay: {
    position: 'absolute',
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  etaDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  etaOverlayText: {
    fontSize: 12,
    color: '#0f172a',
    fontWeight: '600',
  },
  etaOverlayBrand: {
    color: BRAND,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  separator: {
    height: 8,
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
  errorEmoji: { fontSize: 40, marginBottom: 8 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  errorMsg: { fontSize: 14, color: '#64748b', textAlign: 'center', marginTop: 4 },
  retryBtn: {
    marginTop: 16,
    backgroundColor: BRAND,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  emptyEmoji: { fontSize: 40, marginBottom: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  emptyMsg: { fontSize: 14, color: '#64748b', textAlign: 'center', marginTop: 4 },
});
