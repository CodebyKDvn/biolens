export enum ViewState {
  AUTH = 'AUTH',
  HOME = 'HOME',
  EXPLORE = 'EXPLORE',
  SCAN = 'SCAN', // General ID
  DOCTOR = 'DOCTOR', // Disease Diagnosis
  CARE = 'CARE', // Reminders
  LIGHT_METER = 'LIGHT_METER', // Tool
  PRICING = 'PRICING',
  PROFILE = 'PROFILE',
  SETTINGS = 'SETTINGS',
  JOURNEY = 'JOURNEY',
  JOURNEY_DETAIL = 'JOURNEY_DETAIL'
}

export interface User {
  username: string;
  password?: string;
  fullName: string;
  joinDate: string;
  coins: number;
  lastLoginDate: string;
  isPro: boolean;
  avatar: string;
}

export interface DailyLog {
  id: string;
  date: string;
  image: string;
  healthStatus: string;
  advice: string;
}

export interface PlantJourney {
  id: string;
  name: string;
  type: string;
  startDate: string;
  coverImage: string;
  logs: DailyLog[];
  nextWatering?: string; // ISO Date
  nextFertilizing?: string; // ISO Date
}

export interface PlantResult {
  vietnameseName: string;
  scientificName: string;
  family: string;
  description: string;
  careInstructions: string;
  isToxic: boolean;
  confidence: number;
  habitat: string;
}

export interface DiseaseResult {
  diseaseName: string;
  confidence: number;
  symptoms: string;
  cause: string;
  treatmentOrganic: string;
  treatmentChemical: string;
  prevention: string;
  isHealthy: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  recommended?: boolean;
}

export interface PlantPost {
  id: number;
  name: string;
  image: string;
  user: string;
  likes: number;
  location: string;
  content: string;
}

export interface PlantNews {
  title: string;
  url: string;
  source: string;
}
