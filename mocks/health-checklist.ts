import { HealthChecklistItem } from '../types';

// Helper function to calculate next due date based on frequency and last completed date
const calculateNextDue = (frequency: HealthChecklistItem['frequency'], lastCompleted: string | null): string => {
  const now = new Date();
  const lastDate = lastCompleted ? new Date(lastCompleted) : new Date();
  
  switch (frequency) {
    case 'Daily':
      lastDate.setDate(lastDate.getDate() + 1);
      break;
    case 'Weekly':
      lastDate.setDate(lastDate.getDate() + 7);
      break;
    case 'Monthly':
      lastDate.setMonth(lastDate.getMonth() + 1);
      break;
    case 'Quarterly':
      lastDate.setMonth(lastDate.getMonth() + 3);
      break;
    case 'Annually':
      lastDate.setFullYear(lastDate.getFullYear() + 1);
      break;
  }
  
  return lastDate.toISOString();
};

// Helper function to determine status based on next due date
const determineStatus = (nextDue: string): HealthChecklistItem['status'] => {
  const now = new Date();
  const dueDate = new Date(nextDue);
  
  if (dueDate < now) {
    return 'Overdue';
  }
  
  // If due within the next 3 days, mark as upcoming
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
  
  if (dueDate <= threeDaysFromNow) {
    return 'Upcoming';
  }
  
  return 'Completed';
};

// Generate mock health checklist data
export const healthChecklist: HealthChecklistItem[] = [
  {
    id: '1',
    type: 'Physical',
    description: 'Annual physical examination',
    frequency: 'Annually',
    lastCompleted: '2023-05-15T10:30:00Z',
    nextDue: '2024-05-15T10:30:00Z',
    status: 'Completed',
    notes: 'Schedule with Dr. Johnson',
    createdAt: '2023-01-10T08:00:00Z',
    updatedAt: '2023-05-15T11:45:00Z'
  },
  {
    id: '2',
    type: 'Physical',
    description: 'Dental checkup',
    frequency: 'Quarterly',
    lastCompleted: '2023-09-20T14:15:00Z',
    nextDue: '2023-12-20T14:15:00Z',
    status: 'Upcoming',
    notes: 'Remember to floss before appointment',
    createdAt: '2023-01-10T08:05:00Z',
    updatedAt: '2023-09-20T15:30:00Z'
  },
  {
    id: '3',
    type: 'Physical',
    description: 'Eye examination',
    frequency: 'Annually',
    lastCompleted: '2023-02-10T09:00:00Z',
    nextDue: '2024-02-10T09:00:00Z',
    status: 'Completed',
    notes: 'Check if vision insurance covers new frames',
    createdAt: '2023-01-10T08:10:00Z',
    updatedAt: '2023-02-10T10:15:00Z'
  },
  {
    id: '4',
    type: 'Physical',
    description: 'Blood pressure check',
    frequency: 'Monthly',
    lastCompleted: null,
    nextDue: '2023-11-01T12:00:00Z',
    status: 'Overdue',
    notes: 'Can be done at local pharmacy',
    createdAt: '2023-01-10T08:15:00Z',
    updatedAt: '2023-01-10T08:15:00Z'
  },
  {
    id: '5',
    type: 'Nutrition',
    description: 'Food journal review',
    frequency: 'Weekly',
    lastCompleted: '2023-10-25T18:30:00Z',
    nextDue: '2023-11-01T18:30:00Z',
    status: 'Upcoming',
    notes: 'Track macros and water intake',
    createdAt: '2023-01-10T08:20:00Z',
    updatedAt: '2023-10-25T19:45:00Z'
  },
  {
    id: '6',
    type: 'Nutrition',
    description: 'Meal planning session',
    frequency: 'Weekly',
    lastCompleted: '2023-10-22T10:00:00Z',
    nextDue: '2023-10-29T10:00:00Z',
    status: 'Overdue',
    notes: 'Focus on increasing protein intake',
    createdAt: '2023-01-10T08:25:00Z',
    updatedAt: '2023-10-22T11:30:00Z'
  },
  {
    id: '7',
    type: 'Fitness',
    description: 'Fitness assessment',
    frequency: 'Quarterly',
    lastCompleted: '2023-08-05T15:00:00Z',
    nextDue: '2023-11-05T15:00:00Z',
    status: 'Upcoming',
    notes: 'Measure body fat percentage and muscle mass',
    createdAt: '2023-01-10T08:30:00Z',
    updatedAt: '2023-08-05T16:45:00Z'
  },
  {
    id: '8',
    type: 'Fitness',
    description: 'Update workout routine',
    frequency: 'Monthly',
    lastCompleted: '2023-10-01T08:00:00Z',
    nextDue: '2023-11-01T08:00:00Z',
    status: 'Upcoming',
    notes: 'Consult with trainer for new exercises',
    createdAt: '2023-01-10T08:35:00Z',
    updatedAt: '2023-10-01T09:30:00Z'
  },
  {
    id: '9',
    type: 'Mental',
    description: 'Meditation practice',
    frequency: 'Daily',
    lastCompleted: '2023-10-28T06:00:00Z',
    nextDue: '2023-10-29T06:00:00Z',
    status: 'Overdue',
    notes: 'Use Calm app for guided sessions',
    createdAt: '2023-01-10T08:40:00Z',
    updatedAt: '2023-10-28T06:15:00Z'
  },
  {
    id: '10',
    type: 'Mental',
    description: 'Therapy session',
    frequency: 'Monthly',
    lastCompleted: '2023-10-15T13:00:00Z',
    nextDue: '2023-11-15T13:00:00Z',
    status: 'Completed',
    notes: 'Prepare topics to discuss beforehand',
    createdAt: '2023-01-10T08:45:00Z',
    updatedAt: '2023-10-15T14:30:00Z'
  },
  {
    id: '11',
    type: 'Preventive',
    description: 'Skin cancer screening',
    frequency: 'Annually',
    lastCompleted: '2023-03-20T11:00:00Z',
    nextDue: '2024-03-20T11:00:00Z',
    status: 'Completed',
    notes: 'Schedule with dermatologist',
    createdAt: '2023-01-10T08:50:00Z',
    updatedAt: '2023-03-20T12:15:00Z'
  },
  {
    id: '12',
    type: 'Preventive',
    description: 'Flu vaccination',
    frequency: 'Annually',
    lastCompleted: null,
    nextDue: '2023-10-15T09:00:00Z',
    status: 'Overdue',
    notes: 'Available at local pharmacy',
    createdAt: '2023-01-10T08:55:00Z',
    updatedAt: '2023-01-10T08:55:00Z'
  }
];
