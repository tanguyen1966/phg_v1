import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Share,
  FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useNavigation } from '@react-navigation/native-stack';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Check,
  Calculator,
  Dumbbell,
  Utensils,
  Scale,
  Ruler,
  Activity,
  TrendingUp,
  Calendar,
  Share2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  FileText,
  Users,
  Flame as FlameIcon,
  Zap
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/auth-store';
import { healthProgramAPI, searchAPI } from '../services/api';
import ProfileInfoCard from '../components/ProfileInfoCard';
import InfoItem from '../components/InfoItem';
import { WeeklyProgram, WeeklyProgramDay, WeeklyProgramEntry } from '../types/index';

export default function HealthProgramScreen() {
  const navigation = useNavigation();
  const { user, isAuthenticated } = useAuthStore();
  
  // State for physical attributes
  const [physicalAttributes, setPhysicalAttributes] = useState({
    gender: '',
    age: '',
    height: '',
    weight: '',
    waist: '',
    neck: '',
    hip: '',
    bmi: '',
    iwm: '',
    bodyFatPercentage: '',
    expectedWeight: '',
    obesitylevel: '',
    weightDeviation: '',
    bmr: '',
    tdee: ''
  });
  
  // State for fitness/nutrition plans
  const [plans, setPlans] = useState([]);
  
  // State for weekly program
  const [weeklyProgram, setWeeklyProgram] = useState<WeeklyProgram | null>(null);
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [isGeneratingProgram, setIsGeneratingProgram] = useState(false);
  const [selectedProfessionals, setSelectedProfessionals] = useState<string[]>([]);
  const [availableProfessionals, setAvailableProfessionals] = useState([]);
  const [isShareModalVisible, setIsShareModalVisible] = useState(false);
  
  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingPlan, setIsAddingPlan] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('attributes'); // 'attributes', 'plans', 'weekly'
  
  // New plan form state
  const [newPlan, setNewPlan] = useState({
    type: 'Fitness',
    activity: '',
    duration: '',
    quantity: '',
    actual: '',
    date: new Date().toISOString().split('T')[0],
    completed: false
  });
  
  // Fetch health program data
  const fetchHealthProgramData = async () => {
    setIsLoading(true);
    
    try {
      const username = user?.username;
      if (!username) {
        throw new Error('No username found');
      }

      // Fetch physical attributes using the new API endpoint
      const response = await fetch(`https://www.pophealthgenius.com/api/physicalattributesretrieve/?username=${username}`);
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }
      const attributesData = await response.json();
      console.log("NOBRIDGE");

      // Fetch health assessment data
      const assessmentResponse = await fetch(`https://www.pophealthgenius.com/api/memberhealthassessmentcreate/?username=${username}`);
      if (!assessmentResponse.ok) {
        throw new Error('Failed to fetch health assessment data');
      }
      const assessmentData = await assessmentResponse.json();
      console.log("Asessment Data", assessmentData);
      
      // Merge assessment data with physical attributes
      const mergedData = {
        ...attributesData,
        bmi: assessmentData.bmi,
        iwm: assessmentData.ibw,
        bodyFatPercentage: assessmentData.bodyFatPercentage,
        obesitylevel: assessmentData.obesityLevel,
        weightDeviation: assessmentData.weightDeviation,
        bmr: assessmentData.bmr,
        tdee: assessmentData.tdee
      };
      
      setPhysicalAttributes(prevState => ({
        ...prevState,
        gender: attributesData.gender || '',
        age: attributesData.age || '',
        height: attributesData.height || '',
        weight: attributesData.weight || '',
        waist: attributesData.waist || '',
        neck: attributesData.neck || '',
        hip: attributesData.hip || '',
        expectedWeight: attributesData.expectedWeight || '',
        bmi: assessmentData.bmi || '',
        iwm: assessmentData.ibw || '',
        bodyFatPercentage: assessmentData.bodyfatpercentage || '',
        obesitylevel: assessmentData.obesitylevel || '',
        weightDeviation: assessmentData.weightdeviation || '',
        bmr: assessmentData.bmr || '',
        tdee: assessmentData.tdee || ''
      }));
      
      console.log("Physical Attributes Updated:", mergedData);
      
      // Fetch other data
      const [plansData, weeklyProgramData] = await Promise.all([
        healthProgramAPI.getPlans(),
        healthProgramAPI.getWeeklyProgram()
      ]);
      console.log("NOBRIDGE");
      
      setPlans(plansData || []);
      setWeeklyProgram(weeklyProgramData);
      
      // Initialize expanded days if weekly program exists
      if (weeklyProgramData) {
        const initialExpandedState: Record<string, boolean> = {};
        weeklyProgramData.days.forEach(day => {
          // Only expand today's day by default
          const today = new Date().toISOString().split('T')[0];
          initialExpandedState[day.id] = day.date === today;
        });
        setExpandedDays(initialExpandedState);
      }
      
      // Fetch available professionals for sharing
      const professionals = await searchAPI.searchProfessionals({});
      setAvailableProfessionals(professionals);
      
    } catch (error) {
      console.error('Failed to fetch health program data:', error);
      Alert.alert('Error', 'Failed to load health program data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Calculate BMI, IWM, Body Fat Percentage, Obesity Level, and Weight Deviation
  const calculateMetrics = () => {
    const height = parseFloat(physicalAttributes.height);
    const weight = parseFloat(physicalAttributes.weight);
    const waist = parseFloat(physicalAttributes.waist);
    const neck = parseFloat(physicalAttributes.neck);
    const hip = parseFloat(physicalAttributes.hip);
    const expectedWeight = parseFloat(physicalAttributes.expectedWeight);
    const gender = physicalAttributes.gender;
    
    // Calculate BMI if height and weight are available
    let bmi = '';
    let obesityLevel = '';
    if (height && weight) {
      // BMI = weight (kg) / (height (m))^2
      const heightInMeters = height / 100; // Convert cm to meters
      const bmiValue = weight / (heightInMeters * heightInMeters);
      bmi = bmiValue.toFixed(1);
      
      // Determine obesity level based on BMI
      if (bmiValue < 18.5) {
        obesityLevel = 'Underweight';
      } else if (bmiValue >= 18.5 && bmiValue < 25) {
        obesityLevel = 'Normal';
      } else if (bmiValue >= 25 && bmiValue < 30) {
        obesityLevel = 'Overweight';
      } else if (bmiValue >= 30 && bmiValue < 35) {
        obesityLevel = 'Obese Class I';
      } else if (bmiValue >= 35 && bmiValue < 40) {
        obesityLevel = 'Obese Class II';
      } else if (bmiValue >= 40) {
        obesityLevel = 'Obese Class III';
      }
    }
    
    // Calculate Ideal Weight (IWM) using Devine formula
    let iwm = '';
    if (height && gender) {
      if (gender === 'Male') {
        // For men: 50 kg + 2.3 kg for each inch over 5 feet
        const heightInInches = height / 2.54;
        const inchesOver5Feet = heightInInches - 60;
        iwm = (50 + (2.3 * inchesOver5Feet)).toFixed(1);
      } else if (gender === 'Female') {
        // For women: 45.5 kg + 2.3 kg for each inch over 5 feet
        const heightInInches = height / 2.54;
        const inchesOver5Feet = heightInInches - 60;
        iwm = (45.5 + (2.3 * inchesOver5Feet)).toFixed(1);
      }
    }
    
    // Calculate Body Fat Percentage using Navy method
    let bodyFatPercentage = '';
    if (waist && neck && height) {
      if (gender === 'Male') {
        // For men: 86.010 × log10(waist - neck) - 70.041 × log10(height) + 36.76
        const logWaistNeck = Math.log10(waist - neck);
        const logHeight = Math.log10(height);
        bodyFatPercentage = (86.010 * logWaistNeck - 70.041 * logHeight + 36.76).toFixed(1);
      } else if (gender === 'Female' && hip) {
        // For women: 163.205 × log10(waist + hip - neck) - 97.684 × log10(height) - 78.387
        const logWaistHipNeck = Math.log10(waist + hip - neck);
        const logHeight = Math.log10(height);
        bodyFatPercentage = (163.205 * logWaistHipNeck - 97.684 * logHeight - 78.387).toFixed(1);
      }
    }
    
    // Calculate Weight Deviation (difference between current and expected weight)
    let weightDeviation = '';
    if (weight && expectedWeight) {
      const deviation = weight - expectedWeight;
      weightDeviation = deviation.toFixed(1);
    }
    
    // Update state with calculated values

  };
  
  // Save physical attributes
  const savePhysicalAttributes = async () => {
    try {
      await healthProgramAPI.updatePhysicalAttributes(physicalAttributes);
      setIsEditing(false);
      Alert.alert('Success', 'Physical attributes saved successfully.');
    } catch (error) {
      console.error('Failed to save physical attributes:', error);
      Alert.alert('Error', 'Failed to save physical attributes. Please try again.');
    }
  };
  
  // Add new plan
  const addPlan = async () => {
    try {
      // Validate form
      if (!newPlan.activity || !newPlan.type) {
        Alert.alert('Error', 'Please fill in all required fields.');
        return;
      }
      
      const addedPlan = await healthProgramAPI.addPlan(newPlan);
      setPlans([...plans, addedPlan]);
      setIsAddingPlan(false);
      setNewPlan({
        type: 'Fitness',
        activity: '',
        duration: '',
        quantity: '',
        actual: '',
        date: new Date().toISOString().split('T')[0],
        completed: false
      });
      
      Alert.alert('Success', 'Plan added successfully.');
    } catch (error) {
      console.error('Failed to add plan:', error);
      Alert.alert('Error', 'Failed to add plan. Please try again.');
    }
  };
  
  // Update plan
  const updatePlan = async () => {
    try {
      // Validate form
      if (!editingPlan.activity || !editingPlan.type) {
        Alert.alert('Error', 'Please fill in all required fields.');
        return;
      }
      
      const updatedPlan = await healthProgramAPI.updatePlan(editingPlan.id, editingPlan);
      
      // Update plans state
      setPlans(plans.map(plan => 
        plan.id === updatedPlan.id ? updatedPlan : plan
      ));
      
      setEditingPlan(null);
      Alert.alert('Success', 'Plan updated successfully.');
    } catch (error) {
      console.error('Failed to update plan:', error);
      Alert.alert('Error', 'Failed to update plan. Please try again.');
    }
  };
  
  // Delete plan
  const deletePlan = async (id) => {
    try {
      await healthProgramAPI.deletePlan(id);
      
      // Update plans state
      setPlans(plans.filter(plan => plan.id !== id));
      
      Alert.alert('Success', 'Plan deleted successfully.');
    } catch (error) {
      console.error('Failed to delete plan:', error);
      Alert.alert('Error', 'Failed to delete plan. Please try again.');
    }
  };
  
  // Mark plan as completed
  const completePlan = async (id, actual) => {
    try {
      if (!actual) {
        Alert.alert('Error', 'Please enter the actual value.');
        return;
      }
      
      const planToUpdate = plans.find(plan => plan.id === id);
      const updatedPlan = {
        ...planToUpdate,
        actual,
        completed: true
      };
      
      const result = await healthProgramAPI.updatePlan(id, updatedPlan);
      
      // Update plans state
      setPlans(plans.map(plan => 
        plan.id === result.id ? result : plan
      ));
      
      Alert.alert('Success', 'Plan marked as completed.');
    } catch (error) {
      console.error('Failed to complete plan:', error);
      Alert.alert('Error', 'Failed to mark plan as completed. Please try again.');
    }
  };
  
  // Generate weekly program
  const generateWeeklyProgram = async () => {
    try {
      // Check if physical attributes are available
      if (!physicalAttributes.gender || !physicalAttributes.height || !physicalAttributes.weight) {
        Alert.alert(
          'Missing Information',
          'Please complete your physical attributes (gender, height, weight) before generating a program.',
          [
            { text: 'OK', onPress: () => setActiveTab('attributes') }
          ]
        );
        return;
      }
      
      // Confirm if a program already exists
      if (weeklyProgram) {
        Alert.alert(
          'Replace Existing Program?',
          'This will replace your current weekly program. Continue?',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Replace', 
              style: 'destructive',
              onPress: async () => {
                setIsGeneratingProgram(true);
                try {
                  const newProgram = await healthProgramAPI.generateWeeklyProgram(physicalAttributes);
                  setWeeklyProgram(newProgram);
                  
                  // Initialize expanded days
                  const initialExpandedState: Record<string, boolean> = {};
                  newProgram.days.forEach(day => {
                    // Only expand today's day by default
                    const today = new Date().toISOString().split('T')[0];
                    initialExpandedState[day.id] = day.date === today;
                  });
                  setExpandedDays(initialExpandedState);
                  
                  Alert.alert('Success', 'Weekly program generated successfully.');
                } catch (error) {
                  console.error('Failed to generate weekly program:', error);
                  Alert.alert('Error', 'Failed to generate weekly program. Please try again.');
                } finally {
                  setIsGeneratingProgram(false);
                }
              }
            }
          ]
        );
        return;
      }
      
      // Generate new program
      setIsGeneratingProgram(true);
      const newProgram = await healthProgramAPI.generateWeeklyProgram(physicalAttributes);
      setWeeklyProgram(newProgram);
      
      // Initialize expanded days
      const initialExpandedState: Record<string, boolean> = {};
      newProgram.days.forEach(day => {
        // Only expand today's day by default
        const today = new Date().toISOString().split('T')[0];
        initialExpandedState[day.id] = day.date === today;
      });
      setExpandedDays(initialExpandedState);
      
      Alert.alert('Success', 'Weekly program generated successfully.');
    } catch (error) {
      console.error('Failed to generate weekly program:', error);
      Alert.alert('Error', 'Failed to generate weekly program. Please try again.');
    } finally {
      setIsGeneratingProgram(false);
    }
  };
  
  // Update weekly program entry
  const updateWeeklyProgramEntry = async (dayId: string, entryId: string, actualCalories: number) => {
    try {
      if (isNaN(actualCalories) || actualCalories < 0) {
        Alert.alert('Error', 'Please enter a valid number for actual calories.');
        return;
      }
      
      const updatedProgram = await healthProgramAPI.updateWeeklyProgramEntry(dayId, entryId, {
        actualCalories,
        completed: true
      });
      
      setWeeklyProgram(updatedProgram);
      Alert.alert('Success', 'Entry updated successfully.');
    } catch (error) {
      console.error('Failed to update weekly program entry:', error);
      Alert.alert('Error', 'Failed to update entry. Please try again.');
    }
  };
  
  // Toggle day expansion
  const toggleDayExpansion = (dayId: string) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayId]: !prev[dayId]
    }));
  };
  
  // Share weekly program
  const shareWeeklyProgram = async () => {
    try {
      if (selectedProfessionals.length === 0) {
        Alert.alert('Error', 'Please select at least one professional to share with.');
        return;
      }
      
      await healthProgramAPI.shareWeeklyProgram(selectedProfessionals);
      setIsShareModalVisible(false);
      setSelectedProfessionals([]);
      
      Alert.alert('Success', 'Weekly program shared successfully.');
    } catch (error) {
      console.error('Failed to share weekly program:', error);
      Alert.alert('Error', 'Failed to share weekly program. Please try again.');
    }
  };
  
  // Share program via device sharing
  const shareViaDevice = async () => {
    try {
      if (!weeklyProgram) return;
      
      // Format program data for sharing
      let message = `My Weekly Health Program (${weeklyProgram.startDate} to ${weeklyProgram.endDate})\n\n`;
      
      weeklyProgram.days.forEach(day => {
        message += `${day.dayOfWeek} (${day.date}):\n`;
        
        // Group entries by type
        const fitnessEntries = day.entries.filter(entry => entry.type === 'Fitness');
        const nutritionEntries = day.entries.filter(entry => entry.type === 'Nutrition');
        
        if (fitnessEntries.length > 0) {
          message += `\nFitness Activities:\n`;
          fitnessEntries.forEach(entry => {
            message += `- ${entry.name} (${entry.duration} min, ${entry.expectedCalories} cal)\n`;
            if (entry.completed) {
              message += `  Actual: ${entry.actualCalories} cal (${entry.difference > 0 ? '+' : ''}${entry.difference} cal)\n`;
            }
          });
        }
        
        if (nutritionEntries.length > 0) {
          message += `\nNutrition:\n`;
          nutritionEntries.forEach(entry => {
            message += `- ${entry.name} (${entry.quantity}, ${entry.expectedCalories} cal)\n`;
            if (entry.completed) {
              message += `  Actual: ${entry.actualCalories} cal (${entry.difference > 0 ? '+' : ''}${entry.difference} cal)\n`;
            }
          });
        }
        
        message += '\n';
      });
      
      await Share.share({
        message,
        title: 'My Weekly Health Program'
      });
    } catch (error) {
      console.error('Failed to share via device:', error);
      Alert.alert('Error', 'Failed to share program. Please try again.');
    }
  };
  
  // Toggle professional selection
  const toggleProfessionalSelection = (professionalId: string) => {
    setSelectedProfessionals(prev => {
      if (prev.includes(professionalId)) {
        return prev.filter(id => id !== professionalId);
      } else {
        return [...prev, professionalId];
      }
    });
  };
  
  // Initial data fetch
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchHealthProgramData();
    } else {
      navigation.navigate('Login');
    }
  }, [isAuthenticated, user]);
  
  // Calculate metrics when physical attributes change
  useEffect(() => {
    if (!isLoading && !isEditing) {
      calculateMetrics();
    }
  }, [
    physicalAttributes.height, 
    physicalAttributes.weight, 
    physicalAttributes.waist, 
    physicalAttributes.neck, 
    physicalAttributes.hip, 
    physicalAttributes.gender,
    physicalAttributes.expectedWeight,
    isLoading,
    isEditing
  ]);
  
  if (!isAuthenticated || !user) {
    return null;
  }
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading health program...</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <Stack.Screen 
        options={{
          title: 'Health Program',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <ArrowLeft size={24} color={colors.white} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            activeTab === 'attributes' ? (
              isEditing ? (
                <TouchableOpacity onPress={savePhysicalAttributes}>
                  <Save size={24} color={colors.white} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => setIsEditing(true)}>
                  <Edit2 size={24} color={colors.white} />
                </TouchableOpacity>
              )
            ) : activeTab === 'weekly' && weeklyProgram ? (
              <TouchableOpacity onPress={shareViaDevice}>
                <Share2 size={24} color={colors.white} />
              </TouchableOpacity>
            ) : null
          ),
          headerStyle: {
            backgroundColor: '#734f96',
          },
          headerTitleStyle: {
            color: colors.white,
          },
          headerShadowVisible: false,
        }} 
      />
      
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'attributes' && styles.activeTab]}
          onPress={() => setActiveTab('attributes')}
        >
          <Text style={[styles.tabText, activeTab === 'attributes' && styles.activeTabText]}>
            Physical Attributes
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'plans' && styles.activeTab]}
          onPress={() => setActiveTab('plans')}
        >
          <Text style={[styles.tabText, activeTab === 'plans' && styles.activeTabText]}>
            Individual Plans
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'weekly' && styles.activeTab]}
          onPress={() => setActiveTab('weekly')}
        >
          <Text style={[styles.tabText, activeTab === 'weekly' && styles.activeTabText]}>
            Weekly Program
          </Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        {/* Physical Attributes Tab */}
        {activeTab === 'attributes' && (
          <ProfileInfoCard title="Physical Attributes">
            {isEditing ? (
              <View style={styles.editForm}>
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Gender</Text>
                  <View style={styles.radioGroup}>
                    <TouchableOpacity 
                      style={[
                        styles.radioButton, 
                        physicalAttributes.gender === 'Male' && styles.radioButtonSelected
                      ]}
                      onPress={() => setPhysicalAttributes(prev => ({ ...prev, gender: 'Male' }))}
                    >
                      <Text 
                        style={[
                          styles.radioButtonText, 
                          physicalAttributes.gender === 'Male' && styles.radioButtonTextSelected
                        ]}
                      >
                        Male
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[
                        styles.radioButton, 
                        physicalAttributes.gender === 'Female' && styles.radioButtonSelected
                      ]}
                      onPress={() => setPhysicalAttributes(prev => ({ ...prev, gender: 'Female' }))}
                    >
                      <Text 
                        style={[
                          styles.radioButtonText, 
                          physicalAttributes.gender === 'Female' && styles.radioButtonTextSelected
                        ]}
                      >
                        Female
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Age</Text>
                  <TextInput
                    style={styles.input}
                    value={physicalAttributes.age.toString()}
                    onChangeText={(text) => setPhysicalAttributes(prev => ({ ...prev, age: text }))}
                    keyboardType="numeric"
                    placeholder="Enter age"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Height (in)</Text>
                  <TextInput
                    style={styles.input}
                    value={physicalAttributes.height.toString()}
                    onChangeText={(text) => setPhysicalAttributes(prev => ({ ...prev, height: text }))}
                    keyboardType="numeric"
                    placeholder="Enter height in cm"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Weight (lbs)</Text>
                  <TextInput
                    style={styles.input}
                    value={physicalAttributes.weight.toString()}
                    onChangeText={(text) => setPhysicalAttributes(prev => ({ ...prev, weight: text }))}
                    keyboardType="numeric"
                    placeholder="Enter weight in kg"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Waist (in)</Text>
                  <TextInput
                    style={styles.input}
                    value={physicalAttributes.waist.toString()}
                    onChangeText={(text) => setPhysicalAttributes(prev => ({ ...prev, waist: text }))}
                    keyboardType="numeric"
                    placeholder="Enter waist circumference"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Neck (in)</Text>
                  <TextInput
                    style={styles.input}
                    value={physicalAttributes.neck.toString()}
                    onChangeText={(text) => setPhysicalAttributes(prev => ({ ...prev, neck: text }))}
                    keyboardType="numeric"
                    placeholder="Enter neck circumference"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Hip (in)</Text>
                  <TextInput
                    style={styles.input}
                    value={physicalAttributes.hip.toString()}
                    onChangeText={(text) => setPhysicalAttributes(prev => ({ ...prev, hip: text }))}
                    keyboardType="numeric"
                    placeholder="Enter hip circumference"
                  />
                </View>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Expected Weight (lbs)</Text>
                  <TextInput
                    style={styles.input}
                    value={physicalAttributes.expectedWeight.toString()}
                    onChangeText={(text) => setPhysicalAttributes(prev => ({ ...prev, expectedWeight: text }))}
                    keyboardType="numeric"
                    placeholder="Enter target weight"
                  />
                </View>
                
                <TouchableOpacity 
                  style={styles.calculateButton}
                  onPress={calculateMetrics}
                >
                  <Calculator size={18} color={colors.white} />
                  <Text style={styles.calculateButtonText}>Calculate Metrics</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.attributesContainer}>
                <View style={styles.attributesRow}>
                  <InfoItem label="Gender" value={physicalAttributes.gender || 'Not set'} />
                  <InfoItem label="Age" value={physicalAttributes.age ? `${physicalAttributes.age} years` : 'Not set'} />
                </View>
                
                <View style={styles.attributesRow}>
                  <InfoItem label="Height" value={physicalAttributes.height ? `${physicalAttributes.height} in` : 'Not set'} />
                  <InfoItem label="Weight" value={physicalAttributes.weight ? `${physicalAttributes.weight} lbs` : 'Not set'} />
                </View>
                
                <View style={styles.attributesRow}>
                  <InfoItem label="Waist" value={physicalAttributes.waist ? `${physicalAttributes.waist} in` : 'Not set'} />
                  <InfoItem label="Neck" value={physicalAttributes.neck ? `${physicalAttributes.neck} in` : 'Not set'} />
                </View>
                
                
                <View style={styles.metricsContainer}>
                  <Text style={styles.metricsTitle}>Calculated Health Metrics</Text>
                  
                  <View style={styles.metricsGrid}>
                    <View style={styles.metricCard}>
                      <Scale size={20} color={colors.primary} />
                      <Text style={styles.metricValue}>
                        {physicalAttributes.bmi || '-'}
                      </Text>
                      <Text style={styles.metricLabel}>BMI</Text>
                    </View>
                    
                    <View style={styles.metricCard}>
                      <Ruler size={20} color="#1976D2" />
                      <Text style={styles.metricValue}>
                        {physicalAttributes.iwm ? `${physicalAttributes.iwm} lbs` : '-'}
                      </Text>
                      <Text style={styles.metricLabel}>Ideal Weight</Text>
                    </View>
                    
                    <View style={styles.metricCard}>
                      <Dumbbell size={20} color="#E91E63" />
                      <Text style={styles.metricValue}>
                        {physicalAttributes.bodyFatPercentage ? `${physicalAttributes.bodyFatPercentage}%` : '-'}
                      </Text>
                      <Text style={styles.metricLabel}>Body Fat</Text>
                    </View>
                    
                    <View style={styles.metricCard}>
                      <Activity size={20} color="#FF9800" />
                      <Text style={styles.metricValue}>
                        {physicalAttributes.obesitylevel || '-'}
                      </Text>
                      <Text style={styles.metricLabel}>Obesity Level</Text>
                    </View>
                    

                    <View style={styles.metricCard}>
                      <Flame size={20} color="#F44336" />
                      <Text style={styles.metricValue}>
                        {physicalAttributes.bmr ? `${physicalAttributes.bmr} cal` : '-'}
                      </Text>
                      <Text style={styles.metricLabel}>BMR</Text>
                    </View>

                    <View style={styles.metricCard}>
                      <Zap size={20} color="#9C27B0" />
                      <Text style={styles.metricValue}>
                        {physicalAttributes.tdee ? `${physicalAttributes.tdee} cal` : '-'}
                      </Text>
                      <Text style={styles.metricLabel}>TDEE</Text>
                    </View>
                  </View>
                  
                  {physicalAttributes.obesitylevel && (
                    <View style={styles.obesityLevelInfo}>
                      <Text style={styles.obesityLevelTitle}>
                        Your Weight Deviation: <Text style={styles.obesityLevelValue}>{physicalAttributes.weightDeviation}</Text>
                      </Text>
                      <Text style={styles.obesityLevelDescription}>
                        {getObesityLevelDescription(physicalAttributes.obesitylevel)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            )}
          </ProfileInfoCard>
        )}
        
        {/* Individual Plans Tab */}
        {activeTab === 'plans' && (
          <>
            <View style={styles.plansHeader}>
              <Text style={styles.plansTitle}>Fitness & Nutrition Plan</Text>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setIsAddingPlan(true)}
              >
                <Plus size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
            
            {plans.length > 0 ? (
              <View style={styles.plansContainer}>
                {plans.map((plan) => (
                  <View key={plan.id} style={styles.planCard}>
                    <View style={styles.planHeader}>
                      <View style={styles.planTypeContainer}>
                        {plan.type === 'Fitness' ? (
                          <Dumbbell size={18} color={colors.primary} />
                        ) : (
                          <Utensils size={18} color="#E91E63" />
                        )}
                        <Text style={styles.planType}>{plan.type}</Text>
                      </View>
                      
                      <View style={styles.planActions}>
                        <TouchableOpacity 
                          style={styles.planActionButton}
                          onPress={() => setEditingPlan(plan)}
                        >
                          <Edit2 size={16} color={colors.primary} />
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={styles.planActionButton}
                          onPress={() => {
                            Alert.alert(
                              'Delete Plan',
                              'Are you sure you want to delete this plan?',
                              [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Delete', onPress: () => deletePlan(plan.id), style: 'destructive' }
                              ]
                            );
                          }}
                        >
                          <Trash2 size={16} color={colors.error} />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <View style={styles.planContent}>
                      <Text style={styles.planActivity}>{plan.activity}</Text>
                      
                      <View style={styles.planDetails}>
                        {plan.duration ? (
                          <Text style={styles.planDetail}>Duration: {plan.duration} min</Text>
                        ) : null}
                        
                        {plan.quantity ? (
                          <Text style={styles.planDetail}>Quantity: {plan.quantity}</Text>
                        ) : null}
                        
                        <Text style={styles.planDetail}>Date: {new Date(plan.date).toLocaleDateString()}</Text>
                      </View>
                      
                      {plan.completed ? (
                        <View style={styles.completedContainer}>
                          <View style={styles.completedBadge}>
                            <Check size={14} color={colors.white} />
                            <Text style={styles.completedText}>Completed</Text>
                          </View>
                          <Text style={styles.actualValue}>Actual: {plan.actual}</Text>
                        </View>
                      ) : (
                        <View style={styles.completeContainer}>
                          <TextInput
                            style={styles.completeInput}
                            placeholder="Enter actual value"
                            value={plan.actualTemp || ''}
                            onChangeText={(text) => {
                              const updatedPlans = plans.map(p => 
                                p.id === plan.id ? { ...p, actualTemp: text } : p
                              );
                              setPlans(updatedPlans);
                            }}
                            keyboardType="numeric"
                          />
                          <TouchableOpacity 
                            style={styles.completeButton}
                            onPress={() => completePlan(plan.id, plan.actualTemp)}
                          >
                            <Text style={styles.completeButtonText}>Complete</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyPlans}>
                <Text style={styles.emptyPlansText}>No plans added yet. Tap the + button to add a new plan.</Text>
              </View>
            )}
          </>
        )}
        
        {/* Weekly Program Tab */}
        {activeTab === 'weekly' && (
          <View style={styles.weeklyProgramContainer}>
            {!weeklyProgram ? (
              <View style={styles.emptyWeeklyProgram}>
                <Calendar size={48} color={colors.primaryLight} />
                <Text style={styles.emptyWeeklyProgramTitle}>No Weekly Program</Text>
                <Text style={styles.emptyWeeklyProgramText}>
                  Generate a personalized weekly fitness and nutrition program based on your physical attributes.
                </Text>
                <TouchableOpacity 
                  style={styles.generateButton}
                  onPress={generateWeeklyProgram}
                  disabled={isGeneratingProgram}
                >
                  {isGeneratingProgram ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <>
                      <Plus size={18} color={colors.white} />
                      <Text style={styles.generateButtonText}>Generate Weekly Program</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.weeklyProgramHeader}>
                  <View>
                    <Text style={styles.weeklyProgramTitle}>Weekly Program</Text>
                    <Text style={styles.weeklyProgramDates}>
                      {new Date(weeklyProgram.startDate).toLocaleDateString()} - {new Date(weeklyProgram.endDate).toLocaleDateString()}
                    </Text>
                  </View>
                  
                  <View style={styles.weeklyProgramActions}>
                    <TouchableOpacity 
                      style={styles.weeklyProgramActionButton}
                      onPress={() => setIsShareModalVisible(true)}
                    >
                      <Users size={20} color={colors.primary} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.weeklyProgramActionButton, { marginLeft: 12 }]}
                      onPress={generateWeeklyProgram}
                      disabled={isGeneratingProgram}
                    >
                      {isGeneratingProgram ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <Plus size={20} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
                
                {weeklyProgram.days.map((day) => (
                  <View key={day.id} style={styles.dayCard}>
                    <TouchableOpacity 
                      style={styles.dayHeader}
                      onPress={() => toggleDayExpansion(day.id)}
                    >
                      <View style={styles.dayInfo}>
                        <Text style={styles.dayName}>{day.dayOfWeek}</Text>
                        <Text style={styles.dayDate}>{new Date(day.date).toLocaleDateString()}</Text>
                      </View>
                      
                      {expandedDays[day.id] ? (
                        <ChevronUp size={20} color={colors.textLight} />
                      ) : (
                        <ChevronDown size={20} color={colors.textLight} />
                      )}
                    </TouchableOpacity>
                    
                    {expandedDays[day.id] && (
                      <View style={styles.dayContent}>
                        {/* Fitness Activities */}
                        {day.entries.filter(entry => entry.type === 'Fitness').length > 0 && (
                          <View style={styles.entriesSection}>
                            <View style={styles.entriesSectionHeader}>
                              <Dumbbell size={16} color={colors.primary} />
                              <Text style={styles.entriesSectionTitle}>Fitness Activities</Text>
                            </View>
                            
                            {day.entries
                              .filter(entry => entry.type === 'Fitness')
                              .map((entry) => (
                                <View key={entry.id} style={styles.entryCard}>
                                  <View style={styles.entryHeader}>
                                    <Text style={styles.entryName}>{entry.name}</Text>
                                    {entry.completed && (
                                      <View style={styles.entryCompletedBadge}>
                                        <Check size={12} color={colors.white} />
                                      </View>
                                    )}
                                  </View>
                                  
                                  <View style={styles.entryDetails}>
                                    <View style={styles.entryDetail}>
                                      <Clock size={14} color={colors.textLight} />
                                      <Text style={styles.entryDetailText}>{entry.duration} min</Text>
                                    </View>
                                    
                                    <View style={styles.entryDetail}>
                                      <Flame size={14} color={colors.textLight} />
                                      <Text style={styles.entryDetailText}>{entry.expectedCalories} cal</Text>
                                    </View>
                                  </View>
                                  
                                  {entry.completed ? (
                                    <View style={styles.entryActualContainer}>
                                      <Text style={styles.entryActualLabel}>Actual:</Text>
                                      <Text style={styles.entryActualValue}>{entry.actualCalories} cal</Text>
                                      <Text style={[
                                        styles.entryDifference,
                                        entry.difference > 0 ? styles.entryDifferencePositive : 
                                        entry.difference < 0 ? styles.entryDifferenceNegative : null
                                      ]}>
                                        ({entry.difference > 0 ? '+' : ''}{entry.difference} cal)
                                      </Text>
                                    </View>
                                  ) : (
                                    <View style={styles.entryCompleteContainer}>
                                      <TextInput
                                        style={styles.entryCompleteInput}
                                        placeholder="Enter actual calories"
                                        keyboardType="numeric"
                                        onChangeText={(text) => {
                                          // Store temporarily in the entry
                                          const updatedDays = weeklyProgram.days.map(d => {
                                            if (d.id === day.id) {
                                              const updatedEntries = d.entries.map(e => {
                                                if (e.id === entry.id) {
                                                  return { ...e, tempActual: text };
                                                }
                                                return e;
                                              });
                                              return { ...d, entries: updatedEntries };
                                            }
                                            return d;
                                          });
                                          
                                          setWeeklyProgram({ ...weeklyProgram, days: updatedDays });
                                        }}
                                        value={entry.tempActual}
                                      />
                                      <TouchableOpacity 
                                        style={styles.entryCompleteButton}
                                        onPress={() => updateWeeklyProgramEntry(day.id, entry.id, parseInt(entry.tempActual || '0'))}
                                      >
                                        <Text style={styles.entryCompleteButtonText}>Save</Text>
                                      </TouchableOpacity>
                                    </View>
                                  )}
                                </View>
                              ))}
                          </View>
                        )}
                        
                        {/* Nutrition */}
                        {day.entries.filter(entry => entry.type === 'Nutrition').length > 0 && (
                          <View style={styles.entriesSection}>
                            <View style={styles.entriesSectionHeader}>
                              <Utensils size={16} color="#E91E63" />
                              <Text style={styles.entriesSectionTitle}>Nutrition</Text>
                            </View>
                            
                            {day.entries
                              .filter(entry => entry.type === 'Nutrition')
                              .map((entry) => (
                                <View key={entry.id} style={styles.entryCard}>
                                  <View style={styles.entryHeader}>
                                    <Text style={styles.entryName}>{entry.name}</Text>
                                    {entry.completed && (
                                      <View style={styles.entryCompletedBadge}>
                                        <Check size={12} color={colors.white} />
                                      </View>
                                    )}
                                  </View>
                                  
                                  <View style={styles.entryDetails}>
                                    <View style={styles.entryDetail}>
                                      <FileText size={14} color={colors.textLight} />
                                      <Text style={styles.entryDetailText}>{entry.quantity}</Text>
                                    </View>
                                    
                                    <View style={styles.entryDetail}>
                                      <Flame size={14} color={colors.textLight} />
                                      <Text style={styles.entryDetailText}>{entry.expectedCalories} cal</Text>
                                    </View>
                                  </View>
                                  
                                  {entry.completed ? (
                                    <View style={styles.entryActualContainer}>
                                      <Text style={styles.entryActualLabel}>Actual:</Text>
                                      <Text style={styles.entryActualValue}>{entry.actualCalories} cal</Text>
                                      <Text style={[
                                        styles.entryDifference,
                                        entry.difference > 0 ? styles.entryDifferencePositive : 
                                        entry.difference < 0 ? styles.entryDifferenceNegative : null
                                      ]}>
                                        ({entry.difference > 0 ? '+' : ''}{entry.difference} cal)
                                      </Text>
                                    </View>
                                  ) : (
                                    <View style={styles.entryCompleteContainer}>
                                      <TextInput
                                        style={styles.entryCompleteInput}
                                        placeholder="Enter actual calories"
                                        keyboardType="numeric"
                                        onChangeText={(text) => {
                                          // Store temporarily in the entry
                                          const updatedDays = weeklyProgram.days.map(d => {
                                            if (d.id === day.id) {
                                              const updatedEntries = d.entries.map(e => {
                                                if (e.id === entry.id) {
                                                  return { ...e, tempActual: text };
                                                }
                                                return e;
                                              });
                                              return { ...d, entries: updatedEntries };
                                            }
                                            return d;
                                          });
                                          
                                          setWeeklyProgram({ ...weeklyProgram, days: updatedDays });
                                        }}
                                        value={entry.tempActual}
                                      />
                                      <TouchableOpacity 
                                        style={styles.entryCompleteButton}
                                        onPress={() => updateWeeklyProgramEntry(day.id, entry.id, parseInt(entry.tempActual || '0'))}
                                      >
                                        <Text style={styles.entryCompleteButtonText}>Save</Text>
                                      </TouchableOpacity>
                                    </View>
                                  )}
                                </View>
                              ))}
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                ))}
              </>
            )}
          </View>
        )}
      </ScrollView>
      
      {/* Add Plan Modal */}
      <Modal
        visible={isAddingPlan}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsAddingPlan(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Plan</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setIsAddingPlan(false)}
              >
                <X size={24} color={colors.textDark} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalForm}>
              <Text style={styles.modalLabel}>Type</Text>
              <View style={styles.radioGroup}>
                <TouchableOpacity 
                  style={[
                    styles.radioButton, 
                    newPlan.type === 'Fitness' && styles.radioButtonSelected
                  ]}
                  onPress={() => setNewPlan(prev => ({ ...prev, type: 'Fitness' }))}
                >
                  <Text 
                    style={[
                      styles.radioButtonText, 
                      newPlan.type === 'Fitness' && styles.radioButtonTextSelected
                    ]}
                  >
                    Fitness
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[
                    styles.radioButton, 
                    newPlan.type === 'Nutrition' && styles.radioButtonSelected
                  ]}
                  onPress={() => setNewPlan(prev => ({ ...prev, type: 'Nutrition' }))}
                >
                  <Text 
                    style={[
                      styles.radioButtonText, 
                      newPlan.type === 'Nutrition' && styles.radioButtonTextSelected
                    ]}
                  >
                    Nutrition
                  </Text>
                </TouchableOpacity>
              </View>
              
              <Text style={styles.modalLabel}>Activity/Food</Text>
              <TextInput
                style={styles.modalInput}
                value={newPlan.activity}
                onChangeText={(text) => setNewPlan(prev => ({ ...prev, activity: text }))}
                placeholder="Enter activity or food item"
              />
              
              <Text style={styles.modalLabel}>
                {newPlan.type === 'Fitness' ? 'Duration (minutes)' : 'Quantity'}
              </Text>
              <TextInput
                style={styles.modalInput}
                value={newPlan.type === 'Fitness' ? newPlan.duration : newPlan.quantity}
                onChangeText={(text) => {
                  if (newPlan.type === 'Fitness') {
                    setNewPlan(prev => ({ ...prev, duration: text }));
                  } else {
                    setNewPlan(prev => ({ ...prev, quantity: text }));
                  }
                }}
                keyboardType="numeric"
                placeholder={newPlan.type === 'Fitness' ? "Enter duration in minutes" : "Enter quantity"}
              />
              
              <TouchableOpacity 
                style={styles.modalSubmitButton}
                onPress={addPlan}
              >
                <Text style={styles.modalSubmitButtonText}>Add Plan</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      
      {/* Edit Plan Modal */}
      <Modal
        visible={editingPlan !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditingPlan(null)}
      >
        {editingPlan && (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContainer}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Plan</Text>
                <TouchableOpacity 
                  style={styles.modalCloseButton}
                  onPress={() => setEditingPlan(null)}
                >
                  <X size={24} color={colors.textDark} />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.modalForm}>
                <Text style={styles.modalLabel}>Type</Text>
                <View style={styles.radioGroup}>
                  <TouchableOpacity 
                    style={[
                      styles.radioButton, 
                      editingPlan.type === 'Fitness' && styles.radioButtonSelected
                    ]}
                    onPress={() => setEditingPlan(prev => ({ ...prev, type: 'Fitness' }))}
                  >
                    <Text 
                      style={[
                        styles.radioButtonText, 
                        editingPlan.type === 'Fitness' && styles.radioButtonTextSelected
                      ]}
                    >
                      Fitness
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      styles.radioButton, 
                      editingPlan.type === 'Nutrition' && styles.radioButtonSelected
                    ]}
                    onPress={() => setEditingPlan(prev => ({ ...prev, type: 'Nutrition' }))}
                  >
                    <Text 
                      style={[
                        styles.radioButtonText, 
                        editingPlan.type === 'Nutrition' && styles.radioButtonTextSelected
                      ]}
                    >
                      Nutrition
                    </Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.modalLabel}>Activity/Food</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editingPlan.activity}
                  onChangeText={(text) => setEditingPlan(prev => ({ ...prev, activity: text }))}
                  placeholder="Enter activity or food item"
                />
                
                <Text style={styles.modalLabel}>
                  {editingPlan.type === 'Fitness' ? 'Duration (minutes)' : 'Quantity'}
                </Text>
                <TextInput
                  style={styles.modalInput}
                  value={editingPlan.type === 'Fitness' ? editingPlan.duration : editingPlan.quantity}
                  onChangeText={(text) => {
                    if (editingPlan.type === 'Fitness') {
                      setEditingPlan(prev => ({ ...prev, duration: text }));
                    } else {
                      setEditingPlan(prev => ({ ...prev, quantity: text }));
                    }
                  }}
                  keyboardType="numeric"
                  placeholder={editingPlan.type === 'Fitness' ? "Enter duration in minutes" : "Enter quantity"}
                />
                
                <TouchableOpacity 
                  style={styles.modalSubmitButton}
                  onPress={updatePlan}
                >
                  <Text style={styles.modalSubmitButtonText}>Update Plan</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        )}
      </Modal>
      
      {/* Share with Professionals Modal */}
      <Modal
        visible={isShareModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsShareModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share with Professionals</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setIsShareModalVisible(false)}
              >
                <X size={24} color={colors.textDark} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={availableProfessionals}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.professionalsList}
              ListEmptyComponent={
                <Text style={styles.emptyProfessionalsList}>No professionals available</Text>
              }
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.professionalItem}
                  onPress={() => toggleProfessionalSelection(item.id)}
                >
                  <View style={styles.professionalInfo}>
                    <Text style={styles.professionalName}>{item.name}</Text>
                    <Text style={styles.professionalProfession}>{item.profession}</Text>
                  </View>
                  
                  <View style={[
                    styles.professionalCheckbox,
                    selectedProfessionals.includes(item.id) && styles.professionalCheckboxSelected
                  ]}>
                    {selectedProfessionals.includes(item.id) && (
                      <Check size={16} color={colors.white} />
                    )}
                  </View>
                </TouchableOpacity>
              )}
            />
            
            <TouchableOpacity 
              style={[
                styles.shareButton,
                selectedProfessionals.length === 0 && styles.shareButtonDisabled
              ]}
              onPress={shareWeeklyProgram}
              disabled={selectedProfessionals.length === 0}
            >
              <Share2 size={18} color={colors.white} />
              <Text style={styles.shareButtonText}>Share Program</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// Helper function to get obesity level description
