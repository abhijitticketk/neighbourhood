import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity, Image,
} from 'react-native';
import { marketplaceApi } from '../../api/marketplaceApi';
import { chatApi } from '../../api/chatApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/errorMessage';
import { COLORS } from '../../constants/colors';

export default function ListingDetailScreen({ route, navigation }) {
  const { listingId } = route.params;
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketplaceApi.getListing(listingId)
      .then((res) => { setListing(res.data.data); marketplaceApi.viewListing(listingId).catch(() => {}); })
      .catch(() => Alert.alert('Error', 'Failed to load listing'))
      .finally(() => setLoading(false));
  }, []);

  const handleContact = async () => {
    try {
      const res = await chatApi.createConversation(listing.seller.id);
      navigation.navigate('Messages', { screen: 'Chat', params: { conversationId: res.data.data.conversationId, title: listing.seller.name } });
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'Could not start conversation'));
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!listing) return null;

  return (
    <View style={styles.container}>
      <ScrollView>
        {listing.images?.map((img) => (
          <Image key={img.id} source={{ uri: img.url }} style={styles.image} resizeMode="cover" />
        ))}
        {!listing.images?.length && (
          <View style={[styles.image, styles.imgPlaceholder]}>
            <Text style={{ fontSize: 48 }}>🛍️</Text>
          </View>
        )}

        <View style={styles.body}>
          <Text style={styles.title}>{listing.title}</Text>
          <Text style={styles.price}>
            {listing.isFree ? 'Free' : `₹${Number(listing.price).toLocaleString('en-IN')}`}
          </Text>

          <View style={styles.row}>
            <Text style={styles.tag}>{listing.condition?.replace('_', ' ')}</Text>
            <Text style={styles.tag}>{listing.status}</Text>
          </View>

          <Text style={styles.descLabel}>Description</Text>
          <Text style={styles.desc}>{listing.description}</Text>

          <View style={styles.sellerRow}>
            <View style={styles.sellerAvatar}>
              <Text style={{ color: COLORS.surface, fontWeight: '700' }}>
                {(listing.seller?.name || '?')[0].toUpperCase()}
              </Text>
            </View>
            <Text style={styles.sellerName}>{listing.seller?.name}</Text>
          </View>
        </View>
      </ScrollView>

      {listing.status === 'active' && (
        <TouchableOpacity style={styles.ctaBtn} onPress={handleContact}>
          <Text style={styles.ctaText}>💬 Contact Seller</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  image: { width: '100%', height: 260 },
  imgPlaceholder: { backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  price: { fontSize: 28, fontWeight: '700', color: COLORS.primary, marginBottom: 12 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  tag: { backgroundColor: COLORS.primaryLight, color: COLORS.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  descLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  desc: { fontSize: 14, color: COLORS.text, lineHeight: 22, marginBottom: 20 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sellerAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  sellerName: { fontWeight: '600', color: COLORS.text },
  ctaBtn: { margin: 16, backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  ctaText: { color: COLORS.surface, fontWeight: '700', fontSize: 16 },
});
