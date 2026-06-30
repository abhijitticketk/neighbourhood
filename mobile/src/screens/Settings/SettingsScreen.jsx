import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import { clearNeighborhood } from '../../store/neighborhoodSlice';
import { authApi } from '../../api/authApi';
import { storage } from '../../utils/storage';
import { COLORS } from '../../constants/colors';

const Row = ({ label, onPress, destructive = false }) => (
  <TouchableOpacity style={styles.row} onPress={onPress}>
    <Text style={[styles.rowText, destructive && styles.danger]}>{label}</Text>
    <Text style={styles.arrow}>›</Text>
  </TouchableOpacity>
);

export default function SettingsScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          try {
            const refreshToken = await storage.getRefreshToken();
            if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
          } finally {
            await storage.clear();
            dispatch(logout());
            dispatch(clearNeighborhood());
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <Row label="Edit Profile" onPress={() => navigation.navigate('MyProfile')} />
        <Row label="My Neighbourhoods" onPress={() => Alert.alert('Neighbourhoods', 'Manage from Profile screen')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <Row label="Notification Preferences" onPress={() => Alert.alert('Coming soon')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        <Row label="Report a Problem" onPress={() => Alert.alert('Coming soon')} />
        <Row label="About Neighbourhood OS" onPress={() => Alert.alert('Neighbourhood OS', 'v1.0.0\nBuilt for hyperlocal communities.')} />
      </View>

      <View style={styles.section}>
        <Row label={loggingOut ? 'Logging out...' : 'Log Out'} onPress={handleLogout} destructive />
      </View>

      <Text style={styles.version}>Signed in as {user?.phone}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  section: { backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 16, overflow: 'hidden' },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', padding: 16, paddingBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, borderTopWidth: 1, borderColor: COLORS.border },
  rowText: { fontSize: 15, color: COLORS.text },
  danger: { color: COLORS.error },
  arrow: { fontSize: 20, color: COLORS.textSecondary },
  version: { textAlign: 'center', color: COLORS.textSecondary, fontSize: 13, marginTop: 8 },
});
