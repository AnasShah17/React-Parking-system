import React, { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useSocketNotifications } from '@/hooks/useSocketNotifications';

interface SocketProviderProps {
  children: ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  const { currentUser, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  // Initialize socket notifications when user is authenticated
  useSocketNotifications(isAuthenticated && currentUser?.role === 'user' ? parseInt(currentUser.id) : undefined);

  return <>{children}</>;
}
