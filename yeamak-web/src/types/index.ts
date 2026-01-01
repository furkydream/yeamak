export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth?: string;
  gender: string;
  role: 'Client' | 'Dietitian';
  profilePhotoUrl?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
  gender: string;
  role: 'Client' | 'Dietitian';
  dateOfBirth?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface Client {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dietitianId?: number;
  height: number;
  weight: number;
  medicalConditions?: string;
  allergies?: string;
  dietaryPreferences?: string;
  healthGoals?: string;
}

export interface Dietitian {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  specialization: string;
  licenseNumber: string;
  yearsOfExperience: number;
  bio?: string;
}

export interface DietPlan {
  id: number;
  clientId: number;
  clientName: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  isActive: boolean;
}

export interface Food {
  id: number;
  name: string;
  description?: string;
  category: string;
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
  fiber: number;
  sugar: number;
}

export interface MealLog {
  id: number;
  clientId: number;
  clientName: string;
  mealDate: string;
  mealType: string;
  description?: string;
  photoUrl?: string;
  estimatedCalories?: number;
  mealLogItems: MealLogItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface MealLogItem {
  id: number;
  mealLogId: number;
  foodId: number;
  foodName: string;
  quantity: number;
  unit: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface Appointment {
  id: number;
  dietitianId: number;
  dietitianName: string;
  clientId: number;
  clientName: string;
  appointmentDate: string;
  duration: string;
  notes?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'NoShow';
  meetingLink?: string;
}
