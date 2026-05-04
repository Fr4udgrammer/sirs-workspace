import React, { useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, ActivityIndicator, RefreshControl, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, MapPin, ChevronRight, AlertCircle, Clock, CheckCircle, XCircle, ShieldCheck } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import useReportStore from '../store/useReportStore';
import useAuthStore from '../store/useAuthStore';
import useThemeStore from '../store/useThemeStore';

export default function MyReportsScreen({ navigation }) {
  const { reports, isLoading, fetchReports } = useReportStore();
  const user = useAuthStore((state) => state.user);
  const isAdminOrResponder = user?.roles?.some(r => ['admin', 'responder'].includes(r.name));
  const { colors, isDarkMode } = useThemeStore();

  useEffect(() => {
    fetchReports();
  }, []);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': 
        return { 
          bg: colors.infoBg, 
          text: colors.infoText, 
          icon: <Clock size={12} color={colors.infoText} /> 
        };
      case 'resolved': 
        return { 
          bg: colors.successBg, 
          text: colors.successText, 
          icon: <CheckCircle size={12} color={colors.successText} /> 
        };
      case 'invalid': 
        return { 
          bg: colors.dangerBg, 
          text: colors.dangerText, 
          icon: <XCircle size={12} color={colors.dangerText} /> 
        };
      default: 
        return { 
          bg: colors.inputBg, 
          text: colors.textSecondary, 
          icon: <AlertCircle size={12} color={colors.textSecondary} /> 
        };
    }
  };

  const renderItem = ({ item }) => {
    const statusStyle = getStatusStyle(item.status);
    const priorityColor = item.priority === 'high' ? colors.accent : (item.priority === 'medium' ? '#F59E0B' : '#10B981');
    
    return (
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => navigation.navigate('ReportDetail', { report: item })}
      >
        <View style={styles.imageWrapper}>
          <Image 
            source={{ uri: item.image_url || 'https://via.placeholder.com/150' }} 
            style={[styles.cardImage, { backgroundColor: colors.background }]} 
          />
          <LinearGradient
            colors={[priorityColor, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.priorityIndicator}
          />
          {item.ai_processed && (
            <View style={[styles.aiBadge, { backgroundColor: colors.primary }]}>
              <ShieldCheck size={10} color="#FFF" />
              <Text style={styles.aiBadgeText}>VERIFIED</Text>
            </View>
          )}
        </View>

        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
            <View style={[styles.statusTag, { backgroundColor: statusStyle.bg }]}>
              {statusStyle.icon}
              <Text style={[styles.statusLabel, { color: statusStyle.text }]}>{item.status}</Text>
            </View>
          </View>
          
          <View style={styles.cardMeta}>
            <View style={styles.metaItem}>
              <View style={[styles.metaIcon, { backgroundColor: colors.infoBg }]}>
                <MapPin size={10} color={colors.primary} />
              </View>
              <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
                {item.barangay || 'Unknown Loc.'}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <View style={[styles.metaIcon, { backgroundColor: colors.inputBg }]}>
                <Calendar size={10} color={colors.textSecondary} />
              </View>
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
          </View>

          <View style={styles.cardFooter}>
            <Text style={[styles.incidentType, { color: colors.primary }]}>
              #{item.type?.toUpperCase().replace(' ', '_') || 'GENERAL'}
            </Text>
            <View style={[styles.moreBtn, { backgroundColor: colors.inputBg }]}>
              <ChevronRight size={14} color={colors.textSecondary} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          RECORDS
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          {isAdminOrResponder ? 'ALL INCIDENT REPORTS' : 'YOUR INCIDENT REPORTS'}
        </Text>
      </View>

      {isLoading && reports.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : reports.length === 0 ? (
        <View style={styles.centerContainer}>
          <View style={[styles.emptyIconCircle, { backgroundColor: colors.inputBg }]}>
            <AlertCircle size={40} color={colors.textSecondary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>NO RECORDS FOUND</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {isAdminOrResponder 
              ? 'The tactical database currently has no active mission reports.' 
              : 'Your reported incidents will be logged here for tracking.'}
          </Text>
          {!isAdminOrResponder && (
            <TouchableOpacity 
              style={styles.actionContainer}
              onPress={() => navigation.navigate('Report')}
            >
              <LinearGradient
                colors={[colors.primary, colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.actionBtn}
              >
                <Text style={styles.actionBtnText}>START REPORT</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={reports}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={[styles.listContainer, { paddingBottom: 120 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={fetchReports} tintColor={colors.primary} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1 },
  headerTitle: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 10, fontWeight: '800', marginTop: 4, letterSpacing: 1.5, opacity: 0.6 },
  listContainer: { padding: 20 },
  card: { 
    flexDirection: 'row', 
    borderRadius: 20, 
    marginBottom: 16, 
    overflow: 'hidden',
    borderWidth: 1.5,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 3 },
      web: { boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.05)' }
    }),
  },
  imageWrapper: { width: 120, height: 125, position: 'relative' },
  cardImage: { width: '100%', height: '100%' },
  priorityIndicator: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 6 },
  aiBadge: { 
    position: 'absolute', 
    top: 10, 
    right: 10, 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  aiBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  cardBody: { flex: 1, padding: 14, justifyContent: 'space-between' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  cardTitle: { fontSize: 16, fontWeight: '900', flex: 1, marginRight: 8, letterSpacing: -0.3 },
  statusTag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, gap: 5 },
  statusLabel: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  cardMeta: { gap: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaIcon: { width: 22, height: 22, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  metaText: { fontSize: 12, fontWeight: '700' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  incidentType: { fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  moreBtn: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', marginTop: 10, marginBottom: 35, lineHeight: 22, fontWeight: '600', opacity: 0.7 },
  actionContainer: { borderRadius: 18, overflow: 'hidden', width: '100%' },
  actionBtn: { height: 60, justifyContent: 'center', alignItems: 'center' },
  actionBtnText: { color: '#fff', fontWeight: '900', fontSize: 15, letterSpacing: 1.5 },
});

