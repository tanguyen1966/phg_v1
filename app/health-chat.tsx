import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Send, Bot } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/auth-store';

// Message type definition
interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

// Sample initial messages
const initialMessages: Message[] = [
  {
    id: '1',
    text: "Hello! I'm your health assistant. How can I help you today?",
    sender: 'assistant',
    timestamp: new Date()
  }
];

export default function HealthChatScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Sample health-related responses
  const healthResponses = [
    "Based on current research, regular exercise can significantly improve both physical and mental health. Aim for at least 150 minutes of moderate activity per week.",
    "Staying hydrated is crucial for overall health. The general recommendation is to drink about 8 glasses (64 ounces) of water daily, but individual needs may vary.",
    "A balanced diet rich in fruits, vegetables, lean proteins, and whole grains provides essential nutrients for optimal health.",
    "Sleep is vital for recovery and cognitive function. Adults should aim for 7-9 hours of quality sleep each night.",
    "Stress management techniques like meditation, deep breathing, or yoga can help reduce cortisol levels and improve overall wellbeing.",
    "Regular health check-ups are important for preventive care. Consider scheduling annual physicals with your healthcare provider.",
    "For weight management, focus on sustainable lifestyle changes rather than restrictive diets.",
    "Mental health is as important as physical health. Don't hesitate to seek professional support if you're experiencing persistent negative feelings.",
    "High-intensity interval training (HIIT) can be an efficient way to improve cardiovascular health in less time than traditional cardio.",
    "Plant-based diets have been associated with lower risks of heart disease, high blood pressure, and type 2 diabetes."
  ];

  // Function to generate a response based on user input
  const generateResponse = async (userInput: string) => {
    setIsLoading(true);
    
    try {
      console.log('userMessage*****', userInput);
      console.log('Generating response...username*******123', user.username);
      
      const response = await fetch('https://www.pophealthgenius.com/api/askphgappview/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: user.username, message: userInput }),
      });
      
      console.log('Request Body:', JSON.stringify({ message: userInput }));
      console.log('Request Headers:', {
        'Content-Type': 'application/json',
      });
      
      if (!response.ok) {
        throw new Error('API request failed');
      }
 
      const data = await response.json();
      console.log('API Response:', data);
      
      // Format the response text
      let formattedContent = data.message;
      if (typeof formattedContent === 'string') {
        // Remove the JSON wrapper if present
        formattedContent = formattedContent.replace(/^\{|\}$/g, '');
        // Remove the "message": part if present
        formattedContent = formattedContent.replace(/^"message":\s*"/, '');
        formattedContent = formattedContent.replace(/"$/, '');
        // Replace escaped newlines with actual newlines
        formattedContent = formattedContent.replace(/\\n/g, '\n');
      }
      
      return formattedContent;
    } catch (error) {
      console.error('Error generating response:', error);
      return "I'm sorry, I encountered an error processing your request. Please try again.";
    } finally {
      setIsLoading(false);
    }
  };

  // Function to handle sending a message
  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date()
    };
    
    setMessages(prevMessages => [...prevMessages, userMessage]);
    setInputText('');
    Keyboard.dismiss();
    
    // Generate and add assistant response
    const responseText = await generateResponse(inputText);
    
    let formattedContent = responseText;
    if (typeof formattedContent === 'string') {
      // Remove the JSON wrapper if present
      formattedContent = formattedContent.replace(/^\{|\}$/g, '');
      // Remove the "message": part if present
      formattedContent = formattedContent.replace(/^"message":\s*"/, '');
      formattedContent = formattedContent.replace(/"$/, '');
      // Replace escaped newlines with actual newlines
      formattedContent = formattedContent.replace(/\\n/g, '\n');
    }
    console.log('formattedContent*****',formattedContent);
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: formattedContent,
      sender: 'assistant',
      timestamp: new Date()
    };
    
    setMessages(prevMessages => [...prevMessages, assistantMessage]);
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#734f96', padding: 12 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={{ color: colors.white, fontSize: 20, fontWeight: 'bold', marginLeft: 16 }}>Health Chat</Text>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.sender === 'user'
                  ? styles.userMessage
                  : styles.assistantMessage,
              ]}
            >
              {message.sender === 'assistant' && (
                <View style={styles.assistantIcon}>
                  <Bot size={16} color={colors.white} />
                </View>
              )}
              <View style={styles.messageContent}>
                <Text style={styles.messageText}>{message.text}</Text>
                <Text style={styles.timestamp}>
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            </View>
          ))}
          
          {isLoading && (
            <View style={styles.loadingContainer}>
              <View style={styles.assistantIcon}>
                <Bot size={16} color={colors.white} />
              </View>
              <View style={styles.typingIndicator}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.typingText}>Thinking...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask a health question..."
            placeholderTextColor={colors.textLight}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleSendMessage}
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !inputText.trim() && styles.sendButtonDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <Send
              size={20}
              color={!inputText.trim() ? colors.gray : colors.white}
            />
          </TouchableOpacity>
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
  keyboardAvoidingView: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messagesContent: {
    paddingTop: 16,
    paddingBottom: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  userMessage: {
    backgroundColor: colors.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  assistantMessage: {
    backgroundColor: colors.grayLight,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  assistantIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageContent: {
    flex: 1,
  },
  messageText: {
    fontSize: 16,
    color: (props) => (props.sender === 'user' ? colors.white : colors.textDark),
  },
  timestamp: {
    fontSize: 10,
    color: (props) => (props.sender === 'user' ? colors.white : colors.textLight),
    opacity: 0.7,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.grayLight,
    borderRadius: 16,
    padding: 12,
    borderBottomLeftRadius: 4,
  },
  typingText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.textLight,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    backgroundColor: colors.grayLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    color: colors.textDark,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: colors.grayLight,
  },
});
