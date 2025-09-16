export type EventType = 'fitness' | 'doctor' | 'personal' | 'meeting';

export interface CalendarEvent {
  id: string;
  title: string;
  type: EventType;
  date: string; // ISO format date string
  startTime: string; // 24-hour format HH:MM
  duration: number; // in minutes
  address?: string;
  city?: string;
  state?: string;
  country?: string; // Added for Django integration
  targetIndividual?: string;
  notes?: string;
  color?: string;
  username?: string; // Added username field for Django integration
}