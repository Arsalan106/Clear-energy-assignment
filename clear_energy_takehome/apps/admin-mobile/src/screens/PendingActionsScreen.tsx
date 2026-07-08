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
  SectionList,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPendingActions, OrderCard } from '@ce/shared';
import type { PendingAction, PendingActionCategory } from '@ce/shared';

const ADMIN_ID = 'a-201';
const BRAND = '#0F766E';

// ─── Category helpers ─────────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<PendingActionCategory, string> = {
  cash: 'Cash',
  mi_empty: 'MI Empty',
  mi_full: 'MI Full',
  prior_delivery: 'Prior Delivery',
  unassigned: 'Unassigned Orders',
  verification: 'Verification',
  branch_assign: 'Branch Assign',
  kyc: 'KYC',
};

const CATEGORY_COLORS: Record<PendingActionCategory, { text: string; bg: string; border: string }> = {
  cash: { text: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
  mi_empty: { text: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  mi_full: { text: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  prior_delivery: { text: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
  unassigned: { text: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  verification: { text: '#db2777', bg: '#fdf2f8', border: '#fbcfe8' },
  branch_assign: { text: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  kyc: { text: '#e11d48', bg: '#fff1f2', border: '#fecdd3' },
};

interface Section {
  category: PendingActionCategory;
  data: PendingAction[];
}

function groupByCategory(items: PendingAction[]): Section[] {
  const map = new Map<PendingActionCategory, PendingAction[]>();
  for (const item of items) {
    const existing = map.get(item.category) ?? [];
    map.set(item.category, [...existing, item]);
  }
  return Array.from(map.entries()).map(([category, data]) => ({ category, data }));
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export function PendingActionsScreen() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['pending-actions', ADMIN_ID],
    queryFn: ({ signal }) => fetchPendingActions({ adminId: ADMIN_ID }, signal),
  });

  const sections = data ? groupByCategory(data) : [];
  const totalCount = data?.length ?? 0;
  const categoryCount = sections.length;

  // ── Loading state ─────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <GradientHeader totalCount={0} categoryCount={0} />
        <View style={styles.centeredFill}>
          <ActivityIndicator size="large" color={BRAND} />
          <Text style={styles.loadingText}>Loading pending actions…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (isError) {
    const msg =
      error && typeof error === 'object' && 'message' in error
        ? String((error as { message: string }).message)
        : 'Could not load pending actions. Please try again.';
    return (
      <SafeAreaView style={styles.container}>
        <GradientHeader totalCount={0} categoryCount={0} />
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
        <GradientHeader totalCount={0} categoryCount={0} />
        <View style={styles.centeredFill}>
          <Text style={styles.emptyEmoji}>✅</Text>
          <Text style={styles.emptyTitle}>All clear!</Text>
          <Text style={styles.emptyMsg}>No pending actions at the moment.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Success state ─────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <GradientHeader totalCount={totalCount} categoryCount={categoryCount} />
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={BRAND}
          />
        }
        renderSectionHeader={({ section }) => (
          <CategoryGroupHeader section={section} />
        )}
        renderItem={({ item }) => (
          <OrderCard variant="admin" data={item} />
        )}
        SectionSeparatorComponent={() => <View style={styles.sectionGap} />}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
      />
    </SafeAreaView>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function GradientHeader({
  totalCount,
  categoryCount,
}: {
  totalCount: number;
  categoryCount: number;
}) {
  return (
    <View style={styles.gradientHeader}>
      <View style={styles.headerRow}>
        <Text style={styles.headerBack}>←</Text>
        <View style={styles.headerTitleRow}>
          <Text style={styles.zapEmoji}>⚡</Text>
          <Text style={styles.headerTitle}>Pending Actions</Text>
        </View>
        <Text style={styles.filterIcon}>⊟</Text>
      </View>
      <View style={styles.headerCountRow}>
        <Text style={styles.countNumber}>{totalCount}</Text>
        <Text style={styles.countLabel}>
          {totalCount === 0
            ? 'no items'
            : `items across ${categoryCount} categories`}
        </Text>
      </View>
      <Text style={styles.sortedLabel}>Sorted by SLA-breach risk · Banjara Hills</Text>
    </View>
  );
}

function CategoryGroupHeader({ section }: { section: Section }) {
  const colors = CATEGORY_COLORS[section.category];
  const breachedCount = section.data.filter(
    (i) => i.ageMinutes > i.slaMinutes,
  ).length;

  // Find min slaMinutes in group
  const slaMin = Math.min(...section.data.map((i) => i.slaMinutes));
  const slaLabel =
    slaMin >= 1440
      ? `${slaMin / 60}h`
      : `${slaMin}m`;

  return (
    <View
      style={[
        styles.groupHeader,
        { backgroundColor: colors.bg, borderColor: colors.border },
      ]}
    >
      <View style={styles.flex1}>
        <Text style={[styles.groupTitle, { color: '#0f172a' }]}>
          {CATEGORY_LABELS[section.category]}
        </Text>
        <Text style={styles.groupMeta}>
          SLA {slaLabel} · {section.data.length} pending
          {breachedCount > 0 ? ` · ${breachedCount} breached` : ''}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  gradientHeader: {
    backgroundColor: BRAND,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  headerBack: {
    color: '#fff',
    fontSize: 20,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  zapEmoji: {
    fontSize: 14,
  },
  headerTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 17,
  },
  filterIcon: {
    color: '#fff',
    fontSize: 20,
  },
  headerCountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  countNumber: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 40,
  },
  countLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginBottom: 4,
  },
  sortedLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    marginTop: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionGap: {
    height: 16,
  },
  itemSeparator: {
    height: 1,
    backgroundColor: '#f1f5f9',
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
  },
  flex1: {
    flex: 1,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  groupMeta: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  centeredFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 8,
  },
  loadingText: { marginTop: 12, fontSize: 14, color: '#64748b' },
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
