import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { useRouter, Stack, useNavigation, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Mail, Phone, MapPin, ChevronDown, ChevronUp, Search } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useSearchStore } from '../store/search-store';
import { useState, useEffect } from 'react';
import Logo from '../components/Logo';

export default function ProfessionalDetailsScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams();
  const { id } = params;
  const { selectedProfessional, searchResults } = useSearchStore();
  const [professional, setProfessional] = useState(selectedProfessional);
  
  // State for expandable sections
  const [personalInfoExpanded, setPersonalInfoExpanded] = useState(true);
  const [professionalInfoExpanded, setProfessionalInfoExpanded] = useState(true);
  const [educationInfoExpanded, setEducationInfoExpanded] = useState(true);
  
  // If we have an ID but no selected professional, try to find it in search results
  useEffect(() => {
    if (id && !selectedProfessional && searchResults.length > 0) {
      const found = searchResults.find(p => p.id === id);
      if (found) {
        setProfessional(found);
      }
    }
  }, [id, selectedProfessional, searchResults]);
  
  // If we still don't have a professional, try to fetch it from the API
  useEffect(() => {
    const fetchProfessionalDetails = async () => {
      if (id && !professional) {
        try {
          const apiUrl = `https://www.pophealthgenius.com/api/healthexpertgroupretrieve/?id=${id}`;
          const response = await fetch(apiUrl);
          
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
              setProfessional(data[0]);
            } else if (!Array.isArray(data)) {
              setProfessional(data);
            }
          }
        } catch (error) {
          console.error('Error fetching professional details:', error);
        }
      }
    };
    
    fetchProfessionalDetails();
  }, [id, professional]);
  
  if (!professional) {
    // If no professional is selected, redirect to search instead of using back
    router.replace('/(tabs)/search');
    return null;
  }
  
  const handleGoBack = () => {
    // Check if we can go back
    if (navigation.canGoBack()) {
      router.back();
    } else {
      // If we can't go back, navigate to the search tab
      router.replace('/(tabs)/search');
    }
  };

  const goToSearch = () => {
    router.replace('/(tabs)/search');
  };
  
  // Extract professional info with fallbacks for different API response formats
  const name = professional.first_name + ' ' + professional.last_name || 
    `${professional.firstName || ''} ${professional.lastName || ''}`.trim() || 
    'Unknown Professional';
  
  const profession = professional.profession || 
    professional.specialization || 
    professional.expertType || 
    'Health Professional';
  
  const email = professional.email || 'Contact for email';
  
  const phone = professional.phone || 
    professional.phoneNumber || 
    professional.contact || 
    'Contact for phone';
  
  const city = professional.city || 
    (professional.location ? professional.location.city : '') || 
    'City information unavailable';
  
  const state = professional.state || 
    (professional.location ? professional.location.state : '') || 
    '';
  
  const image = professional.imageUrl || 
    professional.profileImage || 
    'https://images.unsplash.com/photo-1594381898411-846e7d193883?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60';
  
  const bio = professional.aboutme || 
    professional.description || 
    professional.about || 
    'No biography available for this professional.';
  
  // Default values for sections that might not be in the API response
  const personalInfo = professional.personalInfo || {
    age: professional.age || 'Not specified',
    gender: professional.gender || 'Not specified',
    languages: professional.languages || ['English'],
  };
  
  const professionalInfo = professional.professionalInfo || {
    experience: professional.profession + ':  ' + professional.specialization || 'Not specified',
  
    certifications: professional.certifications || ['Professional certification information not available'],
    availability: professional.availability || 'Contact for availability',
    rate: professional.rates || 'Contact for rates'
  };
  
  const educationInfo = professional.educationInfo || {
    degree: professional.degrees + ' ' + professional.major || 'Not specified',
    institution: professional.school || 'Not specified',
    graduationYear: professional.graduationYear || 'Not specified',
    additionalTraining: professional.additionalTraining || ['Not specified']
  };
  
  const InfoCard = ({ title, expanded, setExpanded, children }) => (
    <View style={styles.infoCard}>
      <TouchableOpacity 
        style={styles.infoCardHeader}
        onPress={() => setExpanded(!expanded)}
      >
        <Text style={styles.infoCardTitle}>{title}</Text>
        {expanded ? (
          <ChevronUp size={20} color={colors.primary} />
        ) : (
          <ChevronDown size={20} color={colors.primary} />
        )}
      </TouchableOpacity>
      
      {expanded && (
        <View style={styles.infoCardContent}>
          {children}
        </View>
      )}
    </View>
  );
  
  const InfoItem = ({ label, value }) => (
    <View style={styles.infoItem}>
      <Text style={styles.infoLabel}>{label}</Text>
      {Array.isArray(value) ? (
        <View style={styles.infoValueList}>
          {value.map((item, index) => (
            <Text key={index} style={styles.infoValue}>• {item}</Text>
          ))}
        </View>
      ) : (
        <Text style={styles.infoValue}>{value}</Text>
      )}
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left']}>
      <Stack.Screen 
        options={{
          headerShown: true,
          headerTitle: () => <Logo size="small" />,
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#734f96',
          },
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity 
              onPress={handleGoBack}
              style={styles.backButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ArrowLeft size={24} color={colors.white} />
            </TouchableOpacity>
          ),
        }} 
      />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Image 
            source={{ uri: image }} 
            style={styles.profileImage}
            resizeMode="cover"
          />
          
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.profession}>{profession}</Text>
            
            <View style={styles.contactInfo}>
              <View style={styles.contactItem}>
                <Mail size={16} color={colors.primary} />
                <Text style={styles.contactText}>{email}</Text>
              </View>
              
              <View style={styles.contactItem}>
                <Phone size={16} color={colors.primary} />
                <Text style={styles.contactText}>{phone}</Text>
              </View>
              
              <View style={styles.contactItem}>
                <MapPin size={16} color={colors.primary} />
                <Text style={styles.contactText}>{city}{state ? `, ${state}` : ''}</Text>
              </View>
            </View>
          </View>
        </View>
        
        <View style={styles.bioSection}>
          <Text style={styles.bioText}>{bio}</Text>
        </View>
        
        <InfoCard 
          title="Personal Info" 
          expanded={personalInfoExpanded}
          setExpanded={setPersonalInfoExpanded}
        >
          <InfoItem label="Age" value={personalInfo.age} />
          <InfoItem label="Gender" value={personalInfo.gender} />
          <InfoItem label="Languages" value={personalInfo.languages} />
          <InfoItem label="Specialties" value={personalInfo.specialties} />
        </InfoCard>
        
        <InfoCard 
          title="Professional Info" 
          expanded={professionalInfoExpanded}
          setExpanded={setProfessionalInfoExpanded}
        >
          <InfoItem label="Experience" value={typeof professionalInfo.experience === 'number' ? 
            `${professionalInfo.experience} years` : professionalInfo.experience} />
          <InfoItem label="Certifications" value={professionalInfo.certifications} />
          <InfoItem label="Availability" value={professionalInfo.availability} />
          <InfoItem label="Rate" value={professionalInfo.rate} />
        </InfoCard>
        
        <InfoCard 
          title="Education Info" 
          expanded={educationInfoExpanded}
          setExpanded={setEducationInfoExpanded}
        >
          <InfoItem label="Degree" value={educationInfo.degree} />
          <InfoItem label="Institution" value={educationInfo.institution} />
          <InfoItem label="Graduation Year" value={educationInfo.graduationYear} />
          <InfoItem label="Additional Training" value={educationInfo.additionalTraining} />
        </InfoCard>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.contactButton}>
            <Text style={styles.contactButtonText}>Contact</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.bookButton}>
            <Text style={styles.bookButtonText}>Book Appointment</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backButton: {
    padding: 8,
  },
  header: {
    padding: 16,
  },
  profileImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  profileInfo: {
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 4,
  },
  profession: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
    marginBottom: 12,
  },
  contactInfo: {
    marginTop: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: colors.textLight,
    marginLeft: 8,
  },
  bioSection: {
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bioText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.grayLight,
  },
  infoCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  infoCardContent: {
    padding: 16,
  },
  infoItem: {
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: colors.textDark,
  },
  infoValueList: {
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 24,
  },
  contactButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
  },
  contactButtonText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  bookButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flex: 1,
    marginLeft: 8,
    alignItems: 'center',
  },
  bookButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
