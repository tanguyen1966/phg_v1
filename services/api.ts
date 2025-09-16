import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserType, SubscriptionType } from '../store/auth-store';
import { professionals } from '../mocks/professionals';
import { CalendarEvent } from '../types/calendar';
import { NewsArticle } from '../types/news';
import { healthNews } from '../mocks/health-news';
import { Lead, HealthChecklistItem, PhysicalAttributes, HealthPlan, WeeklyProgram, WeeklyProgramDay, WeeklyProgramEntry } from '../types/index';
import { parseISO } from 'date-fns';

// Base API URL - replace with your Django backend URL when deployed
const API_BASE_URL = 'https://www.pophealthgenius.com/api';
const DJANGO_BASE_URL = 'https://www.pophealthgenius.com';

// Helper to get the auth token
const getToken = async () => {
  try {
    return await AsyncStorage.getItem('auth_token');
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

// Helper to set the auth token
const setToken = async (token: string) => {
  try {
    await AsyncStorage.setItem('auth_token', token);
  } catch (error) {
    console.error('Error setting token:', error);
  }
};

// Helper to clear the auth token (for logout)
const clearToken = async () => {
  try {
    await AsyncStorage.removeItem('auth_token');
  } catch (error) {
    console.error('Error clearing token:', error);
  }
};

// Helper to get the current username from auth store
const getCurrentUsername = async (): Promise<string | null> => {
  try {
    const userJson = await AsyncStorage.getItem('fitness-auth-storage');
    if (!userJson) {
      return null;
    }
    
    const userData = JSON.parse(userJson);
    return userData?.state?.user?.username || null;
  } catch (error) {
    console.error('Error getting username:', error);
    return null;
  }
};

// Generic API request function with authentication
const apiRequest = async (
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  data?: any,
  requiresAuth: boolean = true
) => {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (requiresAuth) {
      const token = await getToken();
      if (!token) {
        throw new Error('Authentication required');
      }
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Handle different response status codes
    if (response.status === 401) {
      // Unauthorized - clear token and throw error
      await clearToken();
      throw new Error('Authentication failed');
    }
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};

// Auth API functions
export const authAPI = {
  // Login user
  login: async (username: string, password: string) => {
    try {
      // Direct API call to Django
      const response = await fetch(`${API_BASE_URL}/loginview/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          username,
          password
        }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.token) {
        await setToken(data.token);
        
        // Determine user type based on usergroup
        let userType: UserType = 'Member';
        
        if (data.usergroup) {
          if (data.usergroup.includes('trainer')) {
            userType = 'Personal Trainer';
          } else if (data.usergroup.includes('yoga')) {
            userType = 'Yoga Instructor';
          } else if (data.usergroup.includes('nutritionist')) {
            userType = 'Nutritionist';
          }
        }
        
        // Create user object from API response
        const user: User = {
          username: data.username,
          longname: data.longname,
          email: data.email,
          usergroup: data.usergroup,
          imagename: data.imagename,
          planname: data.planname,
          planstatus: data.planstatus,
          planstartdate: data.planstartdate,
          token: data.token,
          userType: userType,
          subscription: data.planname || 'Free'
        };
        
        return user;
      }
      
      throw new Error(data.message || 'Invalid credentials');
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  },
  
  // Register new user
  register: async (userData: {
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    userType: UserType;
  }) => {
    try {
      // Django API integration
      // const response = await apiRequest('/auth/register/', 'POST', userData, false);
      // await setToken(response.token);
      // return response.user;
      
      // For now, log and return mock data
      console.log('API: Register attempt with', userData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock successful registration
      const mockUser = {
        id: Math.random().toString(36).substring(2, 9),
        username: userData.username,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        userType: userData.userType,
        subscription: 'Free' as SubscriptionType,
        createdAt: new Date().toISOString()
      };
      
      const mockToken = 'mock-jwt-token-' + Math.random().toString(36).substring(2);
      await setToken(mockToken);
      
      return mockUser;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  },
  
  // Update subscription
  updateSubscription: async (subscriptionPlan: SubscriptionType) => {
    try {
      // Django API integration
      // return await apiRequest('/auth/subscription/', 'PUT', { subscription: subscriptionPlan });
      
      // For now, log and return mock data
      console.log('API: Update subscription to', subscriptionPlan);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      return { success: true, subscription: subscriptionPlan };
    } catch (error) {
      console.error('Subscription update failed:', error);
      throw error;
    }
  },
  
  // Logout
  logout: async () => {
    try {
      // Django API integration
      // await apiRequest('/auth/logout/', 'POST');
      
      console.log('API: Logout attempt');
      
      // Clear token regardless of API call
      await clearToken();
      return true;
    } catch (error) {
      console.error('Logout failed:', error);
      // Still clear token even if API call fails
      await clearToken();
      throw error;
    }
  },
  
  // Verify token (for session persistence)
  verifyToken: async () => {
    try {
      // Django API integration
      // return await apiRequest('/auth/verify-token/');
      
      const token = await getToken();
      console.log('API: Verify token', token ? 'exists' : 'missing');
      
      if (!token) return null;
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Mock successful verification
      return {
        id: '1',
        username: 'demo',
        firstName: 'Demo',
        lastName: 'User',
        email: 'demo@example.com',
        userType: 'Member' as UserType,
        subscription: 'Free' as SubscriptionType,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Token verification failed:', error);
      await clearToken();
      return null;
    }
  },
  
  // Biometric authentication APIs
  
  // Check biometric status
  getBiometricStatus: async (username: string) => {
    console.log('API: getBiometricStatus: Checking biometric status for', username);
    try {
      const token = await getToken();
      console.log('API: getBiometricStatus: Token:', token);
      
      // If no token exists, return a specific status
      if (!token) {
        return {
          isEnabled: false,
          deviceId: null,
          needsToken: true,
          message: 'Please log in to enable biometric authentication'
        };
      }
      
      const response = await fetch(`${API_BASE_URL}/biometric/status/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`, // Changed from Bearer to Token
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API error: ${response.status}`);
      }
      
      const data = await response.json();
      return {
        isEnabled: data.is_enabled || false,
        deviceId: data.device_id || null,
        needsToken: false,
        message: null
      };
    } catch (error) {
      console.error('getBiometricStatus: Failed to check biometric status:', error);
      return {
        isEnabled: false,
        deviceId: null,
        needsToken: false,
        message: 'Failed to check biometric status'
      };
    }
  },
  
  // Enable biometric authentication
  enableBiometric: async (username: string, deviceId: string) => {
    try {
      console.log('API: enableBiometric: Attempting to enable biometric for', username, 'on device', deviceId);
      
      // First try to get the token from auth storage
      const userJson = await AsyncStorage.getItem('fitness-auth-storage');
      let token = null;
      
      if (userJson) {
        const userData = JSON.parse(userJson);
        token = userData?.state?.user?.token;
        console.log('API: enableBiometric: Found token in auth storage:', token);
        
        // If we found a token in auth storage, make sure it's also set in auth_token
        if (token) {
          await setToken(token);
        }
      }
      
      // If no token in auth storage, try getting it from auth_token
      if (!token) {
        token = await getToken();
        console.log('API: enableBiometric: Token from auth_token:', token);
      }

      // If still no token, we need to authenticate
      if (!token) {
        console.log('API: enableBiometric: No token found, attempting to authenticate');
        throw new Error('Please log in to enable biometric authentication');
      }
      
      console.log('API: enableBiometric: Proceeding with token:', token);
      
      const response = await fetch(`${API_BASE_URL}/biometric/enable/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}` // Changed from Bearer to Token
        },
        body: JSON.stringify({
          username: username,
          device_id: deviceId,
          enabled: true
        }),
      });
      
      console.log('API: enableBiometric: Response status:', response.status);
      console.log('API: enableBiometric: Response status text:', response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API: enableBiometric: Error response:', errorData);
        throw new Error(errorData.message || errorData.detail || `API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API: enableBiometric: Success response:', data);
      
      return {
        success: true,
        message: data.message || 'Biometric authentication enabled successfully',
      };
    } catch (error) {
      console.error('Failed to enable biometric:', error);
      throw error;
    }
  },
  
  // Login with biometric
  loginWithBiometric: async (username: string, deviceId: string) => {
    try {
      console.log('API: Attempting biometric login for', username, 'on device', deviceId);
      
      // Make the biometric login request without requiring a token
      const response = await fetch(`${API_BASE_URL}/biometric/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          device_id: deviceId,
        }),
      });
      
      console.log('API: Biometric login response status:', response.status);
      
      const data = await response.json();
      console.log('API: Biometric login response:', data);
      
      if (response.ok && data.token) {
        await setToken(data.token);
        
        // Determine user type based on usergroup
        let userType: UserType = 'Member';
        
        if (data.usergroup) {
          if (data.usergroup.toLowerCase().includes('trainer')) {
            userType = 'Personal Trainer';
          } else if (data.usergroup.toLowerCase().includes('yoga')) {
            userType = 'Yoga Instructor';
          } else if (data.usergroup.toLowerCase().includes('nutritionist')) {
            userType = 'Nutritionist';
          }
        }
        
        // Create user object from API response
        const user: User = {
          username: data.username,
          longname: data.longname,
          email: data.email,
          usergroup: data.usergroup,
          imagename: data.imagename,
          planname: data.planname,
          planstatus: data.planstatus,
          planstartdate: data.planstartdate,
          token: data.token,
          userType: userType,
          subscription: data.planname || 'Free'
        };
        
        return user;
      }
      
      throw new Error(data.message || data.detail || 'Biometric authentication failed');
    } catch (error) {
      console.error('Biometric login failed:', error);
      throw error;
    }
  },
  
  // Disable biometric authentication
  disableBiometric: async (username: string) => {
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Authentication required');
      }
      
      console.log('API: Disabling biometric for', username);
      
      const response = await fetch(`${API_BASE_URL}/biometric/enable/`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`, // Changed from Bearer to Token
        },
        body: JSON.stringify({
          username,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API error: ${response.status}`);
      }
      
      return {
        success: true,
        message: 'Biometric authentication disabled successfully',
      };
    } catch (error) {
      console.error('Failed to disable biometric:', error);
      throw error;
    }
  }
};

