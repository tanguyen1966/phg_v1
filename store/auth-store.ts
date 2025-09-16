import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';
import { Platform } from 'react-native';

export type UserType = 'Member' | 'Personal Trainer' | 'Yoga Instructor' | 'Nutritionist';
export type SubscriptionType = 'Free' | 'Standard' | 'Premier' | 'Ultimate';

export interface User {
  id?: string;
  username: string;
  firstName?: string;
  lastName?: string;
  longname?: string; // Full name from API
  email: string;
  userType?: UserType;
  usergroup?: string; // From API
  subscription?: SubscriptionType;
  planname?: string; // From API
  planstatus?: string; // From API
  planstartdate?: string; // From API
  imagename?: string; // Profile image from API
  token?: string; // Auth token from API
  createdAt?: string;
}

interface BiometricState {
  isEnabled: boolean;
  deviceId: string | null;
  username: string | null;
  lastChecked: string | null;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  biometrics: BiometricState;
  
  // Registration
  registerUser: (userData: User) => void;
  
  // Login
  login: (userData: User) => void;
  loginWithBiometrics: (username: string, deviceId: string) => Promise<boolean>;
  
  // Subscription
  setSubscription: (plan: SubscriptionType) => void;
  
  // Logout
  logout: () => void;
  
  // Biometrics
  checkBiometricStatus: () => Promise<boolean>;
  enableBiometrics: () => Promise<boolean>;
  disableBiometrics: () => Promise<boolean>;
}

// Initial state values (without functions)
const initialValues = {
  user: null,
  isAuthenticated: false,
  token: null,
  biometrics: {
    isEnabled: false,
    deviceId: null,
    username: null,
    lastChecked: null
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...initialValues,
      
      registerUser: (userData) => {
        set({ 
          user: userData, 
          isAuthenticated: true,
          token: userData.token || null
        });
      },
      
      login: (userData) => {
        set({ 
          user: userData, 
          isAuthenticated: true,
          token: userData.token || null
        });
      },
      
      loginWithBiometrics: async (username: string, deviceId: string) => {
        try {
          // Call the API to login with biometrics
          const user = await authAPI.loginWithBiometric(username, deviceId);
          
          if (user) {
            set({ 
              user,
              isAuthenticated: true,
              token: user.token,
              biometrics: {
                ...get().biometrics,
                isEnabled: true,
                deviceId,
                username, // Store username with biometric state
                lastChecked: new Date().toISOString()
              }
            });
            return true;
          }
          
          return false;
        } catch (error) {
          console.error('Biometric login failed:', error);
          return false;
        }
      },
      
      setSubscription: (plan) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, subscription: plan } });
        }
      },
      
      logout: async () => {
        try {
          // Call logout API
          await authAPI.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          // Always clear local state
          set({ user: null, isAuthenticated: false, token: null });
        }
      },
      
      checkBiometricStatus: async () => {
        const { user } = get();
        if (!user) return false;
        
        try {
          // Check if biometrics is enabled for this user
          const status = await authAPI.getBiometricStatus(user.username);
          
          set({ 
            biometrics: {
              ...get().biometrics,
              isEnabled: status.isEnabled,
              deviceId: status.deviceId,
              lastChecked: new Date().toISOString()
            }
          });
          
          return status.isEnabled;
        } catch (error) {
          console.error('Failed to check biometric status:', error);
          return false;
        }
      },
      
      enableBiometrics: async () => {
        const { user } = get();
        if (!user) return false;
        
        try {
          // Generate a unique device ID if we don't have one
          let deviceId = get().biometrics.deviceId;
          
          if (!deviceId) {
            // Create a simple device ID without expo-device
            const deviceType = Platform.OS === 'ios' ? 'iOS' : Platform.OS === 'android' ? 'Android' : 'Web';
            const randomId = Math.random().toString(36).substring(2, 15);
            deviceId = `${deviceType}-${randomId}-${Date.now()}`;
          }
          
          // Enable biometrics for this user and device
          const result = await authAPI.enableBiometric(user.username, deviceId);
          
          if (result.success) {
            set({ 
              biometrics: {
                isEnabled: true,
                deviceId,
                username: user.username,
                lastChecked: new Date().toISOString()
              }
            });
            return true;
          }
          
          return false;
        } catch (error) {
          console.error('Failed to enable biometrics:', error);
          return false;
        }
      },
      
      disableBiometrics: async () => {
        const { user } = get();
        if (!user) return false;
        
        try {
          // Disable biometrics for this user
          const result = await authAPI.disableBiometric(user.username);
          
          if (result.success) {
            set({ 
              biometrics: {
                isEnabled: false,
                deviceId: null,
                username: null,
                lastChecked: new Date().toISOString()
              }
            });
            return true;
          }
          
          return false;
        } catch (error) {
          console.error('Failed to disable biometrics:', error);
          return false;
        }
      }
    }),
    {
      name: 'fitness-auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        biometrics: state.biometrics,
        // Don't persist sensitive user data in a real app
        // This is just for demo purposes
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        token: state.token
      }),
    }
  )
);
