import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../store/authSlice';
import { authApi } from '../../api/authApi';
import { storage } from '../../utils/storage';
import { getErrorMessage } from '../../utils/errorMessage';
import { getConfirmation, clearConfirmation } from '../../utils/otpConfirmation';
import { COLORS } from '../../constants/colors';

export default function OtpScreen({ route, navigation }) {
  const { phone } = route.params;
  const dispatch = useDispatch();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (otp.length < 6) return Alert.alert('Invalid OTP', 'Enter the 6-digit code.');
    setLoading(true);
    try {
      const confirmation = getConfirmation();
      if (!confirmation) {
        Alert.alert('Session expired', 'Please request a new OTP.');
        return navigation.goBack();
      }
      const result = await confirmation.confirm(otp);
      const idToken = await result.user.getIdToken();

      const { data } = await authApi.verify(idToken);
      const { accessToken, refreshToken, user } = data.data;

      clearConfirmation();
      await storage.saveTokens(accessToken, refreshToken);
      await storage.saveUser(user);

      dispatch(setCredentials({ user, accessToken, refreshToken }));

      // New user without a name → go to profile setup
      if (!user.name) {
        navigation.navigate('ProfileSetup');
      }
      // Authenticated — AppNavigator will switch to MainNavigator automatically
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, err.message || 'Verification failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text style={styles.title}>Enter OTP</Text>
        <Text style={styles.subtitle}>Sent to {phone}</Text>

        <TextInput
          style={styles.input}
          value={otp}
          onChangeText={setOtp}
          keyboardType="number-pad"
          placeholder="6-digit code"
          placeholderTextColor={COLORS.textSecondary}
          maxLength={6}
          autoFocus
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Verifying...' : 'Verify'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Change number</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  inner: { flex: 1, padding: 32, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 36 },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 24,
    letterSpacing: 8,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: COLORS.surface, fontWeight: '700', fontSize: 16 },
  back: { alignItems: 'center' },
  backText: { color: COLORS.primary, fontSize: 14 },
});
