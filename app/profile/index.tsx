import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Edit, LogOut, User, Shield, Award, Fingerprint, School, Briefcase, Heart, Ruler } from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Stack } from 'expo-router';
import Logo from '../../components/Logo';
import RadioButtonGroup from '../../components/RadioButtonGroup';

import { useAuthStore } from '../../store/auth-store';
import { colors } from '../../constants/colors';
import { profileAPI } from '../../services/api';

// Define profile data interface
interface ProfileData {
  // Personal Profile
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  
  // Physical Attributes (for Members)
  age?: string;
  birthdate?: string;
  activitylevel?: string;
  height?: string;
  weight?: string;
  bodyFat?: string;
  bloodType?: string;
  
  // Health Interests (for Members)
  healthinterests?: string;
  fitnessGoals?: string[];
  dietaryPreferences?: string[];
  
  // Education (for Professionals)
  education?: {
    degree: string;
    institution: string;
    year: string;
  }[];
  
  // Professional Info (for Professionals)
  certifications?: string[];
  specialties?: string[];
  experience?: string;
  bio?: string;
}

// Helper function to format phone number
const formatPhoneNumber = (phoneNumber: string) => {
  // Remove all non-numeric characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // Check if we have the correct number of digits
  if (cleaned.length !== 10) {
    return phoneNumber; // Return original if not 10 digits
  }
  
  // Format as (xxx) yyy-zzzz
  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
};

