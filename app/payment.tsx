import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CreditCard, Apple, DollarSign, ChevronDown } from 'lucide-react-native';
import { colors } from '../constants/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StripeProvider, CardField, useStripe } from '@stripe/stripe-react-native';

type PaymentSearchParams = {
  planType?: string;
  amount?: string;
  username?: string;
  longname?: string;
  usergroup?: string;
  password?: string;
  confirmPassword?: string;
  imagename?: string;
  planstatus?: string;
  planstartdate?: string;
  planenddate?: string;
  planPrice?: string;
}

type PaymentMethod = 'credit_card' | 'apple_pay' | 'cash_app';

const STATES = [
  { label: 'Select a state', value: '' },
  { label: 'Arizona', value: 'AZ' },
  { label: 'California', value: 'CA' },
  { label: 'Florida', value: 'FL' },
  { label: 'Illinois', value: 'IL' },
  { label: 'New York', value: 'NY' },
  { label: 'Texas', value: 'TX' },
];

const stateOptions = [
  'Arizona',
  'California',
  'Florida',
  'Illinois',
  'New York',
  'New Jersey',
  'Texas'
];

function PaymentScreenContent() {
  const router = useRouter();
  const params = useLocalSearchParams<PaymentSearchParams>();
  const amount = params.amount ? parseFloat(params.amount) : 0;
  const { createPaymentMethod } = useStripe();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('credit_card');
  const [cardComplete, setCardComplete] = useState(false);
  
  // Credit Card Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [showStateDropdown, setShowStateDropdown] = useState(false);

  // Add logging for incoming parameters
  console.log('Payment Screen Parameters:', {
    planType: params.planType,
    amount: params.amount,
    username: params.username,
    usergroup: params.usergroup,
    password: params.password,
    confirmPassword: params.confirmPassword,
    longname: params.longname,
    imagename: params.imagename,
    planstatus: params.planstatus
  });

  const formData = {
    firstName: '',
    lastName: '',
    email: email || '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    cashAppUsername: '',
  };

  const handlePayment = async () => {
    setIsLoading(true);
    setError('');

    try {
      if (!cardComplete) {
        throw new Error('Please enter complete card details');
      }

      console.log("all fields",firstName,lastName,email,address,city,state, zipCode)
      if (!firstName || !lastName || !email || !address || !city || !state || !zipCode) {
        throw new Error('Please fill in all required fields');
      }

      // Create payment method
      const { paymentMethod: stripePaymentMethod, error: paymentMethodError } = await createPaymentMethod({
        paymentMethodType: 'Card',
        paymentMethodData: {
          billingDetails: {
            name: `${firstName} ${lastName}`,
            email: email,
            address: {
              line1: address,
              city: city,
              state: state,
              postalCode: zipCode,
              country: 'US',
            },
          },
        },
      });

      if (paymentMethodError) {
        throw new Error(paymentMethodError.message);
      }

      if (!stripePaymentMethod?.id) {
        throw new Error('Failed to create payment method');
      }

      // Calculate tax and total amounts
      const planfee = amount;
      const tax_amount = (planfee * 0.00).toFixed(2);
      const total_amount = (planfee * 1.00).toFixed(2);

      const response = await fetch('https://www.pophealthgenius.com/api/createpaymentintent/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentMethodId: stripePaymentMethod.id,
          planfee: planfee,
          amount: total_amount,
          tax_amount: tax_amount,
          email: email,
          paymentmethod: paymentMethod,
          username: params.username || '',
          longname: params.longname || '',
          planType: params.planType || '',
          usergroup: params.usergroup || '',
          imagename: params.imagename || '',
          planname: params.planType || '',
          planstatus: params.planstatus || 'active',
          planstartdate: params.planstartdate || new Date().toISOString(),
          planenddate: params.planenddate || '',
          planprice: amount.toString(),
          billingDetails: {
            firstName,
            lastName,
            email,
            address: {
              line1: address,
              city,
              state,
              postal_code: zipCode,
              country: 'US',
            },
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Payment failed');
      }
      const data2 = {
        'username': params.username,
        'first_name': firstName,
        'last_name':lastName,
        'email': email,
        'password': params.password,
        'confirm_password': params.confirmPassword,
        'group': params.usergroup
      };
      const response1 = await fetch('https://www.pophealthgenius.com/api/registerview/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data2)
      });

      if (!response1.ok) {
        throw new Error('Registration failed');
      }     // Store the returned data
      const {
        customer_id,
        subscription_id,
        client_secret,
        tax_amount: returnedTaxAmount,
        total_amount: returnedTotalAmount,
        transactionId
      } = data;

      // Navigate to payment success page with all details
      const paymentDetails = {
        transactionId: transactionId,
        amount: amount.toFixed(2),
        paymentMethod: paymentMethod === 'credit_card' ? 'Credit Card' : 
                      paymentMethod === 'apple_pay' ? 'Apple Pay' : 'Cash App',
        planType: params.planType || '',
        email: email,
        name: `${firstName} ${lastName}`,
        username: params.username || '',
        customerId: customer_id,
        subscriptionId: subscription_id,
        totalAmount: (parseFloat(returnedTotalAmount) / 100).toFixed(2),
        taxAmount: (parseFloat(returnedTaxAmount) / 100).toFixed(2),
        usergroup: params.usergroup || 'Member',
        imagename: params.imagename || '',
        planname: params.planType || '',
        planstatus: 'active'
      };

      // Store payment details in AsyncStorage for the success page
      await AsyncStorage.setItem('paymentDetails', JSON.stringify(paymentDetails));
      
      // Navigate to the success page
      router.push({
        pathname: '/payment-success',
        params: {
          planType: params.planType,
          username: params.username,
          firstName: firstName,
          lastName: lastName,
          longname: firstName + ' ' + lastName,
          usergroup: params.usergroup,
          planstatus: 'Active',
          planstartdate: new Date().toISOString().split('T')[0],
          planenddate: '9999-12-31 00:00:00' ,
          amount: amount 
        }
      });
    } catch (err: any) {
      setError(err.message || 'An error occurred during payment');
      Alert.alert('Error', err.message || 'Payment failed');
    } finally {
      setIsLoading(false);
    }
  };

  const renderPaymentMethodSelector = () => (
    <View style={styles.paymentMethodContainer}>
      <Text style={styles.sectionTitle}>Payment Method</Text>
      <View style={styles.paymentOptions}>
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === 'credit_card' && styles.selectedPaymentOption,
          ]}
          onPress={() => setPaymentMethod('credit_card')}
        >
          <CreditCard size={24} color={paymentMethod === 'credit_card' ? colors.primary : colors.text} />
          <Text style={[
            styles.paymentOptionText,
            paymentMethod === 'credit_card' && styles.selectedPaymentOptionText,
          ]}>Credit Card</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === 'apple_pay' && styles.selectedPaymentOption,
          ]}
          onPress={() => setPaymentMethod('apple_pay')}
        >
          <Apple size={24} color={paymentMethod === 'apple_pay' ? colors.primary : colors.text} />
          <Text style={[
            styles.paymentOptionText,
            paymentMethod === 'apple_pay' && styles.selectedPaymentOptionText,
          ]}>Apple Pay</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === 'cash_app' && styles.selectedPaymentOption,
          ]}
          onPress={() => setPaymentMethod('cash_app')}
        >
          <DollarSign size={24} color={paymentMethod === 'cash_app' ? colors.primary : colors.text} />
          <Text style={[
            styles.paymentOptionText,
            paymentMethod === 'cash_app' && styles.selectedPaymentOptionText,
          ]}>Cash App</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCreditCardForm = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Payment Details</Text>
      
      <View style={styles.formSection}>
        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Text style={styles.label}>First Name</Text>
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="John"
            />
          </View>
          <View style={styles.halfWidth}>
            <Text style={styles.label}>Last Name</Text>
            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Doe"
            />
          </View>
        </View>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="john@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.formSection}>
        <Text style={styles.label}>Card Information</Text>
        <CardField
          postalCodeEnabled={false}
          onCardChange={(cardDetails) => {
            setCardComplete(cardDetails.complete);
          }}
          style={styles.cardField}
        />
      </View>

      <View style={styles.formSection}>
        <Text style={styles.label}>Billing Address</Text>
        <TextInput
          style={[styles.input, styles.marginBottom]}
          value={address}
          onChangeText={setAddress}
          placeholder="Street address"
        />
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>City</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="City"
            placeholderTextColor={colors.grayLight}
          />
        </View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>State</Text>
          <View style={styles.input}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => {
                Alert.alert(
                  'Select State',
                  '',
                  stateOptions.map(state => ({
                    text: state,
                    onPress: () => setState(state)
                  }))
                  .concat([{ text: 'Cancel', style: 'cancel' }])
                );
              }}
            >
              <Text style={[
                styles.dropdownButtonText,
                !state && { color: colors.grayLight }
              ]}>
                {state || 'Select State'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Zip Code</Text>
          <TextInput
            style={styles.input}
            value={zipCode}
            onChangeText={setZipCode}
            placeholder="Enter your zip code"
            placeholderTextColor={colors.grayLight}
            keyboardType="number-pad"
          />
        </View>
      </View>
    </View>
  );

  const renderApplePayForm = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Payment Details</Text>
      
      <View style={styles.row}>
        <View style={styles.halfWidth}>
          <Text style={styles.label}>First Name</Text>
          <TextInput
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
            placeholder="John"
          />
        </View>
        <View style={styles.halfWidth}>
          <Text style={styles.label}>Last Name</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
            placeholder="Doe"
          />
        </View>
      </View>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="john@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Billing Address</Text>
      <TextInput
        style={styles.input}
        value={address}
        onChangeText={setAddress}
        placeholder="Street address"
      />
      
      <View style={styles.row}>
        <View style={styles.halfWidth}>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="City"
          />
        </View>
        <View style={styles.quarterWidth}>
          <TextInput
            style={styles.input}
            value={state}
            onChangeText={setState}
            placeholder="State"
            autoCapitalize="characters"
            maxLength={2}
          />
        </View>
        <View style={styles.quarterWidth}>
          <TextInput
            style={styles.input}
            value={zipCode}
            onChangeText={setZipCode}
            placeholder="ZIP"
            keyboardType="numeric"
            maxLength={5}
          />
        </View>
      </View>

      <View style={styles.applePayInfo}>
        <Text style={styles.infoText}>
          You will be redirected to Apple Pay to complete your payment securely.
        </Text>
      </View>
    </View>
  );

  const renderCashAppForm = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Payment Details</Text>
      
      <View style={styles.row}>
        <View style={styles.halfWidth}>
          <Text style={styles.label}>First Name</Text>
          <TextInput
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
            placeholder="John"
          />
        </View>
        <View style={styles.halfWidth}>
          <Text style={styles.label}>Last Name</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
            placeholder="Doe"
          />
        </View>
      </View>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="john@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Cash App Handle</Text>
      <TextInput
        style={styles.input}
        placeholder="$username"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Phone Number</Text>
      <TextInput
        style={styles.input}
        placeholder="(123) 456-7890"
        keyboardType="phone-pad"
      />

      <View style={styles.cashAppInfo}>
        <Text style={styles.infoText}>
          After clicking "Pay", you'll receive a payment request in your Cash App. Open the app to complete the payment.
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <Stack.Screen
        options={{
          title: 'Payment',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.content}>
        <View style={styles.orderSummary}>
          <Text style={styles.title}>Subscribe to PHG</Text>
          <View style={styles.planDetails}>
            <Text style={styles.planName}>{params.planType} Plan</Text>
            <Text style={styles.planBilling}>Billed {params.planType} monthly</Text>
            <Text style={styles.amount}>${amount.toFixed(2)}</Text>
          </View>
          
          <View style={styles.subtotalRow}>
            <Text style={styles.subtotalLabel}>Subtotal</Text>
            <Text style={styles.subtotalAmount}>${amount.toFixed(2)}</Text>
          </View>
          
          <View style={styles.taxRow}>
            <Text style={styles.taxLabel}>Tax to be calculated</Text>
          </View>
          
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total due today</Text>
            <Text style={styles.totalAmount}>${amount.toFixed(2)}</Text>
          </View>
        </View>

        {renderPaymentMethodSelector()}
        
        {paymentMethod === 'credit_card' && renderCreditCardForm()}
        {paymentMethod === 'apple_pay' && renderApplePayForm()}
        {paymentMethod === 'cash_app' && renderCashAppForm()}

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.payButton, isLoading && styles.payButtonDisabled]}
          onPress={handlePayment}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={colors.white} size="small" />
          ) : (
            <Text style={styles.payButtonText}>
              Pay ${amount.toFixed(2)}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function PaymentScreen() {
  return (
    <StripeProvider publishableKey="pk_test_51QxV8AH9TnfAlauaFiLgzRKAprrPUXPXXnjshMEB66jhpvfSYfbMfbZ0favyDvc3Oov79icZwt9KIcvB6339c06y00gMHXC4eD">
      <PaymentScreenContent />
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
    position: 'relative',
    zIndex: 1,
  },
  orderSummary: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 20,
  },
  planDetails: {
    marginBottom: 20,
  },
  planName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.white,
  },
  planBilling: {
    fontSize: 14,
    color: colors.white + 'CC',
    marginBottom: 8,
  },
  amount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.white + '40',
  },
  subtotalLabel: {
    color: colors.white,
  },
  subtotalAmount: {
    color: colors.white,
    fontWeight: '600',
  },
  taxRow: {
    marginBottom: 8,
  },
  taxLabel: {
    color: colors.white + 'CC',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.white + '40',
  },
  totalLabel: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  totalAmount: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  paymentMethodContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 16,
  },
  paymentOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentOption: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 8,
  },
  selectedPaymentOption: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  paymentOptionText: {
    color: colors.text,
    fontSize: 14,
  },
  selectedPaymentOptionText: {
    color: colors.primary,
    fontWeight: '500',
  },
  formContainer: {
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  halfWidth: {
    flex: 1,
  },
  quarterWidth: {
    flex: 0.5,
  },
  label: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#1F2937',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    backgroundColor: '#fff',
    height: 56,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 8,
  },
  picker: {
    height: 56,
    width: '100%',
    color: '#1F2937',
    backgroundColor: 'transparent',
  },
  description: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
  },
  errorContainer: {
    backgroundColor: colors.error + '10',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
  },
  payButton: {
    backgroundColor: '#22C55E',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 32,
  },
  payButtonDisabled: {
    opacity: 0.7,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  applePayInfo: {
    backgroundColor: colors.primary + '10',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
  },
  cashAppInfo: {
    backgroundColor: colors.success + '10',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
  },
  infoText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  formSection: {
    marginBottom: 32,
    position: 'relative',
    zIndex: 1,
  },
  marginBottom: {
    marginBottom: 16,
  },
  twoThirdsWidth: {
    flex: 2,
  },
  oneThirdWidth: {
    flex: 1,
    position: 'relative',
    zIndex: 1000,
  },
  sixtyWidth: {
    flex: 3,
  },
  fortyWidth: {
    flex: 2,
  },
  dropdownButton: {
    flex: 1,
    justifyContent: 'center',
  },
  dropdownButtonText: {
    fontSize: 16,
    color: colors.text,
  },
  inputGroup: {
    marginBottom: 16,
  },
  cardField: {
    width: '100%',
    height: 50,
    marginVertical: 8,
  },
}); 