// Dashboard API functions
export const dashboardAPI = {
  // Get user stats
  getUserStats: async () => {
    try {
      // Django API integration
      // return await apiRequest('/dashboard/stats/');
      
      console.log('API: Fetching user stats');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock stats data
      return {
        sessions: Math.floor(Math.random() * 10),
        messages: Math.floor(Math.random() * 20),
        favorites: Math.floor(Math.random() * 5)
      };
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
      throw error;
    }
  },
  
  // Get recommended professionals
  getRecommendations: async () => {
    try {
      // Django API integration
      // return await apiRequest('/dashboard/recommendations/');
      
      console.log('API: Fetching recommendations');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 700));
      
      // Mock recommendations data
      return [
        {
          id: '1',
          name: 'Sarah Johnson',
          profession: 'Personal Trainer',
          image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
          rating: 4.9
        },
        {
          id: '3',
          name: 'Priya Patel',
          profession: 'Yoga Instructor',
          image: 'https://images.unsplash.com/photo-1566501206188-5dd0cf160a0e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
          rating: 4.8
        },
        {
          id: '2',
          name: 'Michael Chen',
          profession: 'Nutritionist',
          image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
          rating: 4.7
        }
      ];
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
      throw error;
    }
  },
  
  // Get user progress
  getUserProgress: async () => {
    try {
      // Django API integration
      // return await apiRequest('/dashboard/progress/');
      
      console.log('API: Fetching user progress');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Mock progress data
      return {
        hasStarted: false,
        lastActivity: null,
        streakDays: 0,
        goals: []
      };
    } catch (error) {
      console.error('Failed to fetch user progress:', error);
      throw error;
    }
  }
};

