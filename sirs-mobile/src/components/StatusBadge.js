import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react-native';
import useThemeStore from '../store/useThemeStore';

export default function StatusBadge({ status, style, size = 'default' }) {
  const { colors }
