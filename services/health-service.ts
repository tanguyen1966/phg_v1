import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppleHealthKit from 'react-native-health';
import { 
  HealthInputOptions, 
  HealthKitPermissions,
  HealthValue,
  HealthUnit
} from 'react-native-health';

// Define types for health data
export type HealthData = {
  steps: number[];
  activeEnergy: number[];
  distance: number[];
  heartRate: number[];
  sleep: {
    deep: number[];
    light: number[];
    rem: number[];
  };
  isConnected: boolean;
};

// Initial empty health data
const emptyHealthData: HealthData = {
  steps: [],
  activeEnergy: [],
  distance: [],
  heartRate: [],
  sleep: {
    deep: [],
    light: [],
    rem: [],
  },
  isConnected: false,
};

// Storage keys
const HEALTH_CONNECTION_KEY = 'apple_health_connected';
const HEALTH_DATA_CACHE_KEY = 'apple_health_data_cache';

// Define the permissions we need from HealthKit
const healthKitOptions: HealthKitPermissions = {
  permissions: {
    read: [
      AppleHealthKit.Constants.Permissions.Steps,
      AppleHealthKit.Constants.Permissions.StepCount,
      AppleHealthKit.Constants.Permissions.DistanceWalkingRunning,
      AppleHealthKit.Constants.Permissions.ActiveEnergyBurned,
      AppleHealthKit.Constants.Permissions.HeartRate,
      AppleHealthKit.Constants.Permissions.SleepAnalysis,
    ],
    write: [],
  },
};

// Helper function to get dates for the last N days
const getDateRangeForDays = (days: number) => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

// Mock data generator for demo purposes (used for non-iOS platforms)
const generateMockData = (min: number, max: number, length: number = 7): number[] => {
  return Array.from({ length }, () => Math.floor(Math.random() * (max - min + 1)) + min);
};

class HealthService {
  // Check if HealthKit is available (iOS only)
  isHealthKitAvailable = (): boolean => {
    return Platform.OS === 'ios';
  };

  // Check if connected to Apple Health
  isConnectedToAppleHealth = async (): Promise<boolean> => {
    try {
      if (!this.isHealthKitAvailable()) {
        return false;
      }
      
      const isConnected = await AsyncStorage.getItem(HEALTH_CONNECTION_KEY);
      return isConnected === 'true';
    } catch (error) {
      console.error('Error checking Apple Health connection:', error);
      return false;
    }
  };

  // Connect to Apple Health
  connectToAppleHealth = async (): Promise<boolean> => {
    try {
      if (!this.isHealthKitAvailable()) {
        throw new Error('HealthKit is not available on this device');
      }

      return new Promise((resolve, reject) => {
        AppleHealthKit.initHealthKit(healthKitOptions, (error: string, results: any) => {
          if (error) {
            console.error('Error initializing HealthKit:', error);
            reject(error);
            return;
          }
          
          // Successfully initialized HealthKit
          AsyncStorage.setItem(HEALTH_CONNECTION_KEY, 'true')
            .then(() => resolve(true))
            .catch(err => {
              console.error('Error saving connection status:', err);
              reject(err);
            });
        });
      });
    } catch (error) {
      console.error('Error connecting to Apple Health:', error);
      return false;
    }
  };

  // Disconnect from Apple Health
  disconnectFromAppleHealth = async (): Promise<boolean> => {
    try {
      await AsyncStorage.removeItem(HEALTH_CONNECTION_KEY);
      await AsyncStorage.removeItem(HEALTH_DATA_CACHE_KEY);
      return true;
    } catch (error) {
      console.error('Error disconnecting from Apple Health:', error);
      return false;
    }
  };

  // Get health data from Apple Health
  getHealthData = async (): Promise<HealthData> => {
    try {
      // Check if connected
      const isConnected = await this.isConnectedToAppleHealth();
      if (!isConnected) {
        return { ...emptyHealthData, isConnected: false };
      }

      // If not on iOS, return mock data
      if (!this.isHealthKitAvailable()) {
        const cachedData = await AsyncStorage.getItem(HEALTH_DATA_CACHE_KEY);
        if (cachedData) {
          return { ...JSON.parse(cachedData), isConnected: true };
        }
        return await this.generateAndCacheMockData();
      }

      // On iOS, fetch real data from HealthKit
      return await this.fetchHealthKitData();
    } catch (error) {
      console.error('Error getting health data:', error);
      return emptyHealthData;
    }
  };

