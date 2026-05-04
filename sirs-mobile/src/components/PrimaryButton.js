import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import useThemeStore from '../store/useThemeStore';

export default function PrimaryButton({ children, onPress, disabled, style, textStyle }) {
  const { colors } = useThemeStore();

  return (
    <TouchableOpacity 
      style={[styles.container, style, disabled && styles.disabled]} 
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={[colors.primary, colors.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, style]}
      >
        <Text style={[styles.text, textStyle]}>{children}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    overflow: 'hidden',
    ...Platform.select({
      web: { boxShadow: '0px 8px 25px rgba(12, 45, 107, 0.3)' },
      default: { elevation: 8, shadowColor: '#0C2D6B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12 }
    })
  },
  gradient: {
    height: 68,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  disabled: {
    opacity: 0.6,
  },
});
</create_file>

<create_file>
<absolute_path>c:/Users/rrega/Desktop/SIRS/sirs-mobile/src/components/ScreenHeader.js</absolute_path>
<content>import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { User, Moon, Sun, LogOut } from 'lucide-react-native';
import useAuthStore from '../store/useAuthStore';
import useThemeStore from '../store/useThemeStore';

export default function ScreenHeader({ title, subtitle, rightAction, leftAction }) {
  const user = useAuthStore((state) => state.user);
  const { isDarkMode, toggleTheme, colors } = useThemeStore();

  return (
    <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.headerProfile}>
        <View style={[styles.avatar, { backgroundColor: colors.infoBg }]}>
          <User size={22} color={colors.primary} />
        </View>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>USER</Text>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{title || user?.name?.split(' ')[0] || 'Juan'}</Text>
          {subtitle && <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
        </View>
      <View style={styles.headerActions}>
        <TouchableOpacity 
          style={[styles.headerBtn, { backgroundColor: colors.inputBg }]} 
          onPress={toggleTheme}
        >
          {isDarkMode ? <Sun size={20} color={colors.primary} /> : <Moon size={20} color={colors.primary} />}
        </TouchableOpacity>
        {rightAction}
      </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  headerProfile: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12,
    flex: 1,
  },
  avatar: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  greeting: { 
    fontSize: 10, 
    fontWeight: '800', 
    textTransform: 'uppercase', 
    letterSpacing: 2, 
    opacity: 0.7 
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: '900', 
    letterSpacing: -0.5 
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    opacity: 0.8,
  },
  headerActions: { 
    flexDirection: 'row', 
    gap: 10 
  },
  headerBtn: { 
    width: 40, 
    height: 40, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
});
</create_file>

<create_file>
<absolute_path>c:/Users/rrega/Desktop/SIRS/sirs-mobile/src/components/StatusBadge.js</absolute_path>
<content>import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react-native';
import useThemeStore from '../store/useThemeStore';

export default function StatusBadge({ status, style, size = 'default' }) {
  const { colors } = useThemeStore();

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': 
        return { 
          bg: colors.infoBg, 
          text: colors.infoText, 
          icon: <Clock size={size === 'small' ? 12 : 14} color={colors.infoText} /> 
        };
      case 'resolved': 
        return { 
          bg: colors.successBg, 
          text: colors.successText, 
          icon: <CheckCircle size={size === 'small' ? 12 : 14} color={colors.successText} /> 
        };
      case 'invalid': 
        return { 
          bg: colors.dangerBg, 
          text: colors.dangerText, 
          icon: <XCircle size={size === 'small' ? 12 : 14} color={colors.dangerText} /> 
        };
      default: 
        return { 
          bg: colors.inputBg, 
          text: colors.textSecondary, 
          icon: <AlertCircle size={size === 'small' ? 12 : 14} color={colors.textSecondary} /> 
        };
    }
  };

  const statusStyle = getStatusStyle(status);

  return (
    <View style={[styles.badge, statusStyle, style]}>
      {statusStyle.icon}
      <Text style={[styles.label, { color: statusStyle.text, fontSize: size === 'small' ? 9 : 11 }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 10, 
    gap: 5,
    borderWidth: 1,
  },
  label: { 
    fontWeight: '900', 
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
</create_file>
