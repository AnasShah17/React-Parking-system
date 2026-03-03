import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'sonner';
import { authApi, User } from '@/lib/api';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  pendingEmail: string | null;
  register: (name: string, email: string, password: string, phone?: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<{ success: boolean; isAdmin?: boolean }>;
  verifyOTP: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const user = await authApi.getCurrentUser();
          setCurrentUser(user);
        } catch (error) {
          localStorage.removeItem('auth_token');
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, phone?: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const user = await authApi.register(name, email, password, phone);
      toast.success('Registration successful! Please login.');
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await authApi.login(email, password);
      setCurrentUser(response.user);
      
      if (response.user.role === 'admin') {
        toast.success('Welcome Admin!');
        return { success: true, isAdmin: true };
      } else {
        toast.success('Login successful! Please verify OTP.');
        setPendingEmail(email);
        return { success: true, isAdmin: false };
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Login failed');
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOTP = useCallback(async (code: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      if (!pendingEmail) {
        toast.error('No pending verification');
        return false;
      }

      const response = await authApi.verifyOTP(pendingEmail, code);
      if (response.success && response.token) {
        const user = await authApi.getCurrentUser();
        setCurrentUser(user);
        setPendingEmail(null);
        toast.success('OTP verification successful!');
        return true;
      } else {
        toast.error('Invalid OTP code');
        return false;
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'OTP verification failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [pendingEmail]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch (error) {
      // Continue with logout even if API call fails
    } finally {
      setCurrentUser(null);
      setPendingEmail(null);
      toast.success('Logged out successfully');
    }
  }, []);

  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      isAuthenticated: !!currentUser, 
      isLoading, 
      pendingEmail, 
      register, 
      login, 
      verifyOTP, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
