import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { Platform } from 'react-native';

// Strava API constants
const STRAVA_CLIENT_ID = 'YOUR_STRAVA_CLIENT_ID'; // Replace with your Strava Client ID
const STRAVA_CLIENT_SECRET = 'YOUR_STRAVA_CLIENT_SECRET'; // Replace with your Strava Client Secret
const REDIRECT_URI = 'yourapp://strava-auth';
const STRAVA_AUTH_URL = `https://www.strava.com/oauth/authorize?client_id=${STRAVA_CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code&scope=activity:read_all,profile:read_all`;
const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';

// Storage keys
const STRAVA_TOKEN_KEY = 'strava_access_token';
const STRAVA_REFRESH_TOKEN_KEY = 'strava_refresh_token';
const STRAVA_TOKEN_EXPIRY_KEY = 'strava_token_expiry';
const STRAVA_ATHLETE_KEY = 'strava_athlete';
const STRAVA_CONNECTED_KEY = 'strava_connected';

// Types
export interface StravaTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  athlete?: StravaAthlete;
}

export interface StravaAthlete {
  id: number;
  firstname: string;
  lastname: string;
  profile: string; // URL to profile image
}

export interface StravaActivity {
  id: number;
  name: string;
  distance: number; // meters
  moving_time: number; // seconds
  elapsed_time: number; // seconds
  total_elevation_gain: number; // meters
  type: string; // Run, Ride, etc.
  start_date: string;
  calories: number;
  average_speed: number; // meters per second
  max_speed: number; // meters per second
  average_heartrate?: number;
  max_heartrate?: number;
}

export interface StravaHealthData {
  activities: StravaActivity[];
  calories: number[];
  distances: number[];
  elevationGains: number[];
  heartRates: number[];
  isConnected: boolean;
}

class StravaService {
  // Check if connected to Strava
  isConnectedToStrava = async (): Promise<boolean> => {
    try {
      const isConnected = await AsyncStorage.getItem(STRAVA_CONNECTED_KEY);
      if (isConnected !== 'true') return false;
      
      // Check if token is valid
      const tokenExpiry = await AsyncStorage.getItem(STRAVA_TOKEN_EXPIRY_KEY);
      if (!tokenExpiry) return false;
      
      const expiryTime = parseInt(tokenExpiry, 10);
      const now = Math.floor(Date.now() / 1000);
      
      // If token is expired, try to refresh it
      if (now >= expiryTime) {
        const refreshed = await this.refreshToken();
        return refreshed;
      }
      
      return true;
    } catch (error) {
      console.error('Error checking Strava connection:', error);
      return false;
    }
  };

  // Connect to Strava via OAuth
  connectToStrava = async (): Promise<boolean> => {
    try {
      // Open browser for Strava OAuth
      Linking.openURL(STRAVA_AUTH_URL);
      
      return true;
    } catch (error) {
      console.error('Error connecting to Strava:', error);
      return false;
    }
  };

  // Disconnect from Strava
  disconnectFromStrava = async (): Promise<boolean> => {
    try {
      // Clear all Strava-related data
      await AsyncStorage.removeItem(STRAVA_TOKEN_KEY);
      await AsyncStorage.removeItem(STRAVA_REFRESH_TOKEN_KEY);
      await AsyncStorage.removeItem(STRAVA_TOKEN_EXPIRY_KEY);
      await AsyncStorage.removeItem(STRAVA_ATHLETE_KEY);
      await AsyncStorage.setItem(STRAVA_CONNECTED_KEY, 'false');
      return true;
    } catch (error) {
      console.error('Error disconnecting from Strava:', error);
      return false;
    }
  };

  // Get health data from Strava
  getHealthData = async (): Promise<StravaHealthData> => {
    try {
      const isConnected = await this.isConnectedToStrava();
      
      if (!isConnected) {
        return this.getEmptyHealthData();
      }
      
      // Get access token
      const accessToken = await AsyncStorage.getItem(STRAVA_TOKEN_KEY);
      
      if (!accessToken) {
        return this.getEmptyHealthData();
      }
      
      // Fetch activities from Strava API
      const activities = await this.fetchActivities(accessToken);
      
      if (!activities || activities.length === 0) {
        return {
          ...this.getEmptyHealthData(),
          isConnected: true
        };
      }
      
      // Process activities to extract health data
      const processedData = this.processActivitiesData(activities);
      
      return {
        ...processedData,
        isConnected: true
      };
    } catch (error) {
      console.error('Error getting Strava health data:', error);
      return this.getEmptyHealthData();
    }
  };

  // Sync health data from Strava
  syncHealthData = async (): Promise<StravaHealthData> => {
    try {
      const isConnected = await this.isConnectedToStrava();
      
      if (!isConnected) {
        return this.getEmptyHealthData();
      }
      
      // Get fresh data from Strava
      return await this.getHealthData();
    } catch (error) {
      console.error('Error syncing Strava health data:', error);
      return this.getEmptyHealthData();
    }
  };

