import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from './auth-store';

// Define message type
export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  recipientId: string;
  text: string;
  timestamp: string;
  read: boolean;
}

// Define conversation type
export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
}

// Define chat store state
interface ChatState {
  conversations: Conversation[];
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadConversations: () => Promise<void>;
  loadMessages: (recipientId: string) => Promise<void>;
  sendMessage: (messageData: { recipientId: string, text: string, timestamp: string }) => Promise<void>;
  markAsRead: (conversationId: string) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
}

// Mock data for conversations
const mockConversations: Conversation[] = [
  {
    id: '1',
    participantId: 'user1',
    participantName: 'John Trainer',
    participantAvatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
    lastMessage: 'How is your training going?',
    lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
    unreadCount: 2,
  },
  {
    id: '2',
    participantId: 'user2',
    participantName: 'Sarah Nutritionist',
    participantAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
    lastMessage: 'Remember to track your meals today!',
    lastMessageTime: new Date(Date.now() - 86400000).toISOString(),
    unreadCount: 0,
  },
  {
    id: '3',
    participantId: 'user3',
    participantName: 'Mike Yoga',
    participantAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
    lastMessage: 'Let me know if you need help with those poses.',
    lastMessageTime: new Date(Date.now() - 172800000).toISOString(),
    unreadCount: 0,
  },
];

// Mock data for messages
const mockMessages: { [key: string]: Message[] } = {
  'user1': [
    {
      id: '101',
      senderId: 'user1',
      senderName: 'John Trainer',
      senderAvatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: 'Hi there! How are you doing with your fitness goals?',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      read: true,
    },
    {
      id: '102',
      senderId: 'currentUser',
      senderName: 'You',
      recipientId: 'user1',
      text: "I've been making progress! Managed to increase my running distance.",
      timestamp: new Date(Date.now() - 7000000).toISOString(),
      read: true,
    },
    {
      id: '103',
      senderId: 'user1',
      senderName: 'John Trainer',
      senderAvatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: "That's great to hear! What's your current distance?",
      timestamp: new Date(Date.now() - 6800000).toISOString(),
      read: true,
    },
    {
      id: '104',
      senderId: 'currentUser',
      senderName: 'You',
      recipientId: 'user1',
      text: "I'm up to 5km now. Hoping to reach 10km by next month.",
      timestamp: new Date(Date.now() - 6600000).toISOString(),
      read: true,
    },
    {
      id: '105',
      senderId: 'user1',
      senderName: 'John Trainer',
      senderAvatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: "That's a solid goal. Let's adjust your training plan to help you get there.",
      timestamp: new Date(Date.now() - 3800000).toISOString(),
      read: true,
    },
    {
      id: '106',
      senderId: 'user1',
      senderName: 'John Trainer',
      senderAvatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: 'How is your training going?',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: false,
    },
  ],
  'user2': [
    {
      id: '201',
      senderId: 'user2',
      senderName: 'Sarah Nutritionist',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: 'Hello! Have you been tracking your meals in the app?',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      read: true,
    },
    {
      id: '202',
      senderId: 'currentUser',
      senderName: 'You',
      recipientId: 'user2',
      text: "Yes, I've been logging everything. It's been helpful to see my macros.",
      timestamp: new Date(Date.now() - 172700000).toISOString(),
      read: true,
    },
    {
      id: '203',
      senderId: 'user2',
      senderName: 'Sarah Nutritionist',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: "Great! I notice you're a bit low on protein. Try adding more lean sources like chicken or tofu.",
      timestamp: new Date(Date.now() - 172600000).toISOString(),
      read: true,
    },
    {
      id: '204',
      senderId: 'currentUser',
      senderName: 'You',
      recipientId: 'user2',
      text: "Thanks for the tip. I'll work on that this week.",
      timestamp: new Date(Date.now() - 172500000).toISOString(),
      read: true,
    },
    {
      id: '205',
      senderId: 'user2',
      senderName: 'Sarah Nutritionist',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: 'Remember to track your meals today!',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      read: true,
    },
  ],
  'user3': [
    {
      id: '301',
      senderId: 'user3',
      senderName: 'Mike Yoga',
      senderAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: 'Hi there! How are you finding the yoga sessions?',
      timestamp: new Date(Date.now() - 259200000).toISOString(),
      read: true,
    },
    {
      id: '302',
      senderId: 'currentUser',
      senderName: 'You',
      recipientId: 'user3',
      text: "They're challenging but rewarding. I'm struggling with the downward dog pose though.",
      timestamp: new Date(Date.now() - 259100000).toISOString(),
      read: true,
    },
    {
      id: '303',
      senderId: 'user3',
      senderName: 'Mike Yoga',
      senderAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: "That's a common challenge. Try bending your knees slightly at first to get the proper alignment.",
      timestamp: new Date(Date.now() - 259000000).toISOString(),
      read: true,
    },
    {
      id: '304',
      senderId: 'currentUser',
      senderName: 'You',
      recipientId: 'user3',
      text: "I'll try that in my next session. Thanks for the advice!",
      timestamp: new Date(Date.now() - 258900000).toISOString(),
      read: true,
    },
    {
      id: '305',
      senderId: 'user3',
      senderName: 'Mike Yoga',
      senderAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
      recipientId: 'currentUser',
      text: 'Let me know if you need help with those poses.',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      read: true,
    },
  ],
};

