import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Platform } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Save, Camera, X, Plus } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import Logo from '../../components/Logo';

import { useAuthStore } from '../../store/auth-store';
import { colors } from '../../constants/colors';
import { profileAPI } from '../../services/api';

// Define profile data interface
interface ProfileData {
  // Personal Profile
  gender?: string;
  age?: string;
  birthdate?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  country?: string;
  
  // Physical Attributes (for Members)
  height?: number;
  weight?: number;
  neck?: number;
  waist?: number;
  hip?: number;
  
  // Professional Info
  profession?: string;
  specialization?: string;
  certification?: string;
  languages?: string;
  availability?: string;
  rates?: string;
  aboutme?: string;
  
  // Education Info
  school?: string;
  degrees?: string;
  major?: string;
  
  // Additional Info
  imageUrl?: string;
  usergroup?: string;
  validTs?: string;
  healthinterests?: string;
  activitylevel?: string;
}

export default function EditProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuthStore();
  const stateOptions = [
    'Arizona',
    'California',
    'Florida',
    'Illinois',
    'New York',
    'New Jersey',
    'Texas'
  ];
  const [profileData, setProfileData] = useState<ProfileData>({
    gender: params.gender as string,
    age: params.age as string,
    phone: params.phone as string,
    address: params.address as string,
    city: params.city as string,
    state: params.state as string,
    zipcode: params.zipcode as string,
    country: params.country as string,
    height: Array.isArray(params.height) ? undefined : Number(params.height),
    weight: Array.isArray(params.weight) ? undefined : Number(params.weight),
    neck: Array.isArray(params.neck) ? undefined : Number(params.neck),
    waist: Array.isArray(params.waist) ? undefined : Number(params.waist),
    hip: Array.isArray(params.hip) ? undefined : Number(params.hip),
    profession: params.profession as string,
    specialization: params.specialization as string,
    certification: params.certification as string,
    languages: params.languages as string,
    availability: params.availability as string,
    rates: params.rates as string,
    aboutme: params.aboutme as string,
    school: params.school as string,
    degrees: params.degrees as string,
    major: params.major as string,
    imageUrl: params.imageUrl as string,
    usergroup: params.usergroup as string,
    validTs: params.validTs as string,
    healthinterests: params.healthinterests as string,
    activitylevel: params.activitylevel as string,
    birthdate: params.birthdate as string,
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(user?.imagename || null);
  
  const isMember = user?.usergroup === 'Member';
  
  useEffect(() => {
    loadProfileData();
  }, []);
  
  const loadProfileData = async () => {
    setLoading(true);
      try {
        const data = await profileAPI.getProfile();
      if (!data) {
        throw new Error('No profile data received');
      }
      
      setProfileData({
        gender: data.gender,
        age: data.age,
        phone: data.phone,
        address: data.address,
        city: data.city,
        state: data.state,
        zipcode: data.zipcode,
        country: data.country,
        height: data.height,
        weight: data.weight,
        neck: data.neck,
        waist: data.waist,
        hip: data.hip,
        profession: data.profession,
        specialization: data.specialization,
        certification: data.certification,
        languages: data.languages,
        availability: data.availability,
        rates: data.rates,
        aboutme: data.aboutme,
        school: data.school,
        degrees: data.degrees,
        major: data.major,
        imageUrl: data.imageUrl,
        usergroup: data.usergroup,
        validTs: data.validTs,
        healthinterests: data.healthinterests,
        activitylevel: data.activitylevel,
        birthdate: data.birthdate,
      });
      
      setProfileImage(data.imageUrl || null);
    } catch (err) {
      console.error('Error loading profile data:', err);
      Alert.alert('Error', 'Failed to load profile data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
  
  const handleSave = async () => {
    setSaving(true);
    console.log("profileData inside handleSave",profileData)
    const healthint = {
      username: user?.username || '',
      healthinterests: profileData.healthinterests?.split(',') || [],
      validTs: '9999-12-31'
    };    
    console.log("healthint inside json stringify",JSON.stringify(profileData.healthinterests))
    console.log("healthint inside not json stringify",profileData.healthinterests)
    try {
      const formData = new FormData();
      
      // Append all profile data to FormData
      formData.append('username', user?.username || '');
      formData.append('phone', profileData.phone || '');
      formData.append('address', profileData.address || '');
      formData.append('city', profileData.city || '');
      formData.append('state', profileData.state || '');
      formData.append('country', profileData.country || '');
      formData.append('zipcode', profileData.zipcode || '');
      formData.append('aboutme', profileData.aboutme || '');
      formData.append('profession', profileData.profession || '');
      formData.append('specialization', profileData.specialization || '');
      formData.append('certification', profileData.certification || '');
      formData.append('availability', profileData.availability || '');
      formData.append('rates', profileData.rates || '');
      formData.append('languages', profileData.languages || '');
      formData.append('degrees', profileData.degrees || '');
      formData.append('major', profileData.major || '');
      formData.append('school', profileData.school || '');
      formData.append('username', user?.username || '');
      formData.append('gender', profileData.gender || '');
      formData.append('birthdate', profileData.birthdate || '9999-12-31');
      formData.append('age', Math.round(Number(profileData.age) || 0).toString());
      formData.append('weight', Math.round(Number(profileData.weight) || 0).toString());
      formData.append('height', Math.round(Number(profileData.height) || 0).toString());
      formData.append('neck', Math.round(Number(profileData.neck) || 0).toString());
      formData.append('waist', Math.round(Number(profileData.waist) || 0).toString());
      formData.append('hip', Math.round(Number(profileData.hip) || 0).toString());
      formData.append('activityLevel', profileData.activitylevel || 'Sedentary');
      // Clean up healthinterests string - remove any JSON array formatting
      const cleanHealthInterests = (profileData.healthinterests || '')
        .replace(/^\[|\]$/g, '')  // Remove leading [ and trailing ]
        .replace(/"/g, '')        // Remove any quotes
        .split(',')              // Split by comma
        .map(item => item.trim()) // Trim whitespace
        .filter(item => item)     // Remove empty items
        .join(',');              // Join back with commas
      formData.append('healthinterests', cleanHealthInterests);
      formData.append('usemetric','false');
      formData.append('validTs', '9999-12-31 00:00:00');
      console.log("Form Data",formData)
      // Handle profile image
      if (profileImage && profileImage !== user?.imagename) {
        // For mobile platforms, we need to handle the file URI
        if (Platform.OS !== 'web') {
          const filename = profileImage.split('/').pop() || 'image.jpg';
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : 'image/jpeg';
          
          formData.append('files', {
            uri: profileImage,
            name: filename,
            type,
          } as any);
          
          formData.append('imagename', filename);
        } else {
          // For web platform
          const response = await fetch(profileImage);
          const blob = await response.blob();
          const filename = 'profile-image.jpg';
          
          formData.append('files', blob, filename);
          formData.append('imagename', filename);
        }
      }
      console.log("Form Data",formData)
      // Call the Django API endpoint
      const response = await fetch(`https://www.pophealthgenius.com/api/personalprofileupdate/`, {
        method: 'POST',
        body: formData,
        headers: {
          // Don't set Content-Type header, let the browser set it with the boundary
          'Accept': 'application/json',
          // Add any authentication headers if needed
          // 'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      console.log("Response",response)
      Alert.alert('Success', 'Profile updated successfully');
      router.back();
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile changes');
    } finally {
      setSaving(false);
    }
  };
  
  const pickImage = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Not Available', 'Image picking is not available on web');
      return;
    }
    
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow access to your photo library to change your profile picture');
        return;
      }
      
      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };
  
  // Add this helper function at the top of the component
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
  
  // At the top of your component, parse the health interests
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
  
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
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
                style={styles.saveButton}
                onPress={handleSave}
                disabled={saving}
              >
                <Save size={24} color={colors.white} />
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
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading profile data...</Text>
      </SafeAreaView>
    );
  }
  console.log("Profile Data Inside Edit",profileData)
  console.log("params inside edit",params)
  console.log("age inside edit",profileData.age)
  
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
              style={styles.saveButton}
          onPress={handleSave} 
          disabled={saving}
        >
              <Save size={24} color={colors.white} />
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
        {/* Profile Image */}
        <View style={styles.profileImageSection}>
          <TouchableOpacity onPress={pickImage} style={styles.profileImageContainer}>
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.profileImage}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.profileImage, styles.avatarPlaceholder]}>
                <Camera size={40} color={colors.grayLight} />
              </View>
            )}
            <View style={styles.cameraIconContainer}>
              <Camera size={18} color={colors.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.changePhotoText}>Tap to change photo</Text>
        </View>
        
        {/* Personal Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Gender</Text>
            <View style={styles.genderContainer}>
              {['Male', 'Female', 'Non-Binary'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.genderOption,
                    profileData.gender === option && styles.genderOptionSelected
                  ]}
                  onPress={() => setProfileData(prev => ({ ...prev, gender: option }))}
                >
                  <Text style={[
                    styles.genderOptionText,
                    profileData.gender === option && styles.genderOptionTextSelected
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
          </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Age</Text>
            <TextInput
              style={styles.input}
              value={String(profileData.age || '')}
              onChangeText={(text) => {
                console.log('Age value:', text);  // Debug log
                setProfileData(prev => ({ ...prev, age: text }))
              }}
              placeholder="Enter your age"
              placeholderTextColor={colors.grayLight}
              keyboardType="number-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Birth Date</Text>
            <TextInput
              style={styles.input}
              value={profileData.birthdate || ''}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, birthdate: text }))}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.grayLight}
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput
              style={styles.input}
              value={profileData.phone || ''}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, phone: text }))}
              placeholder="Enter your phone number"
              placeholderTextColor={colors.grayLight}
              keyboardType="phone-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Address</Text>
            <TextInput
              style={styles.input}
              value={profileData.address || ''}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, address: text }))}
              placeholder="Enter your address"
              placeholderTextColor={colors.grayLight}
            />
          </View>
          
          <View style={styles.rowInputs}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.inputLabel}>City</Text>
              <TextInput
                style={styles.input}
                value={profileData.city || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, city: text }))}
                placeholder="City"
                placeholderTextColor={colors.grayLight}
              />
            </View>
            
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.inputLabel}>State</Text>
              <View style={styles.input}>
                <TouchableOpacity
                  style={styles.dropdownButton}
                  onPress={() => {
                    Alert.alert(
                      'Select State',
                      '',
                      stateOptions.map(state => ({
                        text: state,
                        onPress: () => setProfileData(prev => ({ ...prev, state }))
                      }))
                      .concat([{ text: 'Cancel', style: 'cancel' }])
                    );
                  }}
                >
                  <Text style={[
                    styles.dropdownButtonText,
                    !profileData.state && { color: colors.grayLight }
                  ]}>
                    {profileData.state || 'Select State'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Zip Code</Text>
            <TextInput
              style={styles.input}
              value={profileData.zipcode || ''}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, zipcode: text }))}
              placeholder="Enter your zip code"
              placeholderTextColor={colors.grayLight}
              keyboardType="number-pad"
            />
          </View>
        </View>
        
        {/* Member-specific sections */}
        {isMember && (
          <>
            {/* Activity Level Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Activity Level</Text>
              <View style={styles.inputGroup}>
                <View style={styles.input}>
                  <TouchableOpacity
                    style={styles.dropdownButton}
                    value={profileData.activitylevel}
                    onPress={() => {
                      Alert.alert(
                        'Select Activity Level',
                        '',
                        [
                          { text: 'Sedentary', onPress: () => setProfileData(prev => ({ ...prev, activitylevel: 'Sedentary' })) },
                          { text: 'Lightly Active', onPress: () => setProfileData(prev => ({ ...prev, activitylevel: 'Lightly Active' })) },
                          { text: 'Moderately Active', onPress: () => setProfileData(prev => ({ ...prev, activitylevel: 'Moderately Active' })) },
                          { text: 'Very Active', onPress: () => setProfileData(prev => ({ ...prev, activitylevel: 'Very Active' })) },
                          { text: 'Cancel', style: 'cancel' }
                        ]
                      );
                    }}
                  >
                    <Text style={[
                      styles.dropdownButtonText,
                      !profileData.activitylevel && { color: colors.grayLight }
                    ]}>
                      {profileData.activitylevel || 'Select Activity Level'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Physical Attributes Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Physical Attributes</Text>
              
              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Height (inches)</Text>
                  <TextInput
                    style={styles.input}
                    value={profileData.height?.toString() || ''}
                    onChangeText={(text) => setProfileData(prev => ({ 
                      ...prev, 
                      height: text ? Number(text) : undefined 
                    }))}
                    placeholder="Height in inches"
                    placeholderTextColor={colors.grayLight}
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.inputLabel}>Weight (lbs)</Text>
                  <TextInput
                    style={styles.input}
                    value={profileData.weight?.toString() || ''}
                    onChangeText={(text) => setProfileData(prev => ({ 
                      ...prev, 
                      weight: text ? Number(text) : undefined 
                    }))}
                    placeholder="Weight in lbs"
                    placeholderTextColor={colors.grayLight}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Neck (inches)</Text>
                  <TextInput
                    style={styles.input}
                    value={profileData.neck?.toString() || ''}
                    onChangeText={(text) => setProfileData(prev => ({ 
                      ...prev, 
                      neck: text ? Number(text) : undefined 
                    }))}
                    placeholder="Neck measurement"
                    placeholderTextColor={colors.grayLight}
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.inputLabel}>Waist (inches)</Text>
                  <TextInput
                    style={styles.input}
                    value={profileData.waist?.toString() || ''}
                    onChangeText={(text) => setProfileData(prev => ({ 
                      ...prev, 
                      waist: text ? Number(text) : undefined 
                    }))}
                    placeholder="Waist measurement"
                    placeholderTextColor={colors.grayLight}
                    keyboardType="numeric"
                  />
              </View>
            </View>
            
              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Hip (inches)</Text>
                  <TextInput
                    style={styles.input}
                    value={profileData.hip?.toString() || ''}
                    onChangeText={(text) => setProfileData(prev => ({ 
                      ...prev, 
                      hip: text ? Number(text) : undefined 
                    }))}
                    placeholder="Hip measurement"
                    placeholderTextColor={colors.grayLight}
                    keyboardType="numeric"
                  />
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
                      style={styles.healthInterestOption}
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
        )}
        
        {/* Professional-specific sections */}
        {!isMember && (
          <>
            {/* Education Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Education Information</Text>
              <Text style={styles.inputLabel}>School</Text>
                  <TextInput
                    style={styles.input}
                value={profileData.school || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, school: text }))}
                placeholder="Enter your school"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>Degree</Text>
                  <TextInput
                    style={styles.input}
                value={profileData.degrees || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, degrees: text }))}
                placeholder="Enter your degrees"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>Major</Text>
                  <TextInput
                    style={styles.input}
                value={profileData.major || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, major: text }))}
                placeholder="Enter your major"
                placeholderTextColor={colors.grayLight}
              />
            </View>
            
            {/* Professional Information Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Professional Information</Text>
              <Text style={styles.inputLabel}>Profession</Text>
                  <TextInput
                style={styles.input}
                value={profileData.profession || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, profession: text }))}
                placeholder="Enter your profession"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>Specialization</Text>
                  <TextInput
                style={styles.input}
                value={profileData.specialization || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, specialization: text }))}
                placeholder="Enter your specializations (comma-separated)"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>Certification</Text>
                <TextInput
                  style={styles.input}
                value={profileData.certification || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, certification: text }))}
                placeholder="Enter your certifications (comma-separated)"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>Languages</Text>
              <TextInput
                style={styles.input}
                value={profileData.languages || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, languages: text }))}
                placeholder="Enter languages spoken (comma-separated)"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>Availability</Text>
              <TextInput
                style={styles.input}
                value={profileData.availability || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, availability: text }))}
                placeholder="Enter your availability"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>Rates</Text>
              <TextInput
                style={styles.input}
                value={profileData.rates || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, rates: text }))}
                placeholder="Enter your rates"
                placeholderTextColor={colors.grayLight}
              />
              <Text style={styles.inputLabel}>About Me/Bio</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                value={profileData.aboutme || ''}
                onChangeText={(text) => setProfileData(prev => ({ ...prev, aboutme: text }))}
                  placeholder="Write a short professional bio"
                placeholderTextColor={colors.grayLight}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
            </View>
          </>
        )}
        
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  backText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.white,
  },
  saveButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  profileImageSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  changePhotoText: {
    fontSize: 14,
    color: colors.primary,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  rowInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tagInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagInput: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    marginRight: 8,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tag: {
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 14,
    color: colors.primary,
    marginRight: 6,
  },
  educationForm: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  addEducationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  addEducationButtonText: {
    color: colors.white,
    fontWeight: '500',
    marginLeft: 8,
  },
  educationList: {
    marginTop: 8,
  },
  educationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  educationItemContent: {
    flex: 1,
  },
  educationDegree: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  educationDetails: {
    fontSize: 14,
    color: colors.gray,
  },
  footer: {
    height: 40,
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  genderOption: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  genderOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  genderOptionText: {
    fontSize: 16,
    color: colors.text,
  },
  genderOptionTextSelected: {
    color: colors.white,
  },
  healthInterestsContainer: {
    marginTop: 8,
  },
  healthInterestOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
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
    fontSize: 16,
    color: colors.text,
  },
});
