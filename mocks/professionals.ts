import { Professional } from '../types';

export const professionals: Professional[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    profession: 'Personal Trainer',
    email: 'sarah.j@fitpro.com',
    phone: '(555) 123-4567',
    city: 'Seattle',
    state: 'WA',
    zipcode: '98101',
    image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Dedicated personal trainer with 7+ years of experience helping clients achieve their fitness goals through customized workout plans and nutritional guidance.',
    personalInfo: {
      age: 32,
      gender: 'Female',
      languages: ['English', 'Spanish'],
      specialties: ['Weight Loss', 'Strength Training', 'HIIT']
    },
    professionalInfo: {
      experience: 7,
      certifications: ['NASM Certified Personal Trainer', 'ACE Fitness Nutrition Specialist'],
      availability: 'Mon-Fri: 6am-8pm, Sat: 8am-12pm',
      rate: '$75-95/hour'
    },
    educationInfo: {
      degree: 'B.S. Kinesiology',
      institution: 'University of Washington',
      graduationYear: 2014,
      additionalTraining: ['TRX Suspension Training', 'Kettlebell Certification']
    }
  },
  {
    id: '2',
    name: 'Michael Chen',
    profession: 'Nutritionist',
    email: 'michael.c@nutrihealth.com',
    phone: '(555) 234-5678',
    city: 'Portland',
    state: 'OR',
    zipcode: '97201',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Registered dietitian with expertise in creating personalized nutrition plans for weight management, sports performance, and medical conditions.',
    personalInfo: {
      age: 35,
      gender: 'Male',
      languages: ['English', 'Mandarin'],
      specialties: ['Sports Nutrition', 'Weight Management', 'Diabetes Care']
    },
    professionalInfo: {
      experience: 10,
      certifications: ['Registered Dietitian Nutritionist (RDN)', 'Certified Diabetes Educator (CDE)'],
      availability: 'Tue-Sat: 9am-5pm',
      rate: '$120/session'
    },
    educationInfo: {
      degree: 'M.S. Nutrition Science',
      institution: 'Oregon State University',
      graduationYear: 2011,
      additionalTraining: ['Intuitive Eating Workshop', 'Precision Nutrition Level 2']
    }
  },
  {
    id: '3',
    name: 'Priya Patel',
    profession: 'Yoga Instructor',
    email: 'priya.p@zenflow.com',
    phone: '(555) 345-6789',
    city: 'Seattle',
    state: 'WA',
    zipcode: '98103',
    image: 'https://images.unsplash.com/photo-1566501206188-5dd0cf160a0e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Experienced yoga instructor specializing in vinyasa, hatha, and restorative yoga practices. Focused on mindfulness and holistic wellness.',
    personalInfo: {
      age: 29,
      gender: 'Female',
      languages: ['English', 'Hindi'],
      specialties: ['Vinyasa Flow', 'Meditation', 'Prenatal Yoga']
    },
    professionalInfo: {
      experience: 6,
      certifications: ['RYT-500 Certification', 'Prenatal Yoga Certification'],
      availability: 'Mon, Wed, Fri: 7am-7pm, Sun: 9am-1pm',
      rate: '$85/private session, $15/group class'
    },
    educationInfo: {
      degree: 'B.A. Psychology',
      institution: 'University of California, Berkeley',
      graduationYear: 2016,
      additionalTraining: ['Yin Yoga Training', 'Mindfulness Meditation Retreat']
    }
  },
  {
    id: '4',
    name: 'David Wilson',
    profession: 'Personal Trainer',
    email: 'david.w@strengthcoach.com',
    phone: '(555) 456-7890',
    city: 'Bellevue',
    state: 'WA',
    zipcode: '98004',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Former collegiate athlete turned strength coach with a passion for helping clients build functional strength and improve athletic performance.',
    personalInfo: {
      age: 31,
      gender: 'Male',
      languages: ['English'],
      specialties: ['Strength & Conditioning', 'Athletic Performance', 'Functional Training']
    },
    professionalInfo: {
      experience: 8,
      certifications: ['CSCS (Certified Strength and Conditioning Specialist)', 'NSCA-CPT'],
      availability: 'Mon-Thu: 6am-7pm, Fri: 6am-3pm',
      rate: '$90-110/hour'
    },
    educationInfo: {
      degree: 'B.S. Exercise Science',
      institution: 'Washington State University',
      graduationYear: 2013,
      additionalTraining: ['Olympic Weightlifting Coach', 'FMS Certification']
    }
  },
  {
    id: '5',
    name: 'Emma Rodriguez',
    profession: 'Nutritionist',
    email: 'emma.r@wholenutrition.com',
    phone: '(555) 567-8901',
    city: 'Portland',
    state: 'OR',
    zipcode: '97209',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Holistic nutritionist specializing in plant-based nutrition, gut health, and autoimmune protocols. Helping clients heal through food.',
    personalInfo: {
      age: 34,
      gender: 'Female',
      languages: ['English', 'Spanish'],
      specialties: ['Plant-Based Nutrition', 'Gut Health', 'Food Sensitivities']
    },
    professionalInfo: {
      experience: 9,
      certifications: ['Certified Nutrition Specialist (CNS)', 'Integrative Nutrition Health Coach'],
      availability: 'Mon, Wed, Fri: 9am-6pm, Sat: 10am-2pm',
      rate: '$150/initial consultation, $95/follow-up'
    },
    educationInfo: {
      degree: 'M.S. Human Nutrition',
      institution: 'University of Oregon',
      graduationYear: 2012,
      additionalTraining: ['Functional Medicine Approach to Nutrition', 'Gut Microbiome Specialist']
    }
  },
  {
    id: '6',
    name: 'Aiden Taylor',
    profession: 'Yoga Instructor',
    email: 'aiden.t@yogaflow.com',
    phone: '(555) 678-9012',
    city: 'Tacoma',
    state: 'WA',
    zipcode: '98402',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Passionate yoga teacher with a focus on alignment-based practices and breathwork. Creating a welcoming space for practitioners of all levels.',
    personalInfo: {
      age: 36,
      gender: 'Male',
      languages: ['English'],
      specialties: ['Hatha Yoga', 'Breathwork', 'Yoga for Athletes']
    },
    professionalInfo: {
      experience: 12,
      certifications: ['E-RYT 500', 'Yoga Alliance Continuing Education Provider'],
      availability: 'Tue, Thu: 7am-8pm, Sat-Sun: 8am-2pm',
      rate: '$95/private session, $18/group class'
    },
    educationInfo: {
      degree: 'B.A. Philosophy',
      institution: 'Evergreen State College',
      graduationYear: 2009,
      additionalTraining: ['Iyengar Yoga Intensive', 'Yoga Therapy Training']
    }
  },
  {
    id: '7',
    name: 'Olivia Kim',
    profession: 'Personal Trainer',
    email: 'olivia.k@fitlife.com',
    phone: '(555) 789-0123',
    city: 'Kirkland',
    state: 'WA',
    zipcode: '98033',
    image: 'https://images.unsplash.com/photo-1611672585731-fa10603fb9e0?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Specialized in women\'s fitness with a focus on pre/post-natal training, strength building, and body confidence through functional movement.',
    personalInfo: {
      age: 30,
      gender: 'Female',
      languages: ['English', 'Korean'],
      specialties: ['Women\'s Fitness', 'Pre/Post-Natal Training', 'Body Positivity']
    },
    professionalInfo: {
      experience: 5,
      certifications: ['ACE Certified Personal Trainer', 'Pre/Post-Natal Fitness Specialist'],
      availability: 'Mon-Fri: 8am-6pm',
      rate: '$80-95/hour'
    },
    educationInfo: {
      degree: 'B.S. Health Sciences',
      institution: 'University of Washington',
      graduationYear: 2015,
      additionalTraining: ['Women\'s Fitness Specialist', 'Corrective Exercise Specialist']
    }
  },
  {
    id: '8',
    name: 'Marcus Johnson',
    profession: 'Nutritionist',
    email: 'marcus.j@performancenutrition.com',
    phone: '(555) 890-1234',
    city: 'Eugene',
    state: 'OR',
    zipcode: '97401',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    bio: 'Sports nutritionist working with athletes at all levels to optimize performance, recovery, and body composition through evidence-based nutrition strategies.',
    personalInfo: {
      age: 38,
      gender: 'Male',
      languages: ['English'],
      specialties: ['Sports Performance Nutrition', 'Body Composition', 'Recovery Strategies']
    },
    professionalInfo: {
      experience: 13,
      certifications: ['Board Certified Specialist in Sports Dietetics (CSSD)', 'Precision Nutrition Level 2'],
      availability: 'Mon, Wed, Fri: 8am-5pm, Thu: 12pm-8pm',
      rate: '$175/initial consultation, $125/follow-up'
    },
    educationInfo: {
      degree: 'Ph.D. Nutritional Sciences',
      institution: 'Oregon Health & Science University',
      graduationYear: 2010,
      additionalTraining: ['IOC Sports Nutrition Certification', 'Metabolic Efficiency Training Specialist']
    }
  }
];
