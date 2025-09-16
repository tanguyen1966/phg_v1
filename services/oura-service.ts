import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { Platform } from 'react-native';

// Oura API endpoints
const OURA_API_BASE_URL = 'https://api.ouraring.com/v2';
const OURA_AUTH_URL = 'https://cloud.ouraring.com/oauth/authorize';
const OURA_TOKEN_URL = 'https://api.ouraring.com/oauth/token';

// Your Oura API credentials (in a real app, store these securely)
const OURA_CLIENT_ID = 'YOUR_OURA_CLIENT_ID';
const OURA_CLIENT_SECRET = 'YOUR_OURA_CLIENT_SECRET';
// Replace with your app's deep link scheme
const REDIRECT_URI = 'yourapp://oura-auth';

// Storage keys
const OURA_TOKEN_KEY = 'oura_access_token';
const OURA_REFRESH_TOKEN_KEY = 'oura_refresh_token';
const OURA_TOKEN_EXPIRY_KEY = 'oura_token_expiry';

// Types for Oura data
export interface OuraHealthData {
  isConnected: boolean;
  sleep: {
    deep: number[];
    light: number[];
    rem: number[];
  };
  activity: {
    steps: number[];
    calories: number[];
    score: number[];
  };
  readiness: {
    score: number[];
    restingHeartRate: number[];
    bodyTemperature: number[];
    respiratoryRate: number[];
  };
}

// Mock data for development
const mockOuraData: OuraHealthData = {
  isConnected: true,
  sleep: {
    deep: [1.2, 1.5, 1.3, 1.7, 1.4, 1.6, 1.8],
    light: [4.5, 4.2, 4.7, 4.3, 4.6, 4.1, 4.4],
    rem: [1.8, 1.6, 1.9, 1.5, 1.7, 2.0, 1.4],
  },
  activity: {
    steps: [8500, 7200, 9300, 6800, 10200, 8700, 7500],
    calories: [420, 380, 450, 360, 490, 430, 400],
    score: [85, 78, 92, 75, 88, 82, 79],
  },
  readiness: {
    score: [88, 82, 90, 78, 85, 80, 83],
    restingHeartRate: [58, 60, 57, 62, 59, 61, 58],
    bodyTemperature: [36.5, 36.6, 36.5, 36.7, 36.5, 36.6, 36.5],
    respiratoryRate: [14.2, 14.5, 14.0, 14.8, 14.3, 14.6, 14.1],
  },
};

class OuraService {
  // Check if user is connected to Oura
  private async isConnected(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem(OURA_TOKEN_KEY);
      const expiryStr = await AsyncStorage.getItem(OURA_TOKEN_EXPIRY_KEY);
      
      if (!token || !expiryStr) {
        return false;
      }
      
      const expiry = parseInt(expiryStr, 10);
      const now = Date.now();
      
      // If token is expired, try to refresh it
      if (now >= expiry) {
        const refreshed = await this.refreshToken();
        return refreshed;
      }
      
      return true;
    } catch (error) {
      console.error('Error checking Oura connection:', error);
      return false;
    }
  }
  
  // Connect to Oura using OAuth
  async connectToOura(): Promise<boolean> {
    try {
      // Check if already connected
      const isAlreadyConnected = await this.isConnected();
      if (isAlreadyConnected) {
        return true;
      }
      
      // For development/demo purposes, use mock data
      if (__DEV__) {
        console.log('Using mock Oura data for development');
        await AsyncStorage.setItem(OURA_TOKEN_KEY, 'mock_token');
        await AsyncStorage.setItem(OURA_REFRESH_TOKEN_KEY, 'mock_refresh_token');
        const expiry = Date.now() + 86400000; // 24 hours
        await AsyncStorage.setItem(OURA_TOKEN_EXPIRY_KEY, expiry.toString());
        return true;
      }
      
      // In a real implementation, we would use OAuth
      // This is simplified for the demo
      console.log('Would connect to Oura via OAuth in production');
      await AsyncStorage.setItem(OURA_TOKEN_KEY, 'mock_token');
      await AsyncStorage.setItem(OURA_REFRESH_TOKEN_KEY, 'mock_refresh_token');
      const expiry = Date.now() + 86400000; // 24 hours
      await AsyncStorage.setItem(OURA_TOKEN_EXPIRY_KEY, expiry.toString());
      return true;
    } catch (error) {
      console.error('Error connecting to Oura:', error);
      return false;
    }
  }
  
  // Refresh the access token
  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = await AsyncStorage.getItem(OURA_REFRESH_TOKEN_KEY);
      
      if (!refreshToken) {
        return false;
      }
      
      // For development/demo purposes
      if (__DEV__) {
        const expiry = Date.now() + 86400000; // 24 hours
        await AsyncStorage.setItem(OURA_TOKEN_EXPIRY_KEY, expiry.toString());
        return true;
      }
      
      // In a real implementation, we would refresh the token
      // This is simplified for the demo
      console.log('Would refresh Oura token in production');
      const expiry = Date.now() + 86400000; // 24 hours
      await AsyncStorage.setItem(OURA_TOKEN_EXPIRY_KEY, expiry.toString());
      return true;
    } catch (error) {
      console.error('Error refreshing Oura token:', error);
      return false;
    }
  }
  
  // Get health data from Oura
  async getHealthData(): Promise<OuraHealthData> {
    try {
      const isConnected = await this.isConnected();
      
      if (!isConnected) {
        return {
          isConnected: false,
          sleep: { deep: [], light: [], rem: [] },
          activity: { steps: [], calories: [], score: [] },
          readiness: { score: [], restingHeartRate: [], bodyTemperature: [], respiratoryRate: [] },
        };
      }
      
      // For development/demo purposes, return mock data
      console.log('Returning mock Oura data');
      return { ...mockOuraData, isConnected: true };
    } catch (error) {
      console.error('Error getting Oura health data:', error);
      return {
        isConnected: false,
        sleep: { deep: [], light: [], rem: [] },
        activity: { steps: [], calories: [], score: [] },
        readiness: { score: [], restingHeartRate: [], bodyTemperature: [], respiratoryRate: [] },
      };
    }
  }
  
  // Sync health data from Oura
  async syncHealthData(): Promise<OuraHealthData> {
    // In a real app, this would force a refresh of the data from the API
    // For now, we'll just return the same data as getHealthData
    return this.getHealthData();
  }
  
  // Disconnect from Oura
  async disconnectFromOura(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(OURA_TOKEN_KEY);
      await AsyncStorage.removeItem(OURA_REFRESH_TOKEN_KEY);
      await AsyncStorage.removeItem(OURA_TOKEN_EXPIRY_KEY);
      return true;
    } catch (error) {
      console.error('Error disconnecting from Oura:', error);
      return false;
    }
  }
}

export const ouraService = new OuraService();