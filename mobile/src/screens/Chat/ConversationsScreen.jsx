import React, { useState, useEffect, useCallback } from 'react';
import {
  View, FlatList, Text, TouchableOpacity, StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { chatApi } from '../../api/chatApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { COLORS } from '../../constants/colors';

const timeAgo = (d) => {
  if (!d) return '';
  const m = Math.floor((Date.now() - new Date(d)) / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
};

export default function ConversationsScreen({ navigation }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = useCallback(async () => {
    try {
      const res = await chatApi.getConversations();
      setConversations(res.data.data.items);
    } catch { Alert.alert('Error', 'Failed to load conversations'); }
  }, []);

  useEffect(() => {
    fetch().finally(() => setLoading(false));
    const interval = setInterval(fetch, 10000); // poll every 10s
    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => { setRefreshing(true); await fetch(); setRefreshing(false); };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <View style={styles.container}>
      <FlatList
        data={conversations}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.row, item.unreadCount > 0 && styles.unread]}
            onPress={() => navigation.navigate('Chat', { conversationId: item.id, title: item.otherUser?.name || 'Chat' })}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(item.otherUser?.name || '?')[0].toUpperCase()}</Text>
            </View>
            <View style={styles.info}>
              <View style={styles.topRow}>
                <Text style={styles.name}>{item.otherUser?.name || 'Unknown'}</Text>
                <Text style={styles.time}>{timeAgo(item.lastMessageAt)}</Text>
              </View>
              <Text style={styles.preview} numberOfLines={1}>{item.lastMessage?.content || 'No messages yet'}</Text>
            </View>
            {item.unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={<EmptyState emoji="💬" title="No conversations yet" subtitle="Contact a seller or service provider to start chatting." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderColor: COLORS.border, gap: 12 },
  unread: { backgroundColor: COLORS.primaryLight },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.surface, fontWeight: '700', fontSize: 18 },
  info: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  name: { fontWeight: '700', color: COLORS.text, fontSize: 15 },
  time: { color: COLORS.textSecondary, fontSize: 12 },
  preview: { color: COLORS.textSecondary, fontSize: 13 },
  badge: { width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: COLORS.surface, fontSize: 11, fontWeight: '700' },
});
