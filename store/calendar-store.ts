import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalendarEvent, EventType } from '../types/calendar';
import { colors } from '../constants/colors';
import { calendarAPI } from '../services/api';

// Helper to generate a unique ID
const generateId = () => Math.random().toString(36).substring(2, 9);

// Helper to get event color based on type
const getEventColor = (type: EventType): string => {
  switch (type) {
    case 'fitness':
      return colors.primary;
    case 'doctor':
      return '#E91E63'; // Pink
    case 'personal':
      return '#FF9800'; // Orange
    case 'meeting':
      return colors.secondary;
    default:
      return colors.primary;
  }
};

interface CalendarState {
  events: CalendarEvent[];
  selectedDate: string | null;
  selectedEvent: CalendarEvent | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchEvents: () => Promise<void>;
  addEvent: (event: Omit<CalendarEvent, 'id' | 'color'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<CalendarEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  selectDate: (date: string | null) => void;
  selectEvent: (event: CalendarEvent | null) => void;
  getEventsForDate: (date: string) => CalendarEvent[];
  getEventsForMonth: (year: number, month: number) => Record<string, CalendarEvent[]>;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set, get) => ({
      events: [],
      selectedDate: null,
      selectedEvent: null,
      isLoading: false,
      error: null,
      
      fetchEvents: async () => {
        set({ isLoading: true, error: null });
        try {
          // Try to fetch events from Django API
          const events = await calendarAPI.getEventsFromDjango();
          set({ events, isLoading: false });
        } catch (error) {
          console.error('Failed to fetch events:', error);
          set({ 
            error: error instanceof Error ? error.message : 'Failed to fetch events', 
            isLoading: false 
          });
          
          // Try to get events from local storage as fallback
          try {
            const events = await calendarAPI.getEvents();
            set({ events });
          } catch (storageError) {
            console.error('Failed to fetch events from storage:', storageError);
          }
        }
      },
      
      addEvent: async (event) => {
        set({ isLoading: true, error: null });
        try {
          // Call the API to add the event to Django
          const newEvent = await calendarAPI.createEventInDjango(event);
          
          // Update the local state with the new event
          set(state => ({ 
            events: [...state.events, newEvent],
            selectedEvent: newEvent,
            isLoading: false
          }));
        } catch (error) {
          console.error('Failed to add event:', error);
          set({ 
            error: error instanceof Error ? error.message : 'Failed to add event',
            isLoading: false
          });
        }
      },
      
      updateEvent: async (id, updatedFields) => {
        set({ isLoading: true, error: null });
        try {
          // Call the API to update the event in Django
          await calendarAPI.updateEventInDjango(id, updatedFields);
          
          // Update the local state
          set(state => {
            const updatedEvents = state.events.map(event => {
              if (event.id === id) {
                // If type is changed, update the color
                const color = updatedFields.type 
                  ? getEventColor(updatedFields.type) 
                  : event.color;
                  
                return { ...event, ...updatedFields, color };
              }
              return event;
            });
            
            // Update selected event if it's the one being edited
            const selectedEvent = state.selectedEvent?.id === id
              ? { ...state.selectedEvent, ...updatedFields }
              : state.selectedEvent;
              
            return { 
              events: updatedEvents,
              selectedEvent,
              isLoading: false
            };
          });
        } catch (error) {
          console.error('Failed to update event:', error);
          set({ 
            error: error instanceof Error ? error.message : 'Failed to update event',
            isLoading: false
          });
        }
      },
      
      deleteEvent: async (id) => {
        set({ isLoading: true, error: null });
        try {
          // Call the API to delete the event from Django
          await calendarAPI.deleteEventFromDjango(id);
          
          // Update the local state
          set(state => ({
            events: state.events.filter(event => event.id !== id),
            selectedEvent: state.selectedEvent?.id === id ? null : state.selectedEvent,
            isLoading: false
          }));
        } catch (error) {
          console.error('Failed to delete event:', error);
          set({ 
            error: error instanceof Error ? error.message : 'Failed to delete event',
            isLoading: false
          });
        }
      },
      
      selectDate: (date) => set({ selectedDate: date }),
      
      selectEvent: (event) => set({ selectedEvent: event }),
      
      getEventsForDate: (date) => {
        return get().events.filter(event => event.date === date);
      },
      
      getEventsForMonth: (year, month) => {
        const events = get().events;
        const monthEvents: Record<string, CalendarEvent[]> = {};
        
        // Filter events for the specified month
        events.forEach(event => {
          const eventDate = new Date(event.date);
          if (eventDate.getFullYear() === year && eventDate.getMonth() === month - 1) {
            const day = eventDate.getDate().toString();
            if (!monthEvents[day]) {
              monthEvents[day] = [];
            }
            monthEvents[day].push(event);
          }
        });
        
        return monthEvents;
      }
    }),
    {
      name: 'fitness-calendar-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
