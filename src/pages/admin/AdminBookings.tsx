import React from 'react';
import { useParking } from '@/contexts/ParkingContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { XCircle, CalendarDays, MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';

const AdminBookings = () => {
  const { bookings, cancelBooking } = useParking();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">All Bookings</h1>
        <p className="text-muted-foreground">{bookings.length} total booking(s)</p>
      </div>

      <div className="space-y-3">
        {bookings.map(b => (
          <Card key={b.id} className="glass-card">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-primary">{b.referenceCode}</span>
                    <Badge variant={b.status === 'booked' ? 'default' : 'destructive'}
                      className={b.status === 'booked' ? 'bg-success text-success-foreground' : ''}>
                      {b.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground font-medium">{b.userName} ({b.userEmail})</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {b.areaName} — Slot {b.slotLabel}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {format(new Date(b.startTime), 'PPp')} → {format(new Date(b.endTime), 'PPp')}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" />
                    Created: {format(new Date(b.createdAt), 'PPp')}
                  </div>
                </div>
                {b.status === 'booked' && (
                  <Button variant="destructive" size="sm" onClick={() => cancelBooking(b.id, 'admin')}>
                    <XCircle className="h-4 w-4 mr-1" /> Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {bookings.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <CalendarDays className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No bookings yet</p>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
