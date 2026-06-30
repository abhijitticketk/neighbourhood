import React, { useState, useEffect, useCallback } from 'react';
import {
  View, FlatList, TouchableOpacity, Text, StyleSheet,
  RefreshControl, Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { marketplaceApi } from '../../api/marketplaceApi';
import ListingCard from '../../components/ListingCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { COLORS } from '../../constants/colors';

export default function MarketplaceScreen({ navigation }) {
  const neighborhood = useSelector((s) => s.neighborhood.current);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetch = useCallback(async (p = 1, append = false) => {
    if (!neighborhood) return;
    try {
      const res = await marketplaceApi.getListings({ neighborhoodId: neighborhood.id, page: p, limit: 20 });
      const { items, hasMore: more } = res.data.data;
      setListings((prev) => (append ? [...prev, ...items] : items));
      setHasMore(more);
      setPage(p);
    } catch {
      Alert.alert('Error', 'Failed to load listings');
    }
  }, [neighborhood]);

  useEffect(() => {
    if (!neighborhood) { setLoading(false); return; }
    fetch().finally(() => setLoading(false));
  }, [neighborhood]);

  const onRefresh = async () => { setRefreshing(true); await fetch(); setRefreshing(false); };
  const onEndReached = async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    await fetch(page + 1, true);
    setLoadingMore(false);
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <View style={styles.container}>
      <FlatList
        data={listings}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ListingCard item={item} onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={<EmptyState emoji="🛍️" title="No listings yet" subtitle="Be the first to sell something!" />}
        ListFooterComponent={loadingMore ? <LoadingSpinner /> : null}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateListing')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: 16 },
  fab: {
    position: 'absolute', bottom: 20, right: 20, width: 52, height: 52, borderRadius: 26,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', elevation: 6,
  },
  fabText: { color: COLORS.surface, fontSize: 28, lineHeight: 32 },
});
