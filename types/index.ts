export type Lead = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  healthInterests: string[];
  status: 'New' | 'Contacted' | 'Qualified' | 'Converted';
  source: string;
  notes: string;
  createdAt: string;
  lastContactedAt: string | null;
};

export type HealthChecklistItem = {
  id: string;
  type: string;
  description: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annually';
  lastCompleted: string | null;
  nextDue: string;
  status: 'Completed' | 'Overdue' | 'Upcoming';
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type PhysicalAttributes = {
  gender: string;
  age: string | number;
  height: string | number;
  weight: string | number;
  waist: string | number;
  neck: string | number;
  hip: string | number;
  bmi: string | number;
  iwm: string | number;
  bodyFatPercentage: string | number;
  expectedWeight: string | number;
  obesityLevel: string;
  weightDeviation: string | number;
};

export type HealthPlan = {
  id: string;
  type: 'Fitness' | 'Nutrition';
  activity: string;
  duration: string | number;
  quantity: string | number;
  actual: string | number;
  date: string;
  completed: boolean;
  actualTemp?: string; // Temporary field for UI
};

export type WeeklyProgramDay = {
  id: string;
  dayOfWeek: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  date: string;
  entries: WeeklyProgramEntry[];
};

export type WeeklyProgramEntry = {
  id: string;
  type: 'Fitness' | 'Nutrition';
  name: string;
  duration?: number; // For fitness activities (minutes)
  quantity?: string; // For nutrition (e.g., "1 serving")
  expectedCalories: number; // Calories burned for fitness, calories consumed for nutrition
  actualCalories?: number; // User input
  difference?: number; // Calculated: actual - expected
  completed: boolean;
  notes?: string;
};

export type WeeklyProgram = {
  id: string;
  startDate: string;
  endDate: string;
  days: WeeklyProgramDay[];
  createdAt: string;
  updatedAt: string;
  sharedWith: string[]; // Array of professional IDs
};

// Define the Professional type to match the Django API response
export type Professional = {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  profession?: string;
  specialization?: string;
  expertType?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  contact?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  address?: string;
  location?: {
    city?: string;
    state?: string;
    zipcode?: string;
  };
  image?: string;
  profileImage?: string;
  bio?: string;
  description?: string;
  about?: string;
  age?: number | string;
  gender?: string;
  languages?: string[];
  specialties?: string[];
  experience?: number | string;
  certifications?: string[];
  availability?: string;
  rate?: string;
  degree?: string;
  institution?: string;
  graduationYear?: number | string;
  additionalTraining?: string[];
  personalInfo?: {
    age: number | string;
    gender: string;
    languages: string[];
    specialties: string[];
  };
  professionalInfo?: {
    experience: number | string;
    certifications: string[];
    availability: string;
    rate: string;
  };
  educationInfo?: {
    degree: string;
    institution: string;
    graduationYear: number | string;
    additionalTraining: string[];
  };
  [key: string]: any; // Allow for additional properties from the API
};

export type ProfessionType = 
  | 'All'
  | 'Personal Trainer'
  | 'Nutritionist'
  | 'Yoga Instructor'
  | 'Physical Therapist'
  | 'Massage Therapist'
  | '';

export type LocationType = 'cityState' | 'zipcode';