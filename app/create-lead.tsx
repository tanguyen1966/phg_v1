import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  TextInput, 
  ActivityIndicator, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Save, Calendar, User, Mail, Phone, MapPin, Heart, X, ChevronDown } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { leadsAPI } from '../services/api';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';

const STATES = ['New York', 'California', 'Florida', 'Texas', 'Arizona'];
const COUNTRIES = ['United States of America', 'Canada', 'United Kingdom', 'France', 'Germany'];

export default function CreateLeadScreen() {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    gender: 'Male',
    age: '',
    birthdate: new Date().toISOString().split('T')[0],
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'New York',
    country: 'United States of America',
    zipCode: '',
    healthInterests: ['Fitness'],
    validTs: '9999-12-31'
  });
  
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };
  
  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (selectedDate) {
      setTempDate(selectedDate);
      if (Platform.OS === 'android') {
        const formattedDate = selectedDate.toISOString().split('T')[0];
        setFormData(prev => ({ ...prev, birthdate: formattedDate }));
      }
    }
  };
  
  const handleConfirmDate = () => {
    const formattedDate = tempDate.toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, birthdate: formattedDate }));
    setShowDatePicker(false);
  };
  
  const handleGenderSelect = (gender: string) => {
    setFormData(prev => ({ ...prev, gender }));
  };
  
  const handleHealthInterestSelect = (interest: string) => {
    setFormData(prev => {
      const currentInterests = prev.healthInterests;
      let newInterests;
      
      if (currentInterests.includes(interest)) {
        // Remove interest if already selected
        newInterests = currentInterests.filter(i => i !== interest);
        // Keep at least one interest selected
        if (newInterests.length === 0) {
          newInterests = currentInterests;
        }
      } else {
        // Add new interest
        newInterests = [...currentInterests, interest];
      }
      
      return { ...prev, healthInterests: newInterests };
    });
  };
  
  const handleStateChange = (value: string) => {
    handleInputChange('state', value);
    if (Platform.OS === 'android') {
      setShowStatePicker(false);
    }
  };
  
  const handleCountryChange = (value: string) => {
    handleInputChange('country', value);
    if (Platform.OS === 'android') {
      setShowCountryPicker(false);
    }
  };
  
  const validateForm = () => {
    if (!formData.firstName.trim()) {
      Alert.alert('Error', 'First name is required');
      return false;
    }
    if (!formData.lastName.trim()) {
      Alert.alert('Error', 'Last name is required');
      return false;
    }
    if (!formData.email.trim()) {
      Alert.alert('Error', 'Email is required');
      return false;
    }
    if (!formData.phone.trim()) {
      Alert.alert('Error', 'Phone number is required');
      return false;
    }
    return true;
  };
  
  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      setIsLoading(true);
      
      const dataToSend = {
        ...formData,
        validTs: formData.validTs || '9999-12-31',
        healthInterests: JSON.stringify(formData.healthInterests)
      };
      
      const result = await leadsAPI.createLead(dataToSend);
      
      Alert.alert(
        'Success',
        'Lead created successfully',
        [
          { 
            text: 'View Details', 
            onPress: () => navigation.navigate('LeadDetails', { id: result.id }) 
          },
          { 
            text: 'Back to Dashboard', 
            onPress: () => navigation.navigate('LeadsDashboard') 
          },
        ]
      );
    } catch (error) {
      console.error('Failed to create lead:', error);
      Alert.alert('Error', 'Failed to create lead. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create New Lead</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.content}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            
            <View style={styles.inputGroup}>
              <View style={styles.inputRow}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>First Name*</Text>
                  <View style={styles.inputWrapper}>
                    <User size={18} color={colors.textLight} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      value={formData.firstName}
                      onChangeText={(value) => handleInputChange('firstName', value)}
                      placeholder="First Name"
                      placeholderTextColor={colors.textLight}
                    />
                  </View>
                </View>
                
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Last Name*</Text>
                  <View style={styles.inputWrapper}>
                    <User size={18} color={colors.textLight} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      value={formData.lastName}
                      onChangeText={(value) => handleInputChange('lastName', value)}
                      placeholder="Last Name"
                      placeholderTextColor={colors.textLight}
                    />
                  </View>
                </View>
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Gender</Text>
                <View style={styles.optionsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      formData.gender === 'Male' && styles.selectedOption
                    ]}
                    onPress={() => handleGenderSelect('Male')}
                  >
                    <Text style={[
                      styles.optionText,
                      formData.gender === 'Male' && styles.selectedOptionText
                    ]}>Male</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      formData.gender === 'Female' && styles.selectedOption
                    ]}
                    onPress={() => handleGenderSelect('Female')}
                  >
                    <Text style={[
                      styles.optionText,
                      formData.gender === 'Female' && styles.selectedOptionText
                    ]}>Female</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      formData.gender === 'Other' && styles.selectedOption
                    ]}
                    onPress={() => handleGenderSelect('Other')}
                  >
                    <Text style={[
                      styles.optionText,
                      formData.gender === 'Other' && styles.selectedOptionText
                    ]}>Other</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.inputRow}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Age</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.input}
                      value={formData.age}
                      onChangeText={(value) => handleInputChange('age', value)}
                      placeholder="Age"
                      placeholderTextColor={colors.textLight}
                      keyboardType="number-pad"
                    />
                  </View>
                </View>
                
                <View style={[styles.inputContainer, { flex: 2 }]}>
                  <Text style={styles.inputLabel}>Birthdate</Text>
                  <TouchableOpacity 
                    style={styles.datePickerButton}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Calendar size={18} color={colors.textLight} style={styles.inputIcon} />
                    <Text style={styles.dateText}>{formatDate(formData.birthdate)}</Text>
                  </TouchableOpacity>
                  
                  {Platform.OS === 'android' && showDatePicker && (
                    <DateTimePicker
                      value={tempDate}
                      mode="date"
                      display="default"
                      onChange={handleDateChange}
                      maximumDate={new Date()}
                    />
                  )}
                  
                  {Platform.OS === 'ios' && (
                    <Modal
                      visible={showDatePicker}
                      transparent={true}
                      animationType="slide"
                    >
                      <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                          <View style={styles.modalHeader}>
                            <TouchableOpacity 
                              onPress={() => setShowDatePicker(false)}
                              style={styles.modalCloseButton}
                            >
                              <X size={24} color={colors.textDark} />
                            </TouchableOpacity>
                            <Text style={styles.modalTitle}>Select Birthdate</Text>
                            <TouchableOpacity 
                              onPress={handleConfirmDate}
                              style={styles.modalDoneButton}
                            >
                              <Text style={styles.modalDoneText}>Done</Text>
                            </TouchableOpacity>
                          </View>
                          
                          <DateTimePicker
                            value={tempDate}
                            mode="date"
                            display="spinner"
                            onChange={handleDateChange}
                            maximumDate={new Date()}
                            style={styles.iosDatePicker}
                          />
                        </View>
                      </View>
                    </Modal>
                  )}
                </View>
              </View>
            </View>
          </View>
          
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            
            <View style={styles.inputGroup}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email*</Text>
                <View style={styles.inputWrapper}>
                  <Mail size={18} color={colors.textLight} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.email}
                    onChangeText={(value) => handleInputChange('email', value)}
                    placeholder="Email Address"
                    placeholderTextColor={colors.textLight}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Phone*</Text>
                <View style={styles.inputWrapper}>
                  <Phone size={18} color={colors.textLight} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.phone}
                    onChangeText={(value) => handleInputChange('phone', value)}
                    placeholder="Phone Number"
                    placeholderTextColor={colors.textLight}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>
            </View>
          </View>
          
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Address</Text>
            
            <View style={styles.inputGroup}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Street Address</Text>
                <View style={styles.inputWrapper}>
                  <MapPin size={18} color={colors.textLight} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.address}
                    onChangeText={(value) => handleInputChange('address', value)}
                    placeholder="Street Address"
                    placeholderTextColor={colors.textLight}
                  />
                </View>
              </View>
              
              <View style={styles.inputRow}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>City</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.input}
                      value={formData.city}
                      onChangeText={(value) => handleInputChange('city', value)}
                      placeholder="City"
                      placeholderTextColor={colors.textLight}
                    />
                  </View>
                </View>
                
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>State</Text>
                  <TouchableOpacity 
                    style={styles.pickerButton}
                    onPress={() => setShowStatePicker(true)}
                  >
                    <Text style={styles.pickerButtonText}>{formData.state}</Text>
                    <ChevronDown size={18} color={colors.textLight} />
                  </TouchableOpacity>
                  
                  {Platform.OS === 'ios' && (
                    <Modal
                      visible={showStatePicker}
                      transparent={true}
                      animationType="slide"
                    >
                      <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                          <View style={styles.modalHeader}>
                            <TouchableOpacity 
                              onPress={() => setShowStatePicker(false)}
                              style={styles.modalCloseButton}
                            >
                              <X size={24} color={colors.textDark} />
                            </TouchableOpacity>
                            <Text style={styles.modalTitle}>Select State</Text>
                            <TouchableOpacity 
                              onPress={() => setShowStatePicker(false)}
                              style={styles.modalDoneButton}
                            >
                              <Text style={styles.modalDoneText}>Done</Text>
                            </TouchableOpacity>
                          </View>
                          
                          <Picker
                            selectedValue={formData.state}
                            onValueChange={handleStateChange}
                            style={styles.picker}
                          >
                            {STATES.map((state) => (
                              <Picker.Item key={state} label={state} value={state} />
                            ))}
                          </Picker>
                        </View>
                      </View>
                    </Modal>
                  )}
                  
                  {Platform.OS === 'android' && showStatePicker && (
                    <Picker
                      selectedValue={formData.state}
                      onValueChange={(value) => {
                        handleInputChange('state', value);
                        setShowStatePicker(false);
                      }}
                      mode="dropdown"
                    >
                      {STATES.map((state) => (
                        <Picker.Item key={state} label={state} value={state} />
                      ))}
                    </Picker>
                  )}
                </View>
              </View>
              
              <View style={styles.inputRow}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Zip Code</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.input}
                      value={formData.zipCode}
                      onChangeText={(value) => handleInputChange('zipCode', value)}
                      placeholder="Zip Code"
                      placeholderTextColor={colors.textLight}
                      keyboardType="number-pad"
                    />
                  </View>
                </View>
                
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Country</Text>
                  <TouchableOpacity 
                    style={styles.pickerButton}
                    onPress={() => setShowCountryPicker(true)}
                  >
                    <Text style={styles.pickerButtonText}>{formData.country}</Text>
                    <ChevronDown size={18} color={colors.textLight} />
                  </TouchableOpacity>
                  
                  {Platform.OS === 'ios' && (
                    <Modal
                      visible={showCountryPicker}
                      transparent={true}
                      animationType="slide"
                    >
                      <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                          <View style={styles.modalHeader}>
                            <TouchableOpacity 
                              onPress={() => setShowCountryPicker(false)}
                              style={styles.modalCloseButton}
                            >
                              <X size={24} color={colors.textDark} />
                            </TouchableOpacity>
                            <Text style={styles.modalTitle}>Select Country</Text>
                            <TouchableOpacity 
                              onPress={() => setShowCountryPicker(false)}
                              style={styles.modalDoneButton}
                            >
                              <Text style={styles.modalDoneText}>Done</Text>
                            </TouchableOpacity>
                          </View>
                          
                          <Picker
                            selectedValue={formData.country}
                            onValueChange={handleCountryChange}
                            style={styles.picker}
                          >
                            {COUNTRIES.map((country) => (
                              <Picker.Item key={country} label={country} value={country} />
                            ))}
                          </Picker>
                        </View>
                      </View>
                    </Modal>
                  )}
                  
                  {Platform.OS === 'android' && showCountryPicker && (
                    <Picker
                      selectedValue={formData.country}
                      onValueChange={(value) => {
                        handleInputChange('country', value);
                        setShowCountryPicker(false);
                      }}
                      mode="dropdown"
                    >
                      {COUNTRIES.map((country) => (
                        <Picker.Item key={country} label={country} value={country} />
                      ))}
                    </Picker>
                  )}
                </View>
              </View>
            </View>
          </View>
          
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Health Interests</Text>
            
            <View style={styles.inputGroup}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Primary Health Interest</Text>
                <View style={styles.interestsContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <TouchableOpacity
                      style={[
                        styles.interestButton,
                        formData.healthInterests.includes('Fitness') && styles.selectedInterest
                      ]}
                      onPress={() => handleHealthInterestSelect('Fitness')}
                    >
                      <Heart size={16} color={formData.healthInterests.includes('Fitness') ? colors.white : colors.primary} />
                      <Text style={[
                        styles.interestText,
                        formData.healthInterests.includes('Fitness') && styles.selectedInterestText
                      ]}>Fitness</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[
                        styles.interestButton,
                        formData.healthInterests.includes('Nutrition') && styles.selectedInterest
                      ]}
                      onPress={() => handleHealthInterestSelect('Nutrition')}
                    >
                      <Heart size={16} color={formData.healthInterests.includes('Nutrition') ? colors.white : colors.primary} />
                      <Text style={[
                        styles.interestText,
                        formData.healthInterests.includes('Nutrition') && styles.selectedInterestText
                      ]}>Nutrition</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[
                        styles.interestButton,
                        formData.healthInterests.includes('Yoga') && styles.selectedInterest
                      ]}
                      onPress={() => handleHealthInterestSelect('Yoga')}
                    >
                      <Heart size={16} color={formData.healthInterests.includes('Yoga') ? colors.white : colors.primary} />
                      <Text style={[
                        styles.interestText,
                        formData.healthInterests.includes('Yoga') && styles.selectedInterestText
                      ]}>Yoga</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[
                        styles.interestButton,
                        formData.healthInterests.includes('Mental Health') && styles.selectedInterest
                      ]}
                      onPress={() => handleHealthInterestSelect('Mental Health')}
                    >
                      <Heart size={16} color={formData.healthInterests.includes('Mental Health') ? colors.white : colors.primary} />
                      <Text style={[
                        styles.interestText,
                        formData.healthInterests.includes('Mental Health') && styles.selectedInterestText
                      ]}>Mental Health</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[
                        styles.interestButton,
                        formData.healthInterests.includes('Weight Loss') && styles.selectedInterest
                      ]}
                      onPress={() => handleHealthInterestSelect('Weight Loss')}
                    >
                      <Heart size={16} color={formData.healthInterests.includes('Weight Loss') ? colors.white : colors.primary} />
                      <Text style={[
                        styles.interestText,
                        formData.healthInterests.includes('Weight Loss') && styles.selectedInterestText
                      ]}>Weight Loss</Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              </View>
            </View>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <>
                  <Save size={18} color={colors.white} style={{ marginRight: 8 }} />
                  <Text style={styles.saveButtonText}>Create Lead</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#734f96',
    paddingTop: Platform.OS === 'android' ? 40 : 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  formSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  inputGroup: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: colors.textLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    color: colors.textDark,
    fontSize: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateText: {
    fontSize: 16,
    color: colors.textDark,
    marginLeft: 8,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  optionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  selectedOption: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.textDark,
    fontWeight: '500',
  },
  selectedOptionText: {
    color: colors.white,
  },
  interestsContainer: {
    flexDirection: 'row',
  },
  interestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 20,
    marginRight: 8,
  },
  selectedInterest: {
    backgroundColor: colors.primary,
  },
  interestText: {
    color: colors.primary,
    fontWeight: '500',
    marginLeft: 6,
  },
  selectedInterestText: {
    color: colors.white,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    color: colors.textDark,
    fontWeight: '500',
  },
  saveButton: {
    flex: 2,
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: Platform.OS === 'ios' ? 40 : 0,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  modalDoneButton: {
    padding: 4,
  },
  modalDoneText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  iosDatePicker: {
    height: 200,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.white,
  },
  pickerButtonText: {
    fontSize: 16,
    color: colors.textDark,
  },
  picker: {
    height: 200,
    backgroundColor: colors.white,
  },
});
