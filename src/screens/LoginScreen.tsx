import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiService, TokenService } from '../services/api';

export default function LoginScreen({ navigation }: any) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loginMethod, setLoginMethod] = useState<'otp' | 'password'>('password');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const [signupData, setSignupData] = useState({
    username: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    has_given_consent: false,
  });
  const [showSignupOtpInput, setShowSignupOtpInput] = useState(false);
  const [signupOtp, setSignupOtp] = useState('');

  useEffect(() => {
    checkAutoLogin();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);


  const checkAutoLogin = async () => {
    const token = await TokenService.getToken();
    if (token) navigation.replace('MediaWheel');
  };

  const formatPhoneNumber = (value: string) => value.replace(/\D/g, '').slice(0, 10);
  const isValidPhoneNumber = () => phoneDigits.length === 10;

  const handleSendOTP = async () => {
    if (!isValidPhoneNumber()) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }
    setLoading(true);
    try {
      await ApiService.sendOTP(phoneDigits);
      setShowOtpInput(true);
      setResendTimer(60);
      Alert.alert('Success', 'OTP sent successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP');
    }
    setLoading(false);
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      const response = await ApiService.verifyOTP(phoneDigits, otp);
      if (response.access_token) {
        await TokenService.saveToken(response.access_token);
        await TokenService.saveUserData({ user_id: response.user_id, phone: phoneDigits });
        await TokenService.savePhoneNumber(phoneDigits);
        navigation.replace('MediaWheel');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'OTP verification failed');
    }
    setLoading(false);
  };

  const showAlert = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      // @ts-ignore - window is available in web environment
      if (typeof window !== 'undefined') {
        window.alert(`${title}: ${message}`);
      } else {
        console.log(`${title}: ${message}`);
      }
    } else {
      Alert.alert(title, message);
    }
  };

  const handlePasswordLogin = async () => {
    console.log('Login pressed:', { phoneDigits, password, isValid: isValidPhoneNumber(), length: phoneDigits.length });
    if (!isValidPhoneNumber()) {
      showAlert('Error', `Please enter a valid 10-digit phone number. You entered ${phoneDigits.length} digits.`);
      return;
    }
    if (!password) {
      showAlert('Error', 'Please enter your password');
      return;
    }
    setLoading(true);
    try {
      console.log('Calling API with phone:', `+91${phoneDigits}`);
      const response = await ApiService.loginWithPassword(`+91${phoneDigits}`, password);
      console.log('API response:', response);
      if (response.access_token) {
        await TokenService.saveToken(response.access_token);
        await TokenService.saveUserData(response.user || { phone: phoneDigits });
        await TokenService.savePhoneNumber(phoneDigits);
        navigation.replace('MediaWheel');
      } else {
        Alert.alert('Error', 'Login failed: No access token received');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Invalid credentials');
    }
    setLoading(false);
  };


  const handleSignupSendOTP = async () => {
    if (!isValidPhoneNumber()) { Alert.alert('Error', 'Please enter a valid 10-digit phone number'); return; }
    if (!signupData.username.trim()) { Alert.alert('Error', 'Please enter a username'); return; }
    if (!signupData.name.trim()) { Alert.alert('Error', 'Please enter your name'); return; }
    if (!signupData.email.includes('@')) { Alert.alert('Error', 'Please enter a valid email'); return; }
    if (signupData.password.length < 6) { Alert.alert('Error', 'Password must be at least 6 characters'); return; }
    if (!signupData.has_given_consent) { Alert.alert('Error', 'Please agree to terms'); return; }

    setLoading(true);
    try {
      await ApiService.signupSendOTP({
        phone: phoneDigits,
        username: signupData.username.trim().toLowerCase(),
        name: signupData.name.trim(),
        email: signupData.email.trim(),
        password: signupData.password,
        role_ids: [2],
      });
      setShowSignupOtpInput(true);
      setResendTimer(60);
      Alert.alert('Success', 'Signup OTP sent!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send signup OTP');
    }
    setLoading(false);
  };

  const handleSignupVerifyOTP = async () => {
    if (signupOtp.length !== 6) { Alert.alert('Error', 'Please enter a valid 6-digit OTP'); return; }
    setLoading(true);
    try {
      await ApiService.signupVerifyOTP({
        phone: phoneDigits,
        otp_code: signupOtp.trim(),
        username: signupData.username.trim().toLowerCase(),
        name: signupData.name.trim(),
        email: signupData.email.trim(),
        password: signupData.password,
        confirm_password: signupData.confirmPassword,
        role_ids: [2],
        has_given_consent: signupData.has_given_consent,
      });
      Alert.alert('Success', 'Account created! Please login.');
      setMode('login');
      resetForm();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Signup verification failed');
    }
    setLoading(false);
  };

  const resetForm = () => {
    setPhoneDigits(''); setPassword(''); setOtp(''); setShowOtpInput(false);
    setResendTimer(0); setSignupOtp(''); setShowSignupOtpInput(false);
    setSignupData({ username: '', name: '', email: '', password: '', confirmPassword: '', has_given_consent: false });
  };


  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <LinearGradient colors={['#9333ea', '#3b82f6', '#4f46e5']} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Image source={require('../../assets/icon.png')} style={styles.logo} />
            </View>
          </View>
          <Text style={styles.title}>{mode === 'login' ? 'Welcome' : 'Create Account'}</Text>
          <Text style={styles.subtitle}>{mode === 'login' ? 'Sign in to your account' : 'Join us today'}</Text>

          <View style={styles.card}>
            <View style={styles.modeToggle}>
              <TouchableOpacity style={[styles.modeButton, mode === 'login' && styles.modeButtonActive]} onPress={() => { setMode('login'); resetForm(); }}>
                <Text style={[styles.modeButtonText, mode === 'login' && styles.modeButtonTextActive]}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modeButton, mode === 'signup' && styles.modeButtonActive]} onPress={() => { setMode('signup'); resetForm(); }}>
                <Text style={[styles.modeButtonText, mode === 'signup' && styles.modeButtonTextActive]}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            {mode === 'login' && loginMethod === 'password' && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone Number</Text>
                  <View style={styles.phoneInputWrapper}>
                    <Text style={styles.phonePrefix}>+91</Text>
                    <TextInput style={styles.phoneInput} placeholder="Enter 10-digit phone" value={phoneDigits} onChangeText={(t) => setPhoneDigits(formatPhoneNumber(t))} keyboardType="phone-pad" maxLength={10} />
                  </View>
                  <Text style={styles.helperText}>{phoneDigits.length}/10 digits</Text>
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Password</Text>
                  <View style={styles.passwordWrapper}>
                    <TextInput style={styles.passwordInput} placeholder="Enter password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}><Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text></TouchableOpacity>
                  </View>
                </View>
                <Text style={styles.switchText}>Prefer OTP? <Text style={styles.switchLink} onPress={() => setLoginMethod('otp')}>Login with OTP</Text></Text>
                <TouchableOpacity 
                  style={[styles.button, (!isValidPhoneNumber() || !password) && styles.buttonDisabled]} 
                  onPress={handlePasswordLogin} 
                  disabled={loading}
                  activeOpacity={0.7}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
                </TouchableOpacity>
              </>
            )}

            {mode === 'login' && loginMethod === 'otp' && !showOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone Number</Text>
                  <View style={styles.phoneInputWrapper}>
                    <Text style={styles.phonePrefix}>+91</Text>
                    <TextInput style={styles.phoneInput} placeholder="Enter 10-digit phone" value={phoneDigits} onChangeText={(t) => setPhoneDigits(formatPhoneNumber(t))} keyboardType="phone-pad" maxLength={10} />
                  </View>
                </View>
                <Text style={styles.switchText}>Prefer Password? <Text style={styles.switchLink} onPress={() => setLoginMethod('password')}>Login with Password</Text></Text>
                <TouchableOpacity style={[styles.button, !isValidPhoneNumber() && styles.buttonDisabled]} onPress={handleSendOTP} disabled={loading || !isValidPhoneNumber()}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send OTP</Text>}
                </TouchableOpacity>
              </>
            )}


            {mode === 'login' && loginMethod === 'otp' && showOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Enter OTP</Text>
                  <TextInput style={styles.otpInput} placeholder="Enter 6-digit OTP" value={otp} onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} />
                </View>
                <TouchableOpacity style={[styles.button, otp.length !== 6 && styles.buttonDisabled]} onPress={handleVerifyOTP} disabled={loading || otp.length !== 6}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify OTP</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={styles.resendButton} onPress={handleSendOTP} disabled={resendTimer > 0}>
                  <Text style={[styles.resendText, resendTimer > 0 && styles.resendTextDisabled]}>{resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setShowOtpInput(false); setOtp(''); }}><Text style={styles.backButtonText}>Back</Text></TouchableOpacity>
              </>
            )}

            {mode === 'signup' && !showSignupOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone Number *</Text>
                  <View style={styles.phoneInputWrapper}>
                    <Text style={styles.phonePrefix}>+91</Text>
                    <TextInput style={styles.phoneInput} placeholder="Enter 10-digit phone" value={phoneDigits} onChangeText={(t) => setPhoneDigits(formatPhoneNumber(t))} keyboardType="phone-pad" maxLength={10} />
                  </View>
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Username *</Text>
                  <TextInput style={styles.input} placeholder="Choose a username" value={signupData.username} onChangeText={(t) => setSignupData({ ...signupData, username: t })} />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Full Name *</Text>
                  <TextInput style={styles.input} placeholder="Enter your full name" value={signupData.name} onChangeText={(t) => setSignupData({ ...signupData, name: t })} />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Email *</Text>
                  <TextInput style={styles.input} placeholder="Enter your email" value={signupData.email} onChangeText={(t) => setSignupData({ ...signupData, email: t })} keyboardType="email-address" autoCapitalize="none" />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Password *</Text>
                  <TextInput style={styles.input} placeholder="Create password (min 6 chars)" value={signupData.password} onChangeText={(t) => setSignupData({ ...signupData, password: t })} secureTextEntry />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Confirm Password *</Text>
                  <TextInput style={styles.input} placeholder="Confirm password" value={signupData.confirmPassword} onChangeText={(t) => setSignupData({ ...signupData, confirmPassword: t })} secureTextEntry />
                </View>
                <TouchableOpacity style={styles.checkboxContainer} onPress={() => setSignupData({ ...signupData, has_given_consent: !signupData.has_given_consent })}>
                  <View style={[styles.checkbox, signupData.has_given_consent && styles.checkboxChecked]}>{signupData.has_given_consent && <Text style={styles.checkmark}>✓</Text>}</View>
                  <Text style={styles.checkboxLabel}>I agree to the terms and conditions</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.button} onPress={handleSignupSendOTP} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create Account</Text>}
                </TouchableOpacity>
              </>
            )}

            {mode === 'signup' && showSignupOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Enter OTP</Text>
                  <TextInput style={styles.otpInput} placeholder="Enter 6-digit OTP" value={signupOtp} onChangeText={(t) => setSignupOtp(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} />
                </View>
                <TouchableOpacity style={[styles.button, signupOtp.length !== 6 && styles.buttonDisabled]} onPress={handleSignupVerifyOTP} disabled={loading || signupOtp.length !== 6}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify & Create</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setShowSignupOtpInput(false); setSignupOtp(''); }}><Text style={styles.backButtonText}>Back</Text></TouchableOpacity>
              </>
            )}
          </View>
          <Text style={styles.footer}>Secured by <Text style={styles.footerBrand}>Swecha</Text></Text>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 20 },
  logoCircle: { width: 96, height: 96, borderRadius: 24, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  logo: { width: 80, height: 80, borderRadius: 16 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#fff', textAlign: 'center', marginBottom: 32, opacity: 0.9 },
  card: { backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 16, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 16 },
  modeToggle: { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 12, padding: 4, marginBottom: 24 },
  modeButton: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  modeButtonActive: { backgroundColor: '#10b981', shadowColor: '#10b981', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 4 },
  modeButtonText: { fontSize: 16, fontWeight: '600', color: '#64748b' },
  modeButtonTextActive: { color: '#fff' },
  inputContainer: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  phoneInputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56 },
  phonePrefix: { fontSize: 16, fontWeight: '600', color: '#6b7280', marginRight: 8 },
  phoneInput: { flex: 1, fontSize: 16, color: '#111827' },
  input: { borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56, fontSize: 16, color: '#111827' },
  passwordWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56 },
  passwordInput: { flex: 1, fontSize: 16, color: '#111827' },
  eyeIcon: { fontSize: 20 },
  otpInput: { borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56, fontSize: 24, textAlign: 'center', letterSpacing: 8, color: '#111827' },
  helperText: { fontSize: 12, color: '#6b7280', marginTop: 4, marginLeft: 4 },
  switchText: { fontSize: 14, color: '#374151', marginBottom: 16, fontWeight: '500' },
  switchLink: { color: '#10b981', fontWeight: '700' },
  button: { backgroundColor: '#10b981', borderRadius: 12, height: 56, justifyContent: 'center', alignItems: 'center', shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  buttonDisabled: { backgroundColor: '#9ca3af', shadowOpacity: 0, elevation: 0 },
  buttonText: { fontSize: 18, fontWeight: '700', color: '#fff' },
  resendButton: { marginTop: 16, alignItems: 'center' },
  resendText: { fontSize: 14, color: '#10b981', fontWeight: '600' },
  resendTextDisabled: { color: '#9ca3af' },
  backButtonText: { fontSize: 14, color: '#6b7280', fontWeight: '600', textAlign: 'center', marginTop: 8 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkbox: { width: 24, height: 24, borderWidth: 2, borderColor: '#d1d5db', borderRadius: 6, marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  checkboxChecked: { backgroundColor: '#10b981', borderColor: '#10b981' },
  checkmark: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  checkboxLabel: { fontSize: 14, color: '#374151', flex: 1 },
  footer: { fontSize: 14, color: '#fff', textAlign: 'center', marginTop: 24, opacity: 0.9 },
  footerBrand: { fontWeight: 'bold', color: '#10b981' },
});
