import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from 'react-redux';
import { store } from '@/store';
import { AuthProvider, useAuth } from "@/contexts/AuthContext_RealDatabase";
import { ParkingProvider } from "@/contexts/ParkingContext_RealDatabase";
import { SocketProvider } from "@/components/providers/SocketProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserLayout } from "@/components/layouts/UserLayout";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import OTPVerification from "@/pages/auth/OTPVerification";
import UserDashboard from "@/pages/user/UserDashboard";
import AreaDetail from "@/pages/user/AreaDetail";
import MyBookings from "@/pages/user/MyBookings";
import UserFeedback from "@/pages/user/UserFeedback";
import UserNotifications from "@/pages/user/UserNotifications";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminBookings from "@/pages/admin/AdminBookings";
import AdminAreas from "@/pages/admin/AdminAreas";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminFeedback from "@/pages/admin/AdminFeedback";
import AdminNotifications from "@/pages/admin/AdminNotifications";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const RootRedirect = () => {
  const { currentUser, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={currentUser?.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} replace />;
};

const App = () => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Sonner position="top-right" richColors />
        <BrowserRouter>
          <AuthProvider>
            <ParkingProvider>
              <SocketProvider>
                <Routes>
                  <Route path="/" element={<RootRedirect />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/verify-otp" element={<OTPVerification />} />

                  {/* User routes */}
                  <Route path="/user" element={<ProtectedRoute requiredRole="user"><UserLayout /></ProtectedRoute>}>
                    <Route path="dashboard" element={<UserDashboard />} />
                    <Route path="area/:areaId" element={<AreaDetail />} />
                <Route path="bookings" element={<MyBookings />} />
                <Route path="feedback" element={<UserFeedback />} />
                <Route path="notifications" element={<UserNotifications />} />
              </Route>

              {/* Admin routes */}
              <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminLayout /></ProtectedRoute>}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="areas" element={<AdminAreas />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="feedback" element={<AdminFeedback />} />
                <Route path="notifications" element={<AdminNotifications />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </SocketProvider>
        </ParkingProvider>
      </AuthProvider>
    </BrowserRouter>
  </TooltipProvider>
</QueryClientProvider>
</Provider>
);

export default App;
