import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../store/auth-store';
import { colors } from '../constants/colors';
import { Fingerprint, Mail, Lock } from 'lucide-react-native';

export default function SignInScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const router = useRouter();
  const { login } = useAuthStore();

  useEffect(() => {
    checkBiometricSettings();
  }, []);

  const checkBiometricSettings = async () => {
    try {
      const biometricEnabled = await AsyncStorage.getItem('biometricEnabled');
      const deviceId = await AsyncStorage.getItem('deviceId');
      const lastUsername = await AsyncStorage.getItem('lastUsername');

      if (biometricEnabled === 'true' && deviceId && lastUsername) {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (hasHardware && isEnrolled) {
          const result = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Login with Face ID',
            fallbackLabel: 'Use password instead'
          });

          if (result.success) {
            // Attempt biometric login
            const response = await fetch('https://www.pophealthgenius.com/api/biometric/login/', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                username: lastUsername,
                device_id: deviceId
              }),
            });

            if (response.ok) {
              const data = await response.json();
              await AsyncStorage.setItem('authToken', data.token);
              
              // Get user role
              const userRole = await AsyncStorage.getItem('userRole');
              if (userRole === 'Member') {
                router.push('dashboard');
              } else {
                router.push('professional-dashboard');
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Biometric login error:', error);
      // Silently fail and show regular login form
    }
  };

  const handleLogin = async () => {
    try {
      const response = await fetch('https://www.pophealthgenius.com/api/loginview/', {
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

      if (response.ok) {
        await AsyncStorage.setItem('authToken', data.token);
        await AsyncStorage.setItem('lastUsername', username);

        // Check for biometric capability
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (hasHardware && isEnrolled) {
          Alert.alert(
            'Enable Face ID',
            'Would you like to enable Face ID for faster login?',
            [
              {
                text: 'No Thanks',
                onPress: () => {
                  // Navigate directly to dashboard instead of login screen
                  router.push('dashboard');
                },
                style: 'cancel',
              },
              {
                text: 'Enable',
                onPress: async () => {
                  try {
                    const deviceId = `${username}_${Date.now()}`;
                    
                    const biometricResponse = await fetch('https://www.pophealthgenius.com/api/biometric/enable/', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Token ${data.token}`,
                      },
                      body: JSON.stringify({
                        device_id: deviceId,
                        enabled: true,
                      }),
                    });

                    if (biometricResponse.ok) {
                      await AsyncStorage.setItem('biometricEnabled', 'true');
                      await AsyncStorage.setItem('deviceId', deviceId);
                      
                      // Navigate directly to dashboard instead of login screen
                      router.push('dashboard');
                    }
                  } catch (error) {
                    console.error('Error enabling biometrics:', error);
                    // Still navigate to dashboard if biometric setup fails
                    router.push('dashboard');
                  }
                },
              },
            ],
          );
        } else {
          // No biometric capability, navigate directly to dashboard
          router.push('dashboard');
        }
      } else {
        Alert.alert('Error', data.detail || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'Login failed. Please try again.');
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Sign In',
          headerBackTitle: 'Back',
        }}
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.formContainer}>
          <Text style={styles.title}>Sign In</Text>
          
          <View style={styles.inputContainer}>
            <Mail size={20} color={colors.gray} />
            <TextInput
              style={styles.input}
              placeholder="Username"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={20} color={colors.gray} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            style={styles.signInButton}
            onPress={handleLogin}
          >
            <Text style={styles.signInButtonText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.registerButton}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.registerButtonText}>
              Don't have an account? Register
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  formContainer: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    height: 50,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: colors.text,
  },
  signInButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  signInButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  registerButtonText: {
    color: colors.primary,
    fontSize: 16,
  },
}); 