const getObesityLevelDescription = (level) => {
  switch (level) {
    case 'Underweight':
      return "You're below the healthy weight range. Consider consulting with a healthcare professional about a nutrition plan to gain weight safely.";
    case 'Normal':
      return "You're in the healthy weight range. Maintain a balanced diet and regular physical activity to stay healthy.";
    case 'Overweight':
      return "You're above the healthy weight range. Consider moderate changes to diet and increasing physical activity.";
    case 'Obese Class I':
      return "Your BMI indicates moderate obesity. Consider consulting with a healthcare professional about weight management strategies.";
    case 'Obese Class II':
      return "Your BMI indicates severe obesity. It's recommended to consult with a healthcare professional about a comprehensive weight management plan.";
    case 'Obese Class III':
      return "Your BMI indicates very severe obesity. Please consult with a healthcare professional as soon as possible for medical guidance.";
    default:
      return "";
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textLight,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: colors.textLight,
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: '500',
  },
  content: {
    paddingVertical: 16,
  },
  editForm: {
    marginTop: 8,
  },
  formRow: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.textDark,
  },
  radioGroup: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  radioButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
  },
  radioButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  radioButtonText: {
    color: colors.textDark,
    fontSize: 14,
  },
  radioButtonTextSelected: {
    color: colors.white,
  },
  calculateButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  calculateButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  attributesContainer: {
    marginTop: 8,
  },
  attributesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  infoItemContainer: {
    flex: 1,
    marginHorizontal: 8,
    alignItems: 'flex-start',
  },
  infoItemLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
    width: '100%',
  },
  infoItemValue: {
    fontSize: 16,
    color: colors.textDark,
    fontWeight: '500',
    width: '100%',
  },
  metricsContainer: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
  },
  metricsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    width: '48%',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginVertical: 4,
  },
  metricValuePositive: {
    color: colors.error, // Red for positive deviation (above target weight)
  },
  metricValueNegative: {
    color: colors.success, // Green for negative deviation (below target weight)
  },
  metricLabel: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
  },
  obesityLevelInfo: {
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
  },
  obesityLevelTitle: {
    fontSize: 14,
    color: colors.textDark,
    marginBottom: 4,
  },
  obesityLevelValue: {
    fontWeight: 'bold',
    color: colors.primary,
  },
  obesityLevelDescription: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
  plansHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  plansTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plansContainer: {
    paddingHorizontal: 16,
  },
  planCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  planTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planType: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    color: colors.textDark,
  },
  planActions: {
    flexDirection: 'row',
  },
  planActionButton: {
    marginLeft: 12,
  },
  planContent: {
    padding: 16,
  },
  planActivity: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  planDetails: {
    marginBottom: 12,
  },
  planDetail: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  completedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  completedText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  actualValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
  },
  completeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  completeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  completeButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  completeButtonText: {
    color: colors.white,
    fontWeight: '500',
  },
  emptyPlans: {
    padding: 24,
    alignItems: 'center',
  },
  emptyPlansText: {
    color: colors.textLight,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalForm: {
    padding: 16,
  },
  modalLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.textDark,
    marginBottom: 16,
  },
  modalSubmitButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalSubmitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
  },
  
  // Weekly Program Styles
  weeklyProgramContainer: {
    paddingHorizontal: 16,
  },
  emptyWeeklyProgram: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyWeeklyProgramTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyWeeklyProgramText: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  generateButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  generateButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  weeklyProgramHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  weeklyProgramTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  weeklyProgramDates: {
    fontSize: 14,
    color: colors.textLight,
  },
  weeklyProgramActions: {
    flexDirection: 'row',
  },
  weeklyProgramActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.grayLight,
  },
  dayCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: expandedDays => expandedDays ? 1 : 0,
    borderBottomColor: colors.border,
  },
  dayInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginRight: 8,
  },
  dayDate: {
    fontSize: 14,
    color: colors.textLight,
  },
  dayContent: {
    padding: 16,
  },
  entriesSection: {
    marginBottom: 16,
  },
  entriesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  entriesSectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textDark,
    marginLeft: 8,
  },
  entryCard: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryName: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textDark,
  },
  entryCompletedBadge: {
    backgroundColor: colors.success,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryDetails: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  entryDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  entryDetailText: {
    fontSize: 14,
    color: colors.textLight,
    marginLeft: 4,
  },
  entryActualContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  entryActualLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginRight: 8,
  },
  entryActualValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
  },
  entryDifference: {
    fontSize: 14,
    marginLeft: 8,
  },
  entryDifferencePositive: {
    color: colors.error, // Red for excess calories
  },
  entryDifferenceNegative: {
    color: colors.success, // Green for fewer calories
  },
  entryCompleteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  entryCompleteInput: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  entryCompleteButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  entryCompleteButtonText: {
    color: colors.white,
    fontWeight: '500',
    fontSize: 14,
  },
  
  // Share Modal Styles
  professionalsList: {
    padding: 16,
  },
  emptyProfessionalsList: {
    textAlign: 'center',
    color: colors.textLight,
    padding: 24,
  },
  professionalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  professionalInfo: {
    flex: 1,
  },
  professionalName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textDark,
    marginBottom: 4,
  },
  professionalProfession: {
    fontSize: 14,
    color: colors.textLight,
  },
  professionalCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  professionalCheckboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  shareButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    margin: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButtonDisabled: {
    backgroundColor: colors.gray,
  },
  shareButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});
