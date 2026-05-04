import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

// Android emulators use 10.0.2.2 to reach the host machine.
// Physical devices must use the host machine's local network IP.
// Change this to your machine's IP if testing on a physical device.
const getBaseURL = () => {
  if (Platform.OS === 'android') {
    // Use your machine's Wi-Fi IP for physical devices
    // Use '10.0.2.2' if running on Android Emulator
    return 'http://192.168.1.45:8000/api';
  }
  if (Platform.OS === 'ios') {
    // iOS simulator shares the host's network stack
    return 'http://127.0.0.1:8000/api';
  }
  // Web
  return 'http://127.0.0.1:8000/api';
};

const client = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use(async (config) => {
  let token;
  if (isWeb) {
    token = localStorage.getItem('auth_token');
  } else {
    token = await SecureStore.getItemAsync('auth_token');
  }
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;

