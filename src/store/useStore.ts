import { create } from 'zustand';

interface UserData {
  name?: string;
  phone?: string;
  location?: string;
  district?: string;
  village?: string;
  landSize?: string;
  soilType?: string;
  mainCrop?: string;
  createdAt?: string;
}

interface Store {
  user: UserData | null;
  language: string;
  isAuthenticated: boolean;
  setUser: (userData: UserData) => void;
  setLanguage: (lang: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<UserData>) => void;
}

const useStore = create<Store>()((set) => ({
  user: null,
  language: 'en',
  isAuthenticated: false,

  setUser: (userData) => {
    set({ user: userData, isAuthenticated: true });
  },

  setLanguage: (lang) => {
    set({ language: lang });
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (updates) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    }));
  },
}));

export default useStore;
