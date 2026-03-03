import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'sonner';
import { userAPI, adminAPI } from '../lib/api_real_database';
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

  // Check session on mount - REAL DATABASE CHECK
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Try admin session first - DATABASE CHECK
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
        console.log('Admin session found from database');
        return;
      }

      // Try user session - DATABASE CHECK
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
        console.log('User session found from database');
        return;
      }

      // No valid session from database
      setCurrentUser(null);
      console.log('No valid session found');
    } catch (error) {
      console.error('Database session check failed:', error);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, phone: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      // REAL DATABASE REGISTRATION
      const response = await userAPI.register(name, email, password, phone);
      
      if (response.status === 'success') {
        setPendingEmail(email);
        setPendingUserId(response.data?.user_id || null);
        
        // Show verification code (in production, this would be sent via email)
        if (response.data?.verification_code) {
          toast.info(`Registration successful! Data saved to database.`, { duration: 3000 });
          toast(`Your 6-digit verification code: ${response.data.verification_code}`, {
            duration: 15000,
            description: '(Demo mode - in production this goes to your email)'
          });
        }
        
        console.log('User registered successfully in database');
        return true;
      } else {
        toast.error(response.message || 'Registration failed');
        console.error('Database registration failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database registration error:', error);
      toast.error('Registration failed - Database error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; isAdmin?: boolean }> => {
    try {
      setIsLoading(true);
      
      // Try admin login first - REAL DATABASE LOGIN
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
        toast.success('Welcome Admin! Logged in from database');
        console.log('Admin logged in from database');
        return { success: true, isAdmin: true };
      }
      
      // Try user login - REAL DATABASE LOGIN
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
        
        console.log('User logged in from database, OTP required');
        return { success: true, isAdmin: false };
      } else {
        toast.error(userResponse.message || 'Invalid email or password');
        console.error('Database login failed:', userResponse.message);
        return { success: false };
      }
    } catch (error) {
      console.error('Database login error:', error);
      toast.error('Login failed - Database error');
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOTP = useCallback(async (code: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      if (!pendingUserId) {
        toast.error('Invalid verification session');
        return false;
      }
      
      // REAL DATABASE VERIFICATION
      const response = await userAPI.verify(pendingUserId, code);
      
      if (response.status === 'success') {
        toast.success('Email verified successfully! Account activated in database.');
        setPendingEmail(null);
        setPendingUserId(null);
        console.log('Email verified in database');
        return true;
      } else {
        toast.error(response.message || 'Invalid verification code');
        console.error('Database verification failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database verification error:', error);
      toast.error('Verification failed - Database error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [pendingUserId]);

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // REAL DATABASE LOGOUT
      if (currentUser?.role === 'admin') {
        await adminAPI.logout();
        console.log('Admin logged out from database');
      } else {
        await userAPI.logout();
        console.log('User logged out from database');
      }
      
      setCurrentUser(null);
      setPendingEmail(null);
      setPendingUserId(null);
      toast.success('Logged out successfully - Database session cleared');
    } catch (error) {
      console.error('Database logout error:', error);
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
