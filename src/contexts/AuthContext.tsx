import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppUser,
  clearStoredUser,
  getStoredUser,
  getUser,
  loginUser,
  saveStoredUser,
} from '../lib/api';

interface AuthContextType {
  user: AppUser | null;
  login: (email: string, password: string) => Promise<AppUser>;
  logout: () => void;
  refreshUser: () => Promise<AppUser | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(() => getStoredUser());

  const refreshUser = async () => {
    const stored = getStoredUser();

    if (!stored) {
      setUser(null);
      return null;
    }

    try {
      const freshUser = await getUser(stored.id);
      saveStoredUser(freshUser);
      setUser(freshUser);
      return freshUser;
    } catch {
      clearStoredUser();
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    const loggedInUser = await loginUser(email, password);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    clearStoredUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
