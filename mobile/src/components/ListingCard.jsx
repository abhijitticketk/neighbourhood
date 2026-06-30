import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS } from '../constants/colors';

export default function ListingCard({ item, onPress }) {
  const firstImage = item.images?.[0];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {firstImage ? (
        <Image source={{ uri: firstImage.url }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={{ fontSize: 32 }}>🛍️</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.price}>
          {item.isFree ? 'Free' : `₹${Number(item.price).toLocaleString('en-IN')}`}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.condition}>{item.condition?.replace('_', ' ')}</Text>
          <Text style={styles.views}>👁 {item.viewsCount || 0}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  image: { width: '100%', height: 160 },
  imagePlaceholder: { backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  info: { padding: 12 },
  title: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginBottom: 4 },
  price: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  condition: { fontSize: 12, color: COLORS.textSecondary, textTransform: 'capitalize' },
  views: { fontSize: 12, color: COLORS.textSecondary },
});
