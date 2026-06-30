import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/colors';

const PRICE_LABELS = {
  fixed: 'Fixed',
  hourly: '/hr',
  negotiable: 'Negotiable',
  free: 'Free',
};

export default function ServiceCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.row}>
        <View style={styles.iconBox}>
          <Text style={{ fontSize: 24 }}>🔧</Text>
        </View>
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
            {item.isVerified ? <Text style={styles.verified}>✓ Verified</Text> : null}
          </View>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        </View>
        <View style={styles.priceBox}>
          {item.priceType !== 'free' && item.price ? (
            <Text style={styles.price}>₹{Number(item.price).toLocaleString('en-IN')}</Text>
          ) : null}
          <Text style={styles.priceType}>{PRICE_LABELS[item.priceType]}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  title: { fontSize: 15, fontWeight: '600', color: COLORS.text, flex: 1 },
  verified: { fontSize: 11, color: COLORS.success, fontWeight: '600' },
  category: { fontSize: 12, color: COLORS.primary, marginBottom: 4, fontWeight: '500' },
  description: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  priceBox: { alignItems: 'flex-end' },
  price: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  priceType: { fontSize: 11, color: COLORS.textSecondary },
});
