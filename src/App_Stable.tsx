import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext_Stable';
import { ParkingProvider } from './contexts/ParkingContext_Stable';
import { Toaster } from 'sonner';

// Import complete pages
import AdminLogin from './pages/AdminLogin_DB';
import UserLogin from './pages/UserLogin_DB';
import Register from './pages/Register_DB';
import AdminDashboard from './pages/AdminDashboard_Complete';
import UserDashboard from './pages/UserDashboard_Complete';
import OTPVerification from './pages/OTPVerification_DB';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ParkingProvider>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              {/* Public Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/login" element={<UserLogin />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-otp" element={<OTPVerification />} />
              
              {/* Protected Routes */}
              <Route 
                path="/admin/*" 
                element={
                  <ProtectedRoute role="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/user/*" 
                element={
                  <ProtectedRoute role="user">
                    <UserDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
            <Toaster position="top-right" />
          </div>
        </ParkingProvider>
      </AuthProvider>
    </Router>
  );
}

// Protected Route Component
const ProtectedRoute: React.FC<{ role: 'admin' | 'user'; children: React.ReactNode }> = ({ 
  role, 
  children 
}) => {
  const { currentUser, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!isAuthenticated || !currentUser || currentUser.role !== role) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} replace />;
  }
  
  return <>{children}</>;
};

export default App;