// Helper function to parse health interests from string to array
const parseHealthInterests = (interests: string | undefined): string[] => {
  console.log(" parseHealthInterests interests:::::::::", interests);
  if (!interests) return [];
  
  try {
    // Try to parse as JSON first
    const parsed = JSON.parse(interests);
    if (Array.isArray(parsed)) return parsed;
    return [parsed.toString()];
  } catch (e) {
    // If not valid JSON, split by comma
    return interests.split(',').map(item => item.trim());
  }
};

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, biometrics, checkBiometricStatus, enableBiometrics, disableBiometrics } = useAuthStore();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(false);
  const [selectedHealthInterests, setSelectedHealthInterests] = useState<string[]>([]);
  
  // Define health interest options
  const healthInterestOptions = [
    'Personal Training',
    'Strength Training',
    'Cardio Fitness',
    'Yoga',
    'Nutrition',
    'Weight Loss',
    'Muscle Gain',
    'Flexibility',
    'Mental Health'
  ];
  const parseHealthInterests = () => {
    try {
      // If it's a string (JSON), parse it
      if (typeof profileData.healthinterests === 'string') {
        return JSON.parse(profileData.healthinterests);
      }
      // If it's already an array, return it
      if (Array.isArray(profileData.healthinterests)) {
        return profileData.healthinterests;
      }
      // If neither, return empty array
      return [];
    } catch (error) {
      console.log('Error parsing health interests:', error);
      return [];
    }
  };
  
  const isMember = user?.userType === 'Member';
  
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const data = await profileAPI.getProfile();
        setProfileData(data);
        
        // Parse health interests and set selected options
        if (data.healthinterests) {
          const parsedInterests = parseHealthInterests(data.healthinterests);
          console.log("Parsed health interests:", parsedInterests);
          setSelectedHealthInterests(parsedInterests);
        }
      } catch (error) {
        console.error('Error fetching profile data:', error);
        Alert.alert('Error', 'Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    
    const checkBiometrics = async () => {
      // Skip biometric checks on web
      if (Platform.OS === 'web') {
        setBiometricSupported(false);
        return;
      }
      
      try {
        // Check if device supports biometrics
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        
        // Check if Face ID or Touch ID is available
        const hasBiometrics = compatible && types.length > 0;
        setBiometricSupported(hasBiometrics);
        
        if (hasBiometrics) {
          // Check if user has enabled biometrics for this app
          const isEnabled = await checkBiometricStatus();
          setBiometricEnabled(isEnabled);
        }
      } catch (error) {
        console.error('Error checking biometrics:', error);
      }
    };
    
    fetchProfileData();
    checkBiometrics();
  }, []);
  
  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          }
        }
      ]
    );
  };
  
  const handleEditProfile = () => {
    console.log("profileData inside index.tsx handleEditProfile:::::::::", profileData);
    router.push({
      pathname: '/profile/edit',
      params: {
        // Personal Info
        firstName: profileData?.first_name || '',
        lastName: profileData?.last_name || '',
        age: profileData?.age || '',
        birthdate: profileData?.birthdate || '',
        phone: profileData?.phone || '',
        address: profileData?.address || '',
        city: profileData?.city || '',
        state: profileData?.state || '',
        zipcode: profileData?.zipcode || '',
        country: profileData?.country || '',

        // Professional Info
        profession: profileData?.profession || '',
        specialization: profileData?.specialization || '',
        certification: profileData?.certification || '',
        languages: profileData?.languages || '',
        availability: profileData?.availability || '',
        rates: profileData?.rates || '',
        aboutme: profileData?.aboutme || '',

        // Education Info
        school: profileData?.school || '',
        degrees: profileData?.degrees || '',
        major: profileData?.major || '',

        // Additional Info
        imageUrl: profileData?.imageUrl || '',
        usergroup: profileData?.usergroup || '',
        validTs: profileData?.validTs || '',

        // Member-specific attributes (if needed)
        gender: profileData?.gender || '',
        height: profileData?.height || '',
        weight: profileData?.weight || '',
        neck: profileData?.neck || '',
        waist: profileData?.waist || '',
        hip: profileData?.hip || '',
        healthinterests: profileData?.healthinterests || ''
      }
    });
  };
  
  const toggleBiometrics = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Not Available', 'Biometric authentication is not available on web');
      return;
    }
    
    setBiometricLoading(true);
    
    try {
      if (biometricEnabled) {
        // Disable biometrics
        const success = await disableBiometrics();
        if (success) {
          setBiometricEnabled(false);
          Alert.alert('Success', 'Biometric authentication has been disabled');
        } else {
          Alert.alert('Error', 'Failed to disable biometric authentication');
        }
      } else {
        // Authenticate before enabling
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to enable biometric login',
          fallbackLabel: 'Use passcode'
        });
        
        if (result.success) {
          // Enable biometrics
          const success = await enableBiometrics();
          if (success) {
            setBiometricEnabled(true);
            Alert.alert('Success', 'Biometric authentication has been enabled');
          } else {
            Alert.alert('Error', 'Failed to enable biometric authentication');
          }
        }
      }
    } catch (error) {
      console.error('Error toggling biometrics:', error);
      Alert.alert('Error', 'An error occurred while configuring biometric authentication');
    } finally {
      setBiometricLoading(false);
    }
  };
  
  const handleHealthInterestToggle = (interest: string) => {
    setSelectedHealthInterests(prev => {
      if (prev.includes(interest)) {
        return prev.filter(i => i !== interest);
      } else {
        return [...prev, interest];
      }
    });
    // Here you could also update the profile data if needed
    // For example, send an API request to update the user's health interests
  };
  
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <ArrowLeft size={24} color={colors.white} />
              <Text style={[styles.backText, { color: colors.white }]}>Back</Text>
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity 
              style={styles.editButton}
              onPress={handleEditProfile}
            >
              <Edit size={24} color={colors.white} />
            </TouchableOpacity>
          ),
          headerTitle: () => <Logo size="small" showText={false} />,
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#734f96',
          },
          headerShadowVisible: false,
        }} 
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            {user?.imagename ? (
              <Image
                source={{ uri: user.imagename }}
                style={styles.avatar}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <User size={40} color={colors.lightGray} />
              </View>
            )}
          </View>
          <Text style={styles.name}>{user?.longname || `${user?.firstName || ''} ${user?.lastName || ''}`}</Text>
          <Text style={styles.userType}>{user?.usergroup || ''}</Text>
        </View>
        
        {/* User Information Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <User size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>User Information</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.infoContainer}>
              <Text style={styles.label}>Username</Text>
              <Text style={styles.value}>{user?.username}</Text>
            </View>
            <View style={styles.infoContainer}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.value}>{user?.email}</Text>
            </View>
            {user?.planname && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Plan</Text>
                <Text style={styles.value}>{user.planname}</Text>
              </View>
            )}
            {user?.planstatus && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Plan Status</Text>
                <Text style={styles.value}>{user.planstatus}</Text>
              </View>
            )}
            {user?.planstartdate && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Plan Start Date</Text>
                <Text style={styles.value}>{user.planstartdate}</Text>
              </View>
            )}
          </View>
        </View>
        
        {/* Personal Profile Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <User size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Personal Profile</Text>
          </View>
          <View style={styles.card}>
            {user?.firstName && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>First Name</Text>
                <Text style={styles.value}>{user.firstName}</Text>
              </View>
            )}
            {profileData?.lastName && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Last Name</Text>
                <Text style={styles.value}>{profileData.lastName}</Text>
              </View>
            )}
            
            {profileData?.dateOfBirth && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Date of Birth</Text>
                <Text style={styles.value}>{profileData.dateOfBirth}</Text>
              </View>
            )}
            {profileData?.gender && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Gender</Text>
                <Text style={styles.value}>{profileData.gender}</Text>
              </View>
            )}
            {profileData?.phone && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Phone</Text>
                <Text style={styles.value}>{formatPhoneNumber(profileData.phone)}</Text>
              </View>
            )}
            {profileData?.address && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Address</Text>
                <Text style={styles.value}>{profileData.address}</Text>
              </View>
            )}
            {profileData?.city && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>City</Text>
                <Text style={styles.value}>{profileData.city}</Text>
              </View>
            )}
            {profileData?.state && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>State</Text>
                <Text style={styles.value}>{profileData.state}</Text>
              </View>
            )}
            {profileData?.zipCode && (
              <View style={styles.infoContainer}>
                <Text style={styles.label}>Zip Code</Text>
                <Text style={styles.value}>{profileData.zipCode}</Text>
              </View>
            )}
          </View>
        </View>
        
        {/* Member-specific sections */}
        {user?.usergroup === 'Member' ? (
          <>
            {/* Physical Attributes Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ruler size={20} color={colors.primary} />
                <Text style={styles.sectionTitle}>Physical Attributes</Text>
              </View>
              <View style={styles.card}>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Gender:</Text>
                  <Text style={styles.value}>{profileData?.gender}</Text>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Age:</Text>
                  <Text style={styles.value}>{profileData?.age}</Text>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Height:</Text>
                  <Text style={styles.value}>{profileData?.height}</Text>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Weight:</Text>
                  <Text style={styles.value}>{profileData?.weight}</Text>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Neck:</Text>
                  <Text style={styles.value}>{profileData?.neck}</Text>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Waist:</Text>
                  <Text style={styles.value}>{profileData?.waist}</Text>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Hip:</Text>
                  <Text style={styles.value}>{profileData?.hip}</Text>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.label}>Activity Level:</Text>
                  <Text style={styles.value}>{profileData?.activitylevel}</Text>
                </View>
              </View>
            </View>
            
            {/* Health Interests Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Health Interests</Text>
              <View style={styles.healthInterestsContainer}>
                {healthInterestOptions.map((interest) => {
                  // Split the string into an array
                  const selectedInterests = profileData.healthinterests?.split(',') || [];
                  const isSelected = selectedInterests.includes(interest);
                  
                  return (
                    <TouchableOpacity
                      key={interest}
                      style={styles.healthInterestOptions}
                      onPress={() => {
                        const currentInterests = profileData.healthinterests?.split(',') || [];
                        let newInterests;
                        
                        if (isSelected) {
                          // Remove the interest if already selected
                          newInterests = currentInterests.filter(i => i !== interest);
                        } else {
                          // Add the interest if not selected
                          newInterests = [...currentInterests, interest];
                        }
                        
                        // Join back to string format
                        setProfileData(prev => ({
                          ...prev,
                          healthinterests: newInterests.join(',')
                        }));
                      }}
                    >
                      <View style={[
                        styles.radioButton,
                        isSelected && styles.radioButtonSelected
                      ]}>
                        {isSelected && <View style={styles.radioButtonInner} />}
                      </View>
                      <Text style={styles.healthInterestText}>{interest}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
        ) : (
          <>
            {/* Professional Information Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Briefcase size={20} color={colors.primary} />
                <Text style={styles.sectionTitle}>Professional Information</Text>
              </View>
              <View style={styles.card}>
                {profileData?.profession && (
                  <View style={styles.infoContainer}>
                    <Text style={styles.label}>Profession</Text>
                    <Text style={styles.value}>{profileData.profession}</Text>
                  </View>
                )}
                {profileData?.specialization && (
                  <View style={styles.infoContainer}>
                    <Text style={styles.label}>Specialties</Text>
                    <Text style={styles.value}>{profileData.specialization}</Text>
                  </View>
                )}
                {profileData?.certification && (
                  <View style={styles.infoContainer}>
                    <Text style={styles.label}>Certifications</Text>
                    <Text style={styles.value}>{profileData.certification}</Text>
                  </View>
                )}
                {profileData?.languages && (
                  <View style={styles.infoContainer}>
                    <Text style={styles.label}>Languages</Text>
                    <Text style={styles.value}>{profileData.languages}</Text>
                  </View>
                )}
                {profileData?.availability && (
                  <View style={styles.infoContainer}>
                    <Text style={styles.label}>Availability</Text>
                    <Text style={styles.value}>{profileData.availability}</Text>
                  </View>
                )}
                {profileData?.rates && (
                  <View style={styles.infoContainer}>
                    <Text style={styles.label}>Rates</Text>
                    <Text style={styles.value}>{profileData.rates}</Text>
                  </View>
                )}
                {profileData?.aboutme && (
                  <View style={styles.infoContainer}>
                    <Text style={styles.label}>About Me</Text>
                    <Text style={styles.value}>{profileData.aboutme}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Education Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <School size={20} color={colors.primary} />
                <Text style={styles.sectionTitle}>Education</Text>
              </View>
              <View style={styles.card}>
                {(profileData?.school || profileData?.degrees || profileData?.major) ? (
                  <View>
                    <View style={styles.educationItem}>
                      {profileData.school && (
                        <Text style={styles.educationDegree}>School: {profileData.school}</Text>
                      )}
                      {profileData.degrees && (
                        <Text style={styles.educationInstitution}>Degree: {profileData.degrees}</Text>
                      )}
                      {profileData.major && (
                        <Text style={styles.educationInstitution}>Major: {profileData.major}</Text>
                      )}
                    </View>
                  </View>
                ) : (
                  <Text style={styles.emptyText}>No education information added yet</Text>
                )}
              </View>
            </View>
          </>
        )}
        
        {/* Security Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Security</Text>
          </View>
          <View style={styles.card}>
            {Platform.OS !== 'web' && (
              <TouchableOpacity 
                style={[styles.securityButton, biometricLoading && styles.securityButtonDisabled]} 
                onPress={toggleBiometrics}
                disabled={!biometricSupported || biometricLoading}
              >
                <Fingerprint size={20} color={biometricSupported ? colors.primary : colors.gray} />
                <Text style={[styles.securityButtonText, !biometricSupported && styles.securityButtonTextDisabled]}>
                  {biometricLoading ? 'Processing...' : biometricEnabled ? 'Disable Biometric Login' : 'Enable Biometric Login'}
                </Text>
                {biometricLoading && <ActivityIndicator size="small" color={colors.primary} style={styles.biometricLoader} />}
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.securityButton} onPress={handleLogout}>
              <LogOut size={20} color={colors.error} />
              <Text style={[styles.securityButtonText, styles.logoutText]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Subscription Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Award size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Subscription</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.infoContainer}>
              <Text style={styles.label}>Current Plan</Text>
              <Text style={styles.value}>{user?.subscription || user?.planname || 'Free'}</Text>
            </View>
            <TouchableOpacity 
              style={styles.upgradeButton}
              onPress={() => router.push('/subscription')}
            >
              <Text style={styles.upgradeButtonText}>Upgrade Subscription</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
}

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
    marginTop: 12,
    fontSize: 16,
    color: colors.text,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  backText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.text,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  editButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    backgroundColor: colors.lightBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  userType: {
    fontSize: 16,
    color: colors.gray,
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#343a40',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    padding: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#495057',
    flex: 1,
  },
  value: {
    fontSize: 16,
    color: '#212529',
    flex: 1,
    textAlign: 'right',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  tag: {
    backgroundColor: colors.lightBackground,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 14,
    color: colors.primary,
  },
  educationItem: {
    marginBottom: 12,
  },
  educationDegree: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  educationInstitution: {
    fontSize: 14,
    color: colors.gray,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  emptyText: {
    fontSize: 14,
    color: colors.gray,
    fontStyle: 'italic',
  },
  securityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 12,
  },
  securityButtonDisabled: {
    opacity: 0.6,
  },
  securityButtonText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  securityButtonTextDisabled: {
    color: colors.gray,
  },
  logoutText: {
    color: colors.error,
  },
  biometricLoader: {
    marginLeft: 8,
  },
  upgradeButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  upgradeButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    height: 40,
  },
  healthInterestsContainer: {
    flexDirection: 'column',
    gap: 12,
  },
  healthInterestOptions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  interestItem: {
    backgroundColor: colors.background,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  interestText: {
    color: colors.text,
    fontSize: 14,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  healthInterestText: {
    fontSize: 14,
    color: colors.text,
  },
});
