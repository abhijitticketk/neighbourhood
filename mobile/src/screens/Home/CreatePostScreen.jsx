import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { feedApi } from '../../api/feedApi';
import { getErrorMessage } from '../../utils/errorMessage';
import { COLORS, POST_TYPE_COLORS } from '../../constants/colors';

const TYPES = Object.entries(POST_TYPE_COLORS).map(([key, v]) => ({ key, label: v.label }));

export default function CreatePostScreen({ navigation }) {
  const neighborhood = useSelector((s) => s.neighborhood.current);
  const [type, setType] = useState('general');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (content.trim().length < 10) {
      return Alert.alert('Too short', 'Post must be at least 10 characters.');
    }
    if (!neighborhood) {
      return Alert.alert('No neighbourhood', 'Join a neighbourhood before posting.');
    }
    setLoading(true);
    try {
      await feedApi.createPost({ neighborhoodId: neighborhood.id, type, content: content.trim() });
      Alert.alert('Posted!', 'Your post is live.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'Failed to post'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Post type</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
        {TYPES.map((t) => {
          const c = POST_TYPE_COLORS[t.key];
          const selected = type === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[
                styles.typeChip,
                { backgroundColor: selected ? c.text : c.bg, borderColor: c.text, borderWidth: 1 },
              ]}
              onPress={() => setType(t.key)}
            >
              <Text style={[styles.typeChipText, { color: selected ? COLORS.surface : c.text }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Text style={styles.label}>What's on your mind?</Text>
      <TextInput
        style={styles.textArea}
        value={content}
        onChangeText={setContent}
        placeholder="Share something with your neighbourhood..."
        placeholderTextColor={COLORS.textSecondary}
        multiline
        maxLength={2000}
        autoFocus
      />
      <Text style={styles.charCount}>{content.length}/2000</Text>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Posting...' : 'Post'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 10 },
  typeRow: { marginBottom: 24 },
  typeChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, marginRight: 8 },
  typeChipText: { fontSize: 13, fontWeight: '600' },
  textArea: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    minHeight: 160,
    textAlignVertical: 'top',
  },
  charCount: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'right', marginTop: 6, marginBottom: 24 },
  button: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 16, alignItems: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: COLORS.surface, fontWeight: '700', fontSize: 16 },
});
