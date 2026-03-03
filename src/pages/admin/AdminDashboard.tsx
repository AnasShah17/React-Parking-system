import React from 'react';
import { useParking } from '@/contexts/ParkingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Car, CalendarDays, MessageSquare, AlertTriangle } from 'lucide-react';
import { StoredUser } from '@/types/parking';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const { areas, bookings, feedbacks, notifications, slots } = useParking();

  const users: StoredUser[] = JSON.parse(localStorage.getItem('pk_users') || '[]');
  const activeBookings = bookings.filter(b => b.status === 'booked');
  const todayBookings = bookings.filter(b => new Date(b.createdAt).toDateString() === new Date().toDateString());
  const newFeedbacks = feedbacks.filter(f => f.status === 'new');
  const totalSlots = slots.filter(s => s.status === 'active').length;
  const unreadNotifs = notifications.filter(n => n.userId === 'admin-1' && !n.read).length;

  const stats = [
    { label: 'Total Users', value: users.length, icon: Users, color: 'text-info' },
    { label: 'Active Bookings', value: activeBookings.length, icon: CalendarDays, color: 'text-success' },
    { label: 'Today\'s Bookings', value: todayBookings.length, icon: CalendarDays, color: 'text-primary' },
    { label: 'Parking Areas', value: areas.length, icon: Car, color: 'text-warning' },
    { label: 'Total Active Slots', value: totalSlots, icon: Car, color: 'text-foreground' },
    { label: 'New Feedbacks', value: newFeedbacks.length, icon: MessageSquare, color: 'text-destructive' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          {unreadNotifs > 0 && <span className="text-primary">{unreadNotifs} new notification(s) • </span>}
          Overview of your parking system
        </p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2.5 rounded-lg bg-secondary ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent bookings */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-foreground text-lg">Recent Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {bookings.slice(0, 5).length > 0 ? (
            <div className="space-y-2">
              {bookings.slice(0, 5).map(b => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary text-sm">
                  <div>
                    <span className="font-mono text-primary text-xs">{b.referenceCode}</span>
                    <span className="text-muted-foreground mx-2">—</span>
                    <span className="text-foreground">{b.userName}</span>
                    <span className="text-muted-foreground mx-2">•</span>
                    <span className="text-muted-foreground">{b.areaName} / {b.slotLabel}</span>
                  </div>
                  <span className={`text-xs font-medium ${b.status === 'booked' ? 'text-success' : 'text-destructive'}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No bookings yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
