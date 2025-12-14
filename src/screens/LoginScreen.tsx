import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Dimensions,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiService, TokenService } from '../services/api';

const { width, height } = Dimensions.get('window');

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

  // Animation values for background blobs
  const blob1Scale = useRef(new Animated.Value(1)).current;
  const blob2Scale = useRef(new Animated.Value(1)).current;
  const blob3Scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    checkAutoLogin();
    startBlobAnimations();
  }, []);

  const startBlobAnimations = () => {
    const createAnimation = (value: Animated.Value, duration: number, delay: number = 0) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1.2,
            duration: duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false, // Web compatibility
            delay: delay,
          }),
          Animated.timing(value, {
            toValue: 1,
            duration: duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false, // Web compatibility
          }),
        ])
      );
    };

    createAnimation(blob1Scale, 4000, 0).start();
    createAnimation(blob2Scale, 5000, 1000).start();
    createAnimation(blob3Scale, 6000, 2000).start();
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);


  const checkAutoLogin = async () => {
    // Check connection first
    const conn = await ApiService.checkConnection();

    // Check if we have a token
    const token = await TokenService.getToken();
    const headers = await ApiService.getHeaders(); // Added to see headers
    Alert.alert('Debug Info', `Conn: ${conn.success ? 'OK' : 'FAIL'}\nMsg: ${conn.message}\nToken: ${token ? 'Found' : 'Missing'}\nURL: ${ApiService.getBackendUrl()}`);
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
        {/* Animated Background Blobs */}
        <View style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              styles.blob,
              styles.blob1,
              { transform: [{ scale: blob1Scale }] }
            ]}
          />
          <Animated.View
            style={[
              styles.blob,
              styles.blob2,
              { transform: [{ scale: blob2Scale }] }
            ]}
          />
          <Animated.View
            style={[
              styles.blob,
              styles.blob3,
              { transform: [{ scale: blob3Scale }] }
            ]}
          />
        </View>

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
              <Pressable style={({ pressed }) => [styles.modeButton, pressed && { opacity: 0.8 }]} onPress={() => { setMode('login'); resetForm(); }}>
                {mode === 'login' ? (
                  <LinearGradient
                    colors={['#059669', '#047857']}
                    style={styles.modeButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={[styles.modeButtonText, styles.modeButtonTextActive]}>Login</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.modeButtonGhost}>
                    <Text style={styles.modeButtonText}>Login</Text>
                  </View>
                )}
              </Pressable>

              <Pressable style={({ pressed }) => [styles.modeButton, pressed && { opacity: 0.8 }]} onPress={() => { setMode('signup'); resetForm(); }}>
                {mode === 'signup' ? (
                  <LinearGradient
                    colors={['#059669', '#047857']}
                    style={styles.modeButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={[styles.modeButtonText, styles.modeButtonTextActive]}>Sign Up</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.modeButtonGhost}>
                    <Text style={styles.modeButtonText}>Sign Up</Text>
                  </View>
                )}
              </Pressable>
            </View>

            {mode === 'login' && loginMethod === 'password' && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone Number</Text>
                  <View style={styles.phoneInputWrapper}>
                    <Text style={styles.phonePrefix}>+91</Text>
                    <TextInput style={styles.phoneInput} placeholder="Enter 10-digit phone" value={phoneDigits} onChangeText={(t) => setPhoneDigits(formatPhoneNumber(t))} keyboardType="phone-pad" maxLength={10} placeholderTextColor="#9ca3af" />
                  </View>
                  <Text style={styles.helperText}>{phoneDigits.length}/10 digits</Text>
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Password</Text>
                  <View style={styles.passwordWrapper}>
                    <TextInput style={styles.passwordInput} placeholder="Enter password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} placeholderTextColor="#9ca3af" />
                    <Pressable onPress={() => setShowPassword(!showPassword)}><Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text></Pressable>
                  </View>
                </View>
                <Text style={styles.switchText}>Prefer OTP? <Text style={styles.switchLink} onPress={() => setLoginMethod('otp')}>Login with OTP</Text></Text>

                <Pressable
                  onPress={handlePasswordLogin}
                  disabled={loading || !isValidPhoneNumber() || !password}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1.0 }]}
                >
                  <LinearGradient
                    colors={(!isValidPhoneNumber() || !password) ? ['#9ca3af', '#9ca3af'] : ['#059669', '#047857']}
                    style={styles.buttonGradient}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
                  </LinearGradient>
                </Pressable>
              </>
            )}

            {mode === 'login' && loginMethod === 'otp' && !showOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone Number</Text>
                  <View style={styles.phoneInputWrapper}>
                    <Text style={styles.phonePrefix}>+91</Text>
                    <TextInput style={styles.phoneInput} placeholder="Enter 10-digit phone" value={phoneDigits} onChangeText={(t) => setPhoneDigits(formatPhoneNumber(t))} keyboardType="phone-pad" maxLength={10} placeholderTextColor="#9ca3af" />
                  </View>
                </View>
                <Text style={styles.switchText}>Prefer Password? <Text style={styles.switchLink} onPress={() => setLoginMethod('password')}>Login with Password</Text></Text>

                <Pressable onPress={handleSendOTP} disabled={loading || !isValidPhoneNumber()} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1.0 }]}>
                  <LinearGradient
                    colors={!isValidPhoneNumber() ? ['#9ca3af', '#9ca3af'] : ['#059669', '#047857']}
                    style={styles.buttonGradient}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send OTP</Text>}
                  </LinearGradient>
                </Pressable>
              </>
            )}


            {mode === 'login' && loginMethod === 'otp' && showOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Enter OTP</Text>
                  <TextInput style={styles.otpInput} placeholder="Enter 6-digit OTP" value={otp} onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholderTextColor="#9ca3af" />
                </View>

                <Pressable onPress={handleVerifyOTP} disabled={loading || otp.length !== 6 || otp.length < 6} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1.0 }]}>
                  <LinearGradient
                    colors={otp.length !== 6 ? ['#9ca3af', '#9ca3af'] : ['#059669', '#047857']}
                    style={styles.buttonGradient}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify OTP</Text>}
                  </LinearGradient>
                </Pressable>

                <Pressable style={({ pressed }) => [styles.resendButton, pressed && { opacity: 0.7 }]} onPress={handleSendOTP} disabled={resendTimer > 0}>
                  <Text style={[styles.resendText, resendTimer > 0 && styles.resendTextDisabled]}>{resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}</Text>
                </Pressable>
                <Pressable onPress={() => { setShowOtpInput(false); setOtp(''); }}><Text style={styles.backButtonText}>Back</Text></Pressable>
              </>
            )}

            {mode === 'signup' && !showSignupOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Phone Number *</Text>
                  <View style={styles.phoneInputWrapper}>
                    <Text style={styles.phonePrefix}>+91</Text>
                    <TextInput style={styles.phoneInput} placeholder="Enter 10-digit phone" value={phoneDigits} onChangeText={(t) => setPhoneDigits(formatPhoneNumber(t))} keyboardType="phone-pad" maxLength={10} placeholderTextColor="#9ca3af" />
                  </View>
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Username *</Text>
                  <TextInput style={styles.input} placeholder="Choose a username" value={signupData.username} onChangeText={(t) => setSignupData({ ...signupData, username: t })} placeholderTextColor="#9ca3af" />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Full Name *</Text>
                  <TextInput style={styles.input} placeholder="Enter your full name" value={signupData.name} onChangeText={(t) => setSignupData({ ...signupData, name: t })} placeholderTextColor="#9ca3af" />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Email *</Text>
                  <TextInput style={styles.input} placeholder="Enter your email" value={signupData.email} onChangeText={(t) => setSignupData({ ...signupData, email: t })} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#9ca3af" />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Password *</Text>
                  <TextInput style={styles.input} placeholder="Create password (min 6 chars)" value={signupData.password} onChangeText={(t) => setSignupData({ ...signupData, password: t })} secureTextEntry placeholderTextColor="#9ca3af" />
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Confirm Password *</Text>
                  <TextInput style={styles.input} placeholder="Confirm password" value={signupData.confirmPassword} onChangeText={(t) => setSignupData({ ...signupData, confirmPassword: t })} secureTextEntry placeholderTextColor="#9ca3af" />
                </View>
                <Pressable style={styles.checkboxContainer} onPress={() => setSignupData({ ...signupData, has_given_consent: !signupData.has_given_consent })}>
                  <View style={[styles.checkbox, signupData.has_given_consent && styles.checkboxChecked]}>{signupData.has_given_consent && <Text style={styles.checkmark}>✓</Text>}</View>
                  <Text style={styles.checkboxLabel}>I agree to the terms and conditions</Text>
                </Pressable>

                <Pressable onPress={handleSignupSendOTP} disabled={loading} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1.0 }]}>
                  <LinearGradient
                    colors={['#059669', '#047857']}
                    style={styles.buttonGradient}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create Account</Text>}
                  </LinearGradient>
                </Pressable>
              </>
            )}

            {mode === 'signup' && showSignupOtpInput && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Enter OTP</Text>
                  <TextInput style={styles.otpInput} placeholder="Enter 6-digit OTP" value={signupOtp} onChangeText={(t) => setSignupOtp(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholderTextColor="#9ca3af" />
                </View>

                <Pressable onPress={handleSignupVerifyOTP} disabled={loading || signupOtp.length !== 6} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1.0 }]}>
                  <LinearGradient
                    colors={signupOtp.length !== 6 ? ['#9ca3af', '#9ca3af'] : ['#059669', '#047857']}
                    style={styles.buttonGradient}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify & Create</Text>}
                  </LinearGradient>
                </Pressable>

                <Pressable onPress={() => { setShowSignupOtpInput(false); setSignupOtp(''); }}><Text style={styles.backButtonText}>Back</Text></Pressable>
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

  // Background Blobs
  blob: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.3,
  },
  blob1: {
    width: width * 0.7,
    height: width * 0.7,
    backgroundColor: '#c084fc', // purple-400
    top: '10%',
    left: '-10%',
  },
  blob2: {
    width: width * 0.8,
    height: width * 0.8,
    backgroundColor: '#60a5fa', // blue-400
    bottom: '10%',
    right: '-20%',
  },
  blob3: {
    width: width * 0.8,
    height: width * 0.8,
    backgroundColor: '#818cf8', // indigo-400
    top: '40%',
    left: '10%',
  },

  logoContainer: { alignItems: 'center', marginBottom: 20 },
  logoCircle: { width: 96, height: 96, borderRadius: 24, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  logo: { width: 80, height: 80, borderRadius: 16 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#fff', textAlign: 'center', marginBottom: 32, opacity: 0.9 },
  card: { backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 16, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 16 },

  modeToggle: { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 12, padding: 4, marginBottom: 24 },
  modeButton: { flex: 1, borderRadius: 8 },
  modeButtonGradient: { paddingVertical: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  modeButtonGhost: { paddingVertical: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },

  modeButtonText: { fontSize: 16, fontWeight: '600', color: '#64748b' },
  modeButtonTextActive: { color: '#fff' },

  inputContainer: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  phoneInputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56 },
  phonePrefix: { fontSize: 16, fontWeight: '600', color: '#6b7280', marginRight: 8 },
  phoneInput: { flex: 1, fontSize: 16, color: '#111827' },
  input: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56, fontSize: 16, color: '#111827' },
  passwordWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56 },
  passwordInput: { flex: 1, fontSize: 16, color: '#111827' },
  eyeIcon: { fontSize: 20 },
  otpInput: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, backgroundColor: '#f9fafb', paddingHorizontal: 16, height: 56, fontSize: 24, textAlign: 'center', letterSpacing: 8, color: '#111827' },
  helperText: { fontSize: 12, color: '#6b7280', marginTop: 4, marginLeft: 4 },
  switchText: { fontSize: 14, color: '#374151', marginBottom: 16, fontWeight: '500' },
  switchLink: { color: '#10b981', fontWeight: '700' },

  buttonGradient: { borderRadius: 12, height: 56, justifyContent: 'center', alignItems: 'center', shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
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
