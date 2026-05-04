import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { UserPlus, Mail, Lock, User, Eye, EyeOff, ArrowLeft, ShieldCheck } from 'lucide-react-native';
import client from '../api/client';
import useThemeStore from '../store/useThemeStore';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { colors } = useThemeStore();

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await client.post('/register', {
        name,
        email,
        password,
        password_confirmation: confirmPassword,
      });
      
      Alert.alert(
        'Success', 
        'Account created successfully! Please sign in.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error) {
      console.error(error);
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          style={styles.header}
        >
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={24} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.headerContent}>
            <View style={styles.logoBadge}>
              <UserPlus size={40} color="#FFF" />
            </View>
            <Text style={styles.title}>OPERATOR ENROLLMENT</Text>
            <View style={styles.taglineRow}>
              <View style={styles.tagLine} />
              <Text style={styles.subtitle}>SECURE CREDENTIAL PROVISIONING</Text>
              <View style={styles.tagLine} />
            </View>
          </View>
        </LinearGradient>

        <View style={styles.formSection}>
          <View style={styles.welcomeHeader}>
            <Text style={[styles.welcomeTitle, { color: colors.text }]}>NEW ACCOUNT</Text>
            <Text style={[styles.welcomeSub, { color: colors.textSecondary }]}>ESTABLISH SECURE IDENTITY</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>FULL OPERATOR NAME</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <User size={18} color={colors.textSecondary} />
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                placeholder="John Doe"
                value={name}
                onChangeText={setName}
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>SECURE EMAIL ADDRESS</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Mail size={18} color={colors.textSecondary} />
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                placeholder="name@example.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>ACCESS KEY (PASSWORD)</Text>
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

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>VERIFY ACCESS KEY</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <ShieldCheck size={18} color={colors.textSecondary} />
              <TextInput
                style={[styles.textInput, { color: colors.text }]}
                placeholder="••••••••"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>

          <TouchableOpacity 
            style={styles.registerAction} 
            onPress={handleRegister}
            disabled={loading}
          >
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.registerGradient, loading && { opacity: 0.8 }]}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <UserPlus size={20} color="#FFF" />
                  <Text style={styles.registerText}>INITIALIZE ACCOUNT</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.footerSection}>
            <Text style={[styles.footerLabel, { color: colors.textSecondary }]}>ALREADY HAVE ACCESS? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={[styles.footerAction, { color: colors.primary }]}>SIGN IN</Text>
            </TouchableOpacity>
          </View>
          
          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
  },
  headerContent: { alignItems: 'center' },
  logoBadge: {
    width: 85,
    height: 85,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: '900', color: '#FFF', letterSpacing: 1.5 },
  taglineRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  tagLine: { width: 25, height: 1, backgroundColor: 'rgba(255, 255, 255, 0.5)' },
  subtitle: { fontSize: 9, color: 'rgba(255, 255, 255, 0.9)', fontWeight: '800', letterSpacing: 1.5 },
  formSection: { paddingHorizontal: 32, paddingTop: 40 },
  welcomeHeader: { marginBottom: 35 },
  welcomeTitle: { fontSize: 24, fontWeight: '900', letterSpacing: 0.5 },
  welcomeSub: { fontSize: 11, fontWeight: '800', marginTop: 4, letterSpacing: 1.5, opacity: 0.8 },
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 10, fontWeight: '800', marginBottom: 10, letterSpacing: 1 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
    gap: 12,
  },
  textInput: { flex: 1, fontSize: 16, fontWeight: '600' },
  registerAction: { borderRadius: 16, overflow: 'hidden', marginTop: 10 },
  registerGradient: { height: 60, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  registerText: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  footerSection: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  footerLabel: { fontSize: 13, fontWeight: '600' },
  footerAction: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
});

