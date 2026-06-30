import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, Image,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { launchImageLibrary } from 'react-native-image-picker';
import { usersApi } from '../../api/usersApi';
import { updateUser } from '../../store/authSlice';
import { storage } from '../../utils/storage';
import { COLORS } from '../../constants/colors';

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [neighborhoods, setNeighborhoods] = useState([]);

  useEffect(() => {
    usersApi.getMyNeighborhoods()
      .then((res) => setNeighborhoods(res.data.data.items))
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await usersApi.updateMe({ name: name.trim(), bio: bio.trim() || undefined });
      const updated = { ...user, ...data.data };
      await storage.saveUser(updated);
      dispatch(updateUser(data.data));
      setEditing(false);
    } catch {
      Alert.alert('Error', 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarPick = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.7 });
    if (result.didCancel || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const formData = new FormData();
    formData.append('avatar', { uri: asset.uri, type: asset.type, name: asset.fileName || 'avatar.jpg' });

    try {
      const { data } = await usersApi.uploadAvatar(formData);
      const updated = { ...user, avatarUrl: data.data.avatarUrl };
      await storage.saveUser(updated);
      dispatch(updateUser({ avatarUrl: data.data.avatarUrl }));
    } catch {
      Alert.alert('Error', 'Failed to upload avatar');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <TouchableOpacity onPress={handleAvatarPick}>
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarFallbackText}>{(user?.name || '?')[0].toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.editBadge}><Text style={{ color: COLORS.surface, fontSize: 12 }}>✎</Text></View>
        </TouchableOpacity>
        <Text style={styles.phone}>{user?.phone}</Text>
        <Text style={styles.role}>{user?.role}</Text>
      </View>

      {/* Profile info */}
      {editing ? (
        <View style={styles.form}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} maxLength={60} />
          <Text style={styles.label}>Bio</Text>
          <TextInput style={[styles.input, styles.textArea]} value={bio} onChangeText={setBio} multiline maxLength={200} />
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditing(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
              <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardInfo}>
              <Text style={styles.userName}>{user?.name || 'No name set'}</Text>
              {user?.bio ? <Text style={styles.userBio}>{user.bio}</Text> : null}
            </View>
            <TouchableOpacity onPress={() => setEditing(true)}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Neighbourhoods */}
      <Text style={styles.sectionTitle}>My Neighbourhoods</Text>
      {neighborhoods.map((n) => (
        <View key={n.id} style={styles.nhCard}>
          <Text style={styles.nhName}>{n.name}</Text>
          {n.isPrimary && <Text style={styles.primary}>Primary</Text>}
        </View>
      ))}
      {neighborhoods.length < 3 && (
        <TouchableOpacity style={styles.joinBtn} onPress={() => Alert.alert('Feature', 'Neighbourhood join coming soon')}>
          <Text style={styles.joinText}>+ Join a Neighbourhood</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.settingsLink} onPress={() => navigation.navigate('Settings')}>
        <Text style={styles.settingsText}>⚙️ Settings</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatarImg: { width: 88, height: 88, borderRadius: 44 },
  avatarFallback: { width: 88, height: 88, borderRadius: 44, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarFallbackText: { color: COLORS.surface, fontSize: 36, fontWeight: '700' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  phone: { marginTop: 10, fontSize: 15, color: COLORS.textSecondary },
  role: { fontSize: 12, color: COLORS.primary, fontWeight: '600', textTransform: 'uppercase', marginTop: 4 },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, padding: 16, marginBottom: 24 },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start' },
  cardInfo: { flex: 1 },
  userName: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  userBio: { fontSize: 14, color: COLORS.textSecondary, marginTop: 6 },
  editLink: { color: COLORS.primary, fontWeight: '600', fontSize: 14 },
  form: { marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text, backgroundColor: COLORS.surface, marginBottom: 16 },
  textArea: { minHeight: 90, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { color: COLORS.text, fontWeight: '600' },
  saveBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveText: { color: COLORS.surface, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  nhCard: { backgroundColor: COLORS.surface, borderRadius: 10, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nhName: { fontWeight: '600', color: COLORS.text },
  primary: { fontSize: 11, color: COLORS.primary, fontWeight: '700', backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  joinBtn: { borderRadius: 10, paddingVertical: 14, borderWidth: 1.5, borderColor: COLORS.primary, borderStyle: 'dashed', alignItems: 'center', marginBottom: 24 },
  joinText: { color: COLORS.primary, fontWeight: '600' },
  settingsLink: { padding: 16, backgroundColor: COLORS.surface, borderRadius: 12, alignItems: 'center', marginBottom: 32 },
  settingsText: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
});
