import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { User, LoginForm, RegisterForm } from "../types";
import { authService } from "../services";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginForm) => Promise<boolean>;
  register: (form: RegisterForm) => Promise<boolean>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  clearError: () => void;
}

const STORAGE_KEY = "@property_rental_user";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  login: async (credentials: LoginForm) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.login(credentials);
      if (user) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        set({ user, isLoading: false });
        return true;
      } else {
        set({ error: "Invalid email or password", isLoading: false });
        return false;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Login failed",
        isLoading: false,
      });
      return false;
    }
  },

  register: async (form: RegisterForm) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.register(form);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      set({ user, isLoading: false });
      return true;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Registration failed",
        isLoading: false,
      });
      return false;
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ user: null });
  },

  initializeAuth: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const user = JSON.parse(stored) as User;
        // Verify user still exists and is active
        const freshUser = await authService.getUserById(user.id);
        if (freshUser && freshUser.isActive) {
          set({ user: freshUser, isInitialized: true });
        } else {
          await AsyncStorage.removeItem(STORAGE_KEY);
          set({ user: null, isInitialized: true });
        }
      } else {
        set({ isInitialized: true });
      }
    } catch {
      set({ isInitialized: true });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
