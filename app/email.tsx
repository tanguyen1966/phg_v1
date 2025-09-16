import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { X, Send } from 'lucide-react-native';
import { colors } from '../constants/colors';

interface EmailParams {
  username?: string;
  email?: string;
}

export default function EmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<EmailParams>();
  const [fromEmail, setFromEmail] = useState(params.email || '');
  const [toEmail, setToEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!fromEmail || !toEmail || !subject || !body) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsSending(true);
    try {
      // TODO: Implement email sending logic
      Alert.alert(
        'Success',
        'Email sent successfully',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send email');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <Stack.Screen
        options={{
          title: 'New Email',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity 
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <X size={24} color={colors.primary} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity 
              onPress={handleSend}
              style={[styles.headerButton, isSending && styles.headerButtonDisabled]}
              disabled={isSending}
            >
              <Send size={24} color={isSending ? colors.textLight : colors.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>From:</Text>
            <TextInput
              style={styles.input}
              value={fromEmail}
              onChangeText={setFromEmail}
              placeholder="Your email"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={false}
            />
          </View>

          <View style={styles.separator} />

          <View style={styles.inputContainer}>
            <Text style={styles.label}>To:</Text>
            <TextInput
              style={styles.input}
              value={toEmail}
              onChangeText={setToEmail}
              placeholder="Recipient's email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.separator} />

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Subject:</Text>
            <TextInput
              style={styles.input}
              value={subject}
              onChangeText={setSubject}
              placeholder="Email subject"
            />
          </View>

          <View style={styles.separator} />

          <TextInput
            style={styles.bodyInput}
            value={body}
            onChangeText={setBody}
            placeholder="Write your message..."
            multiline
            textAlignVertical="top"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  headerButton: {
    padding: 8,
  },
  headerButtonDisabled: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  label: {
    width: 80,
    fontSize: 16,
    color: colors.textDark,
    fontWeight: '500',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.textDark,
    paddingVertical: 4,
  },
  bodyInput: {
    fontSize: 16,
    color: colors.textDark,
    paddingVertical: 16,
    minHeight: 200,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 80,
  },
}); 
