import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';

interface PaymentParams {
  planType: string;
  username: string;
  firstName: string;
  lastName: string;
  longname: string;
  usergroup: string;
  planstatus: string;
  planstartdate: string;
  planenddate: string;
  amount: string;
}

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<PaymentParams>();
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);

  useEffect(() => {
    const loadPaymentDetails = async () => {
      try {
        const details = await AsyncStorage.getItem('paymentDetails');
        if (details) {
          const parsedDetails = JSON.parse(details);
          console.log('Loaded Payment Details:', parsedDetails);
          setPaymentDetails(parsedDetails);
          await AsyncStorage.removeItem('paymentDetails');
        }
      } catch (error) {
        console.error('Error loading payment details:', error);
      }
    };

    loadPaymentDetails();
  }, []);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleContinue = () => {
    // Determine which dashboard to navigate to based on usergroup
    const dashboardPath = params.usergroup === 'Member' ? '/dashboard' : '/professional-dashboard';
    
    router.push({
      pathname: dashboardPath,
      params: {
        username: params.username,
        firstName: params.firstName,
        lastName: params.lastName,
        email: params.email,
        usergroup: params.usergroup,
        plan: params.planType,
        planstatus: params.planstatus,
        planstartdate: params.planstartdate
      }
    });
  };

  console.log('Current usergroup:', params.usergroup);

  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <Stack.Screen
        options={{
          title: 'Payment Successful',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={handleContinue}>
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.content}>
        <View style={styles.successHeader}>
          <CheckCircle2 size={64} color={colors.success} />
          <Text style={styles.successTitle}>Payment Successful!</Text>
          <Text style={styles.successMessage}>
            Thank you for subscribing to Pop Health Genius. Your payment has been processed successfully.
          </Text>
        </View>

        {paymentDetails && (
          <View style={styles.detailsContainer}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Information</Text>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Transaction ID</Text>
                <Text style={styles.value}>{paymentDetails.transactionId}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Amount Paid</Text>
                <Text style={styles.value}>${paymentDetails.totalAmount}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Payment Method</Text>
                <Text style={styles.value}>{paymentDetails.paymentMethod}</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Subscription Details</Text>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Plan Type</Text>
                <Text style={styles.value}>{paymentDetails.planType}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Start Date</Text>
                <Text style={styles.value}>{formatDate(new Date())}</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customer Information</Text>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.value}>{paymentDetails.name}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{paymentDetails.email}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.label}>Username</Text>
                <Text style={styles.value}>{paymentDetails.username}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleContinue}
            >
              <Text style={styles.buttonText}>
                Continue to {params.usergroup === 'Member' ? 'Dashboard' : 'Professional Dashboard'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
  },
  successHeader: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: colors.success + '10',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.success,
    marginTop: 16,
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 24,
  },
  detailsContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  label: {
    fontSize: 16,
    color: colors.text,
  },
  value: {
    fontSize: 16,
    color: colors.textDark,
    fontWeight: '500',
  },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 
