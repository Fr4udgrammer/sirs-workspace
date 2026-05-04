import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Switch, TouchableOpacity, ActivityIndicator, Alert, Platform, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, MapPin, Navigation, Clock, AlertCircle, ExternalLink, Activity, Radio, Cpu } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';
import useReportStore from '../store/useReportStore';
import useThemeStore from '../store/useThemeStore';

export default function ResponderDutyScreen() {
    const [isOnDuty, setIsOnDuty] = useState(false);
    const [location, setLocation] = useState(null);
    const [activeIncident, setActiveIncident] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const timerRef = useRef(null);
    const pulseRef = useRef(null);
    
    const token = useAuthStore((state) => state.token);
    const { fetchAssignedIncident } = useReportStore();
    const { colors, isDarkMode } = useThemeStore();

    useEffect(() => {
        if (isOnDuty) {
            startTracking();
            startPollingTasks();
        } else {
            stopTracking();
            stopPollingTasks();
        }

        return () => {
            stopTracking();
            stopPollingTasks();
        };
    }, [isOnDuty]);

    const startTracking = () => {
        pulseRef.current = setInterval(async () => {
            await updateLocation();
        }, 10000);
        updateLocation();
    };

    const stopTracking = () => {
        if (pulseRef.current) {
            clearInterval(pulseRef.current);
            pulseRef.current = null;
        }
    };

    const startPollingTasks = () => {
        timerRef.current = setInterval(async () => {
            const incident = await fetchAssignedIncident();
            setActiveIncident(incident);
        }, 5000);
    };

    const stopPollingTasks = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setActiveIncident(null);
    };

    const updateLocation = async () => {
        try {
            setIsUpdating(true);
            let loc = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });
            setLocation(loc);

            await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/api/location/update`, {
                lat: loc.coords.latitude,
                lng: loc.coords.longitude
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Location Update Failed:', error);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleNavigate = () => {
        if (!activeIncident) return;
        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const latLng = `${activeIncident.lat},${activeIncident.lng}`;
        const label = activeIncident.title;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`
        });
        Linking.openURL(url);
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>RESPONDER DASHBOARD</Text>
                        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>ON-DUTY TOOLS</Text>
                    </View>
                    <View style={[styles.shieldIcon, { backgroundColor: isOnDuty ? colors.primary : colors.inputBg }]}>
                        <Shield size={24} color={isOnDuty ? "#FFF" : colors.textSecondary} />
                    </View>
                </View>
            </View>

            <View style={styles.content}>
                <LinearGradient
                    colors={[isOnDuty ? 'rgba(21, 128, 61, 0.1)' : colors.inputBg, 'transparent']}
                    style={[styles.dutyCard, { borderColor: isOnDuty ? colors.successText : colors.border }]}
                >
                    <View style={styles.dutyHeader}>
                        <View style={styles.dutyLabelGroup}>
                            <Activity size={18} color={isOnDuty ? colors.successText : colors.textSecondary} />
                            <Text style={[styles.dutyLabel, { color: colors.textSecondary }]}>OPERATIONAL STATUS</Text>
                        </View>
                        <Switch
                            trackColor={{ false: colors.border, true: colors.primary }}
                            thumbColor="#FFF"
                            onValueChange={setIsOnDuty}
                            value={isOnDuty}
                        />
                    </View>
                    <Text style={[styles.statusMain, { color: isOnDuty ? colors.successText : colors.textSecondary }]}>
                        {isOnDuty ? 'SYSTEM ON-DUTY & BROADCASTING' : 'OFF-DUTY / STANDBY'}
                    </Text>
                </LinearGradient>

                {isOnDuty && (
                    <View style={[styles.telemetryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.telemetryRow}>
                            <View style={[styles.telemetryIcon, { backgroundColor: colors.infoBg }]}>
                                <Radio size={20} color={colors.primary} />
                            </View>
                            <View style={styles.telemetryData}>
                                <Text style={[styles.telemetryLabel, { color: colors.textSecondary }]}>CURRENT LOCATION</Text>
                                <Text style={[styles.telemetryValue, { color: colors.text }]}>
                                    {location ? `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}` : 'GETTING LOCATION...'}
                                </Text>
                            </View>
                            {isUpdating && <ActivityIndicator size="small" color={colors.primary} />}
                        </View>
                    </View>
                )}

                {isOnDuty && (
                    <View style={[styles.dispatchArea, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.dispatchHeader}>
                            <View style={styles.dispatchTitleRow}>
                                <Cpu size={18} color={colors.primary} />
                                <Text style={[styles.dispatchTitle, { color: colors.text }]}>INCIDENT CHANNEL</Text>
                            </View>
                            {activeIncident && (
                                <View style={styles.liveIndicator}>
                                    <View style={styles.pulseDot} />
                                    <Text style={styles.liveText}>PRIORITY</Text>
                                </View>
                            )}
                        </View>
                        
                        {activeIncident ? (
                            <View style={styles.missionCard}>
                                <Text style={[styles.missionType, { color: colors.primary }]}>#{activeIncident.type?.toUpperCase()}</Text>
                                <Text style={[styles.missionTitle, { color: colors.text }]}>{activeIncident.title}</Text>
                                <View style={styles.missionLoc}>
                                    <View style={[styles.locIconMini, { backgroundColor: colors.infoBg }]}>
                                        <MapPin size={12} color={colors.primary} />
                                    </View>
                                    <Text style={[styles.missionLocText, { color: colors.textSecondary }]}>{activeIncident.barangay}</Text>
                                </View>
                                
                                <TouchableOpacity 
                                    style={styles.navAction}
                                    onPress={handleNavigate}
                                >
                                    <LinearGradient
                                        colors={[colors.primary, colors.secondary]}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                        style={styles.navGradient}
                                    >
                                        <Navigation size={20} color="#FFF" />
                                        <Text style={styles.navText}>OPEN MAPS NAVIGATION</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View style={styles.standbyMode}>
                                <View style={[styles.standbyIconCircle, { backgroundColor: colors.inputBg }]}>
                                    <Clock size={32} color={colors.textSecondary} strokeWidth={1.5} />
                                </View>
                                <Text style={[styles.standbyText, { color: colors.text }]}>STANDBY FOR DISPATCH</Text>
                                <Text style={[styles.standbySub, { color: colors.textSecondary }]}>Signal integrity: 98% (High)</Text>
                            </View>
                        )}
                    </View>
                )}

                {!isOnDuty && (
                    <View style={styles.inactiveArea}>
                        <View style={[styles.inactiveIconCircle, { backgroundColor: colors.inputBg }]}>
                            <Shield size={48} color={colors.textSecondary} strokeWidth={1} />
                        </View>
                        <Text style={[styles.inactiveTitle, { color: colors.text }]}>SYSTEM INACTIVE</Text>
                        <Text style={[styles.inactiveSub, { color: colors.textSecondary }]}>
                            Switch to On-Duty status to receive real-time incident dispatches and enable location telemetry.
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.footer}>
                <Text style={[styles.footerVersion, { color: colors.textSecondary }]}>SIRS TACTICAL OS V2.5.4 | ENCRYPTED LINK</Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1 },
    header: { paddingHorizontal: 24, paddingVertical: 22, borderBottomWidth: 1 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerTitle: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
    headerSub: { fontSize: 10, fontWeight: '800', marginTop: 4, letterSpacing: 1.5, opacity: 0.6 },
    shieldIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    content: { flex: 1, padding: 20, paddingBottom: 100 },
    dutyCard: { padding: 20, borderRadius: 24, borderWidth: 1.5, marginBottom: 16 },
    dutyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    dutyLabelGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dutyLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
    statusMain: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
    telemetryCard: { padding: 20, borderRadius: 24, borderWidth: 1.5, marginBottom: 16 },
    telemetryRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    telemetryIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    telemetryData: { flex: 1 },
    telemetryLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 4, opacity: 0.7 },
    telemetryValue: { fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
    dispatchArea: { padding: 24, borderRadius: 24, borderWidth: 1.5, flex: 1 },
    dispatchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    dispatchTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    dispatchTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
    liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(230, 57, 70, 0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    pulseDot: { height: 6, width: 6, borderRadius: 3, backgroundColor: '#E63946' },
    liveText: { fontSize: 9, fontWeight: '900', color: '#E63946', letterSpacing: 1 },
    missionCard: { flex: 1 },
    missionType: { fontSize: 11, fontWeight: '900', letterSpacing: 1.5, marginBottom: 8 },
    missionTitle: { fontSize: 24, fontWeight: '900', marginBottom: 12, letterSpacing: -0.5 },
    missionLoc: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 35 },
    locIconMini: { width: 24, height: 24, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
    missionLocText: { fontSize: 14, fontWeight: '700' },
    navAction: { borderRadius: 20, overflow: 'hidden' },
    navGradient: { height: 64, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
    navText: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1.5 },
    standbyMode: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 },
    standbyIconCircle: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center' },
    standbyText: { fontSize: 16, fontWeight: '900', letterSpacing: 1, textAlign: 'center' },
    standbySub: { fontSize: 12, fontWeight: '600', opacity: 0.6 },
    inactiveArea: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    inactiveIconCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
    inactiveTitle: { fontSize: 20, fontWeight: '900', letterSpacing: 2 },
    inactiveSub: { textAlign: 'center', marginTop: 15, fontSize: 14, lineHeight: 24, fontWeight: '600', opacity: 0.7 },
    footer: { paddingVertical: 25, alignItems: 'center' },
    footerVersion: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, opacity: 0.5 },
});

