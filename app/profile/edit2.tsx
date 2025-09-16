import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Image,
  Switch,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, Camera, User, ChevronDown, ChevronUp, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../constants/colors';
import { useAuthStore } from '../../store/auth-store';
import { profileAPI } from '../../services/api';

// Activity level options
const ACTIVITY_LEVELS = [
  'Sedentary',
  'Lightly Active',
  'Moderately Active',
  'Very Active',
  'Extremely Active'
];

// Health interests options
const HEALTH_INTERESTS = [
  'Hiking',
  'Walking',
  'Physical Training',
  'Aerobics',
  'Yoga',
  'Sleep',
  'Nutrition'
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  
  // Form sections expanded state
  const [personalInfoExpanded, setPersonalInfoExpanded] = useState(true);
  const [physicalAttributesExpanded, setPhysicalAttributesExpanded] = useState(true);
  const [healthInterestsExpanded, setHealthInterestsExpanded] = useState(true);
  const [professionalInfoExpanded, setProfessionalInfoExpanded] = useState(true);
  const [educationInfoExpanded, setEducationInfoExpanded] = useState(true);
  const [aboutMeExpanded, setAboutMeExpanded] = useState(true);
  
  // Activity level dropdown
  const [showActivityLevelDropdown, setShowActivityLevelDropdown] = useState(false);
  
  // Loading and error states
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  
  // Profile image
  const [profileImage, setProfileImage] = useState(null);
  
  // Form data
  const [formData, setFormData] = useState({
    personalInfo: {
      firstName: '',
      lastName: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zipcode: ''
    },
    physicalAttributes: {
      gender: '',
      age: '',
      height: '',
      weight: '',
      waist: '',
      neck: '',
      hip: '',
      activityLevel: ''
    },
    healthInterests: [],
    professionalInfo: {
      profession: '',
      certifications: '',
      expertise: ''
    },
    educationInfo: {
      school: '',
      degree: '',
      major: ''
    },
    aboutMe: ''
  });
  
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    
    // Request permission for image picker
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Sorry, we need camera roll permissions to upload images!');
        }
      }
    })();
    
    fetchProfileData();
  }, [isAuthenticated]);
  
  const fetchProfileData = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const data = await profileAPI.getProfile();
      
      if (data) {
        // Pre-fill form with existing data
        setFormData({
          personalInfo: data.personalInfo || formData.personalInfo,
          physicalAttributes: data.physicalAttributes || formData.physicalAttributes,
          healthInterests: data.healthInterests || formData.healthInterests,
          professionalInfo: data.professionalInfo || formData.professionalInfo,
          educationInfo: data.educationInfo || formData.educationInfo,
          aboutMe: data.aboutMe || formData.aboutMe
        });
        
        if (data.profileImage) {
          setProfileImage(data.profileImage);
        }
      } else {
        // Pre-fill name from user object if available
        if (user) {
          setFormData(prevData => ({
            ...prevData,
            personalInfo: {
              ...prevData.personalInfo,
              firstName: user.firstName || '',
              lastName: user.lastName || ''
            }
          }));
        }
      }
    } catch (err) {
      setError('Failed to load profile data. You can still create a new profile.');
      console.error('Profile data error:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveProfile = async () => {
    setIsSaving(true);
    setError('');
    
    try {
      // Validate required fields
      if (!formData.personalInfo.firstName || !formData.personalInfo.lastName) {
        Alert.alert('Required Fields', 'Please enter your first and last name.');
        setIsSaving(false);
        return;
      }
      
      // Save profile data
      const profileData = {
        ...formData,
        profileImage
      };
      
      await profileAPI.updateProfile(profileData);
      
      Alert.alert(
        'Success',
        'Your profile has been saved successfully.',
        [{ text: 'OK', onPress: () => router.push('/profile') }]
      );
    } catch (err) {
      setError('Failed to save profile. Please try again.');
      Alert.alert('Error', 'Failed to save profile. Please try again.');
      console.error('Save profile error:', err);
    } finally {
      setIsSaving(false);
    }
  };
  
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error('Image picker error:', err);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };
  
  // Fixed input change handler to properly update nested state
  const handleInputChange = useCallback((section, field, value) => {
    setFormData(prevData => {
      if (section === 'aboutMe') {
        return {
          ...prevData,
          aboutMe: value
        };
      } else {
        return {
          ...prevData,
          [section]: {
            ...prevData[section],
            [field]: value
          }
        };
      }
    });
  }, []);
  
  const toggleHealthInterest = useCallback((interest) => {
    setFormData(prevData => {
      const currentInterests = [...prevData.healthInterests];
      const index = currentInterests.indexOf(interest);
      
      if (index > -1) {
        currentInterests.splice(index, 1);
      } else {
        currentInterests.push(interest);
      }
      
      return {
        ...prevData,
        healthInterests: currentInterests
      };
    });
  }, []);
  
  const renderSectionHeader = (title, isExpanded, setExpanded) => (
    <TouchableOpacity 
      style={styles.sectionHeader} 
      onPress={() => setExpanded(!isExpanded)}
    >
      <Text style={styles.sectionTitle}>{title}</Text>
      {isExpanded ? <ChevronUp size={24} color={colors.primary} /> : <ChevronDown size={24} color={colors.primary} />}
    </TouchableOpacity>
  );
  
  const renderTextInput = (section, field, placeholder, keyboardType = 'default', multiline = false) => (
    <TextInput
      style={[styles.input, multiline && styles.textArea]}
      placeholder={placeholder}
      value={section === 'aboutMe' ? formData.aboutMe : formData[section][field]}
      onChangeText={(text) => handleInputChange(section, field, text)}
      keyboardType={keyboardType}
      multiline={multiline}
      numberOfLines={multiline ? 4 : 1}
    />
  );
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading profile data...</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          headerShown: true,
          title: 'Edit Profile',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
          ),
        }}
      />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.scrollView}>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          
          {/* Profile Image */}
          <View style={styles.profileImageContainer}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.profileImage} />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <User size={60} color={colors.lightGray} />
              </View>
            )}
            <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
              <Camera size={24} color={colors.white} />
            </TouchableOpacity>
          </View>
          
          {/* Personal Information */}
          {renderSectionHeader('Personal Information', personalInfoExpanded, setPersonalInfoExpanded)}
          {personalInfoExpanded && (
            <View style={styles.sectionContent}>
              <Text style={styles.inputLabel}>First Name*</Text>
              {renderTextInput('personalInfo', 'firstName', 'Enter your first name')}
              
              <Text style={styles.inputLabel}>Last Name*</Text>
              {renderTextInput('personalInfo', 'lastName', 'Enter your last name')}
              
              <Text style={styles.inputLabel}>Phone Number</Text>
              {renderTextInput('personalInfo', 'phone', 'Enter your phone number', 'phone-pad')}
              
              <Text style={styles.inputLabel}>Address</Text>
              {renderTextInput('personalInfo', 'address', 'Enter your address')}
              
              <Text style={styles.inputLabel}>City</Text>
              {renderTextInput('personalInfo', 'city', 'Enter your city')}
              
              <Text style={styles.inputLabel}>State</Text>
              {renderTextInput('personalInfo', 'state', 'Enter your state')}
              
              <Text style={styles.inputLabel}>Zip Code</Text>
              {renderTextInput('personalInfo', 'zipcode', 'Enter your zip code', 'numeric')}
            </View>
          )}
          
          {/* Physical Attributes */}
          {renderSectionHeader('Physical Attributes', physicalAttributesExpanded, setPhysicalAttributesExpanded)}
          {physicalAttributesExpanded && (
            <View style={styles.sectionContent}>
              <Text style={styles.inputLabel}>Gender</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    formData.physicalAttributes.gender === 'Male' && styles.selectedGenderButton
                  ]}
                  onPress={() => handleInputChange('physicalAttributes', 'gender', 'Male')}
                >
                  <Text style={[
                    styles.genderButtonText,
                    formData.physicalAttributes.gender === 'Male' && styles.selectedGenderButtonText
                  ]}>Male</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    formData.physicalAttributes.gender === 'Female' && styles.selectedGenderButton
                  ]}
                  onPress={() => handleInputChange('physicalAttributes', 'gender', 'Female')}
                >
                  <Text style={[
                    styles.genderButtonText,
                    formData.physicalAttributes.gender === 'Female' && styles.selectedGenderButtonText
                  ]}>Female</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    formData.physicalAttributes.gender === 'Other' && styles.selectedGenderButton
                  ]}
                  onPress={() => handleInputChange('physicalAttributes', 'gender', 'Other')}
                >
                  <Text style={[
                    styles.genderButtonText,
                    formData.physicalAttributes.gender === 'Other' && styles.selectedGenderButtonText
                  ]}>Other</Text>
                </TouchableOpacity>
              </View>
              
              <Text style={styles.inputLabel}>Age</Text>
              {renderTextInput('physicalAttributes', 'age', 'Enter your age', 'numeric')}
              
              <Text style={styles.inputLabel}>Height (cm)</Text>
              {renderTextInput('physicalAttributes', 'height', 'Enter your height', 'numeric')}
              
              <Text style={styles.inputLabel}>Weight (kg)</Text>
              {renderTextInput('physicalAttributes', 'weight', 'Enter your weight', 'numeric')}
              
              <Text style={styles.inputLabel}>Waist (cm)</Text>
              {renderTextInput('physicalAttributes', 'waist', 'Enter your waist measurement', 'numeric')}
              
              <Text style={styles.inputLabel}>Neck (cm)</Text>
              {renderTextInput('physicalAttributes', 'neck', 'Enter your neck measurement', 'numeric')}
              
              <Text style={styles.inputLabel}>Hip (cm)</Text>
              {renderTextInput('physicalAttributes', 'hip', 'Enter your hip measurement', 'numeric')}
              
              <Text style={styles.inputLabel}>Activity Level</Text>
              <TouchableOpacity
                style={styles.dropdownButton}
                onPress={() => setShowActivityLevelDropdown(!showActivityLevelDropdown)}
              >
                <Text style={styles.dropdownButtonText}>
                  {formData.physicalAttributes.activityLevel || 'Select activity level'}
                </Text>
                {showActivityLevelDropdown ? 
                  <ChevronUp size={24} color={colors.text} /> : 
                  <ChevronDown size={24} color={colors.text} />
                }
              </TouchableOpacity>
              
              {showActivityLevelDropdown && (
                <View style={styles.dropdownContent}>
                  {ACTIVITY_LEVELS.map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={styles.dropdownItem}
                      onPress={() => {
                        handleInputChange('physicalAttributes', 'activityLevel', level);
                        setShowActivityLevelDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownItemText}>{level}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}
          
          {/* Health Interests */}
          {renderSectionHeader('Health Interests', healthInterestsExpanded, setHealthInterestsExpanded)}
          {healthInterestsExpanded && (
            <View style={styles.sectionContent}>
              <Text style={styles.inputLabel}>Select your health interests:</Text>
              <View style={styles.interestsContainer}>
                {HEALTH_INTERESTS.map((interest) => (
                  <TouchableOpacity
                    key={interest}
                    style={[
                      styles.interestButton,
                      formData.healthInterests.includes(interest) && styles.selectedInterestButton
                    ]}
                    onPress={() => toggleHealthInterest(interest)}
                  >
                    <Text style={[
                      styles.interestButtonText,
                      formData.healthInterests.includes(interest) && styles.selectedInterestButtonText
                    ]}>{interest}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
          
          {/* Professional Information */}
          {renderSectionHeader('Professional Information', professionalInfoExpanded, setProfessionalInfoExpanded)}
          {professionalInfoExpanded && (
            <View style={styles.sectionContent}>
              <Text style={styles.inputLabel}>Profession</Text>
              {renderTextInput('professionalInfo', 'profession', 'Enter your profession')}
              
              <Text style={styles.inputLabel}>Certifications</Text>
              {renderTextInput('professionalInfo', 'certifications', 'Enter your certifications')}
              
              <Text style={styles.inputLabel}>Areas of Expertise</Text>
              {renderTextInput('professionalInfo', 'expertise', 'Enter your areas of expertise')}
            </View>
          )}
          
          {/* Education Information */}
          {renderSectionHeader('Education Information', educationInfoExpanded, setEducationInfoExpanded)}
          {educationInfoExpanded && (
            <View style={styles.sectionContent}>
              <Text style={styles.inputLabel}>School/University</Text>
              {renderTextInput('educationInfo', 'school', 'Enter your school or university')}
              
              <Text style={styles.inputLabel}>Degree</Text>
              {renderTextInput('educationInfo', 'degree', 'Enter your degree')}
              
              <Text style={styles.inputLabel}>Major/Field of Study</Text>
              {renderTextInput('educationInfo', 'major', 'Enter your major or field of study')}
            </View>
          )}
          
          {/* About Me */}
          {renderSectionHeader('About Me', aboutMeExpanded, setAboutMeExpanded)}
          {aboutMeExpanded && (
            <View style={styles.sectionContent}>
              <Text style={styles.inputLabel}>Tell us about yourself</Text>
              {renderTextInput('aboutMe', '', 'Write a brief description about yourself...', 'default', true)}
            </View>
          )}
          
          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveProfile}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>Save Profile</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  backButton: {
    padding: 8,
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
    color: colors.text,
  },
  errorText: {
    color: colors.error,
    marginBottom: 16,
    textAlign: 'center',
  },
  profileImageContainer: {
    alignItems: 'center',
    marginVertical: 20,
    position: 'relative',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.lightBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.lightBackground,
    padding: 16,
    borderRadius: 8,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  sectionContent: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: colors.lightBackground,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.lightBackground,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  selectedGenderButton: {
    backgroundColor: colors.primary,
  },
  genderButtonText: {
    fontSize: 16,
    color: colors.text,
  },
  selectedGenderButtonText: {
    color: colors.white,
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.lightBackground,
    borderRadius: 8,
    padding: 12,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: colors.text,
  },
  dropdownContent: {
    backgroundColor: colors.white,
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  dropdownItemText: {
    fontSize: 16,
    color: colors.text,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  interestButton: {
    backgroundColor: colors.lightBackground,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    margin: 4,
  },
  selectedInterestButton: {
    backgroundColor: colors.primary,
  },
  interestButtonText: {
    fontSize: 14,
    color: colors.text,
  },
  selectedInterestButtonText: {
    color: colors.white,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginVertical: 24,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
