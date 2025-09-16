import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Clock, MessageSquare, User, Heart } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { leadsAPI } from '../services/api';
import { Lead } from '../types/index';

type LeadDetailsRouteProp = RouteProp<{
  LeadDetails: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    healthInterests: string;
    status: 'New' | 'Contacted' | 'Qualified' | 'Converted';
    source: string;
    notes: string;
    createdAt: string;
    lastContactedAt: string;
  };
}, 'LeadDetails'>;

export default function LeadDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute<LeadDetailsRouteProp>();
  const params = route.params;
  
  // Initialize lead state with the passed data
  const [lead, setLead] = useState<Lead>({
    id: params.id,
    firstName: params.firstName,
    lastName: params.lastName,
    email: params.email,
    phone: params.phone,
    address: params.address,
    city: params.city,
    state: params.state,
    zipCode: params.zipCode,
    healthInterests: params.healthInterests ? JSON.parse(params.healthInterests) : [],
    status: params.status,
    source: params.source,
    notes: params.notes,
    createdAt: params.createdAt,
    lastContactedAt: params.lastContactedAt || null
  });
  
  const handleUpdateStatus = async (newStatus: 'New' | 'Contacted' | 'Qualified' | 'Converted') => {
    try {
      await leadsAPI.updateLeadStatus(lead.id, newStatus);
      setLead(prev => ({ ...prev, status: newStatus }));
      Alert.alert('Success', `Lead status updated to ${newStatus}`);
    } catch (err) {
      console.error('Failed to update lead status:', err);
      Alert.alert('Error', 'Failed to update lead status');
    }
  };
  
  const handleSendMessage = () => {
    navigation.navigate('HealthChat', { leadId: lead.id });
  };
  
  const handleScheduleSession = () => {
    navigation.navigate('Calendar', { leadId: lead.id });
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
        <Text style={styles.headerTitle}>Lead Details</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{lead.firstName} {lead.lastName}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>{lead.email}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Phone:</Text>
            <Text style={styles.value}>{lead.phone}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Address:</Text>
            <Text style={styles.value}>{lead.address}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>City:</Text>
            <Text style={styles.value}>{lead.city}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>State:</Text>
            <Text style={styles.value}>{lead.state}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Zip Code:</Text>
            <Text style={styles.value}>{lead.zipCode}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lead Information</Text>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Health Interest:</Text>
            <Text style={styles.value}>{lead.healthInterests.join(', ')}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Status:</Text>
            <Text style={styles.value}>{lead.status}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Source:</Text>
            <Text style={styles.value}>{lead.source}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Created:</Text>
            <Text style={styles.value}>{lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : 'N/A'}</Text>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.label}>Last Contacted:</Text>
            <Text style={styles.value}>{lead.lastContactedAt ? new Date(lead.lastContactedAt).toLocaleDateString() : 'Never'}</Text>
          </View>
        </View>
        
        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <View style={styles.notesCard}>
            <Text style={styles.notesText}>
              {lead.notes || 'No notes available for this lead.'}
            </Text>
          </View>
        </View>
        
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleSendMessage}
            >
              <MessageSquare size={20} color={colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.actionButtonText}>Send Message</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleScheduleSession}
            >
              <Calendar size={20} color={colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.actionButtonText}>Schedule</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Update Status</Text>
          
          <View style={styles.statusButtons}>
            <TouchableOpacity 
              style={[
                styles.statusButton,
                lead.status === 'New' && styles.activeStatusButton
              ]}
              onPress={() => handleUpdateStatus('New')}
            >
              <Text style={[
                styles.statusButtonText,
                lead.status === 'New' && styles.activeStatusButtonText
              ]}>New</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.statusButton,
                lead.status === 'Contacted' && styles.activeStatusButton
              ]}
              onPress={() => handleUpdateStatus('Contacted')}
            >
              <Text style={[
                styles.statusButtonText,
                lead.status === 'Contacted' && styles.activeStatusButtonText
              ]}>Contacted</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.statusButton,
                lead.status === 'Qualified' && styles.activeStatusButton
              ]}
              onPress={() => handleUpdateStatus('Qualified')}
            >
              <Text style={[
                styles.statusButtonText,
                lead.status === 'Qualified' && styles.activeStatusButtonText
              ]}>Qualified</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.statusButton,
                lead.status === 'Converted' && styles.activeStatusButton
              ]}
              onPress={() => handleUpdateStatus('Converted')}
            >
              <Text style={[
                styles.statusButtonText,
                lead.status === 'Converted' && styles.activeStatusButtonText
              ]}>Converted</Text>
            </TouchableOpacity>
          </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: colors.textDark,
    marginBottom: 20,
  },
  backToLeadsButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backToLeadsText: {
    color: colors.white,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: colors.textLight,
    marginRight: 8,
  },
  value: {
    fontSize: 16,
    color: colors.textDark,
  },
  notesSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  notesCard: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 16,
    shadowColor: colors.textLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  notesText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  actionsSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginHorizontal: 8,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  statusSection: {
    padding: 16,
    paddingBottom: 32,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  statusButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.white,
    marginHorizontal: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeStatusButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusButtonText: {
    color: colors.textDark,
    fontWeight: '500',
  },
  activeStatusButtonText: {
    color: colors.white,
  },
});
