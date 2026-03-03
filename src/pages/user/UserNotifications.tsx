import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useParking } from '@/contexts/ParkingContext';
import { AppNotification } from '@/types/parking';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Check } from 'lucide-react';
import { format } from 'date-fns';

const UserNotifications = () => {
  const { currentUser } = useAuth();
  const { notifications, markNotificationRead } = useParking();

  const myNotifs = notifications.filter(n => n.userId === currentUser?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
        <p className="text-muted-foreground">{myNotifs.filter(n => !n.read).length} unread</p>
      </div>

      <div className="space-y-2">
        {myNotifs.map(n => (
          <Card key={n.id} className={`glass-card ${!n.read ? 'border-primary/30' : ''}`}>
            <CardContent className="p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className={`text-sm ${!n.read ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>{n.message}</p>
                <p className="text-xs text-muted-foreground">{format(new Date(n.createdAt), 'PPp')}</p>
              </div>
              {!n.read && (
                <Button variant="ghost" size="icon" className="shrink-0" onClick={() => markNotificationRead(n.id)}>
                  <Check className="h-4 w-4" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {myNotifs.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No notifications yet</p>
        </div>
      )}
    </div>
  );
};

export default UserNotifications;
