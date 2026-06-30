import React, { useState, useEffect, useCallback } from 'react';
import {
  View, FlatList, Text, TouchableOpacity, StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { notificationsApi } from '../../api/notificationsApi';
import { clearUnread } from '../../store/notificationsSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { COLORS } from '../../constants/colors';

const timeAgo = (d) => {
  const m = Math.floor((Date.now() - new Date(d)) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
};

export default function NotificationsScreen() {
  const dispatch = useDispatch();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = useCallback(async () => {
    try {
      const res = await notificationsApi.getNotifications({ page: 1, limit: 50 });
      setNotifications(res.data.data.items);
    } catch { Alert.alert('Error', 'Failed to load notifications'); }
  }, []);

  useEffect(() => {
    fetch().finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      dispatch(clearUnread());
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const markOne = async (id) => {
    await notificationsApi.markRead(id).catch(() => {});
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const onRefresh = async () => { setRefreshing(true); await fetch(); setRefreshing(false); };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <View style={styles.container}>
      {notifications.some((n) => !n.isRead) && (
        <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
          <Text style={styles.markAllText}>Mark all as read</Text>
        </TouchableOpacity>
      )}
      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, !item.isRead && styles.unread]}
            onPress={() => markOne(item.id)}
          >
            <View style={styles.dot}>{!item.isRead && <View style={styles.dotInner} />}</View>
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemBody}>{item.body}</Text>
              <Text style={styles.itemTime}>{timeAgo(item.createdAt)}</Text>
            </View>
          </TouchableOpacity>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={<EmptyState emoji="🔔" title="No notifications yet" />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { paddingBottom: 20 },
  markAllBtn: { paddingHorizontal: 20, paddingVertical: 12, alignItems: 'flex-end' },
  markAllText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  item: { flexDirection: 'row', padding: 16, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderColor: COLORS.border, gap: 12 },
  unread: { backgroundColor: COLORS.primaryLight },
  dot: { width: 10, paddingTop: 5 },
  dotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  itemContent: { flex: 1 },
  itemTitle: { fontWeight: '700', color: COLORS.text, fontSize: 14, marginBottom: 4 },
  itemBody: { fontSize: 13, color: COLORS.text, lineHeight: 18 },
  itemTime: { fontSize: 11, color: COLORS.textSecondary, marginTop: 6 },
});