  // Helper method to exchange authorization code for token
  private exchangeCodeForToken = async (code: string): Promise<StravaTokenResponse | null> => {
    try {
      const response = await fetch(STRAVA_TOKEN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: STRAVA_CLIENT_ID,
          client_secret: STRAVA_CLIENT_SECRET,
          code,
          grant_type: 'authorization_code',
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to exchange code: ${response.status}`);
      }
      
      const data = await response.json();
      return data as StravaTokenResponse;
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      return null;
    }
  };

  // Helper method to refresh token
  private refreshToken = async (): Promise<boolean> => {
    try {
      const refreshToken = await AsyncStorage.getItem(STRAVA_REFRESH_TOKEN_KEY);
      
      if (!refreshToken) {
        return false;
      }
      
      const response = await fetch(STRAVA_TOKEN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: STRAVA_CLIENT_ID,
          client_secret: STRAVA_CLIENT_SECRET,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to refresh token: ${response.status}`);
      }
      
      const data = await response.json() as StravaTokenResponse;
      
      // Save new token data
      await AsyncStorage.setItem(STRAVA_TOKEN_KEY, data.access_token);
      await AsyncStorage.setItem(STRAVA_REFRESH_TOKEN_KEY, data.refresh_token);
      await AsyncStorage.setItem(STRAVA_TOKEN_EXPIRY_KEY, data.expires_at.toString());
      
      return true;
    } catch (error) {
      console.error('Error refreshing token:', error);
      return false;
    }
  };

  // Helper method to fetch activities from Strava API
  private fetchActivities = async (accessToken: string): Promise<StravaActivity[]> => {
    try {
      // Get activities from the last 7 days
      const after = Math.floor(Date.now() / 1000) - (7 * 24 * 60 * 60);
      
      const response = await fetch(
        `https://www.strava.com/api/v3/athlete/activities?after=${after}&per_page=30`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch activities: ${response.status}`);
      }
      
      const data = await response.json();
      return data as StravaActivity[];
    } catch (error) {
      console.error('Error fetching Strava activities:', error);
      return [];
    }
  };

  // Helper method to process activities data
  private processActivitiesData = (activities: StravaActivity[]): StravaHealthData => {
    // Group activities by day
    const dayMap = new Map<string, StravaActivity[]>();
    
    activities.forEach(activity => {
      const date = new Date(activity.start_date).toISOString().split('T')[0];
      if (!dayMap.has(date)) {
        dayMap.set(date, []);
      }
      dayMap.get(date)?.push(activity);
    });
    
    // Sort dates
    const sortedDates = Array.from(dayMap.keys()).sort();
    
    // Ensure we have 7 days of data
    const last7Days = this.getLast7Days();
    const calories: number[] = [];
    const distances: number[] = [];
    const elevationGains: number[] = [];
    const heartRates: number[] = [];
    
    last7Days.forEach(date => {
      const dayActivities = dayMap.get(date) || [];
      
      // Sum up calories for the day
      const dayCalories = dayActivities.reduce((sum, activity) => sum + (activity.calories || 0), 0);
      calories.push(dayCalories);
      
      // Sum up distances for the day (convert from meters to kilometers)
      const dayDistance = dayActivities.reduce((sum, activity) => sum + (activity.distance || 0), 0) / 1000;
      distances.push(Math.round(dayDistance * 10) / 10); // Round to 1 decimal place
      
      // Sum up elevation gains for the day
      const dayElevation = dayActivities.reduce((sum, activity) => sum + (activity.total_elevation_gain || 0), 0);
      elevationGains.push(Math.round(dayElevation));
      
      // Average heart rate for the day
      const validHeartRateActivities = dayActivities.filter(a => a.average_heartrate);
      if (validHeartRateActivities.length > 0) {
        const avgHeartRate = validHeartRateActivities.reduce((sum, activity) => sum + (activity.average_heartrate || 0), 0) / validHeartRateActivities.length;
        heartRates.push(Math.round(avgHeartRate));
      } else {
        heartRates.push(0);
      }
    });
    
    return {
      activities,
      calories,
      distances,
      elevationGains,
      heartRates,
      isConnected: true,
    };
  };

  // Helper method to get the last 7 days as ISO date strings
  private getLast7Days = (): string[] => {
    const dates: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  // Helper method to get empty health data
  private getEmptyHealthData = (): StravaHealthData => {
    return {
      activities: [],
      calories: [],
      distances: [],
      elevationGains: [],
      heartRates: [],
      isConnected: false,
    };
  };

  // For web compatibility
  isWebPlatform = (): boolean => {
    return Platform.OS === 'web';
  };
}

export const stravaService = new StravaService();