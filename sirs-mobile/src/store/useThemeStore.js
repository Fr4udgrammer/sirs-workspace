import { create } from 'zustand';

export const lightColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  borderDashed: '#CBD5E1',
  primary: '#0C2D6B',
  secondary: '#185FA5',
  accent: '#E63946',
  card: '#FFFFFF',
  inputBg: '#F1F5F9',
  dangerBg: '#FEE2E2',
  dangerText: '#EF4444',
  infoBg: '#E0F2FE',
  infoText: '#0369A1',
  successBg: '#DCFCE7',
  successText: '#15803D',
  tabBarActive: '#0C2D6B',
  tabBarInactive: '#94A3B8',
  tabBarBg: '#FFFFFF',
  glass: 'rgba(255, 255, 255, 0.8)',
};

export const darkColors = {
  background: '#020617',
  surface: '#0F172A',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  border: '#1E293B',
  borderDashed: '#334155',
  primary: '#38BDF8',
  secondary: '#0EA5E9',
  accent: '#F43F5E',
  card: '#0F172A',
  inputBg: '#1E293B',
  dangerBg: '#450A0A',
  dangerText: '#FECACA',
  infoBg: '#082F49',
  infoText: '#7DD3FC',
  successBg: '#052E16',
  successText: '#86EFAC',
  tabBarActive: '#38BDF8',
  tabBarInactive: '#475569',
  tabBarBg: '#0F172A',
  glass: 'rgba(15, 23, 42, 0.8)',
};

const useThemeStore = create((set) => ({
  isDarkMode: false,
  toggleTheme: () => set((state) => {
    const newIsDarkMode = !state.isDarkMode;
    return { 
      isDarkMode: newIsDarkMode,
      colors: newIsDarkMode ? darkColors : lightColors
    };
  }),
  colors: lightColors, // Default
  setThemeColors: (isDark) => set({ 
    isDarkMode: isDark, 
    colors: isDark ? darkColors : lightColors 
  }),
}));

export default useThemeStore;

