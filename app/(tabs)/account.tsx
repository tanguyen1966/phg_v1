import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Settings, Heart, Clock, LogOut, Shield, CreditCard, Bell, UserCircle, BarChart3, Fingerprint } from 'lucide-react-native';
import { colors } from '../../constants/colors';
import { useAuthStore } from '../../store/auth-store';
import { profileAPI } from '../../services/api';
import ReactNativeBiometrics from 'react-native-biometrics';
import { useNavigation } from '@react-navigation/native';

export default function AccountScreen({ navigation }) {
  const { 
    user, 
    isAuthenticated, 
    logout, 
    biometrics, 
    checkBiometricStatus, 
    enableBiometrics, 
    disableBiometrics 
  } = useAuthStore();
  
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricsAvailable, setIsBiometricsAvailable] = useState(false);
  const [isBiometricsEnabled, setIsBiometricsEnabled] = useState(biometrics.isEnabled);
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchProfileData();
      checkBiometricAvailability();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);
  
  const checkBiometricAvailability = async () => {
    try {
      const rnBiometrics = new ReactNativeBiometrics();
      const { available } = await rnBiometrics.isSensorAvailable();
      setIsBiometricsAvailable(available);
      const isEnabled = await checkBiometricStatus();
      setIsBiometricsEnabled(isEnabled);
    } catch (error) {
      setIsBiometricsAvailable(false);
    }
  };
  
  const fetchProfileData = async () => {
    try {
      const data = await profileAPI.getProfile();
      setProfileData(data);
    } catch (err) {
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleLogin = () => {
    navigation.navigate('Login');
  };
  
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: () => logout(), style: 'destructive' },
      ]
    );
  };
  
  const handleToggleBiometrics = async (value) => {
    if (!isBiometricsAvailable) {
      Alert.alert(
        'Biometric Authentication Not Available',
        'Your device does not support biometric authentication or you have not set it up in your device settings.'
      );
      return;
    }
    const rnBiometrics = new ReactNativeBiometrics();
    if (value) {
      try {
        const { success } = await rnBiometrics.simplePrompt({ promptMessage: 'Authenticate to enable biometric login' });
        if (success) {
          const enabled = await enableBiometrics();
          if (enabled) {
            setIsBiometricsEnabled(true);
            Alert.alert('Biometric Login Enabled', 'You can now use biometrics to log in to your account.');
          } else {
            Alert.alert('Error', 'Failed to enable biometric login. Please try again later.');
          }
        }
      } catch (error) {
        Alert.alert('Error', 'An error occurred while enabling biometric login.');
      }
    } else {
      try {
        const disabled = await disableBiometrics();
        if (disabled) {
          setIsBiometricsEnabled(false);
          Alert.alert('Biometric Login Disabled', 'Biometric login has been disabled for your account.');
        } else {
          Alert.alert('Error', 'Failed to disable biometric login. Please try again later.');
        }
      } catch (error) {
        Alert.alert('Error', 'An error occurred while disabling biometric login.');
      }
    }
  };
  
  const handleViewProfile = () => {
    navigation.navigate('Profile');
  };
  
  const handleCreateProfile = () => {
    navigation.navigate('ProfileEdit');
  };
  
  const navigateToDashboard = () => {
    const isProfessional = user?.usergroup && 
      (user.usergroup.includes('Trainer') || 
        user.usergroup.includes('Yoga') || 
        user.usergroup.includes('Nutritionist'));
    if (isProfessional) {
      navigation.navigate('ProfessionalDashboard', { user });
    } else {
      navigation.navigate('Dashboard', { user });
    }
  };
  
  const navigateToLeadsDashboard = () => {
    navigation.navigate('LeadsDashboard');
  };
  
  // Get user's display name - use longname from API if available, otherwise use firstName/lastName
  const displayName = user?.longname || (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.username || 'Guest User');
  
  // Get user's profile image - use imagename from API if available
  const profileImage = user?.imagename || (profileData && profileData.profileImage);
  
  // Check if user is a professional based on usergroup
  const isProfessional = user?.usergroup && 
                        (user.usergroup.includes('trainer') || 
                         user.usergroup.includes('yoga') || 
                         user.usergroup.includes('nutritionist'));
  
  // Get biometric type name based on platform
  const biometricTypeName = Platform.OS === 'ios' ? 'Face ID' : 'Fingerprint';
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left']}>
      <ScrollView>
        <View style={styles.header}>
          {isAuthenticated && user ? (
            <>
              <TouchableOpacity 
                style={styles.avatarTouchable}
                onPress={profileData ? handleViewProfile : handleCreateProfile}
              >
                {profileImage ? (
                  <Image 
                    source={{ uri: profileImage }} 
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.avatarContainer}>
                    <User size={40} color={colors.white} />
                  </View>
                )}
              </TouchableOpacity>
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <View style={styles.subscriptionBadge}>
                <Text style={styles.subscriptionText}>{user.planname || user.subscription || 'Free'} Plan</Text>
              </View>
              {isProfessional && (
                <View style={styles.professionalBadge}>
                  <Text style={styles.professionalText}>{user.usergroup}</Text>
                </View>
              )}
            </>
          ) : (
            <>
              <View style={styles.avatarContainer}>
                <User size={40} color={colors.white} />
              </View>
              <Text style={styles.userName}>Guest User</Text>
              <Text style={styles.userEmail}>Sign in to access all features</Text>
              
              <TouchableOpacity 
                style={styles.loginButton}
                onPress={handleLogin}
              >
                <Text style={styles.loginButtonText}>Sign In / Register</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
        
        {isAuthenticated && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account</Text>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={navigateToDashboard}
              >
                <User size={20} color={colors.primary} />
                <Text style={styles.menuItemText}>Dashboard</Text>
              </TouchableOpacity>
              
              {isProfessional && (
                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={navigateToLeadsDashboard}
                >
                  <BarChart3 size={20} color={colors.primary} />
                  <Text style={styles.menuItemText}>Leads Dashboard</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={profileData ? handleViewProfile : handleCreateProfile}
              >
                <UserCircle size={20} color={colors.primary} />
                <Text style={styles.menuItemText}>
                  {profileData ? 'View Profile' : 'Create Profile'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.menuItem}>
                <Settings size={20} color={colors.primary} />
                <Text style={styles.menuItemText}>Settings</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.menuItem}>
                <CreditCard size={20} color={colors.primary} />
                <Text style={styles.menuItemText}>Subscription</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Preferences</Text>
              
              <TouchableOpacity style={styles.menuItem}>
                <Bell size={20} color={colors.primary} />
                <Text style={styles.menuItemText}>Notifications</Text>
              </TouchableOpacity>
              
              {isBiometricsAvailable && (
                <View style={styles.menuItem}>
                  <Fingerprint size={20} color={colors.primary} />
                  <View style={styles.toggleContainer}>
                    <Text style={styles.menuItemText}>{biometricTypeName} Login</Text>
                    <Switch
                      value={isBiometricsEnabled}
                      onValueChange={handleToggleBiometrics}
                      trackColor={{ false: colors.grayLight, true: colors.primaryLight }}
                      thumbColor={isBiometricsEnabled ? colors.primary : colors.gray}
                      ios_backgroundColor={colors.grayLight}
                    />
                  </View>
                </View>
              )}
              
              <TouchableOpacity style={styles.menuItem}>
                <Shield size={20} color={colors.primary} />
                <Text style={styles.menuItemText}>Privacy & Security</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saved</Text>
          
          <TouchableOpacity style={styles.menuItem}>
            <Heart size={20} color={colors.primary} />
            <Text style={styles.menuItemText}>Favorite Professionals</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <Clock size={20} color={colors.primary} />
            <Text style={styles.menuItemText}>Recent Searches</Text>
          </TouchableOpacity>
        </View>
        
        {isAuthenticated && (
          <View style={styles.section}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleLogout}
            >
              <LogOut size={20} color={colors.error} />
              <Text style={[styles.menuItemText, { color: colors.error }]}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>Version 1.0.0</Text>
          <Text style={styles.footerText}>Terms of Service | Privacy Policy</Text>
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
    backgroundColor: '#734f96',
    padding: 24,
    alignItems: 'center',
  },
  avatarTouchable: {
    marginBottom: 16,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: colors.white,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 16,
  },
  subscriptionBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginBottom: 8,
  },
  subscriptionText: {
    color: colors.white,
    fontWeight: '500',
  },
  professionalBadge: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  professionalText: {
    color: colors.white,
    fontWeight: '500',
  },
  loginButton: {
    backgroundColor: colors.white,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  loginButtonText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 16,
  },
  toggleContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 8,
  },
});
