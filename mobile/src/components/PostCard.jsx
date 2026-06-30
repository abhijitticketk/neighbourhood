import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS, POST_TYPE_COLORS } from '../constants/colors';

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export default function PostCard({ post, onPress }) {
  const typeStyle = POST_TYPE_COLORS[post.type] || POST_TYPE_COLORS.general;
  const firstImage = post.images?.[0];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(post.authorName || '?')[0].toUpperCase()}
          </Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.authorName}>{post.authorName || 'Anonymous'}</Text>
          <Text style={styles.time}>{timeAgo(post.createdAt)}</Text>
        </View>
        <View style={[styles.typeBadge, { backgroundColor: typeStyle.bg }]}>
          <Text style={[styles.typeText, { color: typeStyle.text }]}>{typeStyle.label}</Text>
        </View>
      </View>

      {/* Content */}
      <Text style={styles.content} numberOfLines={3}>{post.content}</Text>

      {/* Image */}
      {firstImage ? (
        <Image source={{ uri: firstImage.url }} style={styles.image} resizeMode="cover" />
      ) : null}

      {/* Footer stats */}
      <View style={styles.footer}>
        <Text style={styles.stat}>💬 {post.commentsCount || 0}</Text>
        <Text style={styles.stat}>👁 {post.viewsCount || 0}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarText: { color: COLORS.surface, fontWeight: '700', fontSize: 14 },
  headerInfo: { flex: 1 },
  authorName: { fontWeight: '600', color: COLORS.text, fontSize: 14 },
  time: { color: COLORS.textSecondary, fontSize: 12, marginTop: 1 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  typeText: { fontSize: 11, fontWeight: '600' },
  content: { color: COLORS.text, fontSize: 15, lineHeight: 22, marginBottom: 10 },
  image: { width: '100%', height: 180, borderRadius: 8, marginBottom: 10 },
  footer: { flexDirection: 'row', gap: 16 },
  stat: { color: COLORS.textSecondary, fontSize: 13 },
});
