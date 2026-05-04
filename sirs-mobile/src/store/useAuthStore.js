import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import client from '../api/client';

const isWeb = Platform.OS === 'web';

const storage = {
  getItem: async (key) => {
    if (isWeb) return localStorage.getItem(key);
    return SecureStore.getItemAsync(key);
  },
  setItem: async (key, value) => {
    if (isWeb) return localStorage.setItem(key, value);
    return SecureStore.setItemAsync(key, value);
  },
  deleteItem: async (key) => {
    if (isWeb) return localStorage.removeItem(key);
    return SecureStore.deleteItemAsync(key);
  }
};

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  checkAuth: async () => {
    try {
      const token = await storage.getItem('auth_token');
      if (token) {
        const response = await client.get('/user');
        set({ user: response.data, isAuthenticated: true });
      }
    } catch (error) {
      await storage.deleteItem('auth_token');
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    const response = await client.post('/login', { email, password });
    const { access_token, user } = response.data;
    await storage.setItem('auth_token', access_token);
    set({ user, isAuthenticated: true });
  },

  logout: async () => {
    try {
      await client.post('/logout');
    } finally {
      await storage.deleteItem('auth_token');
      set({ user: null, isAuthenticated: false });
    }
  },
}));

export default useAuthStore;