// Search API functions
export const searchAPI = {
  // Search professionals
  searchProfessionals: async (params: {
    profession?: string;
    location?: string;
    locationType?: string;
  }) => {
    try {
      // Django API integration
      // return await apiRequest(`/search/professionals/?${new URLSearchParams(params).toString()}`);
      
      console.log('API: Searching professionals with params', params);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Import mock data
      const { professionals } = require('../mocks/professionals');
      
      // Filter based on params
      let results = [...professionals];
      
      if (params.profession) {
        results = results.filter(pro => 
          pro.profession.toLowerCase() === params.profession?.toLowerCase()
        );
      }
      
      if (params.location) {
        if (params.locationType === 'cityState') {
          const locationParts = params.location.toLowerCase().split(',').map(part => part.trim());
          
          results = results.filter(pro => {
            const cityMatch = locationParts.some(part => 
              pro.city.toLowerCase().includes(part));
            const stateMatch = locationParts.some(part => 
              pro.state.toLowerCase().includes(part));
            
            return cityMatch || stateMatch;
          });
        } else {
          // Filter by zipcode
          results = results.filter(pro => 
            pro.zipcode.includes(params.location || ''));
        }
      }
      
      return results;
    } catch (error) {
      console.error('Search failed:', error);
      throw error;
    }
  },
  
  // Get professional details
  getProfessionalDetails: async (id: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/professionals/${id}/`);
      
      console.log('API: Fetching professional details for ID', id);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Import mock data and find the professional
      const { professionals } = require('../mocks/professionals');
      const professional = professionals.find(p => p.id === id);
      
      if (!professional) {
        throw new Error('Professional not found');
      }
      
      return professional;
    } catch (error) {
      console.error('Failed to fetch professional details:', error);
      throw error;
    }
  }
};

// Profile API functions
export const profileAPI = {
  // Get user profile
  getProfile: async () => {
    try {
      // Get the current user from auth store
      const userJson = await AsyncStorage.getItem('fitness-auth-storage');
      if (!userJson) {
        throw new Error('User not authenticated');
      }
      
      const userData = JSON.parse(userJson);
      const username = userData?.state?.user?.username;
      
      if (!username) {
        throw new Error('Username not found');
      }
      
      console.log('API: Fetching profile for username:', username);
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/personalprofileretrieve/?username=${encodeURIComponent(username)}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Profile data received:', data);
      
      // Return the profile data
      return data;
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      throw error;
    }
  },
  
  // Update user profile
  updateProfile: async (profileData: any) => {
    try {
      // Django API integration
      // return await apiRequest('/profile/', 'PUT', profileData);
      
      console.log('API: Updating user profile', profileData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Store profile data locally (for demo purposes)
      await AsyncStorage.setItem('user_profile', JSON.stringify(profileData));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  },
  
  // Upload profile image
  uploadProfileImage: async (imageUri: string) => {
    try {
      // Django API integration using FormData
      // const formData = new FormData();
      // formData.append('image', {
      //   uri: imageUri,
      //   type: 'image/jpeg',
      //   name: 'profile.jpg',
      // });
      // 
      // const response = await fetch(`${API_BASE_URL}/profile/image/`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'multipart/form-data',
      //     'Authorization': `Bearer ${await getToken()}`,
      //   },
      //   body: formData,
      // });
      // 
      // if (!response.ok) {
      //   throw new Error('Failed to upload image');
      // }
      // 
      // return await response.json();
      
      console.log('API: Uploading profile image', imageUri);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For demo purposes, just return the same URI
      return { imageUrl: imageUri };
    } catch (error) {
      console.error('Failed to upload image:', error);
      throw error;
    }
  }
};

// Calendar API functions
export const calendarAPI = {
  // Get user events from Django API
  getEventsFromDjango: async () => {
    try {
      console.log('API: Fetching calendar events from Django');
      
      // Get the current user from auth store
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('Username not found');
      }
      
      console.log('API: Fetching calendar events for username:', username);
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/scheduleretrieve/?username=${encodeURIComponent(username)}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Calendar events received:', data);
      
      // Map Django event format to our app's format
      const mappedEvents: CalendarEvent[] = data.map((event: any) => {
        // Map event type to our app's event types
        let eventType: EventType = 'personal';
        if (event.eventtype) {
          const type = event.eventtype.toLowerCase();
          if (type.includes('fitness') || type.includes('workout') || type.includes('exercise')) {
            eventType = 'fitness';
          } else if (type.includes('doctor') || type.includes('medical') || type.includes('health')) {
            eventType = 'doctor';
          } else if (type.includes('meeting') || type.includes('conference')) {
            eventType = 'meeting';
          }
        }
        
        // Get color based on event type
        let color = '';
        switch (eventType) {
          case 'fitness':
            color = '#4CAF50'; // Green
            break;
          case 'doctor':
            color = '#E91E63'; // Pink
            break;
          case 'personal':
            color = '#FF9800'; // Orange
            break;
          case 'meeting':
            color = '#5C6BC0'; // Blue
            break;
        }
        
        // Format date if needed
        let formattedDate = event.eventdate || event.event_date;
        if (formattedDate && typeof formattedDate === 'string') {
          // Ensure date is in YYYY-MM-DD format
          if (formattedDate.includes('T')) {
            formattedDate = formattedDate.split('T')[0];
          }
        }
        
        // Format time if needed
        let formattedTime = event.eventtime || event.event_time;
        if (formattedTime && typeof formattedTime === 'string') {
          // Ensure time is in HH:MM format
          if (formattedTime.includes(':')) {
            // If time is in HH:MM:SS format, remove seconds
            const timeParts = formattedTime.split(':');
            if (timeParts.length === 3) {
              formattedTime = `${timeParts[0]}:${timeParts[1]}`;
            }
          }
        }
        
        return {
          id: event.id ? event.id.toString() : Math.random().toString(36).substring(2, 9),
          title: event.eventname || '',
          type: eventType,
          date: formattedDate || '',
          startTime: formattedTime || '',
          duration: parseInt(event.eventduration || event.event_duration) || 60,
          address: event.address || '',
          city: event.city || '',
          state: event.state || '',
          country: event.country || '',
          targetIndividual: event.participant_first_name ? 
            `${event.participant_first_name} ${event.participant_last_name}`.trim() : '',
          notes: event.notes || '',
          color: color,
          username: event.username
        };
      });
      
      return mappedEvents;
    } catch (error) {
      console.error('Failed to fetch calendar events from Django:', error);
      throw error;
    }
  },
  
  // Create a new event in Django
  createEventInDjango: async (eventData: Omit<CalendarEvent, 'id' | 'color'>) => {
    try {
      console.log('API: Creating calendar event in Django', eventData);
      
      // Get the current user from auth store
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('Username not found');
      }
      
      // Format the event data for Django
      const eventDataArray = [
        ['username', username],
        ['eventtype', eventData.type],
        ['eventname', eventData.title],
        ['participant_first_name', eventData.targetIndividual ? eventData.targetIndividual.split(' ')[0] : ''],
        ['participant_last_name', eventData.targetIndividual ? eventData.targetIndividual.split(' ').slice(1).join(' ') : ''],
        ['participant_username', ''],
        ['eventdate', eventData.date],
        ['eventtime', eventData.startTime],
        ['eventduration', eventData.duration],
        ['participantemail', ''],
        ['address', eventData.address || ""],
        ['city', eventData.city || ""],
        ['state', eventData.state || ""],
        ['country', eventData.country || ""],
        ['participantphone', null],
        ['validTs', '9999-12-31T00:00:00Z'],
      ];
      
      // Convert the array back to an object
      const djangoEventData = Object.fromEntries(eventDataArray);
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/eventcreate/?username=${encodeURIComponent(username)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(djangoEventData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API error: ${response.status}`);
      }
      
      const responseData = await response.json();
      console.log('Event created in Django:', responseData);
      
      // Return the created event with the ID from Django
      return {
        ...eventData,
        id: responseData.id ? responseData.id.toString() : Math.random().toString(36).substring(2, 9),
        color: getEventColor(eventData.type),
      };
    } catch (error) {
      console.error('Failed to create calendar event in Django:', error);
      throw error;
    }
  },
  
  // Update an event in Django
  updateEventInDjango: async (id: string, eventData: Partial<CalendarEvent>) => {
    try {
      console.log('API: Updating calendar event in Django', id, eventData);
      
      // Get the current user from auth store
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('Username not found');
      }
      
      // Format the event data for Django
      const eventDataArray = [
        ['id', id],
        ['username', username],
      ];
      
      // Add fields that are being updated
      if (eventData.type) eventDataArray.push(['eventtype', eventData.type]);
      if (eventData.title) eventDataArray.push(['eventname', eventData.title]);
      if (eventData.targetIndividual !== undefined) {
        const firstName = eventData.targetIndividual ? eventData.targetIndividual.split(' ')[0] : '';
        const lastName = eventData.targetIndividual ? eventData.targetIndividual.split(' ').slice(1).join(' ') : '';
        eventDataArray.push(['participant_first_name', firstName]);
        eventDataArray.push(['participant_last_name', lastName]);
      }
      if (eventData.date) eventDataArray.push(['eventdate', eventData.date]);
      if (eventData.startTime) eventDataArray.push(['eventtime', eventData.startTime]);
      if (eventData.duration) eventDataArray.push(['eventduration', eventData.duration]);
      if (eventData.address !== undefined) eventDataArray.push(['address', eventData.address || ""]);
      if (eventData.city !== undefined) eventDataArray.push(['city', eventData.city || ""]);
      if (eventData.state !== undefined) eventDataArray.push(['state', eventData.state || ""]);
      if (eventData.country !== undefined) eventDataArray.push(['country', eventData.country || ""]);
      if (eventData.notes !== undefined) eventDataArray.push(['notes', eventData.notes || ""]);
      
      // Convert the array back to an object
      const djangoEventData = Object.fromEntries(eventDataArray);
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/eventupdate/?username=${encodeURIComponent(username)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(djangoEventData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API error: ${response.status}`);
      }
      
      const responseData = await response.json();
      console.log('Event updated in Django:', responseData);
      
      return { success: true };
    } catch (error) {
      console.error('Failed to update calendar event in Django:', error);
      throw error;
    }
  },
  
  // Delete an event in Django
  deleteEventFromDjango: async (id: string) => {
    try {
      console.log('API: Deleting calendar event from Django', id);
      
      // Get the current user from auth store
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('Username not found');
      }
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/eventdelete/?username=${encodeURIComponent(username)}&id=${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API error: ${response.status}`);
      }
      
      console.log('Event deleted from Django');
      
      return { success: true };
    } catch (error) {
      console.error('Failed to delete calendar event from Django:', error);
      throw error;
    }
  },
  
  // Get user events (legacy method)
  getEvents: async () => {
    try {
      // Try to get events from Django first
      try {
        const djangoEvents = await calendarAPI.getEventsFromDjango();
        if (djangoEvents && djangoEvents.length > 0) {
          return djangoEvents;
        }
      } catch (djangoError) {
        console.warn('Failed to fetch events from Django, falling back to local storage:', djangoError);
      }
      
      // Fallback to local storage
      console.log('API: Fetching calendar events from local storage');
      
      // Get events from local storage
      const storedEvents = await AsyncStorage.getItem('user_calendar_events');
      if (storedEvents) {
        return JSON.parse(storedEvents);
      }
      
      return [];
    } catch (error) {
      console.error('Failed to fetch calendar events:', error);
      throw error;
    }
  },
  
  // Add new event
  addEvent: async (eventData: Omit<CalendarEvent, 'id' | 'color'>) => {
    try {
      console.log('API: Adding calendar event', eventData);
      
      // Try to create the event in Django first
      try {
        const createdEvent = await calendarAPI.createEventInDjango(eventData);
        return createdEvent;
      } catch (djangoError) {
        console.warn('Failed to create event in Django, falling back to local storage:', djangoError);
      }
      
      // Fallback to local storage
      // Generate ID for new event
      const newEvent: CalendarEvent = {
        ...eventData,
        id: Math.random().toString(36).substring(2, 9),
        color: getEventColor(eventData.type)
      };
      
      // Get existing events
      const storedEvents = await AsyncStorage.getItem('user_calendar_events');
      const events: CalendarEvent[] = storedEvents ? JSON.parse(storedEvents) : [];
      
      // Add new event
      events.push(newEvent);
      
      // Save updated events
      await AsyncStorage.setItem('user_calendar_events', JSON.stringify(events));
      
      return newEvent;
    } catch (error) {
      console.error('Failed to add calendar event:', error);
      throw error;
    }
  },
  
  // Update event
  updateEvent: async (id: string, eventData: Partial<CalendarEvent>) => {
    try {
      console.log('API: Updating calendar event', id, eventData);
      
      // Try to update the event in Django first
      try {
        await calendarAPI.updateEventInDjango(id, eventData);
      } catch (djangoError) {
        console.warn('Failed to update event in Django, falling back to local storage:', djangoError);
      }
      
      // Update in local storage as well
      // Get existing events
      const storedEvents = await AsyncStorage.getItem('user_calendar_events');
      const events: CalendarEvent[] = storedEvents ? JSON.parse(storedEvents) : [];
      
      // Find and update event
      const updatedEvents = events.map(event => {
        if (event.id === id) {
          // If type is changed, update the color
          const color = eventData.type 
            ? getEventColor(eventData.type) 
            : event.color;
            
          return { ...event, ...eventData, color };
        }
        return event;
      });
      
      // Save updated events
      await AsyncStorage.setItem('user_calendar_events', JSON.stringify(updatedEvents));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to update calendar event:', error);
      throw error;
    }
  },
  
  // Delete event
  deleteEvent: async (id: string) => {
    try {
      console.log('API: Deleting calendar event', id);
      
      // Try to delete the event from Django first
      try {
        await calendarAPI.deleteEventFromDjango(id);
      } catch (djangoError) {
        console.warn('Failed to delete event from Django, falling back to local storage:', djangoError);
      }
      
      // Delete from local storage as well
      // Get existing events
      const storedEvents = await AsyncStorage.getItem('user_calendar_events');
      const events: CalendarEvent[] = storedEvents ? JSON.parse(storedEvents) : [];
      
      // Filter out deleted event
      const updatedEvents = events.filter(event => event.id !== id);
      
      // Save updated events
      await AsyncStorage.setItem('user_calendar_events', JSON.stringify(updatedEvents));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to delete calendar event:', error);
      throw error;
    }
  }
};

