import React, { useState, useEffect, useCallback } from 'react';
import {
  View, FlatList, TouchableOpacity, Text, StyleSheet,
  RefreshControl, Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { feedApi } from '../../api/feedApi';
import PostCard from '../../components/PostCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { COLORS } from '../../constants/colors';

const PAGE_SIZE = 20;

export default function HomeScreen({ navigation }) {
  const user = useSelector((s) => s.auth.user);
  const neighborhood = useSelector((s) => s.neighborhood.current);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = useCallback(async (p = 1, append = false) => {
    if (!neighborhood) return;
    try {
      const res = await feedApi.getPosts({
        neighborhoodId: neighborhood.id,
        page: p,
        limit: PAGE_SIZE,
      });
      const { items, hasMore: more } = res.data.data;
      setPosts((prev) => (append ? [...prev, ...items] : items));
      setHasMore(more);
      setPage(p);
    } catch {
      Alert.alert('Error', 'Failed to load posts');
    }
  }, [neighborhood]);

  useEffect(() => {
    if (!neighborhood) {
      setLoading(false);
      return;
    }
    fetchPosts(1).finally(() => setLoading(false));

    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('Notifications')}
          style={{ marginRight: 12 }}
        >
          <Text style={{ fontSize: 22 }}>🔔</Text>
        </TouchableOpacity>
      ),
    });
  }, [neighborhood]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPosts(1);
    setRefreshing(false);
  };

  const onEndReached = async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    await fetchPosts(page + 1, true);
    setLoadingMore(false);
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          <EmptyState emoji="🏘️" title="Nothing posted yet" subtitle="Be the first to post in your neighbourhood!" />
        }
        ListFooterComponent={loadingMore ? <LoadingSpinner /> : null}
      />

      {/* FAB — create post */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePost')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: 16 },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  fabText: { color: COLORS.surface, fontSize: 28, lineHeight: 32 },
});
