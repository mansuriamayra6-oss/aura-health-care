
export type NavItem = 'dashboard' | 'fitness' | 'mental-health' | 'preventive-care';

export interface Workout {
  id: number;
  type: string;
  duration: number; // in minutes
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
