import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'sonner';
import { userAPI, adminAPI } from '../lib/api_complete';
import { User } from '@/types/parking';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  pendingEmail: string | null;
  pendingUserId: number | null;
  register: (name: string, email: string, password: string, phone: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<{ success: boolean; isAdmin?: boolean }>;
  verifyOTP: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [pendingUserId, setPendingUserId] = useState<number | null>(null);

  // Check session on mount - NO LOCAL STORAGE
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Try admin session first
      const adminResponse = await adminAPI.checkSession();
      if (adminResponse.status === 'success' && adminResponse.data?.user?.role === 'admin') {
        const adminUser = adminResponse.data.user;
        setCurrentUser({
          id: adminUser.id.toString(),
          name: adminUser.name,
          email: adminUser.email,
          role: 'admin',
          createdAt: new Date().toISOString()
        });
        return;
      }

      // Try user session
      const userResponse = await userAPI.checkSession();
      if (userResponse.status === 'success' && userResponse.data?.user?.role === 'user') {
        const userData = userResponse.data.user;
        setCurrentUser({
          id: userData.id.toString(),
          name: userData.name,
          email: userData.email,
          role: 'user',
          createdAt: new Date().toISOString()
        });
        return;
      }

      // No valid session
      setCurrentUser(null);
    } catch (error) {
      console.error('Session check failed:', error);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, phone: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const response = await userAPI.register(name, email, password, phone);
      
      if (response.status === 'success') {
        setPendingEmail(email);
        setPendingUserId(response.data?.user_id || null);
        
        // Show verification code (in production, this would be sent via email)
        if (response.data?.verification_code) {
          toast.info(`Registration successful!`, { duration: 3000 });
          toast(`Your 6-digit verification code: ${response.data.verification_code}`, {
            duration: 15000,
            description: '(Demo mode - in production this goes to your email)'
          });
        }
        
        return true;
      } else {
        toast.error(response.message || 'Registration failed');
        return false;
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; isAdmin?: boolean }> => {
    try {
      setIsLoading(true);
      
      // Try admin login first
      const adminResponse = await adminAPI.login(email, password);
      if (adminResponse.status === 'success') {
        const adminUser = adminResponse.data.user;
        setCurrentUser({
          id: adminUser.id.toString(),
          name: adminUser.name,
          email: adminUser.email,
          role: 'admin',
          createdAt: new Date().toISOString()
        });
        toast.success('Welcome Admin!');
        return { success: true, isAdmin: true };
      }
      
      // Try user login
      const userResponse = await userAPI.login(email, password);
      if (userResponse.status === 'success') {
        const userData = userResponse.data.user;
        setCurrentUser({
          id: userData.id.toString(),
          name: userData.name,
          email: userData.email,
          role: 'user',
          createdAt: new Date().toISOString()
        });
        
        // For users, we need OTP verification
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        setPendingEmail(email);
        toast.info(`OTP sent to ${email}`, { duration: 8000 });
        toast(`Your OTP Code: ${code}`, { duration: 15000, description: `(Demo mode — in production this goes to ${email})` });
        
        return { success: true, isAdmin: false };
      } else {
        toast.error(userResponse.message || 'Invalid email or password');
        return { success: false };
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Login failed');
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOTP = useCallback(async (code: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      if (!pendingUserId) {
        // For registration verification
        toast.error('Invalid verification session');
        return false;
      }
      
      const response = await userAPI.verify(pendingUserId, code);
      
      if (response.status === 'success') {
        toast.success('Email verified successfully! You can now login.');
        setPendingEmail(null);
        setPendingUserId(null);
        return true;
      } else {
        toast.error(response.message || 'Invalid verification code');
        return false;
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Verification failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [pendingUserId]);

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      
      if (currentUser?.role === 'admin') {
        await adminAPI.logout();
      } else {
        await userAPI.logout();
      }
      
      setCurrentUser(null);
      setPendingEmail(null);
      setPendingUserId(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout fails, clear local state
      setCurrentUser(null);
      setPendingEmail(null);
      setPendingUserId(null);
      toast.success('Logged out successfully');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const value: AuthContextType = {
    currentUser,
    isAuthenticated: !!currentUser,
    isLoading,
    pendingEmail,
    pendingUserId,
    register,
    login,
    verifyOTP,
    logout,
    checkSession
  };

  return (
    <AuthContext.Provider value={value}>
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

export default AuthContext;
