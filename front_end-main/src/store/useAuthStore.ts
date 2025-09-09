// useAuthStore.ts
import { create } from 'zustand';

interface AuthState {
  user: any;              // or more specific type if you have one
  profile: any;              // or more specific type if you have one
  isInitialized: boolean;     // Track if auth has been initialized
  setUser: (user: any) => void;
  setProfile: (user: any) => void;
  setInitialized: (initialized: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isInitialized: false,
  setUser: (user: any) => set({ user }),
  setProfile: (profile: any) => set({ profile }),
  setInitialized: (initialized: boolean) => set({ isInitialized: initialized }),
  logout: () => set({ user: null, profile: null, isInitialized: false }),
}));
