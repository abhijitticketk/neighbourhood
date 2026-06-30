import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Alert } from 'react-native';
import { useSelector } from 'react-redux';
import { servicesApi } from '../../api/servicesApi';
import ServiceCard from '../../components/ServiceCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { COLORS } from '../../constants/colors';

export default function ServicesScreen({ navigation }) {
  const neighborhood = useSelector((s) => s.neighborhood.current);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = useCallback(async () => {
    if (!neighborhood) return;
    try {
      const res = await servicesApi.getServices({ neighborhoodId: neighborhood.id, page: 1, limit: 50 });
      setServices(res.data.data.items);
    } catch { Alert.alert('Error', 'Failed to load services'); }
  }, [neighborhood]);

  useEffect(() => {
    if (!neighborhood) { setLoading(false); return; }
    fetch().finally(() => setLoading(false));
  }, [neighborhood]);

  const onRefresh = async () => { setRefreshing(true); await fetch(); setRefreshing(false); };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <View style={styles.container}>
      <FlatList
        data={services}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ServiceCard item={item} onPress={() => navigation.navigate('ServiceDetail', { serviceId: item.id })} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={<EmptyState emoji="🔧" title="No services yet" subtitle="Local providers will appear here." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: 16 },
});