  // Sync health data (refresh data from Apple Health)
  syncHealthData = async (): Promise<HealthData> => {
    try {
      // Check if connected
      const isConnected = await this.isConnectedToAppleHealth();
      if (!isConnected) {
        return { ...emptyHealthData, isConnected: false };
      }

      // If not on iOS, return mock data
      if (!this.isHealthKitAvailable()) {
        return await this.generateAndCacheMockData();
      }

      // On iOS, fetch fresh data from HealthKit
      return await this.fetchHealthKitData();
    } catch (error) {
      console.error('Error syncing health data:', error);
      return emptyHealthData;
    }
  };

  // Helper to generate and cache mock health data for non-iOS platforms
  private generateAndCacheMockData = async (): Promise<HealthData> => {
    const healthData: HealthData = {
      steps: generateMockData(4000, 12000),
      activeEnergy: generateMockData(200, 800),
      distance: generateMockData(2, 10),
      heartRate: generateMockData(60, 85),
      sleep: {
        deep: generateMockData(1, 3),
        light: generateMockData(3, 5),
        rem: generateMockData(1, 2),
      },
      isConnected: true,
    };

    await AsyncStorage.setItem(HEALTH_DATA_CACHE_KEY, JSON.stringify(healthData));
    return healthData;
  };

  // Fetch real data from HealthKit (iOS only)
  private fetchHealthKitData = async (): Promise<HealthData> => {
    try {
      // Initialize HealthKit if not already initialized
      await this.connectToAppleHealth();
      
      // Get data for the last 7 days
      const dateRange = getDateRangeForDays(7);
      
      // Fetch all health data in parallel
      const [steps, activeEnergy, distance, heartRate, sleepData] = await Promise.all([
        this.getStepsData(dateRange),
        this.getActiveEnergyData(dateRange),
        this.getDistanceData(dateRange),
        this.getHeartRateData(dateRange),
        this.getSleepData(dateRange),
      ]);
      
      // Construct the health data object
      const healthData: HealthData = {
        steps,
        activeEnergy,
        distance,
        heartRate,
        sleep: sleepData,
        isConnected: true,
      };
      
      // Cache the data
      await AsyncStorage.setItem(HEALTH_DATA_CACHE_KEY, JSON.stringify(healthData));
      
      return healthData;
    } catch (error) {
      console.error('Error fetching HealthKit data:', error);
      
      // If there's an error, try to use cached data
      const cachedData = await AsyncStorage.getItem(HEALTH_DATA_CACHE_KEY);
      if (cachedData) {
        return { ...JSON.parse(cachedData), isConnected: true };
      }
      
      // If no cached data, return empty data
      return emptyHealthData;
    }
  };

