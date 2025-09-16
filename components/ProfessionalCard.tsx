import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Mail, Phone, MapPin } from 'lucide-react-native';
import { Professional } from '../types';
import { colors } from '../constants/colors';
import { useSearchStore } from '../store/search-store';

interface ProfessionalCardProps {
  professional: Professional;
  onPress?: () => void;
  navigation?: any;
}

export default function ProfessionalCard({ professional, onPress, navigation }: ProfessionalCardProps) {
  const { selectProfessional } = useSearchStore();
  
  const handlePress = () => {
    selectProfessional(professional);
    if (onPress) {
      onPress();
    } else if (navigation) {
      navigation.navigate('ProfessionalDetails', { id: professional.id });
    }
  };
  
  // Default image if none provided
  const imageUri = professional.imageUrl;
  
  // Handle different API response formats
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
  
  const location = professional.location ? 
    `${professional.location.city || ''}, ${professional.location.state || ''}`.trim() : 
    professional.city && professional.state ? 
      `${professional.city}, ${professional.state}` : 
      professional.address || 
      'Location available upon request';
  
  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <Image 
        source={{ uri: imageUri }} 
        style={styles.image}
        resizeMode="cover"
      />
      
      <View style={styles.content}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.profession}>{profession}</Text>
        
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Mail size={14} color={colors.primary} />
            <Text style={styles.infoText}>{email}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Phone size={14} color={colors.primary} />
            <Text style={styles.infoText}>{phone}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <MapPin size={14} color={colors.primary} />
            <Text style={styles.infoText}>{location}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 120,
    height: 'auto',
    minHeight: 150,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 2,
  },
  profession: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
    marginBottom: 8,
  },
  infoContainer: {
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 14,
    color: colors.textLight,
    marginLeft: 8,
    flexShrink: 1,
  },
});
