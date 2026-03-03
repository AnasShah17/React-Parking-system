import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext_Stable';
import { ParkingProvider } from './contexts/ParkingContext_Stable';
import { Toaster } from 'sonner';

// Import pages
import AdminLogin from './pages/AdminLogin_DB';
import UserLogin from './pages/UserLogin_DB';
import Register from './pages/Register_DB';
import AdminDashboard from './pages/AdminDashboard_Complete';
import UserDashboard from './pages/UserDashboard_Complete';
import OTPVerification from './pages/OTPVerification_DB';

// Admin Route Guard - Only Admin Access
const AdminRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  
  if (currentUser?.role !== 'admin') {
    // User trying to access admin URL - redirect to user login
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// User Route Guard - Only User Access
const UserRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (currentUser?.role !== 'user') {
    // Admin trying to access user URL - redirect to admin login
    return <Navigate to="/admin/login" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ParkingProvider>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              {/* ADMIN ONLY ROUTES - Separate from User */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route 
                path="/admin/*" 
                element={
                  <AdminRouteGuard>
                    <AdminDashboard />
                  </AdminRouteGuard>
                } 
              />
              
              {/* USER ONLY ROUTES - Separate from Admin */}
              <Route path="/login" element={<UserLogin />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-otp" element={<OTPVerification />} />
              <Route 
                path="/user/*" 
                element={
                  <UserRouteGuard>
                    <UserDashboard />
                  </UserRouteGuard>
                } 
              />
              
              {/* Default redirect to user login */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              
              {/* Catch all - redirect based on role or default to login */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
            <Toaster position="top-right" />
          </div>
        </ParkingProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
