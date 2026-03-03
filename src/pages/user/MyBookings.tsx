import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useParking } from '@/contexts/ParkingContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, MapPin, Clock, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const MyBookings = () => {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking } = useParking();

  const myBookings = bookings.filter(b => b.userId === currentUser?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Bookings</h1>
        <p className="text-muted-foreground">{myBookings.length} booking(s)</p>
      </div>

      <div className="space-y-3">
        {myBookings.map(booking => (
          <Card key={booking.id} className="glass-card">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-primary">{booking.referenceCode}</span>
                    <Badge variant={booking.status === 'booked' ? 'default' : 'destructive'}
                      className={booking.status === 'booked' ? 'bg-success text-success-foreground' : ''}>
                      {booking.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {booking.areaName} — Slot {booking.slotLabel}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {format(new Date(booking.startTime), 'PPp')} → {format(new Date(booking.endTime), 'PPp')}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" />
                    Booked: {format(new Date(booking.createdAt), 'PPp')}
                  </div>
                </div>
                {booking.status === 'booked' && (
                  <Button variant="destructive" size="sm" onClick={() => cancelBooking(booking.id, 'user')}>
                    <XCircle className="h-4 w-4 mr-1" /> Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {myBookings.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <CalendarDays className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No bookings yet. Go to Parking Areas to book a slot.</p>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
