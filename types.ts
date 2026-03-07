

// FIX: The original NavItem had a circular reference. It is now defined as a union of all possible navigation items.
export type NavItem =
  | 'dashboard'
  | 'fitness'
  | 'mental-health'
  | 'preventive-care'
  | 'telemedicine'
  | 'billing'
  | 'insurance'
  | 'pharmacy'
  | 'whatsapp-assistant';

export interface Workout {
  id: number;
  type: string;
  duration: number; // in minutes
  date: string;
  caloriesBurned: number;
  intensity: 'Low' | 'Medium' | 'High';
  notes?: string;
}

export interface Meal {
  id: number;
  name: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  calories: number;
}

export interface JournalEntry {
  id: number;
  date: string;
  mood: string;
  entry: string;
}

export interface Reminder {
  id: number;
  title: string;
  date: string;
  completed: boolean;
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  experience: number; // in years
  rating: number;
  imageUrl: string;
  city: string;
}

export interface Appointment {
  id: number;
  doctorId: number;
  doctorName: string;
  doctorSpecialty: string;
  date: string;
  type: 'Video Call' | 'Voice Call';
}

export interface Medicine {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  requiresPrescription: boolean;
}

export interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export interface SubscriptionPlan {
  id: 'monthly' | 'yearly';
  name: string;
  price: string;
  priceValue: number;
  features: string[];
}

export interface Invoice {
  id: number;
  description: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Due';
}

export interface InsurancePlan {
  provider: string;
  planName: string;
  memberId: string;
  groupId: string;
  memberName: string;
  effectiveDate: string;
}

export interface CoverageDetails {
  deductible: string;
  outOfPocketMax: string;
  primaryCareCopay: string;
  specialistCopay: string;
  prescriptionCopays: { tier: string; copay: string }[];
}

export interface Claim {
  id: number;
  date: string;
  provider: string;
  serviceType: string;
  totalBilled: number;
  userResponsibility: number;
  status: 'Pending' | 'Under Review' | 'Approved' | 'Settled';
}

export interface Hospital {
    id: number;
    name: string;
    address: string;
    isCashless: boolean;
}

export interface UserDocument {
    id: number;
    name: string;
    type: 'Medical Report' | 'Prescription' | 'Policy Document';
    uploadDate: string;
    content: string; // In a real app, this would be a URL
}

export interface HealthRecord {
  id: number;
  diagnosis: string;
  date: string;
  doctor: string;
  status: 'Active' | 'Resolved';
}

export interface AvailablePlan {
  id: number;
  provider: string;
  providerLogoUrl: string;
  planName: string;
  coverage: number;
  premium: number;
  features: string[];
}

export interface BloodPressureReading {
  id: number;
  systolic: number;
  diastolic: number;
  date: string;
}
