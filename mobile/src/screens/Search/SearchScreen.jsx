import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { searchApi } from '../../api/searchApi';
import { POST_TYPE_COLORS, COLORS } from '../../constants/colors';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';

const TABS = ['all', 'posts', 'marketplace', 'services', 'users'];

export default function SearchScreen({ navigation }) {
  const neighborhood = useSelector((s) => s.neighborhood.current);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('all');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const doSearch = useCallback(async (query) => {
    if (!query.trim()) { setResults(null); return; }
    if (!neighborhood) { Alert.alert('No neighbourhood', 'Join a neighbourhood before searching.'); return; }
    setLoading(true);
    try {
      const res = await searchApi.search({
        neighborhoodId: neighborhood.id,
        q: query,
        type: tab === 'all' ? undefined : tab,
      });
      setResults(res.data.data.results);
    } catch { Alert.alert('Error', 'Search failed'); }
    finally { setLoading(false); }
  }, [tab, neighborhood]);

  const onChangeText = (text) => {
    setQ(text);
    if (text.length >= 2) doSearch(text);
    else setResults(null);
  };

  const allItems = results
    ? [
        ...(results.posts || []).map((p) => ({ ...p, _type: 'post' })),
        ...(results.marketplace || []).map((p) => ({ ...p, _type: 'listing' })),
        ...(results.services || []).map((p) => ({ ...p, _type: 'service' })),
        ...(results.users || []).map((p) => ({ ...p, _type: 'user' })),
      ]
    : [];

  const renderItem = ({ item }) => {
    if (item._type === 'post') {
      const c = POST_TYPE_COLORS[item.type] || POST_TYPE_COLORS.general;
      return (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Home', { screen: 'PostDetail', params: { postId: item.id } })}>
          <View style={[styles.badge, { backgroundColor: c.bg }]}>
            <Text style={[styles.badgeText, { color: c.text }]}>{c.label}</Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.content}</Text>
          <Text style={styles.cardSub}>{item.authorName}</Text>
        </TouchableOpacity>
      );
    }
    if (item._type === 'listing') {
      return (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Marketplace', { screen: 'ListingDetail', params: { listingId: item.id } })}>
          <View style={[styles.badge, { backgroundColor: COLORS.primaryLight }]}>
            <Text style={[styles.badgeText, { color: COLORS.primary }]}>Marketplace</Text>
          </View>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSub}>{item.isFree ? 'Free' : `₹${item.price}`}</Text>
        </TouchableOpacity>
      );
    }
    if (item._type === 'service') {
      return (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Messages', { screen: 'ServicesList', params: { serviceId: item.id } })}>
          <View style={[styles.badge, { backgroundColor: '#f0fdf4' }]}>
            <Text style={[styles.badgeText, { color: '#15803d' }]}>Service</Text>
          </View>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSub}>{item.category}</Text>
        </TouchableOpacity>
      );
    }
    return (
      <TouchableOpacity style={styles.card}>
        <View style={[styles.badge, { backgroundColor: '#f9fafb' }]}>
          <Text style={[styles.badgeText, { color: '#374151' }]}>User</Text>
        </View>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardSub}>{item.neighborhoodName}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.input}
          value={q}
          onChangeText={onChangeText}
          placeholder="Search posts, listings, services, people..."
          placeholderTextColor={COLORS.textSecondary}
          returnKeyType="search"
          onSubmitEditing={() => doSearch(q)}
          autoFocus
        />
      </View>

      {loading && <LoadingSpinner />}

      {!loading && results && allItems.length === 0 && (
        <EmptyState emoji="🔍" title="No results" subtitle={`Nothing found for "${q}"`} />
      )}

      {!loading && results && allItems.length > 0 && (
        <FlatList
          data={allItems}
          keyExtractor={(item) => `${item._type}-${item.id}`}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      {!results && !loading && (
        <EmptyState emoji="🔍" title="Search your neighbourhood" subtitle="Find posts, items, services, and people nearby." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  searchBox: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: 14 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  list: { paddingHorizontal: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 10, padding: 14, marginBottom: 10 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, marginBottom: 8 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  cardTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 4 },
  cardSub: { fontSize: 12, color: COLORS.textSecondary },
});
