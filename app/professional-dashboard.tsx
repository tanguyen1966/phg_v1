import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert, Platform, Modal, TextInput,Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Calendar, Users, ArrowRight, MessageSquare, Bell, BarChart3, UserRound, LogOut, ArrowLeft, Mic, Mail, Phone, X, Newspaper, MessageCircle, User } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/auth-store';
import { dashboardAPI, profileAPI } from '../services/api';
import Logo from '../components/Logo';
import LinearGradient from 'react-native-linear-gradient';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

interface ProfessionalDashboardParams {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  usergroup: string;
  plan: string;
  planstatus: string;
  planstartdate: string;
}

type RootStackParamList = {
  Main: undefined;
  Login: undefined;
  Dashboard: undefined;
  Calendar: undefined;
  HealthNews: undefined;
  HealthChat: undefined;
  HealthAnalysis: undefined;
  HealthProgram: undefined;
  ProfessionalDashboard: undefined;
  LeadsDashboard: undefined;
  Profile: { username: string; plan: string; planstatus: string; firstName: string; lastName: string; email: string; usergroup: string; planstartdate: string; };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ProfessionalDashboardScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<{ sessions: number; messages: number; favorites: number; } | null>(null);
  const [recommendations, setRecommendations] = useState<Array<{ id: string; name: string; profession: string; image: string; rating: number; }>>([]);
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const params: ProfessionalDashboardParams = {
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    usergroup: '',
    plan: '',
    planstatus: '',
    planstartdate: '',
  };
  
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(new Date());
  const [eventStartTime, setEventStartTime] = useState(new Date());
  const [eventEndTime, setEventEndTime] = useState(new Date());
  const [eventType, setEventType] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [showCallModal, setShowCallModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock contacts - replace with actual contacts data
  const contacts = [
    { id: '1', name: 'Dr. Sarah Johnson', phone: '+1234567890', type: 'Doctor' },
    { id: '2', name: 'Coach Mike Peters', phone: '+1234567891', type: 'Trainer' },
    { id: '3', name: 'Nutritionist Amy Lee', phone: '+1234567892', type: 'Nutritionist' },
  ];

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  useEffect(() => {
    console.log("Professional Dashboard - User:", user);
    
    // Check if user is a professional based on usergroup
    const isProfessional = user?.usergroup && 
                          (user.usergroup.includes('Trainer') || 
                           user.usergroup.includes('Yoga') || 
                           user.usergroup.includes('Nutritionist'));
    
    if (!isProfessional) {
      console.log("Non-professional trying to access professional dashboard, redirecting to member dashboard");
      navigation.navigate('Main');
      return;
    }
    
    fetchDashboardData();
  }, []);
  
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsData, recommendationsData, profile] = await Promise.all([
        dashboardAPI.getUserStats(),
        dashboardAPI.getRecommendations(),
        profileAPI.getProfile()
      ]);
      
      setStats(statsData);
      setRecommendations(recommendationsData);
      setProfileData(profile);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const navigateToLeadsDashboard = () => {
    navigation.navigate('LeadsDashboard');
  };
  
  const navigateToProfile = () => {
    navigation.navigate('Profile', {
      username: params.username,
      plan: params.plan,
      planstatus: params.planstatus,
      firstName: params.firstName,
      lastName: params.lastName,
      email: params.email,
      usergroup: params.usergroup,
      planstartdate: params.planstartdate
    });
  };
  
  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Sign Out",
          onPress: () => {
            logout();
            navigation.navigate('Main');
          },
          style: "destructive"
        }
      ]
    );
  };
  
  const handleVoiceCommand = () => {
    setIsListening(true);
    
    // Start listening for voice commands
    Alert.alert(
      "Voice Command",
      "What would you like to do?\n\n- Schedule\n- Chat\n- Email\n- Call\n- Leads",
      [
        {
          text: "Cancel",
          onPress: () => setIsListening(false),
          style: "cancel"
        }
      ]
    );

    // Simulate voice recognition (in a real app, you'd use a speech recognition library)
    setTimeout(() => {
      setIsListening(false);
    }, 5000);
  };

  const handleAIEmail = () => {
    Alert.alert(
      "Choose Email App",
      "Select which email app you'd like to use",
      [
        {
          text: "Apple Mail",
          onPress: () => {
            Linking.openURL('mailto:');
          }
        },
        {
          text: "Outlook",
          onPress: () => {
            Linking.openURL('ms-outlook://');
          }
        },
        {
          text: "Gmail",
          onPress: () => {
            Linking.openURL('googlegmail://');
          }
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };

  const handleAICall = () => {
    Alert.prompt(
      "Enter Phone Number",
      "Please enter the phone number you want to call:",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Call",
          onPress: (phoneNumber) => {
            if (phoneNumber) {
              Linking.openURL(`tel://${phoneNumber}`);
            }
          }
        }
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  const handleAIChats = () => {
    Alert.alert(
      "Choose Messaging App",
      "Select which messaging app you'd like to use",
      [
        {
          text: "iMessage",
          onPress: () => {
            Linking.openURL('sms:');
          }
        },
        {
          text: "WhatsApp",
          onPress: () => {
            Linking.openURL('whatsapp://send');
          }
        },
        {
          text: "Facebook Messenger",
          onPress: () => {
            Linking.openURL('fb-messenger://');
          }
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };


  const handlePlaceCall = (contact) => {
    // Here you would implement the actual phone call functionality
    // For now, we'll just show an alert
    Alert.alert(
      'Placing Call',
      `Calling ${contact.name} at ${contact.phone}`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        }
      ]
    );
    setShowCallModal(false);
  };
  
  // Get user's display name - use longname from API if available, otherwise use firstName/lastName
  const displayName = user?.longname || (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.username || 'Professional');
  
  // Get user's profile image - use imagename from API if available
  const profileImage = user?.imagename;
  
  const handleScheduling = () => {
    resetForm();
    setShowEventModal(true);
  };

  const resetForm = () => {
    setEventTitle('');
    setEventDate(new Date());
    setEventStartTime(new Date());
    setEventEndTime(new Date());
    setEventType('');
  };

  const handleSaveEvent = async () => {
    if (!eventTitle || !eventType) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    try {
      // TODO: Implement event saving logic
      Alert.alert('Success', 'Event has been scheduled');
      setShowEventModal(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'Failed to save event');
    } finally {
      setIsSaving(false);
    }
  };
  
  const renderContactItem = (contact: { id: string; name: string; profession: string; image: string; rating: number; }) => {
    // ... existing code ...
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome Back,</Text>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.planName}>{user?.planname || user?.subscription || 'Free Plan'}</Text>
          </View>
          <TouchableOpacity onPress={navigateToProfile}>
                {profileImage ? (
                  <Image 
                    source={{ uri: profileImage }} 
                    style={styles.profileImage}
                  />
                ) : (
              <View style={styles.profileImagePlaceholder}>
                <UserRound size={30} color={colors.white} />
                  </View>
                )}
              </TouchableOpacity>
            </View>
            
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            <View style={styles.section}>
              <View style={styles.boxedSection}>
                <Text style={styles.sectionTitle}>Activity Overview</Text>
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <View style={styles.statIconContainer}>
                  <Calendar size={20} color={colors.white} />
                </View>
                <Text style={styles.statValue}>{stats?.sessions || 0}</Text>
                <Text style={styles.statLabel}>Sessions</Text>
              </View>
              
              <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: colors.secondary }]}>
                  <MessageSquare size={20} color={colors.white} />
                </View>
                <Text style={styles.statValue}>{stats?.messages || 0}</Text>
                <Text style={styles.statLabel}>Messages</Text>
              </View>
              
              <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: colors.primary }]}>
                  <Users size={20} color={colors.white} />
                </View>
                <Text style={styles.statValue}>{stats?.favorites || 0}</Text>
                <Text style={styles.statLabel}>Clients</Text>
                  </View>
                </View>
              </View>
            </View>
            
            <View style={styles.section}>
              <View style={styles.boxedSection}>
                <View style={styles.aiHeaderContainer}>
                  <Text style={styles.sectionTitle}>AI Personal Assistance</Text>
                  <TouchableOpacity
                    style={[
                      styles.voiceButton,
                      isListening && styles.voiceButtonActive
                    ]}
                    onPress={handleVoiceCommand}
                  >
                    <Mic 
                      size={20} 
                      color={isListening ? colors.primary : colors.textLight}
                    />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.aiButtonsContainer}>
                  <TouchableOpacity 
                    style={styles.aiButton}
                    onPress={handleScheduling}
                  >
                    <Calendar size={24} color={colors.primary} />
                    <Text style={styles.aiButtonText}>Scheduling</Text>
                    <Text style={styles.aiButtonCommand}>"schedule"</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.aiButton}
                    onPress={handleAIChats}
                  >
                    <MessageSquare size={24} color={colors.primary} />
                    <Text style={styles.aiButtonText}>Chat</Text>
                    <Text style={styles.aiButtonCommand}>"chat"</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.aiButton}
                    onPress={handleAIEmail}
                  >
                    <Mail size={24} color={colors.primary} />
                    <Text style={styles.aiButtonText}>Email</Text>
                    <Text style={styles.aiButtonCommand}>"email"</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.aiButton}
                    onPress={handleAICall}
                  >
                    <Phone size={24} color={colors.primary} />
                    <Text style={styles.aiButtonText}>Call</Text>
                    <Text style={styles.aiButtonCommand}>"call"</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            
            <View style={styles.section}>
              <View style={styles.boxedSection}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
              <View style={styles.actionsContainer}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => navigation.navigate('Calendar')}
                >
                    <View style={[styles.actionIconContainer, { backgroundColor: colors.primaryLight }]}>
                      <Calendar size={24} color={colors.primary} />
                  </View>
                  <Text style={styles.actionText}>Calendar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.actionButton}
                    onPress={() => navigation.navigate('HealthNews')}
                >
                    <View style={[styles.actionIconContainer, { backgroundColor: colors.secondaryLight }]}>
                      <Newspaper size={24} color={colors.secondary} />
                  </View>
                    <Text style={styles.actionText}>Health News</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.actionButton}
                    onPress={() => navigation.navigate('HealthChat')}
                >
                    <View style={[styles.actionIconContainer, { backgroundColor: colors.primaryLight }]}>
                      <MessageCircle size={24} color={colors.primary} />
                  </View>
                    <Text style={styles.actionText}>Health Chat</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.actionButton}
                    onPress={navigateToLeadsDashboard}
                >
                    <View style={[styles.actionIconContainer, { backgroundColor: colors.primaryLight }]}>
                      <BarChart3 size={24} color={colors.primary} />
                  </View>
                    <Text style={styles.actionText}>Leads</Text>
                </TouchableOpacity>
                </View>
              </View>
            </View>
            
            <View style={styles.section}>
              <View style={styles.boxedSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Clients</Text>
                <TouchableOpacity>
                  <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
              </View>
              
              {recommendations.length > 0 ? (
                recommendations.map((item, index) => (
                  <TouchableOpacity 
                    key={item.id}
                    style={styles.recommendationCard}
                    onPress={() => navigation.navigate('ProfessionalDetails', { id: item.id })}
                  >
                    <Image 
                      source={{ uri: item.image }} 
                      style={styles.recommendationImage}
                    />
                    <View style={styles.recommendationInfo}>
                      <Text style={styles.recommendationName}>{item.name}</Text>
                      <Text style={styles.recommendationProfession}>{item.profession}</Text>
                    </View>
                    <ArrowRight size={20} color={colors.primary} />
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>No clients yet</Text>
                </View>
              )}
              </View>
            </View>
            
            <View style={styles.profileSection}>
              <Text style={styles.sectionTitle}>Your Profile</Text>
              <TouchableOpacity 
                style={styles.profileCard}
                onPress={navigateToProfile}
              >
                <View style={styles.profileCardContent}>
                  <View style={styles.profileIconContainer}>
                    <UserRound size={32} color={colors.white} />
                  </View>
                  <View style={styles.profileCardText}>
                    <Text style={styles.profileCardTitle}>Manage Your Profile</Text>
                    <Text style={styles.profileCardDescription}>
                      View and update your professional information, certifications, and expertise
                    </Text>
                  </View>
                </View>
                <ArrowRight size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              onPress={navigateToLeadsDashboard}
              style={styles.leadsButton}
            >
              <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.leadsButtonGradient}>
                <Text style={styles.leadsButtonText}>View Leads Dashboard</Text>
                <ArrowRight size={20} color={colors.white} />
              </LinearGradient>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      <Modal
        visible={showEventModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
            <TouchableOpacity 
                onPress={() => setShowEventModal(false)}
                style={styles.modalCloseButton}
            >
                <X size={24} color={colors.textDark} />
            </TouchableOpacity>
              <Text style={styles.modalTitle}>Add Event</Text>
              <View style={{ width: 40 }} /> {/* Spacer for alignment */}
            </View>

            <View style={styles.modalForm}>
              <TextInput
                style={styles.input}
                placeholder="Event Title"
                value={eventTitle}
                onChangeText={setEventTitle}
              />

              <TouchableOpacity 
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={eventDate ? styles.inputText : styles.placeholderText}>
                  {eventDate ? eventDate.toLocaleDateString() : 'Select Date'}
                </Text>
              </TouchableOpacity>

              <View style={styles.timeContainer}>
                <TouchableOpacity 
                  style={[styles.input, styles.timeInput]}
                  onPress={() => setShowStartTimePicker(true)}
                >
                  <Text style={eventStartTime ? styles.inputText : styles.placeholderText}>
                    {eventStartTime ? eventStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Start Time'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.input, styles.timeInput]}
                  onPress={() => setShowEndTimePicker(true)}
                >
                  <Text style={eventEndTime ? styles.inputText : styles.placeholderText}>
                    {eventEndTime ? eventEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'End Time'}
                  </Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Event Type"
                value={eventType}
                onChangeText={setEventType}
              />

              <TouchableOpacity 
                style={[
                  styles.saveButton,
                  (!eventTitle || !eventType) && styles.saveButtonDisabled
                ]}
                onPress={handleSaveEvent}
                disabled={!eventTitle || !eventType || isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.saveButtonText}>Save Event</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Call Modal */}
      <Modal
        visible={showCallModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                onPress={() => setShowCallModal(false)}
                style={styles.modalCloseButton}
              >
                <X size={24} color={colors.textDark} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Place a Call</Text>
              <View style={{ width: 40 }} /> {/* Spacer for alignment */}
            </View>

            <View style={styles.modalForm}>
              <TextInput
                style={styles.input}
                placeholder="Search contacts..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
              />

              <ScrollView style={styles.contactsList}>
                {filteredContacts.map((contact) => (
                  <TouchableOpacity
                    key={contact.id}
                    style={styles.contactItem}
                    onPress={() => handlePlaceCall(contact)}
                  >
                    <View style={styles.contactInfo}>
                      <View style={styles.contactAvatar}>
                        <User size={24} color={colors.white} />
                      </View>
                      <View>
                        <Text style={styles.contactName}>{contact.name}</Text>
                        <Text style={styles.contactType}>{contact.type}</Text>
                      </View>
                    </View>
                    <Phone size={20} color={colors.primary} />
                  </TouchableOpacity>
                ))}
      </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: colors.background,
  },
  greeting: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 4,
  },
  planName: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  profileImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  boxedSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '31%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 4,
  },
  aiHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  voiceButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  voiceButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  aiButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  aiButton: {
    width: '48%',
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  aiButtonText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
    textAlign: 'center',
  },
  aiButtonCommand: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textLight,
    fontStyle: 'italic',
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: colors.textLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  recommendationImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  recommendationInfo: {
    flex: 1,
    marginLeft: 16,
  },
  recommendationName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textDark,
  },
  recommendationProfession: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: 4,
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textLight,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: colors.textLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  profileCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  profileCardText: {
    flex: 1,
  },
  profileCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 4,
  },
  profileCardDescription: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
  leadsButton: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  leadsButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  leadsButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  signOutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  profileSection: {
    marginBottom: 24,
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
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalCloseButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  modalForm: {
    gap: 16,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
  },
  timeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  inputText: {
    color: colors.textDark,
    fontSize: 16,
  },
  placeholderText: {
    color: colors.textLight,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    backgroundColor: colors.border,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 12,
  },
  actionButton: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 8,
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
    textAlign: 'center',
  },
  contactsList: {
    maxHeight: 400,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 4,
  },
  contactType: {
    fontSize: 14,
    color: colors.textLight,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textDark,
  },
});
