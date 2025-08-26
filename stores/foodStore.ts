import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  quantity: number;
  unit: string;
  timestamp: Date;
  imageUri?: string;
  category: string;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
  dailyGoal: number;
}

interface FoodStoreState {
  foodEntries: FoodEntry[];
  userProfile: UserProfile;
  dailyGoal: number;
  isLoading: boolean;
}

type StoreListener = (state: FoodStoreState) => void;

class FoodStore {
  private state: FoodStoreState = {
    foodEntries: [],
    userProfile: {
      name: '',
      age: 25,
      weight: 70,
      height: 170,
      activityLevel: 'moderate',
      goal: 'maintain',
      dailyGoal: 2000,
    },
    dailyGoal: 2000,
    isLoading: true,
  };

  private listeners: Set<StoreListener> = new Set();
  private isInitialized = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    await this.loadData();
    this.isInitialized = true;
  }

  subscribe(listener: StoreListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  private setState(updates: Partial<FoodStoreState>) {
    this.state = { ...this.state, ...updates };
    this.notify();
  }

  getState() {
    return this.state;
  }

  async addFoodEntry(entry: Omit<FoodEntry, 'id'>) {
    const newEntry: FoodEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    
    const updatedEntries = [newEntry, ...this.state.foodEntries];
    this.setState({ foodEntries: updatedEntries });
    await this.saveData();
  }

  async removeFoodEntry(id: string) {
    const updatedEntries = this.state.foodEntries.filter(entry => entry.id !== id);
    this.setState({ foodEntries: updatedEntries });
    await this.saveData();
  }

  getTodayEntries(): FoodEntry[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return this.state.foodEntries.filter(entry => {
      const entryDate = new Date(entry.timestamp);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === today.getTime();
    });
  }

  getEntriesByDate(date: Date): FoodEntry[] {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    return this.state.foodEntries.filter(entry => {
      const entryDate = new Date(entry.timestamp);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === targetDate.getTime();
    });
  }

  getTotalCalories(entries: FoodEntry[]): number {
    return entries.reduce((total, entry) => total + entry.calories, 0);
  }

  async updateUserProfile(profile: Partial<UserProfile>) {
    const updatedProfile = { ...this.state.userProfile, ...profile };
    const newDailyGoal = this.calculateDailyGoal(updatedProfile);
    
    this.setState({ 
      userProfile: updatedProfile,
      dailyGoal: newDailyGoal 
    });
    await this.saveData();
  }

  calculateDailyGoal(profile: UserProfile): number {
    // Harris-Benedict equation for BMR
    let bmr: number;
    if (profile.weight && profile.height && profile.age) {
      // Using male formula as base (for simplicity)
      bmr = 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * profile.age);
    } else {
      bmr = 1800; // fallback
    }

    // Activity multipliers
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    };

    let tdee = bmr * activityMultipliers[profile.activityLevel];

    // Goal adjustments
    switch (profile.goal) {
      case 'lose':
        tdee -= 500; // 500 calorie deficit
        break;
      case 'gain':
        tdee += 500; // 500 calorie surplus
        break;
    }

    return Math.round(tdee);
  }

  async loadData() {
    try {
      const foodEntriesData = await AsyncStorage.getItem('foodEntries');
      const userProfileData = await AsyncStorage.getItem('userProfile');

      let updatedState: Partial<FoodStoreState> = { isLoading: false };

      if (foodEntriesData) {
        const parsedEntries = JSON.parse(foodEntriesData).map((entry: any) => ({
          ...entry,
          timestamp: new Date(entry.timestamp),
        }));
        updatedState.foodEntries = parsedEntries;
      }

      if (userProfileData) {
        const parsedProfile = JSON.parse(userProfileData);
        updatedState.userProfile = parsedProfile;
        updatedState.dailyGoal = this.calculateDailyGoal(parsedProfile);
      }

      this.setState(updatedState);
    } catch (error) {
      console.error('Error loading data:', error);
      this.setState({ isLoading: false });
    }
  }

  async saveData() {
    try {
      await AsyncStorage.setItem('foodEntries', JSON.stringify(this.state.foodEntries));
      await AsyncStorage.setItem('userProfile', JSON.stringify(this.state.userProfile));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }
}

// Singleton instance
const foodStoreInstance = new FoodStore();

// React hook for using the store
export const useFoodStore = () => {
  const [state, setState] = useState(foodStoreInstance.getState());

  useEffect(() => {
    const unsubscribe = foodStoreInstance.subscribe(setState);
    return unsubscribe;
  }, []);

  return {
    ...state,
    addFoodEntry: foodStoreInstance.addFoodEntry.bind(foodStoreInstance),
    removeFoodEntry: foodStoreInstance.removeFoodEntry.bind(foodStoreInstance),
    getTodayEntries: foodStoreInstance.getTodayEntries.bind(foodStoreInstance),
    getEntriesByDate: foodStoreInstance.getEntriesByDate.bind(foodStoreInstance),
    getTotalCalories: foodStoreInstance.getTotalCalories.bind(foodStoreInstance),
    updateUserProfile: foodStoreInstance.updateUserProfile.bind(foodStoreInstance),
    loadData: foodStoreInstance.loadData.bind(foodStoreInstance),
    saveData: foodStoreInstance.saveData.bind(foodStoreInstance),
    calculateDailyGoal: foodStoreInstance.calculateDailyGoal.bind(foodStoreInstance),
  };
};