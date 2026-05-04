import React from 'react';
import { StyleSheet, Text, View, Image, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, MapPin, Calendar, Clock, AlertTriangle, Info } from 'lucide-react-native';
import useThemeStore from '../store/useThemeStore';

export default function ReportDetailScreen({ route, navigation }) {
  const { report } = route.params;
  const { colors, isDarkMode } = useThemeStore();

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return { bg: isDarkMode ? '#78350f' : '#fff7ed', text: isDarkMode ? '#fbd38d' : '#c2410c', border: isDarkMode ? '#92400e' : '#ffedd5' };
      case 'resolved': return { bg: isDarkMode ? '#14532d' : '#f0fdf4', text: isDarkMode ? '#86efac' : '#15803d', border: isDarkMode ? '#166534' : '#dcfce7' };
      case 'invalid': return { bg: isDarkMode ? '#7f1d1d' : '#fef2f2', text: isDarkMode ? '#fca5a5' : '#b91c1c', border: isDarkMode ? '#991b1b' : '#fee2e2' };
      default: return { bg: isDarkMode ? '#334155' : '#f1f5f9', text: isDarkMode ? '#cbd5e1' : '#475569', border: isDarkMode ? '#475569' : '#e2e8f0' };
    }
  };

  const statusStyle = getStatusStyle(report.status);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: colors.inputBg }]}>
          <ArrowLeft size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>REPORT</Text>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Details</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: report.image_url }} style={[styles.mainImage, { backgroundColor: colors.border }]} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.imageOverlay}
          />
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>{report.status}</Text>
          </View>
        </View>
        
        <View style={[styles.content, { backgroundColor: colors.background }]}>
          <View style={styles.titleSection}>
            <Text style={[styles.title, { color: colors.text }]}>{report.title}</Text>
            <View style={[styles.typeBadge, { backgroundColor: colors.infoBg }]}>
              <Text style={[styles.typeBadgeText, { color: colors.primary }]}>#{report.type?.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={[styles.metaItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Calendar size={14} color={colors.primary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{new Date(report.created_at).toLocaleDateString()}</Text>
            </View>
            <View style={[styles.metaItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Clock size={14} color={colors.primary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>{new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>DESCRIPTION</Text>
            <View style={[styles.descCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.description, { color: colors.text }]}>{report.description || 'No detailed description provided for this mission.'}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>LOCATION</Text>
            <View style={[styles.locationCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.locIcon, { backgroundColor: colors.infoBg }]}>
                <MapPin size={22} color={colors.primary} />
              </View>
              <View style={styles.locationInfo}>
                <Text style={[styles.barangayText, { color: colors.text }]}>{report.barangay}</Text>
                <Text style={[styles.coordsText, { color: colors.textSecondary }]}>{report.lat}, {report.lng}</Text>
              </View>
            </View>
          </View>

          {report.ai_verification && (
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>AI CHECK</Text>
              <LinearGradient
                colors={[colors.infoBg, 'transparent']}
                style={[styles.aiCard, { borderColor: colors.primary }]}
              >
                <View style={styles.aiHeader}>
                  <AlertTriangle size={18} color={colors.primary} />
                  <Text style={[styles.aiTitle, { color: colors.primary }]}>AI SYSTEM CHECK</Text>
                </View>
                <Text style={[styles.aiText, { color: colors.infoText }]}>
                  The system has classified this incident as <Text style={styles.aiLabel}>{report.ai_verification.label}</Text> with <Text style={styles.aiLabel}>{Math.round(report.ai_verification.confidence * 100)}% confidence</Text>.
                </Text>
              </LinearGradient>
            </View>
          )}

          <View style={[styles.infoBox, { backgroundColor: colors.inputBg }]}>
            <Info size={16} color={colors.textSecondary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>This report is synchronized with MDRRMO command center.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  headerTitleContainer: { marginLeft: 15 },
  headerSub: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, opacity: 0.6 },
  headerTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  backBtn: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1 },
  imageContainer: { width: '100%', height: 320, position: 'relative' },
  mainImage: { width: '100%', height: '100%' },
  imageOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 },
  content: { padding: 20, marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingBottom: 60 },
  titleSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 },
  title: { fontSize: 24, fontWeight: '900', flex: 1, marginRight: 10, letterSpacing: -0.5 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  typeBadgeText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  statusBadge: { position: 'absolute', bottom: 45, right: 20, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: 1.5, elevation: 10 },
  statusText: { fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  metaRow: { flexDirection: 'row', gap: 12, marginBottom: 25 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  metaText: { fontSize: 13, fontWeight: '600' },
  section: { marginBottom: 28 },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 12, opacity: 0.6 },
  descCard: { padding: 18, borderRadius: 18, borderWidth: 1 },
  description: { fontSize: 15, lineHeight: 24, fontWeight: '500' },
  locationCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 18, 
    borderRadius: 22,
    gap: 15,
    borderWidth: 1.5,
  },
  locIcon: { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  locationInfo: { flex: 1 },
  barangayText: { fontSize: 18, fontWeight: '900' },
  coordsText: { fontSize: 13, marginTop: 4, fontWeight: '600' },
  aiCard: { padding: 20, borderRadius: 22, marginBottom: 10, borderLeftWidth: 4 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  aiTitle: { fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  aiText: { fontSize: 14, lineHeight: 22, fontWeight: '500' },
  aiLabel: { fontWeight: '900' },
  infoBox: { flexDirection: 'row', gap: 12, padding: 15, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  infoText: { flex: 1, fontSize: 11, fontWeight: '600' },
});