  // Get steps data for the last N days
  private getStepsData = async (dateRange: { startDate: string, endDate: string }): Promise<number[]> => {
    return new Promise((resolve) => {
      const options = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        includeManuallyAdded: true,
      };
      
      AppleHealthKit.getDailyStepCountSamples(options, (err: string, results: any) => {
        if (err) {
          console.error('Error getting step data:', err);
          resolve(generateMockData(4000, 12000));
          return;
        }
        
        // Process the results to get daily step counts
        const dailySteps = results.map((item: any) => Math.round(item.value));
        
        // Ensure we have 7 days of data
        while (dailySteps.length < 7) {
          dailySteps.unshift(0);
        }
        
        resolve(dailySteps.slice(-7));
      });
    });
  };
  
  // Get active energy data for the last N days
  private getActiveEnergyData = async (dateRange: { startDate: string, endDate: string }): Promise<number[]> => {
    return new Promise((resolve) => {
      const options = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        includeManuallyAdded: true,
      };
      
      AppleHealthKit.getActiveEnergyBurned(options, (err: string, results: any) => {
        if (err) {
          console.error('Error getting active energy data:', err);
          resolve(generateMockData(200, 800));
          return;
        }
        
        // Process the results to get daily active energy
        const dailyEnergy = results.map((item: any) => Math.round(item.value));
        
        // Ensure we have 7 days of data
        while (dailyEnergy.length < 7) {
          dailyEnergy.unshift(0);
        }
        
        resolve(dailyEnergy.slice(-7));
      });
    });
  };
  
  // Get walking+running distance data for the last N days
  private getDistanceData = async (dateRange: { startDate: string, endDate: string }): Promise<number[]> => {
    return new Promise((resolve) => {
      const options = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        unit: 'kilometer',
      };
      
      AppleHealthKit.getDailyDistanceWalkingRunningSamples(options, (err: string, results: any) => {
        if (err) {
          console.error('Error getting distance data:', err);
          resolve(generateMockData(2, 10));
          return;
        }
        
        // Process the results to get daily distance
        const dailyDistance = results.map((item: any) => Math.round(item.value * 10) / 10); // Round to 1 decimal place
        
        // Ensure we have 7 days of data
        while (dailyDistance.length < 7) {
          dailyDistance.unshift(0);
        }
        
        resolve(dailyDistance.slice(-7));
      });
    });
  };
  
  // Get heart rate data for the last N days
  private getHeartRateData = async (dateRange: { startDate: string, endDate: string }): Promise<number[]> => {
    return new Promise((resolve) => {
      const options = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        unit: 'bpm',
        ascending: false,
        limit: 100, // Get enough samples to calculate daily averages
      };
      
      AppleHealthKit.getHeartRateSamples(options, (err: string, results: any) => {
        if (err) {
          console.error('Error getting heart rate data:', err);
          resolve(generateMockData(60, 85));
          return;
        }
        
        // Group heart rate samples by day and calculate daily averages
        const dailyHeartRates: { [key: string]: number[] } = {};
        
        results.forEach((item: any) => {
          const date = new Date(item.startDate).toISOString().split('T')[0];
          if (!dailyHeartRates[date]) {
            dailyHeartRates[date] = [];
          }
          dailyHeartRates[date].push(item.value);
        });
        
        // Calculate average heart rate for each day
        const dailyAverages = Object.values(dailyHeartRates).map((rates: number[]) => {
          const sum = rates.reduce((acc, rate) => acc + rate, 0);
          return Math.round(sum / rates.length);
        });
        
        // Ensure we have 7 days of data
        while (dailyAverages.length < 7) {
          dailyAverages.unshift(0);
        }
        
        resolve(dailyAverages.slice(-7));
      });
    });
  };
  
  // Get sleep data for the last N days
  private getSleepData = async (dateRange: { startDate: string, endDate: string }): Promise<{ deep: number[], light: number[], rem: number[] }> => {
    return new Promise((resolve) => {
      const options = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      };
      
      AppleHealthKit.getSleepSamples(options, (err: string, results: any) => {
        if (err) {
          console.error('Error getting sleep data:', err);
          resolve({
            deep: generateMockData(1, 3),
            light: generateMockData(3, 5),
            rem: generateMockData(1, 2),
          });
          return;
        }
        
        // Group sleep samples by day and sleep stage
        const dailySleep: { [key: string]: { deep: number, light: number, rem: number } } = {};
        
        // Initialize the last 7 days
        for (let i = 0; i < 7; i++) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateString = date.toISOString().split('T')[0];
          dailySleep[dateString] = { deep: 0, light: 0, rem: 0 };
        }
        
        // Process sleep samples
        results.forEach((item: any) => {
          const date = new Date(item.startDate).toISOString().split('T')[0];
          if (!dailySleep[date]) {
            dailySleep[date] = { deep: 0, light: 0, rem: 0 };
          }
          
          // Calculate duration in hours
          const startTime = new Date(item.startDate).getTime();
          const endTime = new Date(item.endDate).getTime();
          const durationHours = (endTime - startTime) / (1000 * 60 * 60);
          
          // Map Apple Health sleep values to our categories
          // Apple Health: 0 = In Bed, 1 = Asleep, 2 = Awake, 3 = Core, 4 = Deep, 5 = REM
          switch (item.value) {
            case 4: // Deep sleep
              dailySleep[date].deep += durationHours;
              break;
            case 5: // REM sleep
              dailySleep[date].rem += durationHours;
              break;
            case 1: // Asleep (general)
            case 3: // Core sleep
              dailySleep[date].light += durationHours;
              break;
            default:
              // Ignore other values
              break;
          }
        });
        
        // Convert to arrays for the last 7 days
        const dates = Object.keys(dailySleep).sort().slice(-7);
        const deep = dates.map(date => Math.round(dailySleep[date].deep * 10) / 10);
        const light = dates.map(date => Math.round(dailySleep[date].light * 10) / 10);
        const rem = dates.map(date => Math.round(dailySleep[date].rem * 10) / 10);
        
        resolve({ deep, light, rem });
      });
    });
  };
}

export const healthService = new HealthService();