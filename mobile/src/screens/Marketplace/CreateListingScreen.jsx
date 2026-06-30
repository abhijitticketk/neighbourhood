import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Switch, Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { marketplaceApi } from '../../api/marketplaceApi';
import { getErrorMessage } from '../../utils/errorMessage';
import { COLORS } from '../../constants/colors';

const CONDITIONS = ['new', 'like_new', 'good', 'fair', 'poor'];
const CATEGORIES = ['Furniture', 'Electronics', 'Clothing', 'Books', 'Toys', 'Appliances', 'Vehicles', 'Other'];

export default function CreateListingScreen({ navigation }) {
  const neighborhood = useSelector((s) => s.neighborhood.current);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [condition, setCondition] = useState('good');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (title.trim().length < 3) return Alert.alert('Too short', 'Title must be at least 3 characters.');
    if (description.trim().length < 10) return Alert.alert('Too short', 'Description must be at least 10 characters.');
    if (!isFree && !price) return Alert.alert('Required', 'Enter a price or mark as free.');
    if (!neighborhood) return Alert.alert('No neighbourhood', 'Join a neighbourhood before listing items.');

    setLoading(true);
    try {
      await marketplaceApi.createListing({
        neighborhoodId: neighborhood.id,
        title: title.trim(),
        description: description.trim(),
        price: isFree ? undefined : Number(price),
        isFree,
        condition,
        category,
      });
      Alert.alert('Listed!', 'Your item is now live.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'Failed to create listing'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Title *</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="What are you selling?" placeholderTextColor={COLORS.textSecondary} maxLength={100} />

      <Text style={styles.label}>Description *</Text>
      <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} placeholder="Describe your item..." placeholderTextColor={COLORS.textSecondary} multiline maxLength={1000} />

      <View style={styles.switchRow}>
        <Text style={styles.label}>Free item</Text>
        <Switch value={isFree} onValueChange={setIsFree} trackColor={{ true: COLORS.primary }} />
      </View>

      {!isFree && (
        <>
          <Text style={styles.label}>Price (₹) *</Text>
          <TextInput style={styles.input} value={price} onChangeText={setPrice} placeholder="0" placeholderTextColor={COLORS.textSecondary} keyboardType="numeric" />
        </>
      )}

      <Text style={styles.label}>Condition</Text>
      <View style={styles.chipRow}>
        {CONDITIONS.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, condition === c && styles.chipSelected]}
            onPress={() => setCondition(c)}
          >
            <Text style={[styles.chipText, condition === c && styles.chipTextSelected]}>
              {c.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Category *</Text>
      <View style={styles.chipRow}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, category === c && styles.chipSelected]}
            onPress={() => setCategory(c)}
          >
            <Text style={[styles.chipText, category === c && styles.chipTextSelected]}>
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Listing...' : 'List Item'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: COLORS.text, backgroundColor: COLORS.surface, marginBottom: 20 },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 28 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  chipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.text, fontSize: 13, textTransform: 'capitalize' },
  chipTextSelected: { color: COLORS.surface, fontWeight: '600' },
  button: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 16, alignItems: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: COLORS.surface, fontWeight: '700', fontSize: 16 },
});