// Helper function to get event color based on type
const getEventColor = (type: EventType): string => {
  switch (type) {
    case 'fitness':
      return '#4CAF50'; // Green
    case 'doctor':
      return '#E91E63'; // Pink
    case 'personal':
      return '#FF9800'; // Orange
    case 'meeting':
      return '#5C6BC0'; // Blue
    default:
      return '#4CAF50'; // Default to green
  }
};

// Health News API functions
export const newsAPI = {
  // Get health news articles from Django
  getHealthNewsFromDjango: async () => {
    try {
      console.log('API: Fetching health news from Django');
      
      // Direct call to Django endpoint
      const response = await fetch(`${DJANGO_BASE_URL}/members_dashboard`);
      if (!response.ok) {
        throw new Error('Failed to fetch data from server');
      }
      
      const data = await response.json();
      console.log('Django API response:', data);
      
      // Process articles from Django format to our app format
      if (data && data.articles && Array.isArray(data.articles)) {
        const processedArticles = data.articles.map((article: any, index: number) => ({
          id: article.id || String(index),
          title: article.title || "",
          summary: article.description || "",
          content: article.content || article.description || "",
          image: article.urlToImage || "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
          source: article.source?.name || "Health News",
          author: article.author || "Health Expert",
          publishedAt: article.publishedAt || new Date().toISOString(),
          url: article.url || "#",
          category: article.category || "General",
          tags: []
        }));
        
        return {
          articles: processedArticles,
          userdtl: data.userdtl || null
        };
      }
      
      // If we can't determine the structure, fall back to mock data
      console.warn('Unexpected data structure from Django API, falling back to mock data');
      return healthNews;
    } catch (error) {
      console.error('Failed to fetch health news from Django:', error);
      
      // Fallback to mock data if Django API fails
      console.log('Falling back to mock health news data');
      return healthNews;
    }
  },
  
  // Get health news articles (legacy method using mock data)
  getHealthNews: async (category?: string) => {
    try {
      // Django API integration
      // const endpoint = category 
      //   ? `/news/health/?category=${encodeURIComponent(category)}`
      //   : '/news/health/';
      // return await apiRequest(endpoint);
      
      console.log('API: Fetching health news', category ? `for category: ${category}` : '');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 700));
      
      // Filter by category if provided
      if (category) {
        return healthNews.filter(article => article.category === category);
      }
      
      return healthNews;
    } catch (error) {
      console.error('Failed to fetch health news:', error);
      throw error;
    }
  },
  
  // Get news article by ID
  getNewsArticle: async (id: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/news/article/${id}/`);
      
      console.log('API: Fetching news article', id);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const article = healthNews.find(article => article.id === id);
      
      if (!article) {
        throw new Error('Article not found');
      }
      
      return article;
    } catch (error) {
      console.error('Failed to fetch news article:', error);
      throw error;
    }
  }
};

// Health Chat API functions
export const healthChatAPI = {
  // Send message to health chat API
  sendMessage: async (message: string) => {
    try {
      // Django API integration
      // return await apiRequest('/health-chat/message/', 'POST', { message });
      
      console.log('API: Sending health chat message:', message);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock response data
      const responses = [
        "Based on current research, regular exercise can significantly improve both physical and mental health. Aim for at least 150 minutes of moderate activity per week.",
        "Staying hydrated is crucial for overall health. The general recommendation is to drink about 8 glasses (64 ounces) of water daily, but individual needs may vary.",
        "A balanced diet rich in fruits, vegetables, lean proteins, and whole grains provides essential nutrients for optimal health.",
        "Sleep is vital for recovery and cognitive function. Adults should aim for 7-9 hours of quality sleep each night.",
        "Stress management techniques like meditation, deep breathing, or yoga can help reduce cortisol levels and improve overall wellbeing."
      ];
      
      const randomIndex = Math.floor(Math.random() * responses.length);
      return { response: responses[randomIndex] };
    } catch (error) {
      console.error('Failed to send health chat message:', error);
      throw error;
    }
  },
  
  // Get chat history
  getChatHistory: async () => {
    try {
      // Django API integration
      // return await apiRequest('/health-chat/history/');
      
      console.log('API: Fetching health chat history');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Get chat history from local storage
      const storedHistory = await AsyncStorage.getItem('health_chat_history');
      if (storedHistory) {
        return JSON.parse(storedHistory);
      }
      
      // Return empty history if none exists
      return [];
    } catch (error) {
      console.error('Failed to fetch health chat history:', error);
      throw error;
    }
  },
  
  // Save chat history
  saveChatHistory: async (history: any[]) => {
    try {
      // Django API integration
      // return await apiRequest('/health-chat/history/', 'POST', { history });
      
      console.log('API: Saving health chat history');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Save chat history to local storage
      await AsyncStorage.setItem('health_chat_history', JSON.stringify(history));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to save health chat history:', error);
      throw error;
    }
  }
};

// Health Data API functions
export const healthDataAPI = {
  // Get health data from various platforms
  getHealthData: async (platform: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-data/${platform.toLowerCase().replace(' ', '-')}/`);
      
      console.log('API: Fetching health data from', platform);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock health data
      // In a real app, this would come from the respective health platform's API
      
      // Check if we have stored connection status
      const connectionKey = `health_platform_${platform.toLowerCase().replace(' ', '_')}_connected`;
      const isConnected = await AsyncStorage.getItem(connectionKey) === 'true';
      
      if (!isConnected) {
        return {
          isConnected: false,
          calories: [],
          steps: [],
          heartRate: [],
          sleep: { deep: [], light: [], rem: [] }
        };
      }
      
      // Generate random data for demo purposes
      const generateRandomData = (min: number, max: number, length: number = 7) => {
        return Array.from({ length }, () => Math.floor(Math.random() * (max - min + 1)) + min);
      };
      
      return {
        isConnected: true,
        calories: generateRandomData(1800, 2800),
        steps: generateRandomData(4000, 12000),
        heartRate: generateRandomData(60, 85),
        sleep: {
          deep: generateRandomData(1, 3),
          light: generateRandomData(3, 5),
          rem: generateRandomData(1, 2)
        }
      };
    } catch (error) {
      console.error(`Failed to fetch health data from ${platform}:`, error);
      throw error;
    }
  },
  
  // Sync health data from platform
  syncHealthData: async (platform: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-data/${platform.toLowerCase().replace(' ', '-')}/sync`, 'POST');
      
      console.log('API: Syncing health data from', platform);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, this would trigger a sync with the health platform's API
      return { success: true };
    } catch (error) {
      console.error(`Failed to sync health data from ${platform}:`, error);
      throw error;
    }
  },
  
  // Download health data
  downloadHealthData: async (platform: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-data/${platform.toLowerCase().replace(' ', '-')}/download`, 'GET');
      
      console.log('API: Downloading health data from', platform);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      // In a real app, this would generate and download a file with health data
      return { success: true };
    } catch (error) {
      console.error(`Failed to download health data from ${platform}:`, error);
      throw error;
    }
  },
  
  // Connect to health platform
  connectHealthPlatform: async (platform: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-data/${platform.toLowerCase().replace(' ', '-')}/connect`, 'POST');
      
      console.log('API: Connecting to health platform', platform);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Store connection status in AsyncStorage for demo purposes
      const connectionKey = `health_platform_${platform.toLowerCase().replace(' ', '_')}_connected`;
      await AsyncStorage.setItem(connectionKey, 'true');
      
      return { success: true };
    } catch (error) {
      console.error(`Failed to connect to health platform ${platform}:`, error);
      throw error;
    }
  },
  
  // Disconnect from health platform
  disconnectHealthPlatform: async (platform: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-data/${platform.toLowerCase().replace(' ', '-')}/disconnect`, 'POST');
      
      console.log('API: Disconnecting from health platform', platform);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Remove connection status from AsyncStorage for demo purposes
      const connectionKey = `health_platform_${platform.toLowerCase().replace(' ', '_')}_connected`;
      await AsyncStorage.removeItem(connectionKey);
      
      return { success: true };
    } catch (error) {
      console.error(`Failed to disconnect from health platform ${platform}:`, error);
      throw error;
    }
  }
};

