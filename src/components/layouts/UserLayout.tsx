import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useParking } from '@/contexts/ParkingContext';
import { Car, CalendarDays, MessageSquare, LogOut, Menu, X, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const navItems = [
  { to: '/user/dashboard', label: 'Parking Areas', icon: Car },
  { to: '/user/bookings', label: 'My Bookings', icon: CalendarDays },
  { to: '/user/feedback', label: 'Feedback', icon: MessageSquare },
];

export const UserLayout = () => {
  const { currentUser, logout } = useAuth();
  const { notifications } = useParking();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const unread = notifications.filter(n => n.userId === currentUser?.id && !n.read).length;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile header */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between bg-card border-b border-border p-4 md:hidden">
        <div className="flex items-center gap-2">
          <Car className="h-5 w-5 text-primary" />
          <span className="font-bold text-foreground">ParkEase</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setOpen(!open)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border transform transition-transform duration-200 md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'} md:relative md:block`}>
        <div className="flex flex-col h-full">
          <div className="hidden md:flex items-center gap-2 p-6 border-b border-border">
            <Car className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg text-foreground">ParkEase</span>
          </div>
          <div className="p-4 border-b border-border mt-14 md:mt-0">
            <p className="text-sm text-muted-foreground">Welcome,</p>
            <p className="font-semibold text-foreground truncate">{currentUser?.name}</p>
          </div>
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map(item => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm ${
                  location.pathname === item.to || location.pathname.startsWith(item.to + '/')
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <Link
              to="/user/notifications"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm ${
                location.pathname === '/user/notifications'
                  ? 'bg-primary text-primary-foreground font-medium'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <Bell className="h-4 w-4" />
              Notifications
              {unread > 0 && <Badge variant="destructive" className="ml-auto text-xs px-1.5 py-0">{unread}</Badge>}
            </Link>
          </nav>
          <div className="p-4 border-t border-border">
            <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 bg-background/50 z-30 md:hidden" onClick={() => setOpen(false)} />}

      <main className="flex-1 mt-14 md:mt-0 overflow-auto">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
