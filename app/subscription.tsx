import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { Check, X, ArrowLeft } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useAuthStore, SubscriptionType } from '../store/auth-store';
import { authAPI } from '../services/api';

interface SubscriptionParams {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  usergroup: string;
}

export default function SubscriptionScreen() {
  const router = useRouter();
  const authStore = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionType | null>(null);
  const [error, setError] = useState('');
  const params = useLocalSearchParams<SubscriptionParams>();
  const {
    username,
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
    usergroup
  } = params;
  
  const handleSelectPlan = async (plan: SubscriptionType) => {
    setSelectedPlan(plan);
    
    // Get plan amount based on selection
    let amount = 0;
    switch (plan) {
      case 'Standard':
        amount = 9.99;
        break;
      case 'Premier':
        amount = 19.99;
        break;
      case 'Ultimate':
        amount = 29.99;
        break;
      default:
        amount = 0;
    }

    
    // If it's a free plan, handle it directly
    if (plan === 'Free') {
      try {
        // First API call
        const data = {
          'username': username,
          'first_name': firstName,
          'last_name':lastName,
          'email': email,
          'password': password,
          'confirm_password': confirmPassword,
          'group': usergroup
        };
        const response1 = await fetch('https://www.pophealthgenius.com/api/registerview/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data)
        });

        if (!response1.ok) {
          throw new Error('Registration failed');
        }
        const userplan = {
          'username': username,
          'stripe_customer_id': 'None',
          'planname': plan,
          'planstatus': 'Active',
          'planstartdate': new Date().toISOString().split('T')[0],
          'planenddate': '9999-12-31 00:00:00',
          'stripe_subscription_id': 'None',
          'stripe_plan_id': 'None',
          'validTs': '9999-12-31 00:00:00'
        };
        // Second API call
        const response2 = await fetch('https://www.pophealthgenius.com/api/registeruserplanview/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
            body: JSON.stringify(userplan)
        });

        if (!response2.ok) {
          throw new Error('Subscription failed');
        }

        // If both calls are successful, route to appropriate dashboard with params
        if (usergroup === 'Member') {
          router.push({
            pathname: '/dashboard',
            params: {
              username,
              firstName,
              lastName,
              email,
              usergroup,
              plan,
              planstatus: 'Active',
              planstartdate: new Date().toISOString().split('T')[0]
            }
          });
        } else {
          router.push({
            pathname: '/professional-dashboard',
            params: {
              username,
              firstName,
              lastName,
              email,
              usergroup,
              plan,
              planstatus: 'Active',
              planstartdate: new Date().toISOString().split('T')[0]
            }
          });
        }

      } catch (error) {
        console.error('Error:', error);
        Alert.alert('Error', 'Registration or subscription failed. Please try again.');
      }
    } else {
      // For paid plans, navigate to payment page
      router.push({
        pathname: '/payment',
        params: {
          planType: plan,
          username: username,
          firstName: firstName,
          lastName: lastName,
          longname: firstName + ' ' + lastName,
          password: password,
          confirmPassword: confirmPassword,
          usergroup: usergroup,
          planstatus: 'Active',
          planstartdate: new Date().toISOString().split('T')[0],
          planenddate: '9999-12-31 00:00:00' ,
          amount: amount 
        }
      });
    }
  };
  


  const PlanFeature = ({ included, text }: { included: boolean; text: string }) => (
    <View style={styles.featureRow}>
      {included ? (
        <Check size={18} color={colors.success} />
      ) : (
        <X size={18} color={colors.gray} />
      )}
      <Text style={[styles.featureText, !included && styles.featureTextDisabled]}>
        {text}
      </Text>
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <Stack.Screen 
        options={{
          title: 'Choose a Plan',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
          ),
        }} 
      />
      
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Your Subscription</Text>
          <Text style={styles.subtitle}>
            Choose the plan that works best for you
          </Text>
        </View>
        
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
        
        {/* Free Plan */}
        <View style={[styles.planCard, styles.activePlanCard]}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>Free Plan</Text>
            <Text style={styles.planPrice}>$0</Text>
            <Text style={styles.planPeriod}>forever</Text>
          </View>
          
          <View style={styles.planFeatures}>
            <PlanFeature included={true} text="Basic search functionality" />
            <PlanFeature included={true} text="View professional profiles" />
            <PlanFeature included={true} text="Limited messaging" />
            <PlanFeature included={false} text="Advanced filters" />
            <PlanFeature included={false} text="Booking appointments" />
            <PlanFeature included={false} text="Priority support" />
          </View>
          
          <TouchableOpacity 
            style={[styles.selectButton, styles.freeButton]}
            onPress={() => handleSelectPlan('Free')}
            disabled={isLoading}
          >
            {isLoading && selectedPlan === 'Free' ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Text style={styles.selectButtonText}>Select Free Plan</Text>
            )}
          </TouchableOpacity>
        </View>
        
        {/* Standard Plan */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>Standard Plan</Text>
            <Text style={styles.planPrice}>$9.99</Text>
            <Text style={styles.planPeriod}>per month</Text>
          </View>
          
          <View style={styles.planFeatures}>
            <PlanFeature included={true} text="All Free features" />
            <PlanFeature included={true} text="Advanced search filters" />
            <PlanFeature included={true} text="Unlimited messaging" />
            <PlanFeature included={true} text="Book appointments" />
            <PlanFeature included={false} text="Priority support" />
            <PlanFeature included={false} text="Personalized recommendations" />
          </View>
          
          <TouchableOpacity 
            style={styles.selectButton}
            onPress={() => handleSelectPlan('Standard')}
            disabled={isLoading}
          >
            {isLoading && selectedPlan === 'Standard' ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Text style={styles.selectButtonText}>Select Standard Plan</Text>
            )}
          </TouchableOpacity>
        </View>
        
        {/* Premier Plan */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>Premier Plan</Text>
            <Text style={styles.planPrice}>$19.99</Text>
            <Text style={styles.planPeriod}>per month</Text>
          </View>
          
          <View style={styles.planFeatures}>
            <PlanFeature included={true} text="All Standard features" />
            <PlanFeature included={true} text="Priority support" />
            <PlanFeature included={true} text="Personalized recommendations" />
            <PlanFeature included={true} text="Exclusive content" />
            <PlanFeature included={true} text="Health tracking tools" />
            <PlanFeature included={false} text="1-on-1 consultation" />
          </View>
          
          <TouchableOpacity 
            style={styles.selectButton}
            onPress={() => handleSelectPlan('Premier')}
            disabled={isLoading}
          >
            {isLoading && selectedPlan === 'Premier' ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Text style={styles.selectButtonText}>Select Premier Plan</Text>
            )}
          </TouchableOpacity>
        </View>
        
        {/* Ultimate Plan */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>Ultimate Plan</Text>
            <Text style={styles.planPrice}>$29.99</Text>
            <Text style={styles.planPeriod}>per month</Text>
          </View>
          
          <View style={styles.planFeatures}>
            <PlanFeature included={true} text="All Premier features" />
            <PlanFeature included={true} text="1-on-1 consultation" />
            <PlanFeature included={true} text="Custom fitness plans" />
            <PlanFeature included={true} text="Nutrition analysis" />
            <PlanFeature included={true} text="24/7 support" />
            <PlanFeature included={true} text="Family account sharing" />
          </View>
          
          <TouchableOpacity 
            style={styles.selectButton}
            onPress={() => handleSelectPlan('Ultimate')}
            disabled={isLoading}
          >
            {isLoading && selectedPlan === 'Ultimate' ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Text style={styles.selectButtonText}>Select Ultimate Plan</Text>
            )}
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
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textLight,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
  },
  planCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  activePlanCard: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  planHeader: {
    padding: 16,
    backgroundColor: colors.grayLight,
    alignItems: 'center',
  },
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
  },
  planPeriod: {
    fontSize: 14,
    color: colors.textLight,
  },
  planFeatures: {
    padding: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
  },
  featureTextDisabled: {
    color: colors.gray,
  },
  selectButton: {
    backgroundColor: colors.primary,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    height: 50,
    justifyContent: 'center',
  },
  freeButton: {
    backgroundColor: colors.success,
  },
  selectButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
