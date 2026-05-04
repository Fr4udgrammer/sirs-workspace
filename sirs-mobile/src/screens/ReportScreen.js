import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator, Platform, Animated, Easing, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';

import { 
  Camera, MapPin, Send, LogOut, Info, Moon, Sun, User,
  ShieldAlert, Droplets, Flame, Wind, Construction, AlertTriangle, CheckCircle, ChevronRight
} from 'lucide-react-native';
import client from '../api/client';
import useAuthStore from '../store/useAuthStore';
import useThemeStore from '../store/useThemeStore';
import useReportStore from '../store/useReportStore';
import { useNavigation } from '@react-navigation/native';

const INCIDENT_TYPES = [
  { id: 'fire', label: 'Fire', icon: Flame, color: '#EF4444' },
  { id: 'flood', label: 'Flood', icon: Droplets, color: '#3B82F6' },
  { id: 'rescue', label: 'Rescue', icon: ShieldAlert, color: '#F59E0B' },
  { id: 'accident', label: 'Accident', icon: AlertTriangle, color: '#EC4899' },
  { id: 'hazard', label: 'Hazard', icon: Wind, color: '#10B981' },
  { id: 'damage', label: 'Damage', icon: Construction, color: '#6366F1' },
];

export default function ReportScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('fire');
  const [location, setLocation] = useState(null);
  const [barangay, setBarangay] = useState('Calculating...');
  const [image, setImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const addReport = useReportStore((state) => state.addReport);
  const { isDarkMode, toggleTheme, colors } = useThemeStore();
  const route = useRoute();
  const navigation = useNavigation();
  
  // Animations
  const scanAnim = React.useRef(new Animated.Value(0)).current;
  const radarAnim = React.useRef(new Animated.Value(0)).current;
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(radarAnim, { toValue: 1, duration: 2000, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
        Animated.timing(radarAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const runScan = () => {
    setIsScanning(true);
    scanAnim.setValue(0);
    Animated.timing(scanAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
      easing: Easing.inOut(Easing.quad),
    }).start(() => setIsScanning(false));
  };
  
  useEffect(() => {
    if (route.params?.triggerCamera) {
      pickImage();
    }
  }, [route.params?.triggerCamera]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location access is required to report incidents.');
        return;
      }

      try {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
        
        if (Platform.OS !== 'web') {
          let reverse = await Location.reverseGeocodeAsync({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude
          });
          
          if (reverse.length > 0) {
            const addr = reverse[0];
            const displayLocation = [
              addr.street,
              addr.district,
              addr.city || addr.subregion
            ].filter(Boolean).join(', ');
            
            setBarangay(displayLocation || 'Tagoloan');
          }
        } else {
          setBarangay('Tagoloan (Web Default)');
        }
      } catch (error) {
        console.warn('Geocoding warning:', error.message);
        setBarangay('Tagoloan (Default)');
      }
    })();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
      setTimeout(runScan, 500);
    }
  };

  const handleSubmit = async () => {
    if (!title || !image || !location) {
      Alert.alert('Error', 'Please provide a title, image, and ensure location is captured.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('type', type);
      formData.append('lat', location.coords.latitude.toString());
      formData.append('lng', location.coords.longitude.toString());
      formData.append('barangay', barangay);
      
      const filename = image.uri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const typeStr = match ? `image/${match[1]}` : `image`;

      formData.append('image', {
        uri: image.uri,
        name: filename,
        type: typeStr,
      });

      const response = await client.post('/incidents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.incident) {
        addReport(response.data.incident);
      }

      setShowSuccess(true);
      
      setTitle('');
      setDescription('');
      setImage(null);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout, style: 'destructive' }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.headerProfile}>
          <View style={[styles.avatar, { backgroundColor: colors.infoBg }]}>
            <User size={22} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>USER</Text>
            <Text style={[styles.headerTitle, { color: colors.text }]}>{user?.name?.split(' ')[0] || 'Juan'}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={[styles.headerBtn, { backgroundColor: colors.inputBg }]} 
            onPress={toggleTheme}
          >
            {isDarkMode ? <Sun size={20} color={colors.primary} /> : <Moon size={20} color={colors.primary} />}
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.headerBtn, { backgroundColor: colors.dangerBg }]} 
            onPress={handleLogout}
          >
            <LogOut size={20} color={colors.dangerText} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <LinearGradient
          colors={[colors.infoBg, isDarkMode ? 'rgba(8, 47, 73, 0.5)' : 'rgba(224, 242, 254, 0.5)']}
          style={styles.noticeCard}
        >
          <View style={[styles.noticeLine, { backgroundColor: colors.primary }]} />
          <View style={styles.noticeIconContainer}>
            <ShieldAlert size={20} color={colors.primary} />
          </View>
          <View style={styles.noticeTextContainer}>
            <Text style={[styles.noticeTitle, { color: colors.primary }]}>STATUS: ACTIVE</Text>
            <Text style={[styles.noticeText, { color: colors.infoText }]}>
              Reports are sent directly to the command center.
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>EVIDENCE CAPTURE</Text>
          <TouchableOpacity 
            style={[styles.mediaCapture, { backgroundColor: colors.card, borderColor: colors.borderDashed }]} 
            onPress={pickImage}
          >
            {image ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: image.uri }} style={styles.fullImage} />
                {isScanning && (
                  <Animated.View style={[
                    styles.scanLine,
                    { transform: [{ translateY: scanAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 240] }) }] }
                  ]}>
                    <LinearGradient
                      colors={['transparent', colors.primary, 'transparent']}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 1, y: 0.5 }}
                      style={{ height: 4, width: '100%' }}
                    />
                    <Text style={styles.scanText}>SCANNING...</Text>
                  </Animated.View>
                )}
                <View style={styles.imageEdit}>
                  <TouchableOpacity style={styles.editBtn} onPress={pickImage}>
                    <Camera size={18} color="#FFF" />
                    <Text style={styles.imageEditText}>RETAKE</Text>
                  </TouchableOpacity>
                  <View style={styles.editDivider} />
                  <TouchableOpacity style={styles.editBtn} onPress={pickImage}>
                    <AlertTriangle size={18} color="#FFF" />
                    <Text style={styles.imageEditText}>RE-CROP</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.mediaPlaceholder}>
                <View style={[styles.cameraCircle, { backgroundColor: colors.primary }]}>
                  <Camera size={32} color="#FFF" />
                </View>
                <Text style={[styles.mediaTitle, { color: colors.text }]}>OPEN CAMERA</Text>
                <Text style={[styles.mediaSub, { color: colors.textSecondary }]}>Visual evidence is required for verification</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>LOCATION</Text>
          <View style={[styles.locCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Animated.View style={[
              styles.radarPulse, 
              { 
                borderColor: colors.primary,
                transform: [{ scale: radarAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 2] }) }],
                opacity: radarAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] })
              }
            ]} />
            <LinearGradient
              colors={[colors.infoBg, 'transparent']}
              style={styles.locIcon}
            >
              <MapPin size={22} color={colors.primary} />
            </LinearGradient>
            <View style={styles.locRight}>
              <TextInput 
                style={[styles.locMain, { color: colors.text, padding: 0 }]}
                value={barangay}
                onChangeText={setBarangay}
                placeholder="Enter specific location/barangay"
              />
              <View style={styles.coordRow}>
                <View style={[styles.coordBadge, { backgroundColor: colors.inputBg }]}>
                  <Text style={[styles.coordLabel, { color: colors.textSecondary }]}>LAT</Text>
                  <Text style={[styles.coordVal, { color: colors.text }]}>{location ? location.coords.latitude.toFixed(6) : '---'}</Text>
                </View>
                <View style={[styles.coordBadge, { backgroundColor: colors.inputBg }]}>
                  <Text style={[styles.coordLabel, { color: colors.textSecondary }]}>LNG</Text>
                  <Text style={[styles.coordVal, { color: colors.text }]}>{location ? location.coords.longitude.toFixed(6) : '---'}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>INCIDENT CATEGORY</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeList}>
            {INCIDENT_TYPES.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.typeItem,
                  { backgroundColor: type === item.id ? item.color : colors.card, borderColor: colors.border },
                  type === item.id && styles.activeType
                ]}
                onPress={() => setType(item.id)}
              >
                <item.icon size={22} color={type === item.id ? '#FFF' : item.color} />
                <Text style={[styles.typeLabel, { color: type === item.id ? '#FFF' : colors.text }]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>REPORT DETAILS</Text>
          <TextInput 
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} 
            placeholder="Incident Title (e.g., Road Obstruction)"
            placeholderTextColor={colors.textSecondary}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput 
            style={[styles.input, styles.textArea, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} 
            placeholder="Detailed description of the situation..."
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        <TouchableOpacity 
          style={styles.submitContainer} 
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <LinearGradient
            colors={[colors.primary, colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.submitGradient, isSubmitting && { opacity: 0.8 }]}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Send size={20} color="#FFF" />
                <Text style={styles.submitText}>SUBMIT REPORT</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        visible={showSuccess}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.successIconContainer}
            >
              <CheckCircle size={40} color="#FFF" />
            </LinearGradient>
            
            <Text style={[styles.successTitle, { color: colors.text }]}>REPORT SUCCEDED</Text>
            <Text style={[styles.successSubtitle, { color: colors.textSecondary }]}>
              Your mission report has been successfully transmitted to the command center.
            </Text>

            <TouchableOpacity 
              style={styles.modalAction}
              onPress={() => {
                setShowSuccess(false);
                navigation.navigate('MyReports');
              }}
            >
              <LinearGradient
                colors={[colors.primary, colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalActionGradient}
              >
                <Text style={styles.modalActionText}>VIEW MISSION LOGS</Text>
                <ChevronRight size={18} color="#FFF" />
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.modalSecondaryAction}
              onPress={() => setShowSuccess(false)}
            >
              <Text style={[styles.modalSecondaryText, { color: colors.textSecondary }]}>DISMISS</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    ...Platform.select({
      web: { boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.05)' },
      default: { elevation: 2 }
    })
  },
  headerProfile: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  greeting: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 2, opacity: 0.7 },
  headerTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  headerActions: { flexDirection: 'row', gap: 10 },
  headerBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  content: { flex: 1, paddingHorizontal: 20 },
  noticeCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 20,
    marginTop: 20,
    marginBottom: 25,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(12, 45, 107, 0.1)',
  },
  noticeLine: { width: 4, height: '100%', position: 'absolute', left: 0 },
  noticeIconContainer: { 
    width: 40, 
    height: 40, 
    borderRadius: 12, 
    backgroundColor: 'rgba(255,255,255,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  noticeTextContainer: { flex: 1, marginLeft: 15 },
  noticeTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1, marginBottom: 2 },
  noticeText: { fontSize: 13, fontWeight: '500', lineHeight: 18 },
  section: { marginBottom: 28 },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 15, opacity: 0.6 },
  typeList: { flexDirection: 'row', marginHorizontal: -20, paddingHorizontal: 20 },
  typeItem: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 18,
    marginRight: 12,
    alignItems: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    gap: 10,
  },
  activeType: {
    ...Platform.select({
      web: { boxShadow: '0px 8px 15px rgba(0, 0, 0, 0.15)' },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 }
    }),
  },
  typeLabel: { fontSize: 15, fontWeight: '800' },
  input: {
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 18,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
  },
  textArea: { height: 140, textAlignVertical: 'top' },
  locCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    overflow: 'hidden',
  },
  radarPulse: {
    position: 'absolute',
    left: 16,
    top: 16,
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 2,
  },
  locIcon: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  locRight: { marginLeft: 16, flex: 1 },
  locMain: { fontSize: 19, fontWeight: '900', letterSpacing: -0.3 },
  coordRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  coordBadge: { 
    flexDirection: 'row', 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    borderRadius: 8, 
    alignItems: 'center', 
    gap: 6 
  },
  coordLabel: { fontSize: 9, fontWeight: '900' },
  coordVal: { fontSize: 11, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  mediaCapture: {
    height: 240,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaPlaceholder: { alignItems: 'center', padding: 20 },
  cameraCircle: { 
    width: 72, 
    height: 72, 
    borderRadius: 36, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 18,
    ...Platform.select({
      web: { boxShadow: '0px 10px 20px rgba(12, 45, 107, 0.3)' },
      default: { shadowColor: '#0C2D6B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 10 }
    })
  },
  mediaTitle: { fontSize: 17, fontWeight: '900', letterSpacing: 0.5 },
  mediaSub: { fontSize: 13, fontWeight: '500', marginTop: 6, textAlign: 'center', opacity: 0.7 },
  imageContainer: { width: '100%', height: '100%' },
  fullImage: { width: '100%', height: '100%' },
  imageEdit: {
    position: 'absolute',
    bottom: 15,
    left: 15,
    right: 15,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  editDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  imageEditText: { color: '#FFF', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 10,
    alignItems: 'center',
  },
  scanText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '900',
    backgroundColor: 'rgba(12, 45, 107, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
    letterSpacing: 1,
  },
  submitContainer: { marginTop: 15, borderRadius: 22, overflow: 'hidden' },
  submitGradient: {
    height: 68,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  submitText: { color: '#FFF', fontSize: 17, fontWeight: '900', letterSpacing: 1.5 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  modalContent: {
    width: '100%',
    borderRadius: 32,
    padding: 30,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 24 }
    })
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    marginTop: -10,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 12,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
    fontWeight: '500',
    paddingHorizontal: 10,
  },
  modalAction: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 15,
  },
  modalActionGradient: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  modalActionText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  modalSecondaryAction: {
    padding: 10,
  },
  modalSecondaryText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    opacity: 0.7,
  },
});