// Create the chat store
export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      messages: [],
      isLoading: false,
      error: null,
      
      // Load all conversations for the current user
      loadConversations: async () => {
        set({ isLoading: true, error: null });
        
        try {
          // In a real app, this would be an API call
          // For now, we'll use mock data
          setTimeout(() => {
            set({ 
              conversations: mockConversations,
              isLoading: false 
            });
          }, 1000);
        } catch (error) {
          set({ 
            error: 'Failed to load conversations', 
            isLoading: false 
          });
        }
      },
      
      // Load messages for a specific conversation
      loadMessages: async (recipientId: string) => {
        set({ isLoading: true, error: null });
        
        try {
          // In a real app, this would be an API call
          // For now, we'll use mock data
          setTimeout(() => {
            const conversationMessages = mockMessages[recipientId] || [];
            
            // Update the messages in the store
            set({ 
              messages: conversationMessages,
              isLoading: false 
            });
            
            // Mark messages as read
            const conversation = get().conversations.find(
              c => c.participantId === recipientId
            );
            
            if (conversation) {
              get().markAsRead(conversation.id);
            }
          }, 1000);
        } catch (error) {
          set({ 
            error: 'Failed to load messages', 
            isLoading: false 
          });
        }
      },
      
      // Send a new message
      sendMessage: async (messageData) => {
        const { user } = useAuthStore.getState();
        
        if (!user) {
          set({ error: 'User not authenticated' });
          return;
        }
        
        const newMessage: Message = {
          id: Date.now().toString(),
          senderId: user.id || 'currentUser',
          senderName: user.longname || user.username || 'You',
          recipientId: messageData.recipientId,
          text: messageData.text,
          timestamp: messageData.timestamp,
          read: false,
        };
        
        // Add the message to the local state
        set(state => ({
          messages: [...state.messages, newMessage]
        }));
        
        try {
          // In a real app, this would be an API call to send the message
          // For now, we'll just simulate a successful send
          
          // Update the conversation with the last message
          set(state => {
            const updatedConversations = state.conversations.map(conversation => {
              if (conversation.participantId === messageData.recipientId) {
                return {
                  ...conversation,
                  lastMessage: messageData.text,
                  lastMessageTime: messageData.timestamp,
                };
              }
              return conversation;
            });
            
            return { conversations: updatedConversations };
          });
          
          // Simulate a response after a delay (for demo purposes)
          if (messageData.recipientId === 'user1' || 
              messageData.recipientId === 'user2' || 
              messageData.recipientId === 'user3') {
            
            setTimeout(() => {
              const responses = [
                "Thanks for your message! I'll get back to you soon.",
                "Got it! Let me think about that.",
                "I appreciate you reaching out. Let's discuss this more in our next session.",
                "That's interesting. Can you tell me more?",
                "I'll check my schedule and get back to you.",
              ];
              
              const randomResponse = responses[Math.floor(Math.random() * responses.length)];
              
              const responseMessage: Message = {
                id: (Date.now() + 1).toString(),
                senderId: messageData.recipientId,
                senderName: get().conversations.find(c => c.participantId === messageData.recipientId)?.participantName || 'User',
                senderAvatar: get().conversations.find(c => c.participantId === messageData.recipientId)?.participantAvatar,
                recipientId: user.id || 'currentUser',
                text: randomResponse,
                timestamp: new Date().toISOString(),
                read: false,
              };
              
              set(state => ({
                messages: [...state.messages, responseMessage]
              }));
            }, 2000 + Math.random() * 3000); // Random delay between 2-5 seconds
          }
        } catch (error) {
          set({ error: 'Failed to send message' });
        }
      },
      
      // Mark all messages in a conversation as read
      markAsRead: async (conversationId: string) => {
        set(state => {
          const updatedConversations = state.conversations.map(conversation => {
            if (conversation.id === conversationId) {
              return {
                ...conversation,
                unreadCount: 0,
              };
            }
            return conversation;
          });
          
          return { conversations: updatedConversations };
        });
        
        // In a real app, you would also make an API call to update the server
      },
      
      // Delete a conversation
      deleteConversation: async (conversationId: string) => {
        set(state => ({
          conversations: state.conversations.filter(c => c.id !== conversationId)
        }));
        
        // In a real app, you would also make an API call to update the server
      },
    }),
    {
      name: 'chat-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        // Don't persist messages to avoid storage bloat
      }),
    }
  )
);