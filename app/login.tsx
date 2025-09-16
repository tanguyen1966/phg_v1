import React, { useState, useEffect } from 'react';
import { dashboardAPI, profileAPI } from '../services/api';
import Logo from '../components/Logo';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Image,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, ArrowLeft, Fingerprint } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/auth-store';
import { authAPI } from '../services/api';
import ReactNativeBiometrics from 'react-native-biometrics';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }) {
  const { login, loginWithBiometrics, biometrics, checkBiometricStatus } = useAuthStore();
  
  // Form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Biometric state
  const [isBiometricsAvailable, setIsBiometricsAvailable] = useState(false);
  const [isBiometricsEnabled, setIsBiometricsEnabled] = useState(false);
  
  useEffect(() => {
    const checkBiometrics = async () => {
      try {
        const rnBiometrics = new ReactNativeBiometrics();
        const { available } = await rnBiometrics.isSensorAvailable();
        setIsBiometricsAvailable(available);
        const userJson = await AsyncStorage.getItem('fitness-auth-storage');
        if (userJson) {
          const userData = JSON.parse(userJson);
          const biometricState = userData?.state?.biometrics;
          if (biometricState?.isEnabled && biometricState?.deviceId) {
            setIsBiometricsEnabled(true);
          } else {
            setIsBiometricsEnabled(false);
          }
        } else {
          setIsBiometricsEnabled(false);
        }
      } catch (error) {
        setIsBiometricsEnabled(false);
      }
    };
    checkBiometrics();
  }, []);
  
  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }
    setIsLoading(true);
    setError('');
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
      if (response.ok && data.token) {
        const user = {
          username: data.username,
          longname: data.longname,
          firstname: data.firstName,
          lastname: data.lastName,
          email: data.email,
          usergroup: data.usergroup,
          imagename: data.imagename,
          planname: data.planname,
          planstatus: data.planstatus,
          planstartdate: data.planstartdate,
          token: data.token,
          subscription: data.planname || 'Free'
        };
        login(user);
        const isProfessional = data.usergroup && 
          (data.usergroup.includes('Trainer') || 
            data.usergroup.includes('Yoga') || 
            data.usergroup.includes('Nutritionist'));
        if (isProfessional) {
          navigation.navigate('ProfessionalDashboard', { user });
        } else {
          navigation.navigate('Dashboard', { user });
        }
      } else {
        setError(data.message || 'Invalid username or password');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!isBiometricsAvailable) {
      Alert.alert(
        'Biometric Authentication Not Available',
        'Your device does not support biometric authentication or you have not set it up in your device settings.'
      );
      return;
    }
    if (!isBiometricsEnabled) {
      Alert.alert(
        'Biometric Login Not Enabled',
        'Please enable biometric login in your account settings first.'
      );
      return;
    }
    try {
      const rnBiometrics = new ReactNativeBiometrics();
      const { success } = await rnBiometrics.simplePrompt({ promptMessage: 'Authenticate to login' });
      if (success) {
        const biometricLoginSuccess = await loginWithBiometrics();
        if (biometricLoginSuccess) {
          navigation.navigate('Dashboard');
        } else {
          setError('Biometric login failed.');
        }
      } else {
        setError('Biometric authentication was cancelled or failed.');
      }
    } catch (error) {
      setError('An error occurred during biometric authentication.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.logoContainer}>
          <Logo size="large" />
        </View>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Sign In</Text>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff size={20} color={colors.gray} />
              ) : (
                <Eye size={20} color={colors.gray} />
              )}
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.loginButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>
          {isBiometricsAvailable && isBiometricsEnabled && (
            <TouchableOpacity
              style={styles.biometricButton}
              onPress={handleBiometricLogin}
            >
              <Fingerprint size={22} color={colors.primary} />
              <Text style={styles.biometricButtonText}>Sign in with Biometrics</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 48,
    marginBottom: 24,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
  },
  passwordContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 18,
  },
  loginButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  loginButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  biometricButtonText: {
    color: colors.primary,
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
  errorText: {
    color: 'red',
    marginBottom: 12,
    textAlign: 'center',
  },
});
