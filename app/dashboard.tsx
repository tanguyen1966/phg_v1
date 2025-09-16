import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Pressable,
  Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, 
  Calendar, 
  MessageSquare, 
  Heart, 
  Activity, 
  Award, 
  TrendingUp,
  ArrowLeft,
  User,
  Newspaper,
  BarChart,
  MessageCircle,
  LineChart,
  CheckSquare,
  Dumbbell,
  LogOut,
  Mail,
  Phone,
  Clock,
  MapPin,
  X,
  Check,
  Mic
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/auth-store';
import { dashboardAPI, profileAPI } from '../services/api';
import Logo from '../components/Logo';
import BottomNavigation from '../components/BottomNavigation';
import { useCalendarStore } from '../store/calendar-store';
import { EventType } from '../types/calendar';
import DateTimePicker from '@react-native-community/datetimepicker';
import EventTypeIcon from '../components/EventTypeIcon';
import { useNavigation, useRoute } from '@react-navigation/native';

interface DashboardParams {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  usergroup: string;
  plan: string;
  planstatus: string;
  planstartdate: string;
  imagename: string;
  planname: string;
  subscription: string;
}

interface ProfileData {
  imageUrl: string;
  profileImage?: string;
}

interface Recommendation {
  id: string;
  name: string;
  profession: string;
  image: string;
  rating: number;
}

