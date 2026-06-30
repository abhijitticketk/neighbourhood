import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { updateUser } from '../../store/authSlice';
import { usersApi } from '../../api/usersApi';
import { storage } from '../../utils/storage';
import { getErrorMessage } from '../../utils/errorMessage';
import { COLORS } from '../../constants/colors';

export default function ProfileSetupScreen() {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert('Name required', 'Please enter your name.');
    setLoading(true);
    try {
      const { data } = await usersApi.updateMe({ name: name.trim(), bio: bio.trim() || undefined });
      const updated = data.data;
      await storage.saveUser(updated);
      dispatch(updateUser(updated));
      // AppNavigator reacts to the updated user — if name is now set it will show Main
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'Failed to save profile'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set up your profile</Text>
      <Text style={styles.subtitle}>Help your neighbours know who you are</Text>

      <Text style={styles.label}>Your Name *</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Full name"
        placeholderTextColor={COLORS.textSecondary}
        maxLength={60}
        autoFocus
      />

      <Text style={styles.label}>Bio (optional)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={bio}
        onChangeText={setBio}
        placeholder="Tell your neighbourhood about yourself..."
        placeholderTextColor={COLORS.textSecondary}
        multiline
        maxLength={200}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Done'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 32, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 36 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    marginBottom: 20,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: COLORS.surface, fontWeight: '700', fontSize: 16 },
});
