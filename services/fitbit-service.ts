import { Platform, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock Fitbit data
const mockFitbitData = {
  isConnected: false,
  steps: [9876, 12345, 8765, 10432, 11987, 9543, 10876],
  calories: [340, 420, 310, 380, 450, 320, 390],
  heartRate: [68, 72, 65, 70, 74, 67, 71],
  sleep: {
    deep: [1.6, 1.9, 1.3, 1.7, 2.0, 1.5, 1.8],
    light: [4.3, 3.9, 4.6, 4.1, 3.6, 4.4, 4.0],
    rem: [1.9, 2.2, 1.6, 2.0, 2.3, 1.7, 2.1],
  },
  distance: [5.4, 7.2, 4.8, 6.1, 7.8, 5.2, 6.5],
  activeMinutes: [45, 60, 35, 50, 65, 40, 55],
  restingHeartRate: [62, 60, 63, 61, 59, 62, 60],
  sleepScore: [82, 88, 75, 84, 90, 78, 85],
  readiness: {
    score: [85, 90, 78, 87, 92, 80, 88],
    restingHeartRate: [62, 60, 63, 61, 59, 62, 60],
    hrvBalance: [45, 50, 42, 47, 52, 44, 48],
    bodyTemperature: [36.5, 36.6, 36.4, 36.5, 36.7, 36.5, 36.6],
    respiratoryRate: [14.2, 14.0, 14.3, 14.1, 13.9, 14.2, 14.0]
  }
};

// Fitbit API configuration
const FITBIT_CLIENT_ID = 'YOUR_FITBIT_CLIENT_ID';
const FITBIT_REDIRECT_URI = Platform.select({
  ios: 'phg://fitbit-auth',
  android: 'phg://fitbit-auth',
  default: 'http://localhost:19006/fitbit-auth',
});
const FITBIT_SCOPES = 'activity heartrate location nutrition profile settings sleep social weight';

// Fitbit service
export class FitbitService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private expiresAt: number = 0;

  constructor() {
    this.loadTokens();
  }

  // Load tokens from AsyncStorage
  private async loadTokens() {
    try {
      const accessToken = await AsyncStorage.getItem('fitbit_access_token');
      const refreshToken = await AsyncStorage.getItem('fitbit_refresh_token');
      const expiresAtStr = await AsyncStorage.getItem('fitbit_expires_at');

      if (accessToken) this.accessToken = accessToken;
      if (refreshToken) this.refreshToken = refreshToken;
      if (expiresAtStr) this.expiresAt = parseInt(expiresAtStr, 10);
    } catch (error) {
      console.error('Failed to load Fitbit tokens:', error);
    }
  }

  // Save tokens to AsyncStorage
  private async saveTokens(accessToken: string, refreshToken: string, expiresIn: number) {
    const expiresAt = Date.now() + expiresIn * 1000;
    
    try {
      await AsyncStorage.setItem('fitbit_access_token', accessToken);
      await AsyncStorage.setItem('fitbit_refresh_token', refreshToken);
      await AsyncStorage.setItem('fitbit_expires_at', expiresAt.toString());
      
      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
      this.expiresAt = expiresAt;
    } catch (error) {
      console.error('Failed to save Fitbit tokens:', error);
    }
  }

  // Clear tokens from AsyncStorage
  private async clearTokens() {
    try {
      await AsyncStorage.removeItem('fitbit_access_token');
      await AsyncStorage.removeItem('fitbit_refresh_token');
      await AsyncStorage.removeItem('fitbit_expires_at');
      
      this.accessToken = null;
      this.refreshToken = null;
      this.expiresAt = 0;
    } catch (error) {
      console.error('Failed to clear Fitbit tokens:', error);
    }
  }

  // Check if the user is connected to Fitbit
  public isConnected(): boolean {
    return !!this.accessToken && this.expiresAt > Date.now();
  }

  // Connect to Fitbit
  public async connectToFitbit(): Promise<boolean> {
    try {
      // In a real app, we would use OAuth to connect to Fitbit
      // For this demo, we'll simulate a successful connection
      console.log('Connecting to Fitbit...');
      
      if (Platform.OS === 'web') {
        console.log('Web platform detected, using mock data for Fitbit');
        mockFitbitData.isConnected = true;
        await AsyncStorage.setItem('fitbit_connected', 'true');
        return true;
      }
      
      // For mobile, we would normally use the OAuth flow
      // For this demo, we'll simulate it with Linking.openURL
      const authUrl = `https://www.fitbit.com/oauth2/authorize?client_id=${FITBIT_CLIENT_ID}&response_type=code&scope=${encodeURIComponent(FITBIT_SCOPES)}&redirect_uri=${encodeURIComponent(FITBIT_REDIRECT_URI)}`;
      
      // Open the browser for authentication
      await Linking.openURL(authUrl);
      // NOTE: You need to handle the redirect and code extraction in your app's Linking event listener.
      // For this demo, we'll simulate a successful token exchange after opening the URL.
      // In production, listen for Linking.addEventListener('url', ...) and extract the code from the URL.
      // Simulate success:
      this.saveTokens('mock_access_token', 'mock_refresh_token', 3600);
      mockFitbitData.isConnected = true;
      await AsyncStorage.setItem('fitbit_connected', 'true');
      return true;
    } catch (error) {
      console.error('Failed to connect to Fitbit:', error);
      return false;
    }
  }

  // Get health data from Fitbit
  public async getHealthData(): Promise<FitbitHealthData> {
    try {
      // Check if we're connected to Fitbit
      const isConnectedStr = await AsyncStorage.getItem('fitbit_connected');
      const isConnected = isConnectedStr === 'true';
      
      if (!isConnected) {
        console.log('Not connected to Fitbit, returning empty data');
        return {
          isConnected: false,
          steps: [],
          calories: [],
          heartRate: [],
          sleep: { deep: [], light: [], rem: [] },
          distance: [],
          activeMinutes: [],
          restingHeartRate: [],
          sleepScore: [],
          readiness: {
            score: [],
            restingHeartRate: [],
            hrvBalance: [],
            bodyTemperature: [],
            respiratoryRate: []
          }
        };
      }
      
      // In a real app, we would fetch data from the Fitbit API
      // For this demo, we'll return mock data
      console.log('Returning mock Fitbit data');
      return {
        ...mockFitbitData,
        isConnected: true
      };
    } catch (error) {
      console.error('Failed to get Fitbit health data:', error);
      throw error;
    }
  }

  // Sync health data from Fitbit
  public async syncHealthData(): Promise<FitbitHealthData> {
    try {
      // In a real app, we would fetch the latest data from the Fitbit API
      // For this demo, we'll return mock data with a slight variation
      console.log('Syncing Fitbit health data...');
      
      // Simulate data changes by slightly modifying the mock data
      const syncedData = { ...mockFitbitData };
      syncedData.steps = syncedData.steps.map(steps => steps + Math.floor(Math.random() * 1000 - 500));
      syncedData.calories = syncedData.calories.map(calories => calories + Math.floor(Math.random() * 50 - 25));
      syncedData.heartRate = syncedData.heartRate.map(hr => hr + Math.floor(Math.random() * 6 - 3));
      
      return {
        ...syncedData,
        isConnected: true
      };
    } catch (error) {
      console.error('Failed to sync Fitbit health data:', error);
      throw error;
    }
  }

  // Disconnect from Fitbit
  public async disconnect(): Promise<boolean> {
    try {
      // In a real app, we would revoke the access token
      // For this demo, we'll just clear the tokens
      await this.clearTokens();
      mockFitbitData.isConnected = false;
      await AsyncStorage.removeItem('fitbit_connected');
      return true;
    } catch (error) {
      console.error('Failed to disconnect from Fitbit:', error);
      return false;
    }
  }
}

// Fitbit health data interface
export interface FitbitHealthData {
  isConnected: boolean;
  steps: number[];
  calories: number[];
  heartRate: number[];
  sleep: {
    deep: number[];
    light: number[];
    rem: number[];
  };
  distance: number[];
  activeMinutes: number[];
  restingHeartRate: number[];
  sleepScore: number[];
  readiness: {
    score: number[];
    restingHeartRate: number[];
    hrvBalance: number[];
    bodyTemperature: number[];
    respiratoryRate: number[];
  };
}

// Export a singleton instance of the Fitbit service
export const fitbitService = new FitbitService();