import { create } from 'zustand';

interface User {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  usergroup: string;
  plan: string;
}

interface AuthStore {
  isAuthenticated: boolean;
  user: User | null;
  setAuthenticated: (value: boolean) => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  user: null,
  setAuthenticated: (value) => set({ isAuthenticated: value }),
  setUser: (user) => set({ user }),
})); 