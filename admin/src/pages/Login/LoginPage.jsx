import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Alert, CircularProgress, InputAdornment,
} from '@mui/material';
import { Phone as PhoneIcon, Lock as LockIcon } from '@mui/icons-material';
import { auth } from '../../config/firebase';
import { authApi } from '../../api/adminApi';
import { useAuth } from '../../contexts/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const confirmationRef = useRef(null);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone.startsWith('+')) {
      setError('Phone must include country code, e.g. +91XXXXXXXXXX');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
      }
      confirmationRef.current = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
      window.recaptchaVerifier?.clear();
      window.recaptchaVerifier = null;
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await confirmationRef.current.confirm(otp);
      const idToken = await result.user.getIdToken();

      const { data } = await authApi.verify(idToken);
      if (data.data.user.role !== 'admin') {
        await auth.signOut();
        throw new Error('Access denied. This account does not have admin privileges.');
      }

      login(data.data);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Verification failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'grey.100',
      }}
    >
      <Card sx={{ width: 420, boxShadow: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
            Neighbourhood OS
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mb={3}>
            Admin Dashboard
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {step === 'phone' ? (
            <Box component="form" onSubmit={handleSendOtp}>
              <TextField
                fullWidth
                label="Phone Number"
                placeholder="+91XXXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                margin="normal"
                required
                autoFocus
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                sx={{ mt: 2 }}
                disabled={loading || !phone}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Send OTP'}
              </Button>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleVerifyOtp}>
              <Typography variant="body2" color="text.secondary" mb={2}>
                OTP sent to <strong>{phone}</strong>
              </Typography>
              <TextField
                fullWidth
                label="One-Time Password"
                placeholder="6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                margin="normal"
                required
                autoFocus
                inputProps={{ maxLength: 6 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                sx={{ mt: 2 }}
                disabled={loading || otp.length < 6}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Verify & Login'}
              </Button>
              <Button
                fullWidth
                sx={{ mt: 1 }}
                onClick={() => { setStep('phone'); setOtp(''); setError(''); }}
                disabled={loading}
              >
                Change number
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Invisible reCAPTCHA anchor */}
      <div id="recaptcha-container" />
    </Box>
  );
}
