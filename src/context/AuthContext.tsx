'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User, RegisterInput } from '@/types';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  demoUsers: User[];
  login: (email: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterInput) => Promise<{ success: boolean; error?: string }>;
  switchUser: (user: User) => void;
  logout: () => void;
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'campus360_active_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [demoUsers, setDemoUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch demo users from database
  const refreshUsers = async () => {
    try {
      const res = await fetch('/api/auth/demo-users');
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setDemoUsers(data.users);

        // Check if saved user exists in localStorage
        const savedUserStr = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedUserStr) {
          try {
            const parsed = JSON.parse(savedUserStr);
            const matched = data.users.find((u: User) => u.id === parsed.id || u.collegeEmail === parsed.collegeEmail);
            if (matched) {
              setCurrentUser(matched);
              return;
            }
          } catch {
            // parse error, fallback
          }
        }

        // If no user saved in localStorage, user is unauthenticated
        setCurrentUser(null);
      }
    } catch (err) {
      console.error('Failed to load demo users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUsers();
  }, []);

  const login = async (email: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data.user));
        return { success: true };
      }
      return { success: false, error: data.error || 'Login failed' };
    } catch (err) {
      return { success: false, error: 'Network communication failure' };
    }
  };

  const register = async (input: RegisterInput) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data.user));
        await refreshUsers();
        return { success: true };
      }
      return { success: false, error: data.error || 'Registration failed' };
    } catch (err) {
      return { success: false, error: 'Network communication failure' };
    }
  };

  const switchUser = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(user));
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    router.push('/login');
    router.refresh();
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isLoading,
        demoUsers,
        login,
        register,
        switchUser,
        logout,
        refreshUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
