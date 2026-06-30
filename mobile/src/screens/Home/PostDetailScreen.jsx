import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, RefreshControl, Image,
} from 'react-native';
import { useSelector } from 'react-redux';
import { feedApi } from '../../api/feedApi';
import { POST_TYPE_COLORS, COLORS } from '../../constants/colors';
import LoadingSpinner from '../../components/LoadingSpinner';

const timeAgo = (d) => {
  const m = Math.floor((Date.now() - new Date(d)) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export default function PostDetailScreen({ route }) {
  const { postId } = route.params;
  const me = useSelector((s) => s.auth.user);
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [postRes, commentsRes] = await Promise.all([
        feedApi.getPost(postId),
        feedApi.getComments(postId),
      ]);
      setPost(postRes.data.data);
      setComments(commentsRes.data.data.items);
      feedApi.viewPost(postId).catch(() => {});
    } catch {
      Alert.alert('Error', 'Failed to load post');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => { load(); }, []);

  const submitComment = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await feedApi.createComment(postId, { content: comment.trim() });
      setComment('');
      load();
    } catch {
      Alert.alert('Error', 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!post) return null;

  const typeStyle = POST_TYPE_COLORS[post.type] || POST_TYPE_COLORS.general;

  return (
    <View style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}>
        <View style={styles.postCard}>
          <View style={styles.headerRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(post.authorName || '?')[0].toUpperCase()}</Text>
            </View>
            <View>
              <Text style={styles.author}>{post.authorName}</Text>
              <Text style={styles.time}>{timeAgo(post.createdAt)}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: typeStyle.bg }]}>
              <Text style={[styles.badgeText, { color: typeStyle.text }]}>{typeStyle.label}</Text>
            </View>
          </View>
          <Text style={styles.content}>{post.content}</Text>
          {post.images?.map((img) => (
            <Image key={img.id} source={{ uri: img.url }} style={styles.image} resizeMode="cover" />
          ))}
        </View>

        <Text style={styles.sectionTitle}>Comments ({comments.length})</Text>
        {comments.map((c) => (
          <View key={c.id} style={styles.commentCard}>
            <Text style={styles.commentAuthor}>{c.authorName}</Text>
            <Text style={styles.commentContent}>{c.content}</Text>
            <Text style={styles.commentTime}>{timeAgo(c.createdAt)}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.commentInput}
          value={comment}
          onChangeText={setComment}
          placeholder="Write a comment..."
          placeholderTextColor={COLORS.textSecondary}
        />
        <TouchableOpacity
          style={[styles.sendBtn, submitting && { opacity: 0.6 }]}
          onPress={submitComment}
          disabled={submitting}
        >
          <Text style={styles.sendText}>↑</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  postCard: { backgroundColor: COLORS.surface, padding: 16, margin: 16, borderRadius: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.surface, fontWeight: '700' },
  author: { fontWeight: '600', color: COLORS.text },
  time: { fontSize: 12, color: COLORS.textSecondary },
  badge: { marginLeft: 'auto', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  content: { fontSize: 15, color: COLORS.text, lineHeight: 22 },
  image: { width: '100%', height: 200, borderRadius: 8, marginTop: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, paddingHorizontal: 16, marginBottom: 8 },
  commentCard: { backgroundColor: COLORS.surface, margin: 8, marginHorizontal: 16, padding: 12, borderRadius: 10 },
  commentAuthor: { fontWeight: '600', color: COLORS.text, fontSize: 13 },
  commentContent: { color: COLORS.text, fontSize: 14, marginTop: 4 },
  commentTime: { color: COLORS.textSecondary, fontSize: 11, marginTop: 4 },
  inputRow: { flexDirection: 'row', padding: 12, backgroundColor: COLORS.surface, borderTopWidth: 1, borderColor: COLORS.border, gap: 8 },
  commentInput: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14, color: COLORS.text },
  sendBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  sendText: { color: COLORS.surface, fontSize: 18, fontWeight: '700' },
});
