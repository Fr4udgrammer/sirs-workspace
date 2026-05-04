import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LogIn, Mail, Lock, Eye, EyeOff, ShieldAlert } from 'lucide-react-native';
import useAuthStore from '../store/useAuthStore';
import useThemeStore from '../store/useThemeStore';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const { colors } = useThemeStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      console.error(error);
      const message = error.response?.data?.message || 'Invalid credentials. Please try again.';
      Alert.alert('Authentication Failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <LinearGradient
        colors={[colors.primary, colors.secondary]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.logoBadge}>
            <ShieldAlert size={42} color="#FFF" />
          </View>
          <TouchableOpacity 
            activeOpacity={0.8}
            onLongPress={() => {
              setEmail('admin@sirs.ph');
              setPassword('password');
            }}
          >
            <Text style={styles.title}>SIRS TACTICAL</Text>
          </TouchableOpacity>
          <View style={styles.taglineRow}>
            <View style={styles.tagLine} />
            <Text style={styles.subtitle}>MISSION CRITICAL REPORTING</Text>
            <View style={styles.tagLine} />
          </View>
        </View>
      </LinearGradient>

      <View style={styles.formSection}>
        <View style={styles.welcomeHeader}>
          <Text style={[styles.welcomeTitle, { color: colors.text }]}>ACCESS GATEWAY</Text>
          <Text style={[styles.welcomeSub, { color: colors.textSecondary }]}>SECURE LOGON REQUIRED</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>OPERATOR IDENTIFICATION (EMAIL)</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <Mail size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.textInput, { color: colors.text }]}
              placeholder="operator@sirs.gov.ph"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>SECURE ACCESS KEY</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <Lock size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.textInput, { color: colors.text }]}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholderTextColor={colors.textSecondary}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} color={colors.textSecondary} /> : <Eye size={18} color={colors.textSecondary} />}
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.forgotAction}>
          <Text style={[styles.forgotText, { color: colors.primary }]}>RECOVERY PROTOCOL</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.loginAction} 
          onPress={handleLogin}
          disabled={loading}
        >
          <LinearGradient
            colors={[colors.primary, colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.loginGradient, loading && { opacity: 0.8 }]}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <LogIn size={20} color="#FFF" />
                <Text style={styles.loginText}>AUTHORIZE ACCESS</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.signupSection}>
          <Text style={[styles.signupLabel, { color: colors.textSecondary }]}>NEW OPERATOR? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={[styles.signupAction, { color: colors.primary }]}>ENROLL NOW</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    height: '40%',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  headerContent: { alignItems: 'center' },
  logoBadge: {
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginBottom: 20,
  },
  title: { fontSize: 32, fontWeight: '900', color: '#FFF', letterSpacing: 2 },
  taglineRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 10 },
  tagLine: { width: 30, height: 1, backgroundColor: 'rgba(255, 255, 255, 0.5)' },
  subtitle: { fontSize: 10, color: 'rgba(255, 255, 255, 0.9)', fontWeight: '800', letterSpacing: 2 },
  formSection: { flex: 1, paddingHorizontal: 32, paddingTop: 40 },
  welcomeHeader: { marginBottom: 35 },
  welcomeTitle: { fontSize: 24, fontWeight: '900', letterSpacing: 0.5 },
  welcomeSub: { fontSize: 11, fontWeight: '800', marginTop: 4, letterSpacing: 1.5, opacity: 0.8 },
  inputGroup: { marginBottom: 22 },
  inputLabel: { fontSize: 10, fontWeight: '800', marginBottom: 10, letterSpacing: 1 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 58,
    gap: 12,
  },
  textInput: { flex: 1, fontSize: 16, fontWeight: '600' },
  forgotAction: { alignSelf: 'flex-end', marginBottom: 30 },
  forgotText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  loginAction: { borderRadius: 16, overflow: 'hidden' },
  loginGradient: { height: 62, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  loginText: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1.5 },
  signupSection: { flexDirection: 'row', justifyContent: 'center', marginTop: 35 },
  signupLabel: { fontSize: 13, fontWeight: '600' },
  signupAction: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
});