export default function DashboardScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user, isAuthenticated, logout } = useAuthStore();
  const params = route.params || {};
  const {
    username,
    firstName,
    lastName,
    email,
    usergroup,
    plan,
    planstatus,
    planstartdate,
    imagename,
    planname,
    subscription
  } = params;
  
  // Debug log to check params
  console.log("Dashboard Params:", {
    username,
    firstName,
    lastName,
    email,
    usergroup,
    plan,
    planstatus,
    planstartdate,
    imagename,
    planname,
    subscription
  });
  console.log("User info:", user);
  
  // State for API data
  const [stats, setStats] = useState({ sessions: 0, messages: 0, favorites: 0 });
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [progress, setProgress] = useState({ hasStarted: false });
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  
  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Event Modal state
  const [showEventModal, setShowEventModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form state
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState<EventType>('fitness');
  const [eventDate, setEventDate] = useState('');
  const [eventStartTime, setEventStartTime] = useState('');
  const [eventDuration, setEventDuration] = useState('60');
  const [eventAddress, setEventAddress] = useState('');
  const [eventCity, setEventCity] = useState('');
  const [eventState, setEventState] = useState('');
  const [eventCountry, setEventCountry] = useState('');
  const [eventTarget, setEventTarget] = useState('');
  const [eventNotes, setEventNotes] = useState('');
  
  // Time picker state
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timePickerDate, setTimePickerDate] = useState(new Date());
  
  // Date picker state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerDate, setDatePickerDate] = useState(new Date());

  const { addEvent } = useCalendarStore();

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

  const [isListening, setIsListening] = useState(false);
  
  // Fetch dashboard data
  const fetchDashboardData = async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    
    setError('');
    
    try {
      // Fetch all dashboard data in parallel
      const [recommendationsData, progressData, profile] = await Promise.all([
        dashboardAPI.getRecommendations(),
        dashboardAPI.getUserProgress(),
        profileAPI.getProfile()
      ]);
      
      const planname = plan;
      setRecommendations(recommendationsData);
      setProgress(progressData);
      setProfileData(profile);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
      console.error('Dashboard data error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };
  
  // Initial data fetch
  useEffect(() => {
    
    if (isAuthenticated && user) {
      console.log("Dashboard - User authenticated:", user);
      
      // Check if user is a professional based on usergroup
      const isProfessional = user?.usergroup && 
                            (user.usergroup.includes('Trainer') || 
                             user.usergroup.includes('Yoga') || 
                             user.usergroup.includes('Nutritionist'));
      
      console.log("Is professional:::::::::", isProfessional);
      
      if (isProfessional) {
        console.log("Professional trying to access member dashboard, redirecting to professional dashboard");
        navigation.navigate('ProfessionalDashboard');
        return;
      }
      console.log("Fetching dashboard data????????????????");
      fetchDashboardData();
      console.log("Fetching professional data***********");
      fetch('https://www.pophealthgenius.com/api/healthexpertgroupretrieve/?itemname=All Professions')
        .then(response => response.json())
        .then(data => {
          console.log("Professional data:", data);
          if (Array.isArray(data)) {
            const formattedRecommendations = data.map(expert => ({
              id: expert.id.toString(),
              name: `${expert.first_name} ${expert.last_name}`,
              profession: expert.profession,
              image: expert.imageUrl,
              rating: 5,
              specialization: expert.specialization,
              availability: expert.availability,
              rates: expert.rates,
              location: `${expert.city}, ${expert.state}`,
              languages: expert.languages,
              aboutme: expert.aboutme
            }));
            setRecommendations(formattedRecommendations);
          } else {
            console.error('Unexpected API response format:', data);
            setRecommendations([]);
          }
        })
        .catch(error => {
          console.error('Error fetching recommendations:', error);
          setRecommendations([]);
        });
    } else {
      console.log("Dashboard - User not authenticated, redirecting to login");
      navigation.navigate('Login');
    }

  }, [isAuthenticated, user]);
  
  const handleRefresh = () => {
    fetchDashboardData(true);
  };
  
  const handleFindProfessionals = () => {
    navigation.navigate('Tabs');
  };
  
  const handleViewProfile = () => {
    navigation.navigate('Profile');
  };
  
  const handleViewCalendar = () => {
    navigation.navigate('Calendar');
  };
  
  const handleViewHealthNews = () => {
    navigation.navigate('HealthNews');
  };
  
  const handleViewHealthAnalysis = () => {
    navigation.navigate('HealthAnalysis');
  };
  
  const handleViewHealthChat = () => {
    navigation.navigate('HealthChat', {
      username,
      firstName,
      lastName
    });
  };
  
  const handleViewHealthChecklist = () => {
    navigation.navigate('HealthChecklist', {
      username,
      firstName,
      lastName
    });
  };
  
  const handleViewHealthProgram = () => {
    navigation.navigate('HealthProgram');
  };
  const handleViewChats = () => {
    navigation.navigate('Chats', {
      username,
      firstName,
      lastName
    });

  };
  
  const handleStartChat = (professional) => {
    navigation.navigate('UserChat', {
      username: professional.name,
      longname: professional.name,
      recipientId: professional.id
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
            navigation.navigate('Tabs');
          },
          style: "destructive"
        }
      ]
    );
  };
  
  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const formatTimeForDisplay = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(false);
    if (selectedDate) {
      setTimePickerDate(selectedDate);
      setEventStartTime(formatTimeForDisplay(selectedDate));
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDatePickerDate(selectedDate);
      setEventDate(formatDate(selectedDate));
    }
  };

  const resetForm = () => {
    setEventTitle('');
    setEventType('fitness');
    setEventDate(formatDate(new Date()));
    setEventStartTime(formatTimeForDisplay(new Date()));
    setEventDuration('60');
    setEventAddress('');
    setEventCity('');
    setEventState('');
    setEventCountry('');
    setEventTarget('');
    setEventNotes('');
  };

  const validateForm = (): boolean => {
    if (!eventTitle.trim()) {
      Alert.alert('Error', 'Please enter an event title');
      return false;
    }
    if (!eventDate) {
      Alert.alert('Error', 'Please select a date');
      return false;
    }
    if (!eventStartTime) {
      Alert.alert('Error', 'Please select a start time');
      return false;
    }
    return true;
  };

  const handleSaveEvent = async () => {
    if (!validateForm()) return;
    
    setIsSaving(true);
    try {
      await addEvent({
        title: eventTitle,
        type: eventType,
        date: eventDate,
        startTime: eventStartTime,
        duration: parseInt(eventDuration),
        address: eventAddress,
        city: eventCity,
        state: eventState,
        country: eventCountry,
        targetIndividual: eventTarget,
        notes: eventNotes
      });
      
      setShowEventModal(false);
      resetForm();
      Alert.alert('Success', 'Event added successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to add event');
    } finally {
      setIsSaving(false);
    }
  };

  const handleScheduling = () => {
    resetForm();
    setShowEventModal(true);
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

  const handleVoiceCommand = () => {
    setIsListening(true);
    
    // Start listening for voice commands
    Alert.alert(
      "Voice Command",
      "What would you like to do?\n\n- Schedule\n- Chat\n- Email\n- Call",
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
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </SafeAreaView>
    );
  }
  
  // Get user's display name - use longname from API if available, otherwise use firstName/lastName
  const displayName = user.longname || (user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.username);
  console.log("displayName***********", displayName);
  console.log("error***********", error);
  // Get user's profile image - use imagename from API if available
  const profileImage = profileData && profileData.profileImage;
  console.log("profileImage*******", profileImage);
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#734f96', padding: 12 }}>
        <TouchableOpacity onPress={() => navigation.navigate('Tabs')}>
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Logo size="small" />
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
          <LogOut size={20} color={colors.white} />
        </TouchableOpacity>
      </View>
      <ScrollView 
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
          />
        }
      >
        
        
        <View style={styles.header}>
          {params.imagename ? (
            <>
              <View style={styles.welcomeContainer}>
                <Text style={styles.welcomeText}>Welcome Back</Text>
            <Text style={styles.userName}>{displayName}</Text>
                <Text style={styles.userPlan}>{plan || 'Free'} Plan</Text>
          
              </View>
          <TouchableOpacity 
            style={styles.avatarContainer}
            onPress={handleViewProfile}
          >
            {params.imagename ? (
              <Image 
                source={{ uri: params.imagename }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.noProfileImage}>
                <User size={30} color={colors.white} />
              </View>
            )}
          </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.welcomeContainer}>
                <Text style={styles.userName}>{user?.longname}</Text>
                <Text style={styles.userPlan}>{plan || 'Free'} Plan</Text>
             
          </View>
          <TouchableOpacity 
                style={styles.avatarContainer}
                onPress={() => {
                  navigation.navigate('Profile', {
                    username,
                    plan,
                    planstatus,
                    firstName,
                    lastName,
                    email,
                    usergroup,
                    planstartdate
                  });
                }}
              >
                <View style={styles.noProfileImage}>
                  <User size={30} color={colors.white} />
                </View>
          </TouchableOpacity>
            </>
          )}
        </View>
        
        {/* Replace Your Profile section with AI Personal Assistance */}
        <View style={styles.section}>
          <View style={styles.aiAssistanceContainer}>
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
                <Clock size={24} color={colors.primary} />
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
            <Text style={styles.sectionTitle}>Quick Access</Text>
          
          <View style={styles.menuGrid}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleFindProfessionals}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: colors.primaryLight }]}>
                <Search size={24} color={colors.primary} />
              </View>
              <Text style={styles.menuItemText}>Find Professionals</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleViewCalendar}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: colors.secondaryLight }]}>
                <Calendar size={24} color={colors.secondary} />
              </View>
              <Text style={styles.menuItemText}>Calendar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleViewHealthNews}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: '#E1BEE7' }]}>
                <Newspaper size={24} color="#8E24AA" />
              </View>
              <Text style={styles.menuItemText}>Health News</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleViewHealthAnalysis}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: '#BBDEFB' }]}>
                <LineChart size={24} color="#1976D2" />
              </View>
              <Text style={styles.menuItemText}>Health Data</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleViewHealthChat}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: '#E0F2F1' }]}>
                <MessageCircle size={24} color="#00897B" />
              </View>
              <Text style={styles.menuItemText}>Health Chat</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleViewHealthChecklist}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: '#FFF3E0' }]}>
                <CheckSquare size={24} color="#FF9800" />
              </View>
              <Text style={styles.menuItemText}>Health Checklist</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleViewHealthProgram}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: '#E8F5E9' }]}>
                <Dumbbell size={24} color="#2E7D32" />
              </View>
              <Text style={styles.menuItemText}>Health Program</Text>
            </TouchableOpacity>
            </View>
          </View>
        </View>
        
        <View style={styles.section}>
          <View style={styles.boxedSection}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
        
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <TrendingUp size={20} color={colors.primary} />
            <Text style={styles.progressTitle}>Fitness Journey</Text>
          </View>
          
          <View style={styles.progressContent}>
            <Text style={styles.progressText}>
              {progress.hasStarted 
                ? "You're making great progress on your fitness journey!"
                : "You haven't started tracking your fitness journey yet."}
            </Text>
            
            <TouchableOpacity 
              style={styles.progressButton}
              onPress={handleViewHealthProgram}
            >
              <Text style={styles.progressButtonText}>
                {progress.hasStarted ? "View Health Program" : "Start Health Program"}
              </Text>
            </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommended For You</Text>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.recommendationsContainer}
        >
          {recommendations.length > 0 ? (
            recommendations.map((item, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.recommendationCard}
                onPress={() => handleStartChat({
                  id: `user${index + 1}`,
                  name: item.name,
                  profession: item.profession
                })}
              >
                <Image 
                  source={{ uri: item.image }} 
                  style={styles.recommendationImage}
                />
                <View style={styles.recommendationContent}>
                  <Text style={styles.recommendationTitle}>{item.name}</Text>
                  <Text style={styles.recommendationSubtitle}>{item.profession}</Text>
                  <View style={styles.recommendationRating}>
                    <Award size={14} color="#FFD700" />
                    <Text style={styles.recommendationRatingText}>
                      {item.rating ? `${item.rating}★` : 'Top Rated'}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.chatWithButton}
                  onPress={() => handleStartChat({
                    id: `user${index + 1}`,
                    name: item.name,
                    profession: item.profession
                  })}
                >
                  <MessageSquare size={14} color={colors.white} />
                  <Text style={styles.chatWithButtonText}>Chat</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyRecommendations}>
              <Text style={styles.emptyText}>No recommendations available</Text>
            </View>
          )}
        </ScrollView>
        

      </ScrollView>
      
      <BottomNavigation />

      {/* Add Event Modal */}
      <Modal
        visible={showEventModal}
        animationType="slide"
        transparent={true}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
        <TouchableOpacity 
                onPress={() => setShowEventModal(false)}
                style={styles.modalCloseButton}
        >
                <X size={24} color={colors.textDark} />
        </TouchableOpacity>
              <Text style={styles.modalTitle}>Add Event</Text>
              <TouchableOpacity 
                onPress={handleSaveEvent}
                style={styles.modalSaveButton}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Check size={24} color={colors.primary} />
                )}
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <TextInput
                style={styles.input}
                placeholder="Event Title"
                value={eventTitle}
                onChangeText={setEventTitle}
              />

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Event Type</Text>
                <View style={styles.eventTypeContainer}>
                  {['fitness', 'nutrition', 'wellness', 'medical'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.eventTypeButton,
                        eventType === type && styles.eventTypeButtonActive
                      ]}
                      onPress={() => setEventType(type as EventType)}
                    >
                      <EventTypeIcon type={type as EventType} size={24} />
                      <Text style={[
                        styles.eventTypeText,
                        eventType === type && styles.eventTypeTextActive
                      ]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date & Time</Text>
                <TouchableOpacity
                  style={styles.dateTimeButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Calendar size={20} color={colors.textLight} />
                  <Text style={styles.dateTimeText}>{eventDate || 'Select Date'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.dateTimeButton}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Clock size={20} color={colors.textLight} />
                  <Text style={styles.dateTimeText}>{eventStartTime || 'Select Time'}</Text>
                </TouchableOpacity>

                <TextInput
                  style={styles.input}
                  placeholder="Duration (minutes)"
                  value={eventDuration}
                  onChangeText={setEventDuration}
                  keyboardType="number-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Location</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Address"
                  value={eventAddress}
                  onChangeText={setEventAddress}
                />
                <TextInput
                  style={styles.input}
                  placeholder="City"
                  value={eventCity}
                  onChangeText={setEventCity}
                />
                <TextInput
                  style={styles.input}
                  placeholder="State"
                  value={eventState}
                  onChangeText={setEventState}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Country"
                  value={eventCountry}
                  onChangeText={setEventCountry}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Additional Details</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Target Individual/Group"
                  value={eventTarget}
                  onChangeText={setEventTarget}
                />
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Notes"
                  value={eventNotes}
                  onChangeText={setEventNotes}
                  multiline
                  numberOfLines={4}
                />
              </View>
      </ScrollView>
          </View>
        </KeyboardAvoidingView>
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

      {showDatePicker && (
        <DateTimePicker
          value={datePickerDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={timePickerDate}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}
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
    marginTop: 16,
    fontSize: 16,
    color: colors.textLight,
  },
  content: {
    padding: 16,
    paddingBottom: 80, // Add padding for bottom navigation
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  errorText: {
    color: colors.error,
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 4,
  },
  userPlan: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  retryButtonText: {
    color: colors.white,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeContainer: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 16,
    color: colors.textLight,
  },
  planText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  avatarContainer: {
    marginLeft: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  noProfileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  aiAssistanceContainer: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
  menuContainer: {
    marginBottom: 24,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  menuItem: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
    textAlign: 'center',
  },
  sectionHeader: {
    marginBottom: 16,
  },
  progressCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    marginTop: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginLeft: 8,
  },
  progressContent: {
    padding: 16,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 16,
  },
  progressButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  progressButtonText: {
    color: colors.white,
    fontWeight: '500',
  },
  recommendationsContainer: {
    paddingRight: 16,
    minHeight: 180,
    paddingBottom: 16,
  },
  recommendationCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    width: 160,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  recommendationImage: {
    width: '100%',
    height: 100,
  },
  recommendationContent: {
    padding: 12,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 2,
  },
  recommendationSubtitle: {
    fontSize: 12,
    color: colors.primary,
    marginBottom: 6,
  },
  recommendationRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recommendationRatingText: {
    fontSize: 12,
    color: colors.textLight,
    marginLeft: 4,
  },
  emptyRecommendations: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 40,
  },
  emptyText: {
    color: colors.textLight,
    fontSize: 14,
  },
  signOutButton: {
    marginRight: 16,
  },
  signOutButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 8,
    marginBottom: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  signOutText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: colors.error,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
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
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  modalCloseButton: {
    padding: 8,
  },
  modalSaveButton: {
    padding: 8,
  },
  modalForm: {
    padding: 16,
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 8,
  },
  eventTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  eventTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eventTypeButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  eventTypeText: {
    marginLeft: 8,
    color: colors.textDark,
  },
  eventTypeTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  dateTimeText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.textDark,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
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
  chatWithButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chatWithButtonText: {
    color: colors.white,
    fontWeight: '500',
    fontSize: 12,
  },
});
