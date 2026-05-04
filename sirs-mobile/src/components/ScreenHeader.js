import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { User, Moon, Sun } from 'lucide-react-native';
import useAuthStore from '../store/useAuthStore';
import useThemeStore from '../store/useThemeStore';

export default function ScreenHeader({ title, subtitle, rightAction }) {
  const user = useAuthStore((state) => state.user);
  const { isDarkMode, toggleTheme, colors } = useThemeStore();


    <View style={[styles.header, { backgroundColor:
