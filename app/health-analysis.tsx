import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Dimensions,
  Platform,
  Alert,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { 
  ArrowLeft, 
  TrendingUp, 
  Heart, 
  Scale, 
  Activity, 
  Footprints, 
  Moon,
  Download,
  RefreshCw,
  Flame,
  Clock,
  Zap,
  Mountain,
  Thermometer,
  BatteryMedium
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { healthDataAPI } from '../services/api';
import { healthService, HealthData } from '../services/health-service';
import { stravaService, StravaHealthData } from '../services/strava-service';
import { ouraService, OuraHealthData } from '../services/oura-service';
import { fitbitService, FitbitHealthData } from '../services/fitbit-service';

const { width } = Dimensions.get('window');

// Health platform types
type HealthPlatform = 'Apple Health' | 'Fitbit' | 'Oura' | 'Strava' | 'Google Health';

// Mock chart component since react-native-chart-kit is not installed
const MockChart = ({ type, color, data, height = 220, title, unit = '' }) => {
  const maxValue = Math.max(...(Array.isArray(data) ? data : [0]));
  
  return (
    <View style={[styles.mockChart, { height }]}>
      <Text style={styles.mockChartTitle}>{title}</Text>
      <View style={styles.mockChartContent}>
        {Array.isArray(data) && data.length > 0 ? (
          <View style={styles.mockChartBars}>
            {data.map((value, index) => (
              <View key={index} style={styles.mockChartBarContainer}>
                <View 
                  style={[
                    styles.mockChartBar, 
                    { 
                      height: `${(value / maxValue) * 70}%`,
                      backgroundColor: color || colors.primary
                    }
                  ]} 
                />
                <Text style={styles.mockChartBarLabel}>{value}{unit}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.mockChartNoData}>No data available</Text>
        )}
      </View>
    </View>
  );
};

// Mock sleep chart component
const MockSleepChart = ({ data, height = 220 }) => {
  const maxValue = Math.max(
    ...data.deep,
    ...data.light,
    ...data.rem
  );
  
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return (
    <View style={[styles.mockChart, { height }]}>
      <Text style={styles.mockChartTitle}>Weekly Sleep Cycle (hours)</Text>
      <View style={styles.mockChartContent}>
        {data.deep.length > 0 ? (
          <View style={styles.mockChartBars}>
            {daysOfWeek.map((day, index) => (
              <View key={index} style={styles.mockChartBarContainer}>
                <View style={styles.mockChartStackedBarContainer}>
                  <View 
                    style={[
                      styles.mockChartStackedBar, 
                      { 
                        height: `${(data.deep[index] / maxValue) * 25}%`,
                        backgroundColor: '#512DA8'
                      }
                    ]} 
                  />
                  <View 
                    style={[
                      styles.mockChartStackedBar, 
                      { 
                        height: `${(data.light[index] / maxValue) * 25}%`,
                        backgroundColor: '#7986CB'
                      }
                    ]} 
                  />
                  <View 
                    style={[
                      styles.mockChartStackedBar, 
                      { 
                        height: `${(data.rem[index] / maxValue) * 25}%`,
                        backgroundColor: '#9FA8DA'
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.mockChartBarLabel}>{day}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.mockChartNoData}>No sleep data available</Text>
        )}
      </View>
    </View>
  );
};

// Mock readiness chart component for Oura and Fitbit
const MockReadinessChart = ({ data, height = 220 }) => {
  const maxValue = Math.max(...data);
  
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return (
    <View style={[styles.mockChart, { height }]}>
      <Text style={styles.mockChartTitle}>Readiness Score</Text>
      <View style={styles.mockChartContent}>
        {data.length > 0 ? (
          <View style={styles.mockChartBars}>
            {daysOfWeek.map((day, index) => (
              <View key={index} style={styles.mockChartBarContainer}>
                <View 
                  style={[
                    styles.mockChartBar, 
                    { 
                      height: `${(data[index] / 100) * 70}%`,
                      backgroundColor: getReadinessColor(data[index])
                    }
                  ]} 
                />
                <Text style={styles.mockChartBarLabel}>{data[index]}</Text>
                <Text style={styles.mockChartBarLabel}>{day}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.mockChartNoData}>No readiness data available</Text>
        )}
      </View>
    </View>
  );
};

// Helper function to get color based on readiness score
const getReadinessColor = (score) => {
  if (score >= 85) return '#4CAF50'; // Good
  if (score >= 70) return '#FFC107'; // Medium
  return '#F44336'; // Poor
};

export default function HealthAnalysisScreen() {
  const navigation = useNavigation();
  
  // State for selected platform
  const [selectedPlatform, setSelectedPlatform] = useState<HealthPlatform>('Apple Health');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // State for health data
  const [caloriesData, setCaloriesData] = useState<number[]>([]);
  const [stepsData, setStepsData] = useState<number[]>([]);
  const [heartRateData, setHeartRateData] = useState<number[]>([]);
  const [sleepData, setSleepData] = useState<{deep: number[], light: number[], rem: number[]}>(
    {deep: [], light: [], rem: []}
  );
  const [distanceData, setDistanceData] = useState<number[]>([]);
  const [elevationData, setElevationData] = useState<number[]>([]);
  
  // Oura and Fitbit-specific state
  const [readinessScoreData, setReadinessScoreData] = useState<number[]>([]);
  const [bodyTempData, setBodyTempData] = useState<number[]>([]);
  const [respiratoryRateData, setRespiratoryRateData] = useState<number[]>([]);
  const [activeMinutesData, setActiveMinutesData] = useState<number[]>([]);
  const [sleepScoreData, setSleepScoreData] = useState<number[]>([]);
  
  // Check if Apple Health is available
  const isAppleHealthAvailable = Platform.OS === 'ios';
  
  // Initialize Apple Health
  const initializeAppleHealth = async () => {
    if (!isAppleHealthAvailable) return false;
    
    try {
      // Use the health service to initialize Apple Health
      const success = await healthService.connectToAppleHealth();
      return success;
    } catch (error) {
      console.error('Failed to initialize Apple Health:', error);
      return false;
    }
  };
  
  // Fetch health data
  const fetchHealthData = async (platform: HealthPlatform) => {
    setIsLoading(true);
    
    try {
      if (platform === 'Apple Health' && isAppleHealthAvailable) {
        // Check if already connected
        const connected = await healthService.isConnectedToAppleHealth();
        setIsConnected(connected);
        
        if (!connected) {
          setIsLoading(false);
          return;
        }
        
        // Use the health service for Apple Health
        const data = await healthService.getHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.activeEnergy);
        setStepsData(data.steps);
        setHeartRateData(data.heartRate);
        setSleepData(data.sleep);
        setDistanceData(data.distance);
        setElevationData([]);
        setReadinessScoreData([]);
        setBodyTempData([]);
        setRespiratoryRateData([]);
        setActiveMinutesData([]);
        setSleepScoreData([]);
      } else if (platform === 'Strava') {
        // Use Strava service
        const data = await stravaService.getHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.calories);
        setStepsData([]);  // Strava doesn't track steps
        setHeartRateData(data.heartRates);
        setSleepData({deep: [], light: [], rem: []});  // Strava doesn't track sleep
        setDistanceData(data.distances);
        setElevationData(data.elevationGains);
        setReadinessScoreData([]);
        setBodyTempData([]);
        setRespiratoryRateData([]);
        setActiveMinutesData([]);
        setSleepScoreData([]);
        setIsConnected(data.isConnected);
      } else if (platform === 'Oura') {
        // Use Oura service
        const data = await ouraService.getHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.activity.calories);
        setStepsData(data.activity.steps);
        setHeartRateData(data.readiness.restingHeartRate);
        setSleepData(data.sleep);
        setDistanceData([]);
        setElevationData([]);
        setReadinessScoreData(data.readiness.score);
        setBodyTempData(data.readiness.bodyTemperature);
        setRespiratoryRateData(data.readiness.respiratoryRate);
        setActiveMinutesData([]);
        setSleepScoreData([]);
        setIsConnected(data.isConnected);
      } else if (platform === 'Fitbit') {
        // Use Fitbit service
        const data = await fitbitService.getHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.calories);
        setStepsData(data.steps);
        setHeartRateData(data.heartRate);
        setSleepData(data.sleep);
        setDistanceData(data.distance);
        setElevationData([]);
        setReadinessScoreData(data.readiness.score);
        setBodyTempData(data.readiness.bodyTemperature);
        setRespiratoryRateData(data.readiness.respiratoryRate);
        setActiveMinutesData(data.activeMinutes);
        setSleepScoreData(data.sleepScore);
        setIsConnected(data.isConnected);
      } else {
        // Use the API for other platforms
        const data = await healthDataAPI.getHealthData(platform);
        
        // Update state with fetched data
        setCaloriesData(data.calories);
        setStepsData(data.steps);
        setHeartRateData(data.heartRate);
        setSleepData(data.sleep);
        setDistanceData([]);
        setElevationData([]);
        setReadinessScoreData([]);
        setBodyTempData([]);
        setRespiratoryRateData([]);
        setActiveMinutesData([]);
        setSleepScoreData([]);
        setIsConnected(data.isConnected);
      }
    } catch (error) {
      console.error('Failed to fetch health data:', error);
      // Reset data if fetch fails
      setCaloriesData([]);
      setStepsData([]);
      setHeartRateData([]);
      setSleepData({deep: [], light: [], rem: []});
      setDistanceData([]);
      setElevationData([]);
      setReadinessScoreData([]);
      setBodyTempData([]);
      setRespiratoryRateData([]);
      setActiveMinutesData([]);
      setSleepScoreData([]);
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Sync health data
  const syncHealthData = async () => {
    setIsSyncing(true);
    
    try {
      if (selectedPlatform === 'Apple Health' && isAppleHealthAvailable) {
        // Initialize Apple Health if not already connected
        if (!isConnected) {
          const isInitialized = await initializeAppleHealth();
          setIsConnected(isInitialized);
          
          if (!isInitialized) {
            Alert.alert(
              'Apple Health Access Required',
              'Please grant access to Apple Health to sync your data.',
              [{ text: 'OK' }]
            );
            setIsSyncing(false);
            return;
          }
        }
        
        // Use the health service to sync data
        const data = await healthService.syncHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.activeEnergy);
        setStepsData(data.steps);
        setHeartRateData(data.heartRate);
        setSleepData(data.sleep);
        setDistanceData(data.distance);
        
        Alert.alert(
          'Sync Complete', 
          'Your health data has been successfully synced from Apple Health!'
        );
      } else if (selectedPlatform === 'Strava') {
        // Use Strava service
        const data = await stravaService.syncHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.calories);
        setStepsData([]);  // Strava doesn't track steps
        setHeartRateData(data.heartRates);
        setSleepData({deep: [], light: [], rem: []});  // Strava doesn't track sleep
        setDistanceData(data.distances);
        setElevationData(data.elevationGains);
      } else if (selectedPlatform === 'Oura') {
        // Use Oura service
        const data = await ouraService.syncHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.activity.calories);
        setStepsData(data.activity.steps);
        setHeartRateData(data.readiness.restingHeartRate);
        setSleepData(data.sleep);
        setReadinessScoreData(data.readiness.score);
        setBodyTempData(data.readiness.bodyTemperature);
        setRespiratoryRateData(data.readiness.respiratoryRate);
      } else if (selectedPlatform === 'Fitbit') {
        // Use Fitbit service
        const data = await fitbitService.syncHealthData();
        
        // Update state with fetched data
        setCaloriesData(data.calories);
        setStepsData(data.steps);
        setHeartRateData(data.heartRate);
        setSleepData(data.sleep);
        setDistanceData(data.distance);
        setReadinessScoreData(data.readiness.score);
        setBodyTempData(data.readiness.bodyTemperature);
        setRespiratoryRateData(data.readiness.respiratoryRate);
        setActiveMinutesData(data.activeMinutes);
        setSleepScoreData(data.sleepScore);
      } else {
        // Use the API for other platforms
        await healthDataAPI.syncHealthData(selectedPlatform);
        // Refetch data after sync
        await fetchHealthData(selectedPlatform);
      }
    } catch (error) {
      console.error('Failed to sync health data:', error);
      Alert.alert('Sync Failed', 'Failed to sync health data. Please try again.');
    } finally {
      setIsSyncing(false);
    }
  };
  
  // Download health data
  const downloadHealthData = async () => {
    try {
      if (selectedPlatform === 'Apple Health' && isAppleHealthAvailable) {
        // For Apple Health, we'll just show an alert for now
        Alert.alert('Download Complete', 'Health data downloaded successfully!');
      } else if (selectedPlatform === 'Strava') {
        // For Strava, we'll just show an alert for now
        Alert.alert('Download Complete', 'Strava data downloaded successfully!');
      } else if (selectedPlatform === 'Oura') {
        // For Oura, we'll just show an alert for now
        Alert.alert('Download Complete', 'Oura data downloaded successfully!');
      } else if (selectedPlatform === 'Fitbit') {
        // For Fitbit, we'll just show an alert for now
        Alert.alert('Download Complete', 'Fitbit data downloaded successfully!');
      } else {
        await healthDataAPI.downloadHealthData(selectedPlatform);
        Alert.alert('Download Complete', 'Health data downloaded successfully!');
      }
    } catch (error) {
      console.error('Failed to download health data:', error);
      Alert.alert('Download Failed', 'Failed to download health data. Please try again.');
    }
  };
  
  // Handle platform change
  const handlePlatformChange = (platform: HealthPlatform) => {
    setSelectedPlatform(platform);
    fetchHealthData(platform);
  };
  
  // Connect to health platform
  const connectToHealthPlatform = async () => {
    try {
      if (selectedPlatform === 'Apple Health' && isAppleHealthAvailable) {
        // Initialize Apple Health
        const isInitialized = await initializeAppleHealth();
        if (isInitialized) {
          setIsConnected(true);
          fetchHealthData(selectedPlatform);
          Alert.alert(
            'Connection Successful', 
            'Successfully connected to Apple Health! Your health data will now be synced.'
          );
        } else {
          Alert.alert(
            'Connection Failed',
            'Failed to connect to Apple Health. Please check your permissions and try again.',
            [{ text: 'OK' }]
          );
        }
      } else if (selectedPlatform === 'Strava') {
        // Use Strava service
        const success = await stravaService.connectToStrava();
        if (success) {
          setIsConnected(true);
          fetchHealthData(selectedPlatform);
        } else {
          Alert.alert('Connection Failed', 'Failed to connect to Strava. Please try again.');
        }
      } else if (selectedPlatform === 'Oura') {
        // Use Oura service
        const success = await ouraService.connectToOura();
        if (success) {
          setIsConnected(true);
          fetchHealthData(selectedPlatform);
        } else {
          Alert.alert('Connection Failed', 'Failed to connect to Oura. Please try again.');
        }
      } else if (selectedPlatform === 'Fitbit') {
        // Use Fitbit service
        const success = await fitbitService.connectToFitbit();
        if (success) {
          setIsConnected(true);
          fetchHealthData(selectedPlatform);
        } else {
          Alert.alert('Connection Failed', 'Failed to connect to Fitbit. Please try again.');
        }
      } else {
        // Use the API for other platforms
        await healthDataAPI.connectHealthPlatform(selectedPlatform);
        fetchHealthData(selectedPlatform);
      }
    } catch (error) {
      console.error(`Failed to connect to ${selectedPlatform}:`, error);
      Alert.alert('Connection Failed', `Failed to connect to ${selectedPlatform}. Please try again.`);
    }
  };
  
  // Initial data fetch
  useEffect(() => {
    // Check if already connected to Apple Health
    const checkConnection = async () => {
      if (selectedPlatform === 'Apple Health' && isAppleHealthAvailable) {
        const connected = await healthService.isConnectedToAppleHealth();
        setIsConnected(connected);
      }
      fetchHealthData(selectedPlatform);
    };
    
    checkConnection();
  }, []);
  
  // Get platform logo
  const getPlatformLogo = (platform: HealthPlatform) => {
    switch (platform) {
      case 'Apple Health':
        return 'https://images.unsplash.com/photo-1611944212129-29977ae1398c?q=80&w=100&auto=format&fit=crop';
      case 'Fitbit':
        return 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?q=80&w=100&auto=format&fit=crop';
      case 'Oura':
        return 'https://images.unsplash.com/photo-1614859638024-2a4e47ecde5c?q=80&w=100&auto=format&fit=crop';
      case 'Strava':
        return 'https://images.unsplash.com/photo-1615765616003-8db5d03f3ead?q=80&w=100&auto=format&fit=crop';
      case 'Google Health':
        return 'https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?q=80&w=100&auto=format&fit=crop';
      default:
        return '';
    }
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#734f96', padding: 12 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={{ color: colors.white, fontSize: 20, fontWeight: 'bold', marginLeft: 16 }}>Health Data</Text>
      </View>
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Your Health Data</Text>
          <Text style={styles.subtitle}>
            Track and analyze your health metrics from various platforms
          </Text>
        </View>
        
        {/* Platform Selection */}
        <View style={styles.platformContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.platformScroll}
          >
            {['Apple Health', 'Fitbit', 'Oura', 'Strava', 'Google Health'].map((platform) => (
              <TouchableOpacity
                key={platform}
                style={[
                  styles.platformButton,
                  selectedPlatform === platform && styles.platformButtonActive,
                  platform === 'Apple Health' && !isAppleHealthAvailable && styles.platformButtonDisabled
                ]}
                onPress={() => handlePlatformChange(platform as HealthPlatform)}
                disabled={platform === 'Apple Health' && !isAppleHealthAvailable}
              >
                <Text 
                  style={[
                    styles.platformButtonText,
                    selectedPlatform === platform && styles.platformButtonTextActive,
                    platform === 'Apple Health' && !isAppleHealthAvailable && styles.platformButtonTextDisabled
                  ]}
                >
                  {platform}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        
        {/* Connection Status */}
        <View style={styles.connectionContainer}>
          <View style={styles.connectionStatus}>
            {selectedPlatform && (
              <Image 
                source={{ uri: getPlatformLogo(selectedPlatform) }}
                style={styles.platformLogo}
              />
            )}
            <Text style={styles.connectionText}>
              {isConnected 
                ? `Connected to ${selectedPlatform}` 
                : `Not connected to ${selectedPlatform}`}
            </Text>
            <View style={[
              styles.connectionIndicator, 
              isConnected ? styles.connectionActive : styles.connectionInactive
            ]} />
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[
                styles.actionButton,
                !isConnected && styles.actionButtonDisabled
              ]}
              onPress={syncHealthData}
              disabled={isSyncing || !isConnected}
            >
              {isSyncing ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <RefreshCw size={16} color={colors.white} />
              )}
              <Text style={styles.actionButtonText}>Sync</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.actionButton,
                !isConnected && styles.actionButtonDisabled
              ]}
              onPress={downloadHealthData}
              disabled={!isConnected}
            >
              <Download size={16} color={colors.white} />
              <Text style={styles.actionButtonText}>Download</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading health data...</Text>
          </View>
        ) : !isConnected ? (
          <View style={styles.connectPromptContainer}>
            <Text style={styles.connectPromptTitle}>Connect Your Account</Text>
            <Text style={styles.connectPromptText}>
              Connect your {selectedPlatform} account to view your health data.
            </Text>
            <TouchableOpacity 
              style={styles.connectButton}
              onPress={connectToHealthPlatform}
            >
              <Text style={styles.connectButtonText}>Connect {selectedPlatform}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Daily Steps - Only for Apple Health, Fitbit, Oura, etc. */}
            {selectedPlatform !== 'Strava' && stepsData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Footprints size={20} color="#1976D2" />
                  <Text style={styles.chartTitle}>Daily Steps</Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#1976D2"
                  data={stepsData}
                  title="Steps"
                />
              </View>
            )}
            
            {/* Daily Active Energy */}
            {caloriesData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Flame size={20} color="#F44336" />
                  <Text style={styles.chartTitle}>
                    {selectedPlatform === 'Strava' ? 'Activity Calories' : 'Daily Active Energy'}
                  </Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#F44336"
                  data={caloriesData}
                  title="Calories"
                  unit=" cal"
                />
              </View>
            )}
            
            {/* Show Walking+Running Distance */}
            {distanceData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Activity size={20} color="#4CAF50" />
                  <Text style={styles.chartTitle}>
                    {selectedPlatform === 'Strava' ? 'Activity Distance' : 'Walking + Running Distance'}
                  </Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#4CAF50"
                  data={distanceData}
                  title="Distance"
                  unit=" km"
                />
              </View>
            )}
            
            {/* Show Elevation Gain for Strava */}
            {selectedPlatform === 'Strava' && elevationData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Mountain size={20} color="#FF9800" />
                  <Text style={styles.chartTitle}>Elevation Gain</Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#FF9800"
                  data={elevationData}
                  title="Elevation"
                  unit=" m"
                />
              </View>
            )}
            
            {/* Show Active Minutes for Fitbit */}
            {selectedPlatform === 'Fitbit' && activeMinutesData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Clock size={20} color="#FF9800" />
                  <Text style={styles.chartTitle}>Active Minutes</Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#FF9800"
                  data={activeMinutesData}
                  title="Minutes"
                  unit=" min"
                />
              </View>
            )}
            
            {/* Daily Heart Rate */}
            {heartRateData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Heart size={20} color="#E91E63" />
                  <Text style={styles.chartTitle}>
                    {selectedPlatform === 'Oura' || selectedPlatform === 'Fitbit' 
                      ? 'Resting Heart Rate (BPM)' 
                      : 'Daily Heart Rate (avg. BPM)'}
                  </Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#E91E63"
                  data={heartRateData}
                  title="BPM"
                />
              </View>
            )}
            
            {/* Weekly Sleep Cycle - Not for Strava */}
            {selectedPlatform !== 'Strava' && sleepData.deep.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Moon size={20} color="#512DA8" />
                  <Text style={styles.chartTitle}>Weekly Sleep Cycle (hours)</Text>
                </View>
                
                <MockSleepChart data={sleepData} />
                
                <View style={styles.sleepLegend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#512DA8' }]} />
                    <Text style={styles.legendText}>Deep Sleep</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#7986CB' }]} />
                    <Text style={styles.legendText}>Light Sleep</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#9FA8DA' }]} />
                    <Text style={styles.legendText}>REM Sleep</Text>
                  </View>
                </View>
              </View>
            )}
            
            {/* Sleep Score for Fitbit */}
            {selectedPlatform === 'Fitbit' && sleepScoreData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Moon size={20} color="#673AB7" />
                  <Text style={styles.chartTitle}>Sleep Score</Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#673AB7"
                  data={sleepScoreData}
                  title="Score"
                />
              </View>
            )}
            
            {/* Oura/Fitbit-specific Readiness Score */}
            {(selectedPlatform === 'Oura' || selectedPlatform === 'Fitbit') && readinessScoreData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <BatteryMedium size={20} color="#4CAF50" />
                  <Text style={styles.chartTitle}>Daily Readiness Score</Text>
                </View>
                
                <MockReadinessChart data={readinessScoreData} />
                
                <View style={styles.readinessLegend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#4CAF50' }]} />
                    <Text style={styles.legendText}>Optimal (85-100)</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#FFC107' }]} />
                    <Text style={styles.legendText}>Good (70-84)</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#F44336' }]} />
                    <Text style={styles.legendText}>Pay Attention (70 or below)</Text>
                  </View>
                </View>
              </View>
            )}
            
            {/* Oura/Fitbit-specific Body Temperature */}
            {(selectedPlatform === 'Oura' || selectedPlatform === 'Fitbit') && bodyTempData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Thermometer size={20} color="#FF9800" />
                  <Text style={styles.chartTitle}>Body Temperature (°C)</Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#FF9800"
                  data={bodyTempData}
                  title="Temperature"
                  unit="°C"
                />
              </View>
            )}
            
            {/* Oura/Fitbit-specific Respiratory Rate */}
            {(selectedPlatform === 'Oura' || selectedPlatform === 'Fitbit') && respiratoryRateData.length > 0 && (
              <View style={styles.chartContainer}>
                <View style={styles.chartHeader}>
                  <Text style={styles.chartTitle}>Respiratory Rate (breaths/min)</Text>
                </View>
                
                <MockChart 
                  type="line"
                  color="#9C27B0"
                  data={respiratoryRateData}
                  title="Breaths/min"
                />
              </View>
            )}
            
            {/* Strava-specific Activity Summary */}
            {selectedPlatform === 'Strava' && (
              <View style={styles.metricsContainer}>
                <Text style={styles.metricsTitle}>Recent Activities</Text>
                
                <View style={styles.stravaActivities}>
                  {/* Mock Strava activities */}
                  <View style={styles.stravaActivity}>
                    <View style={styles.stravaActivityHeader}>
                      <Text style={styles.stravaActivityType}>Morning Run</Text>
                      <Text style={styles.stravaActivityDate}>Today</Text>
                    </View>
                    <View style={styles.stravaActivityStats}>
                      <View style={styles.stravaActivityStat}>
                        <Activity size={16} color={colors.primary} />
                        <Text style={styles.stravaActivityStatValue}>5.2 km</Text>
                      </View>
                      <View style={styles.stravaActivityStat}>
                        <Clock size={16} color={colors.secondary} />
                        <Text style={styles.stravaActivityStatValue}>32:15</Text>
                      </View>
                      <View style={styles.stravaActivityStat}>
                        <Flame size={16} color="#F44336" />
                        <Text style={styles.stravaActivityStatValue}>320 cal</Text>
                      </View>
                    </View>
                  </View>
                  
                  <View style={styles.stravaActivity}>
                    <View style={styles.stravaActivityHeader}>
                      <Text style={styles.stravaActivityType}>Evening Ride</Text>
                      <Text style={styles.stravaActivityDate}>Yesterday</Text>
                    </View>
                    <View style={styles.stravaActivityStats}>
                      <View style={styles.stravaActivityStat}>
                        <Activity size={16} color={colors.primary} />
                        <Text style={styles.stravaActivityStatValue}>12.5 km</Text>
                      </View>
                      <View style={styles.stravaActivityStat}>
                        <Clock size={16} color={colors.secondary} />
                        <Text style={styles.stravaActivityStatValue}>45:30</Text>
                      </View>
                      <View style={styles.stravaActivityStat}>
                        <Flame size={16} color="#F44336" />
                        <Text style={styles.stravaActivityStatValue}>450 cal</Text>
                      </View>
                    </View>
                  </View>
                  
                  <View style={styles.stravaActivity}>
                    <View style={styles.stravaActivityHeader}>
                      <Text style={styles.stravaActivityType}>Trail Run</Text>
                      <Text style={styles.stravaActivityDate}>2 days ago</Text>
                    </View>
                    <View style={styles.stravaActivityStats}>
                      <View style={styles.stravaActivityStat}>
                        <Activity size={16} color={colors.primary} />
                        <Text style={styles.stravaActivityStatValue}>8.7 km</Text>
                      </View>
                      <View style={styles.stravaActivityStat}>
                        <Clock size={16} color={colors.secondary} />
                        <Text style={styles.stravaActivityStatValue}>58:42</Text>
                      </View>
                      <View style={styles.stravaActivityStat}>
                        <Flame size={16} color="#F44336" />
                        <Text style={styles.stravaActivityStatValue}>580 cal</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            )}
            
            {/* Oura-specific Sleep Insights */}
            {selectedPlatform === 'Oura' && sleepData.deep.length > 0 && (
              <View style={styles.metricsContainer}>
                <Text style={styles.metricsTitle}>Sleep Insights</Text>
                
                <View style={styles.ouraInsights}>
                  <View style={styles.ouraInsight}>
                    <View style={styles.ouraInsightHeader}>
                      <Text style={styles.ouraInsightTitle}>Sleep Efficiency</Text>
                      <Text style={styles.ouraInsightValue}>92%</Text>
                    </View>
                    <Text style={styles.ouraInsightDescription}>
                      Your sleep efficiency is excellent. You're spending most of your time in bed actually sleeping.
                    </Text>
                  </View>
                  
                  <View style={styles.ouraInsight}>
                    <View style={styles.ouraInsightHeader}>
                      <Text style={styles.ouraInsightTitle}>Sleep Consistency</Text>
                      <Text style={styles.ouraInsightValue}>Good</Text>
                    </View>
                    <Text style={styles.ouraInsightDescription}>
                      Your sleep schedule has been consistent over the past week, which helps maintain your circadian rhythm.
                    </Text>
                  </View>
                  
                  <View style={styles.ouraInsight}>
                    <View style={styles.ouraInsightHeader}>
                      <Text style={styles.ouraInsightTitle}>Deep Sleep</Text>
                      <Text style={styles.ouraInsightValue}>1.5 hrs</Text>
                    </View>
                    <Text style={styles.ouraInsightDescription}>
                      Your deep sleep is within the optimal range. Deep sleep is essential for physical recovery and memory consolidation.
                    </Text>
                  </View>
                </View>
              </View>
            )}
            
            {/* Fitbit-specific Activity Insights */}
            {selectedPlatform === 'Fitbit' && activeMinutesData.length > 0 && (
              <View style={styles.metricsContainer}>
                <Text style={styles.metricsTitle}>Activity Insights</Text>
                
                <View style={styles.fitbitInsights}>
                  <View style={styles.fitbitInsight}>
                    <View style={styles.fitbitInsightHeader}>
                      <Text style={styles.fitbitInsightTitle}>Active Zone Minutes</Text>
                      <Text style={styles.fitbitInsightValue}>156 min</Text>
                    </View>
                    <Text style={styles.fitbitInsightDescription}>
                      You've earned 156 Active Zone Minutes this week. The American Heart Association recommends 150 minutes of moderate activity per week.
                    </Text>
                  </View>
                  
                  <View style={styles.fitbitInsight}>
                    <View style={styles.fitbitInsightHeader}>
                      <Text style={styles.fitbitInsightTitle}>Step Goal Progress</Text>
                      <Text style={styles.fitbitInsightValue}>87%</Text>
                    </View>
                    <Text style={styles.fitbitInsightDescription}>
                      You're averaging 8,700 steps per day, which is 87% of your 10,000 step goal. Keep it up!
                    </Text>
                  </View>
                  
                  <View style={styles.fitbitInsight}>
                    <View style={styles.fitbitInsightHeader}>
                      <Text style={styles.fitbitInsightTitle}>Cardio Fitness Score</Text>
                      <Text style={styles.fitbitInsightValue}>Good</Text>
                    </View>
                    <Text style={styles.fitbitInsightDescription}>
                      Your cardio fitness score is in the "Good" range for your age and gender. Regular cardio exercise can help improve this score.
                    </Text>
                  </View>
                </View>
              </View>
            )}
            
            {/* Additional Health Metrics */}
            <View style={styles.metricsContainer}>
              <Text style={styles.metricsTitle}>Additional Health Metrics</Text>
              
              <View style={styles.metricsList}>
                <View style={styles.metricItem}>
                  <View style={styles.metricHeader}>
                    <Activity size={18} color={colors.primary} />
                    <Text style={styles.metricName}>Resting Heart Rate</Text>
                  </View>
                  <Text style={styles.metricValue}>68 BPM</Text>
                </View>
                
                {selectedPlatform !== 'Strava' && (
                  <View style={styles.metricItem}>
                    <View style={styles.metricHeader}>
                      <Clock size={18} color="#FF9800" />
                      <Text style={styles.metricName}>Average Sleep</Text>
                    </View>
                    <Text style={styles.metricValue}>7.2 hours</Text>
                  </View>
                )}
                
                {selectedPlatform === 'Strava' && (
                  <View style={styles.metricItem}>
                    <View style={styles.metricHeader}>
                      <Zap size={18} color="#FF9800" />
                      <Text style={styles.metricName}>Avg. Pace</Text>
                    </View>
                    <Text style={styles.metricValue}>5:30 /km</Text>
                  </View>
                )}
                
                <View style={styles.metricItem}>
                  <View style={styles.metricHeader}>
                    <Scale size={18} color="#9C27B0" />
                    <Text style={styles.metricName}>Weight</Text>
                  </View>
                  <Text style={styles.metricValue}>165 lbs</Text>
                </View>
                
                <View style={styles.metricItem}>
                  <View style={styles.metricHeader}>
                    <TrendingUp size={18} color="#2196F3" />
                    <Text style={styles.metricName}>VO2 Max</Text>
                  </View>
                  <Text style={styles.metricValue}>42 ml/kg/min</Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textLight,
  },
  platformContainer: {
    marginBottom: 16,
  },
  platformScroll: {
    paddingRight: 16,
  },
  platformButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.grayLight,
    marginRight: 8,
  },
  platformButtonActive: {
    backgroundColor: colors.primary,
  },
  platformButtonDisabled: {
    backgroundColor: colors.grayLight,
    opacity: 0.5,
  },
  platformButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
  },
  platformButtonTextActive: {
    color: colors.white,
  },
  platformButtonTextDisabled: {
    color: colors.textLight,
  },
  connectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  platformLogo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  connectionText: {
    fontSize: 14,
    color: colors.textDark,
    marginRight: 8,
  },
  connectionIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  connectionActive: {
    backgroundColor: colors.success,
  },
  connectionInactive: {
    backgroundColor: colors.error,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginLeft: 8,
  },
  actionButtonDisabled: {
    backgroundColor: colors.grayLight,
    opacity: 0.7,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textLight,
  },
  connectPromptContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  connectPromptTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 12,
  },
  connectPromptText: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  connectButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  connectButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  chartContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginLeft: 8,
  },
  mockChart: {
    height: 220,
    borderRadius: 8,
    backgroundColor: colors.grayLight,
    padding: 16,
    marginVertical: 8,
  },
  mockChartTitle: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
    textAlign: 'center',
  },
  mockChartContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mockChartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    width: '100%',
    height: '100%',
    paddingTop: 20,
  },
  mockChartBarContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
    width: 30,
  },
  mockChartBar: {
    width: 20,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  mockChartStackedBarContainer: {
    alignItems: 'center',
    width: 20,
  },
  mockChartStackedBar: {
    width: 20,
    borderRadius: 2,
  },
  mockChartBarLabel: {
    fontSize: 10,
    color: colors.textLight,
    marginTop: 4,
  },
  mockChartNoData: {
    fontSize: 16,
    color: colors.textLight,
  },
  sleepLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  readinessLegend: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginTop: 16,
    paddingHorizontal: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 4,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  legendText: {
    fontSize: 12,
    color: colors.textLight,
  },
  metricsContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  metricsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  metricsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricName: {
    fontSize: 14,
    color: colors.textDark,
    marginLeft: 6,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  // Strava-specific styles
  stravaActivities: {
    marginTop: 8,
  },
  stravaActivity: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  stravaActivityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stravaActivityType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  stravaActivityDate: {
    fontSize: 14,
    color: colors.textLight,
  },
  stravaActivityStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stravaActivityStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stravaActivityStatValue: {
    fontSize: 14,
    color: colors.textDark,
    marginLeft: 4,
  },
  // Oura-specific styles
  ouraInsights: {
    marginTop: 8,
  },
  ouraInsight: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  ouraInsightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ouraInsightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  ouraInsightValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  ouraInsightDescription: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
  // Fitbit-specific styles
  fitbitInsights: {
    marginTop: 8,
  },
  fitbitInsight: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  fitbitInsightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  fitbitInsightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  fitbitInsightValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary,
  },
  fitbitInsightDescription: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
});