// Leads API functions
export const leadsAPI = {
  // Get all leads from Django API
  getLeads: async () => {
    try {
      // Get the current user from auth store
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('Username not found');
      }
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/leadsretrieve/?username=${encodeURIComponent(username)}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      // Check if response is empty or not JSON
      const responseText = await response.text();
      console.log('Raw response from Django:', responseText);
      
      if (!responseText || responseText.trim() === '') {
        console.log('Empty response from Django, returning empty array');
        return [];
      }
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError: any) {
        console.error('Failed to parse JSON response:', parseError);
        console.error('Raw response that failed to parse:', responseText);
        throw new Error(`Invalid JSON response from server: ${parseError.message}`);
      }
      
      console.log('Leads received from Django:', data);
      
      // Map Django lead format to our app's format
      const mappedLeads: Lead[] = data.map((lead: any, index: number) => {
        console.log(`Processing lead ${index + 1}:`, lead);
        
        let healthInterests: string[] = [];
        const interestsData = lead.healthInterests || lead.healthinterests;
        
        console.log(`Lead ${index + 1} - Raw healthInterests data:`, interestsData);
        console.log(`Lead ${index + 1} - Type of healthInterests:`, typeof interestsData);
        
        if (interestsData) {
          try {
            if (Array.isArray(interestsData)) {
              // Already an array
              healthInterests = interestsData.map(item => String(item));
              console.log(`Lead ${index + 1} - Parsed as array:`, healthInterests);
            } else if (typeof interestsData === 'string') {
              // Try to parse as JSON string
              if (interestsData.trim() === '') {
                healthInterests = [];
                console.log(`Lead ${index + 1} - Empty string, setting empty array`);
              } else {
                const parsed = JSON.parse(interestsData);
                if (Array.isArray(parsed)) {
                  healthInterests = parsed.map(item => String(item));
                  console.log(`Lead ${index + 1} - Parsed JSON string as array:`, healthInterests);
                } else {
                  healthInterests = [String(parsed)];
                  console.log(`Lead ${index + 1} - Parsed JSON string as single value:`, healthInterests);
                }
              }
            } else {
              // Convert to string and wrap in array
              healthInterests = [String(interestsData)];
              console.log(`Lead ${index + 1} - Converted to string array:`, healthInterests);
            }
          } catch (parseError) {
            console.error(`Lead ${index + 1} - JSON parsing error for healthInterests:`, parseError);
            console.error(`Lead ${index + 1} - Raw data that failed to parse:`, interestsData);
            
            // Fallback: try to handle as comma-separated string
            if (typeof interestsData === 'string' && interestsData.includes(',')) {
              healthInterests = interestsData.split(',').map(item => item.trim()).filter(item => item.length > 0);
              console.log(`Lead ${index + 1} - Fallback: parsed as comma-separated string:`, healthInterests);
            } else {
              // Last resort: wrap in array
              healthInterests = interestsData ? [String(interestsData)] : [];
              console.log(`Lead ${index + 1} - Last resort: wrapped in array:`, healthInterests);
            }
          }
        } else {
          console.log(`Lead ${index + 1} - No healthInterests data found, using empty array`);
        }

        const mappedLead: Lead = {
          id: lead.id ? lead.id.toString() : Math.random().toString(36).substring(2, 9),
          firstName: lead.first_name || '',
          lastName: lead.last_name || '',
          email: lead.email || '',
          phone: lead.phone || '',
          address: lead.address || '',
          city: lead.city || '',
          state: lead.state || '',
          zipCode: lead.zipcode || '',
          healthInterests,
          status: lead.status || 'New',
          source: lead.source || 'Website',
          notes: lead.notes || '',
          createdAt: lead.created_at || new Date().toISOString(),
          lastContactedAt: lead.last_contacted_at || null,
        };
        
        console.log(`Lead ${index + 1} - Final mapped lead:`, mappedLead);
        return mappedLead;
      });
      
      console.log('All leads mapped successfully:', mappedLeads);
      return mappedLeads;
    } catch (error: any) {
      console.error('Failed to fetch leads from Django:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      throw error;
    }
  },
  
  // Create a new lead
  createLead: async (leadData: {
    firstName: string;
    lastName: string;
    gender: string;
    age: string;
    birthdate: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    healthInterests: string;
    validTs: string;
  }) => {
    try {
      console.log('API: Creating new lead', leadData);
      
      // Get the current user from auth store
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('Username not found');
      }
      
      // Create FormData object
      const formData = new FormData();
      formData.append('username', username);
      formData.append('first_name', leadData.firstName);
      formData.append('last_name', leadData.lastName);
      formData.append('gender', leadData.gender);
      formData.append('age', leadData.age);
      formData.append('birthdate', leadData.birthdate);
      formData.append('email', leadData.email);
      formData.append('phone', leadData.phone);
      formData.append('address', leadData.address);
      formData.append('city', leadData.city);
      formData.append('state', leadData.state);
      formData.append('country', leadData.country);
      formData.append('zipcode', leadData.zipCode);
      formData.append('healthinterests', leadData.healthInterests);
      formData.append('validTs', leadData.validTs); // Changed from 'valid_ts' to 'validTs'
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/leadsprofilecreate/`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('API error response:', errorData);
        throw new Error(`API error: ${response.status}`);
      }
      
      const responseData = await response.json();
      console.log('Lead created in Django:', responseData);
      
      // Return the created lead with the ID from Django
      return {
        id: responseData.id ? responseData.id.toString() : Math.random().toString(36).substring(2, 9),
        firstName: leadData.firstName,
        lastName: leadData.lastName,
        email: leadData.email,
        phone: leadData.phone,
        address: leadData.address,
        city: leadData.city,
        state: leadData.state,
        zipCode: leadData.zipCode,
        healthInterests: leadData.healthInterests ? JSON.parse(leadData.healthInterests) : [],
        status: 'New',
        source: 'Manual Entry',
        notes: '',
        createdAt: new Date().toISOString(),
        lastContactedAt: null,
      };
    } catch (error) {
      console.error('Failed to create lead:', error);
      throw error;
    }
  },
  
  // Get lead details
  getLeadDetails: async (id: string) => {
    try {
      console.log('API: Fetching lead details for ID', id);
      
      // Get the current user from auth store
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('Username not found');
      }
      
      // Call the Django API endpoint
      const response = await fetch(`${API_BASE_URL}/leaddetailsretrieve/?username=${encodeURIComponent(username)}&id=${encodeURIComponent(id)}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Lead details received from Django:', data);
      
      // Map Django lead format to our app's format
      return {
        id: data.id ? data.id.toString() : id,
        firstName: data.first_name || '',
        lastName: data.last_name || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        zipCode: data.zipcode || '',
        healthInterests: data.healthinterests ? JSON.parse(data.healthinterests) : [],
        status: data.status || 'New',
        source: data.source || 'Website',
        notes: data.notes || '',
        createdAt: data.created_at || new Date().toISOString(),
        lastContactedAt: data.last_contacted_at || null,
      };
    } catch (error) {
      console.error('Failed to fetch lead details:', error);
      throw error;
    }
  },
  
  // Update lead status
  updateLeadStatus: async (id: string, status: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/leads/${id}/status/`, 'PUT', { status });
      
      console.log('API: Updating lead status', id, status);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // In a real app, this would update the lead status in the database
      return { success: true };
    } catch (error) {
      console.error('Failed to update lead status:', error);
      throw error;
    }
  },
  
  // Add notes to lead
  addLeadNotes: async (id: string, notes: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/leads/${id}/notes/`, 'PUT', { notes });
      
      console.log('API: Adding notes to lead', id, notes);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // In a real app, this would update the lead notes in the database
      return { success: true };
    } catch (error) {
      console.error('Failed to add lead notes:', error);
      throw error;
    }
  },
  
  // Export leads data
  exportLeads: async () => {
    try {
      // Django API integration
      // return await apiRequest('/leads/export/', 'GET');
      
      console.log('API: Exporting leads data');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, this would generate and download a CSV/Excel file
      return { success: true };
    } catch (error) {
      console.error('Failed to export leads:', error);
      throw error;
    }
  },
  
  // Search leads
  searchLeads: async (query: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/leads/search/?q=${encodeURIComponent(query)}`);
      
      console.log('API: Searching leads with query', query);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 700));
      
      // Filter leads based on query
      const filteredLeads = leads.filter(lead => 
        lead.firstName.toLowerCase().includes(query.toLowerCase()) ||
        lead.lastName.toLowerCase().includes(query.toLowerCase()) ||
        lead.email.toLowerCase().includes(query.toLowerCase()) ||
        lead.phone.includes(query) ||
        lead.address.toLowerCase().includes(query.toLowerCase()) ||
        lead.healthInterest.toLowerCase().includes(query.toLowerCase())
      );
      
      return filteredLeads;
    } catch (error) {
      console.error('Failed to search leads:', error);
      throw error;
    }
  }
};

// Health Checklist API functions
export const healthChecklistAPI = {
  // Get all checklist items
  getChecklist: async () => {
    try {
      const username = await getCurrentUsername();
      console.log("username", username);
      if (!username) {
        throw new Error('No username found');
      }

      const response = await fetch(`https://www.pophealthgenius.com/api/memberhealthchecklistretrieve/?username=${username}`);
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }
      const data = await response.json();
      console.log("set checklist", data);
      return data;
    } catch (error) {
      console.error('Error fetching data:', error);
      throw error;
    }
  },
  
  // Get checklist item by ID
  getChecklistItem: async (id: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-checklist/${id}/`);
      
      console.log('API: Fetching checklist item', id);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get checklist from local storage or use mock data
      const storedChecklist = await AsyncStorage.getItem('health_checklist');
      const checklist: HealthChecklistItem[] = storedChecklist 
        ? JSON.parse(storedChecklist) 
        : healthChecklist;
      // Find the item
      const item = checklist.find(item => item.id === id);
      
      if (!item) {
        throw new Error('Checklist item not found');
      }
      
      return item;
    } catch (error) {
      console.error('Failed to fetch checklist item:', error);
      throw error;
    }
  },
  
  // Update checklist item
  updateChecklistItem: async (id: string, data: Partial<HealthChecklistItem>) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-checklist/${id}/`, 'PUT', data);
      
      console.log('API: Updating checklist item', id, data);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 700));
      
      // Get checklist from local storage or use mock data
      const storedChecklist = await AsyncStorage.getItem('health_checklist');
      const checklist: HealthChecklistItem[] = storedChecklist 
        ? JSON.parse(storedChecklist) 
        : healthChecklist;
      
      // Find and update the item
      const updatedChecklist = checklist.map(item => {
        if (item.id === id) {
          // Calculate next due date if lastCompleted is updated
          let nextDue = item.nextDue;
          if (data.lastCompleted) {
            const lastCompletedDate = new Date(data.lastCompleted);
            
            switch (item.frequency) {
              case 'Daily':
                lastCompletedDate.setDate(lastCompletedDate.getDate() + 1);
                break;
              case 'Weekly':
                lastCompletedDate.setDate(lastCompletedDate.getDate() + 7);
                break;
              case 'Monthly':
                lastCompletedDate.setMonth(lastCompletedDate.getMonth() + 1);
                break;
              case 'Quarterly':
                lastCompletedDate.setMonth(lastCompletedDate.getMonth() + 3);
                break;
              case 'Annually':
                lastCompletedDate.setFullYear(lastCompletedDate.getFullYear() + 1);
                break;
            }
            
            nextDue = lastCompletedDate.toISOString();
          }
          
          // Update status based on next due date
          const now = new Date();
          const dueDate = new Date(nextDue);
          let status: HealthChecklistItem['status'] = item.status;
          
          if (dueDate < now) {
            status = 'Overdue';
          } else {
            // If due within the next 3 days, mark as upcoming
            const threeDaysFromNow = new Date();
            threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
            
            if (dueDate <= threeDaysFromNow) {
              status = 'Upcoming';
            } else {
              status = 'Completed';
            }
          }
          
          return { 
            ...item, 
            ...data, 
            nextDue: data.nextDue || nextDue,
            status: data.status || status,
            updatedAt: new Date().toISOString()
          };
        }
        return item;
      });
      
      // Save updated checklist
      await AsyncStorage.setItem('health_checklist', JSON.stringify(updatedChecklist));
      
      // Return the updated item
      return updatedChecklist.find(item => item.id === id);
    } catch (error) {
      console.error('Failed to update checklist item:', error);
      throw error;
    }
  },
  
  // Add new checklist item
  addChecklistItem: async (data: Omit<HealthChecklistItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // Django API integration
      // return await apiRequest('/health-checklist/', 'POST', data);
      
      console.log('API: Adding checklist item', data);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Get checklist from local storage or use mock data
      const storedChecklist = await AsyncStorage.getItem('health_checklist');
      const checklist: HealthChecklistItem[] = storedChecklist 
        ? JSON.parse(storedChecklist) 
        : healthChecklist;
      
      // Create new item
      const now = new Date().toISOString();
      const newItem: HealthChecklistItem = {
        ...data,
        id: Math.random().toString(36).substring(2, 9),
        createdAt: now,
        updatedAt: now
      };
      
      // Add to checklist
      const updatedChecklist = [...checklist, newItem];
      
      // Save updated checklist
      await AsyncStorage.setItem('health_checklist', JSON.stringify(updatedChecklist));
      
      return newItem;
    } catch (error) {
      console.error('Failed to add checklist item:', error);
      throw error;
    }
  },
  
  // Delete checklist item
  deleteChecklistItem: async (id: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-checklist/${id}/`, 'DELETE');
      
      console.log('API: Deleting checklist item', id);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Get checklist from local storage or use mock data
      const storedChecklist = await AsyncStorage.getItem('health_checklist');
      const checklist: HealthChecklistItem[] = storedChecklist 
        ? JSON.parse(storedChecklist) 
        : healthChecklist;
      
      // Filter out the item
      const updatedChecklist = checklist.filter(item => item.id !== id);
      
      // Save updated checklist
      await AsyncStorage.setItem('health_checklist', JSON.stringify(updatedChecklist));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to delete checklist item:', error);
      throw error;
    }
  },
  
  // Filter checklist by type
  filterChecklistByType: async (type: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-checklist/filter/?type=${encodeURIComponent(type)}`);
      
      console.log('API: Filtering checklist by type', type);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get checklist from local storage or use mock data
      const storedChecklist = await AsyncStorage.getItem('health_checklist');
      const checklist: HealthChecklistItem[] = storedChecklist 
        ? JSON.parse(storedChecklist) 
        : healthChecklist;
      
      // Filter by type
      return checklist.filter(item => item.type === type);
    } catch (error) {
      console.error('Failed to filter checklist:', error);
      throw error;
    }
  },
  
  // Filter checklist by status
  filterChecklistByStatus: async (status: HealthChecklistItem['status']) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-checklist/filter/?status=${encodeURIComponent(status)}`);
      
      console.log('API: Filtering checklist by status', status);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get checklist from local storage or use mock data
      const storedChecklist = await AsyncStorage.getItem('health_checklist');
      const checklist: HealthChecklistItem[] = storedChecklist 
        ? JSON.parse(storedChecklist) 
        : healthChecklist;
      
      // Filter by status
      return checklist.filter(item => item.status === status);
    } catch (error) {
      console.error('Failed to filter checklist:', error);
      throw error;
    }
  },
  
  // Get member health checklist
  getMemberHealthChecklist: async () => {
    try {
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('No username found');
      }

      const response = await fetch(`${DJANGO_BASE_URL}/api/memberhealthchecklistretrieve/?username=${username}`);
      if (!response.ok) {
        throw new Error('Failed to fetch health checklist data');
      }

      const data = await response.json();
      // The data will be an array of objects with this structure:
      // {
      //   id: string;
      //   checklisttype: string;
      //   gender: string;
      //   age_group: string;
      //   description: string;
      //   frequency: string;
      //   username: string;
      //   last_date_completed: string;
      //   checkmark: string;
      //   comments: string;
      // }
      return data;
    } catch (error) {
      console.error('Error fetching health checklist:', error);
      throw error;
    }
  },

  // Update member health checklist
  updateMemberHealthChecklist: async (checklistData: {
    id: string;
    checklisttype: string;
    gender: string;
    age_group: string;
    description: string;
    frequency: string;
    username: string;
    last_date_completed: string;
    checkmark: string;
    comments: string;
  }) => {
    try {
      const username = await getCurrentUsername();
      if (!username) {
        throw new Error('No username found');
      }

      const response = await fetch(`${DJANGO_BASE_URL}/api/memberhealthchecklistupdate/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          ...checklistData
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update health checklist');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating health checklist:', error);
      throw error;
    }
  }
};

