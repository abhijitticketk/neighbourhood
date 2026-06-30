import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity,
} from 'react-native';
import { servicesApi } from '../../api/servicesApi';
import { chatApi } from '../../api/chatApi';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/errorMessage';
import { COLORS } from '../../constants/colors';

export default function ServiceDetailScreen({ route, navigation }) {
  const { serviceId } = route.params;
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    servicesApi.getService(serviceId)
      .then((res) => setService(res.data.data))
      .catch(() => Alert.alert('Error', 'Failed to load service'))
      .finally(() => setLoading(false));
  }, []);

  const handleContact = async () => {
    try {
      const res = await chatApi.createConversation(service.provider.id);
      navigation.navigate('Messages', { screen: 'Chat', params: { conversationId: res.data.data.conversationId, title: service.provider.name } });
    } catch (err) { Alert.alert('Error', getErrorMessage(err, 'Could not start conversation')); }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!service) return null;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.iconBox}>
          <Text style={{ fontSize: 40 }}>🔧</Text>
        </View>

        <View style={styles.titleRow}>
          <Text style={styles.title}>{service.title}</Text>
          {service.isVerified && <Text style={styles.verified}>✓ Verified</Text>}
        </View>

        <Text style={styles.category}>{service.category}</Text>

        <Text style={styles.price}>
          {service.priceType === 'free' ? 'Free' :
           service.price ? `₹${Number(service.price).toLocaleString('en-IN')} ${service.priceType === 'hourly' ? '/hr' : ''}` :
           service.priceType}
        </Text>

        <Text style={styles.descLabel}>About this service</Text>
        <Text style={styles.desc}>{service.description}</Text>

        <View style={styles.providerRow}>
          <View style={styles.avatar}>
            <Text style={{ color: COLORS.surface, fontWeight: '700' }}>
              {(service.provider?.name || '?')[0].toUpperCase()}
            </Text>
          </View>
          <Text style={styles.providerName}>{service.provider?.name}</Text>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.ctaBtn} onPress={handleContact}>
        <Text style={styles.ctaText}>💬 Contact Provider</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  iconBox: { width: 80, height: 80, borderRadius: 16, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.text, flex: 1 },
  verified: { color: COLORS.success, fontWeight: '700', fontSize: 13 },
  category: { color: COLORS.primary, fontWeight: '600', marginBottom: 12 },
  price: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 20 },
  descLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  desc: { fontSize: 14, color: COLORS.text, lineHeight: 22, marginBottom: 24 },
  providerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  providerName: { fontWeight: '600', color: COLORS.text, fontSize: 15 },
  ctaBtn: { margin: 16, backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  ctaText: { color: COLORS.surface, fontWeight: '700', fontSize: 16 },
});