// Health Program API functions
export const healthProgramAPI = {
  // Get physical attributes
  getPhysicalAttributes: async () => {
    try {
      // Django API integration
      // return await apiRequest('/health-program/physical-attributes/');
      
      console.log('API: Fetching physical attributes');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Get physical attributes from local storage
      const storedAttributes = await AsyncStorage.getItem('health_program_physical_attributes');
      if (storedAttributes) {
        return JSON.parse(storedAttributes);
      }
      
      // Return empty object if no attributes exist yet
      return null;
    } catch (error) {
      console.error('Failed to fetch physical attributes:', error);
      throw error;
    }
  },
  
  // Update physical attributes
  updatePhysicalAttributes: async (attributes: PhysicalAttributes) => {
    try {
      // Django API integration
      // return await apiRequest('/health-program/physical-attributes/', 'PUT', attributes);
      
      console.log('API: Updating physical attributes', attributes);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 700));
      
      // Store attributes in local storage
      await AsyncStorage.setItem('health_program_physical_attributes', JSON.stringify(attributes));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to update physical attributes:', error);
      throw error;
    }
  },
  
  // Get fitness/nutrition plans
  getPlans: async () => {
    try {
      // Django API integration
      // return await apiRequest('/health-program/plans/');
      
      console.log('API: Fetching health program plans');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Get plans from local storage
      const storedPlans = await AsyncStorage.getItem('health_program_plans');
      if (storedPlans) {
        return JSON.parse(storedPlans);
      }
      
      // Return empty array if no plans exist yet
      return [];
    } catch (error) {
      console.error('Failed to fetch health program plans:', error);
      throw error;
    }
  },
  
  // Add new plan
  addPlan: async (username: string) => {
    try {
      const username = await getCurrentUsername();
      console.log("username", username);
      const response = await fetch('https://www.pophealthgenius.com/api/fitnessplancreate/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username })
      });

      if (!response.ok) {
        throw new Error('Failed to create fitness plan');
      }

      const data = await response.json();
      console.log('Fitness plan created:', data);
      return data;
    } catch (error) {
      console.error('Error creating fitness plan:', error);
      throw error;
    }
  },
  
  // Update plan
  updatePlan: async (id: string, planData: Partial<HealthPlan>) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-program/plans/${id}/`, 'PUT', planData);
      
      console.log('API: Updating health program plan', id, planData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Get existing plans
      const storedPlans = await AsyncStorage.getItem('health_program_plans');
      const plans: HealthPlan[] = storedPlans ? JSON.parse(storedPlans) : [];
      
      // Find and update plan
      const updatedPlans = plans.map(plan => {
        if (plan.id === id) {
          return { ...plan, ...planData };
        }
        return plan;
      });
      
      // Save updated plans
      await AsyncStorage.setItem('health_program_plans', JSON.stringify(updatedPlans));
      
      // Return the updated plan
      return updatedPlans.find(plan => plan.id === id) as HealthPlan;
    } catch (error) {
      console.error('Failed to update health program plan:', error);
      throw error;
    }
  },
  
  // Delete plan
  deletePlan: async (id: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-program/plans/${id}/`, 'DELETE');
      
      console.log('API: Deleting health program plan', id);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get existing plans
      const storedPlans = await AsyncStorage.getItem('health_program_plans');
      const plans: HealthPlan[] = storedPlans ? JSON.parse(storedPlans) : [];
      
      // Filter out deleted plan
      const updatedPlans = plans.filter(plan => plan.id !== id);
      
      // Save updated plans
      await AsyncStorage.setItem('health_program_plans', JSON.stringify(updatedPlans));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to delete health program plan:', error);
      throw error;
    }
  },
  
  // Get plans by type
  getPlansByType: async (type: 'Fitness' | 'Nutrition') => {
    try {
      // Django API integration
      // return await apiRequest(`/health-program/plans/type/${type}/`);
      
      console.log('API: Fetching health program plans by type', type);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get plans from local storage
      const storedPlans = await AsyncStorage.getItem('health_program_plans');
      const plans: HealthPlan[] = storedPlans ? JSON.parse(storedPlans) : [];
      
      // Filter by type
      return plans.filter(plan => plan.type === type);
    } catch (error) {
      console.error('Failed to fetch health program plans by type:', error);
      throw error;
    }
  },
  
  // Get plans by date range
  getPlansByDateRange: async (startDate: string, endDate: string) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-program/plans/date-range/?start=${startDate}&end=${endDate}`);
      
      console.log('API: Fetching health program plans by date range', startDate, endDate);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Get plans from local storage
      const storedPlans = await AsyncStorage.getItem('health_program_plans');
      const plans: HealthPlan[] = storedPlans ? JSON.parse(storedPlans) : [];
      
      // Filter by date range
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      return plans.filter(plan => {
        const planDate = new Date(plan.date);
        return planDate >= start && planDate <= end;
      });
    } catch (error) {
      console.error('Failed to fetch health program plans by date range:', error);
      throw error;
    }
  },
  
  // Weekly Program API functions
  
  // Get current weekly program
  getWeeklyProgram: async () => {
    try {
      // Django API integration
      // return await apiRequest('/health-program/weekly-program/');
      
      console.log('API: Fetching weekly program');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 700));
      
      // Get weekly program from local storage
      const storedProgram = await AsyncStorage.getItem('health_weekly_program');
      if (storedProgram) {
        return JSON.parse(storedProgram);
      }
      
      // Return null if no program exists yet
      return null;
    } catch (error) {
      console.error('Failed to fetch weekly program:', error);
      throw error;
    }
  },
  
  // Generate a new weekly program
  generateWeeklyProgram: async (physicalAttributes: PhysicalAttributes) => {
    try {
      // Django API integration
      // return await apiRequest('/health-program/weekly-program/generate', 'POST', { physicalAttributes });
      
      console.log('API: Generating weekly program based on physical attributes', physicalAttributes);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      // Generate a new weekly program based on physical attributes
      const now = new Date();
      const startDate = new Date(now);
      startDate.setDate(startDate.getDate() - startDate.getDay()); // Set to Sunday
      
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 6); // Set to Saturday
      
      // Helper function to generate random entries for each day
      const generateEntriesForDay = (dayType: 'weekday' | 'weekend') => {
        const entries: WeeklyProgramEntry[] = [];
        
        // Add fitness activities
        if (dayType === 'weekday') {
          // Weekday fitness (1-2 activities)
          const numActivities = Math.random() > 0.5 ? 2 : 1;
          
          const weekdayActivities = [
            { name: 'Morning Jog', duration: 30, calories: 300 },
            { name: 'HIIT Workout', duration: 20, calories: 250 },
            { name: 'Yoga Session', duration: 45, calories: 200 },
            { name: 'Strength Training', duration: 40, calories: 350 },
            { name: 'Swimming', duration: 30, calories: 300 },
            { name: 'Cycling', duration: 45, calories: 400 },
            { name: 'Pilates', duration: 30, calories: 180 }
          ];
          
          for (let i = 0; i < numActivities; i++) {
            const randomIndex = Math.floor(Math.random() * weekdayActivities.length);
            const activity = weekdayActivities[randomIndex];
            
            // Remove selected activity to avoid duplicates
            weekdayActivities.splice(randomIndex, 1);
            
            entries.push({
              id: Math.random().toString(36).substring(2, 9),
              type: 'Fitness',
              name: activity.name,
              duration: activity.duration,
              expectedCalories: activity.calories,
              completed: false
            });
          }
        } else {
          // Weekend fitness (1-3 activities, longer duration)
          const numActivities = Math.floor(Math.random() * 2) + 1;
          
          const weekendActivities = [
            { name: 'Long Run', duration: 60, calories: 600 },
            { name: 'Hiking', duration: 120, calories: 700 },
            { name: 'Bike Ride', duration: 90, calories: 650 },
            { name: 'Full Body Workout', duration: 60, calories: 500 },
            { name: 'Tennis', duration: 60, calories: 450 },
            { name: 'Basketball', duration: 60, calories: 500 },
            { name: 'Swimming Laps', duration: 45, calories: 400 }
          ];
          
          for (let i = 0; i < numActivities; i++) {
            const randomIndex = Math.floor(Math.random() * weekendActivities.length);
            const activity = weekendActivities[randomIndex];
            
            // Remove selected activity to avoid duplicates
            weekendActivities.splice(randomIndex, 1);
            
            entries.push({
              id: Math.random().toString(36).substring(2, 9),
              type: 'Fitness',
              name: activity.name,
              duration: activity.duration,
              expectedCalories: activity.calories,
              completed: false
            });
          }
        }
        
        // Add nutrition entries (3 meals per day)
        const breakfastOptions = [
          { name: 'Oatmeal with Berries', quantity: '1 bowl', calories: 350 },
          { name: 'Greek Yogurt with Granola', quantity: '1 cup', calories: 300 },
          { name: 'Avocado Toast', quantity: '2 slices', calories: 400 },
          { name: 'Protein Smoothie', quantity: '16 oz', calories: 320 },
          { name: 'Egg White Omelet', quantity: '1 serving', calories: 280 }
        ];
        
        const lunchOptions = [
          { name: 'Grilled Chicken Salad', quantity: '1 plate', calories: 450 },
          { name: 'Turkey Sandwich', quantity: '1 sandwich', calories: 500 },
          { name: 'Quinoa Bowl', quantity: '1 bowl', calories: 480 },
          { name: 'Lentil Soup with Bread', quantity: '1 bowl + 1 slice', calories: 420 },
          { name: 'Tuna Wrap', quantity: '1 wrap', calories: 430 }
        ];
        
        const dinnerOptions = [
          { name: 'Salmon with Vegetables', quantity: '6 oz + side', calories: 550 },
          { name: 'Lean Beef Stir Fry', quantity: '1 serving', calories: 580 },
          { name: 'Vegetable Pasta', quantity: '1 plate', calories: 520 },
          { name: 'Grilled Tofu with Rice', quantity: '1 plate', calories: 480 },
          { name: 'Chicken Curry', quantity: '1 serving', calories: 600 }
        ];
        
        // Add breakfast
        const breakfast = breakfastOptions[Math.floor(Math.random() * breakfastOptions.length)];
        entries.push({
          id: Math.random().toString(36).substring(2, 9),
          type: 'Nutrition',
          name: breakfast.name,
          quantity: breakfast.quantity,
          expectedCalories: breakfast.calories,
          completed: false
        });
        
        // Add lunch
        const lunch = lunchOptions[Math.floor(Math.random() * lunchOptions.length)];
        entries.push({
          id: Math.random().toString(36).substring(2, 9),
          type: 'Nutrition',
          name: lunch.name,
          quantity: lunch.quantity,
          expectedCalories: lunch.calories,
          completed: false
        });
        
        // Add dinner
        const dinner = dinnerOptions[Math.floor(Math.random() * dinnerOptions.length)];
        entries.push({
          id: Math.random().toString(36).substring(2, 9),
          type: 'Nutrition',
          name: dinner.name,
          quantity: dinner.quantity,
          expectedCalories: dinner.calories,
          completed: false
        });
        
        return entries;
      };
      
      // Generate days of the week
      const days: WeeklyProgramDay[] = [];
      const dayNames: Array<'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'> = [
        'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
      ];
      
      for (let i = 0; i < 7; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        
        days.push({
          id: Math.random().toString(36).substring(2, 9),
          dayOfWeek: dayNames[i],
          date: currentDate.toISOString().split('T')[0],
          entries: generateEntriesForDay(i === 0 || i === 6 ? 'weekend' : 'weekday')
        });
      }
      
      // Create the weekly program
      const weeklyProgram: WeeklyProgram = {
        id: Math.random().toString(36).substring(2, 9),
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        days,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        sharedWith: []
      };
      
      // Save to local storage
      await AsyncStorage.setItem('health_weekly_program', JSON.stringify(weeklyProgram));
      
      return weeklyProgram;
    } catch (error) {
      console.error('Failed to generate weekly program:', error);
      throw error;
    }
  },
  
  // Update weekly program entry
  updateWeeklyProgramEntry: async (dayId: string, entryId: string, data: Partial<WeeklyProgramEntry>) => {
    try {
      // Django API integration
      // return await apiRequest(`/health-program/weekly-program/day/${dayId}/entry/${entryId}`, 'PUT', data);
      
      console.log('API: Updating weekly program entry', { dayId, entryId, data });
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Get weekly program from local storage
      const storedProgram = await AsyncStorage.getItem('health_weekly_program');
      if (!storedProgram) {
        throw new Error('Weekly program not found');
      }
      
      const weeklyProgram: WeeklyProgram = JSON.parse(storedProgram);
      
      // Find and update the entry
      const updatedDays = weeklyProgram.days.map(day => {
        if (day.id === dayId) {
          const updatedEntries = day.entries.map(entry => {
            if (entry.id === entryId) {
              // Calculate difference if actualCalories is provided
              let difference = entry.difference;
              if (data.actualCalories !== undefined) {
                difference = data.actualCalories - entry.expectedCalories;
              }
              
              return { 
                ...entry, 
                ...data,
                difference
              };
            }
            return entry;
          });
          
          return { ...day, entries: updatedEntries };
        }
        return day;
      });
      
      // Update the weekly program
      const updatedProgram = {
        ...weeklyProgram,
        days: updatedDays,
        updatedAt: new Date().toISOString()
      };
      
      // Save to local storage
      await AsyncStorage.setItem('health_weekly_program', JSON.stringify(updatedProgram));
      
      return updatedProgram;
    } catch (error) {
      console.error('Failed to update weekly program entry:', error);
      throw error;
    }
  },
  
  // Share weekly program with professionals
  shareWeeklyProgram: async (professionalIds: string[]) => {
    try {
      // Django API integration
      // return await apiRequest('/health-program/weekly-program/share', 'POST', { professionalIds });
      
      console.log('API: Sharing weekly program with professionals', professionalIds);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Get weekly program from local storage
      const storedProgram = await AsyncStorage.getItem('health_weekly_program');
      if (!storedProgram) {
        throw new Error('Weekly program not found');
      }
      
      const weeklyProgram: WeeklyProgram = JSON.parse(storedProgram);
      
      // Update shared with list
      const updatedProgram = {
        ...weeklyProgram,
        sharedWith: [...new Set([...weeklyProgram.sharedWith, ...professionalIds])],
        updatedAt: new Date().toISOString()
      };
      
      // Save to local storage
      await AsyncStorage.setItem('health_weekly_program', JSON.stringify(updatedProgram));
      
      return { success: true };
    } catch (error) {
      console.error('Failed to share weekly program:', error);
      throw error;
    }
  }
};
