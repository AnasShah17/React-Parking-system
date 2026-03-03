import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useParking } from '@/contexts/ParkingContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Car } from 'lucide-react';
import { motion } from 'framer-motion';

const AreaDetail = () => {
  const { areaId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { areas, getAreaSlots, isSlotAvailable, createBooking, bookings } = useParking();
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const area = areas.find(a => a.id === areaId);
  if (!area) return <div className="text-center py-12 text-muted-foreground">Area not found</div>;

  const areaSlots = getAreaSlots(area.id);
  const now = new Date().toISOString();
  const oneHour = new Date(Date.now() + 3600000).toISOString();

  const selectedSlotData = areaSlots.find(s => s.id === selectedSlot);

  const handleBook = () => {
    if (!currentUser || !selectedSlotData || !startTime || !endTime) return;
    const success = createBooking({
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      slotId: selectedSlotData.id,
      slotLabel: selectedSlotData.label,
      areaId: area.id,
      areaName: area.name,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
    });
    if (success) {
      setSelectedSlot(null);
      setStartTime('');
      setEndTime('');
    }
  };

  const getSlotClass = (slot: typeof areaSlots[0]) => {
    if (slot.status === 'inactive') return 'slot-disabled';
    if (slot.type === 'disabled') return 'slot-disabled';
    if (slot.type === 'reserved') return 'slot-reserved';
    const available = isSlotAvailable(slot.id, now, oneHour);
    return available ? 'slot-available' : 'slot-booked';
  };

  const getSlotStatusLabel = (slot: typeof areaSlots[0]) => {
    if (slot.status === 'inactive' || slot.type === 'disabled') return 'Disabled';
    if (slot.type === 'reserved') return 'Reserved';
    return isSlotAvailable(slot.id, now, oneHour) ? 'Available' : 'Booked';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/user/dashboard')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{area.name}</h1>
          <p className="text-sm text-muted-foreground">{area.address}</p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded slot-available" /> Available</div>
        <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded slot-booked" /> Booked</div>
        <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded slot-reserved" /> Reserved</div>
        <div className="flex items-center gap-1.5"><div className="w-4 h-4 rounded slot-disabled" /> Disabled</div>
      </div>

      {/* Slot Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {areaSlots.map((slot, i) => {
          const isAvailable = slot.status === 'active' && slot.type === 'normal' && isSlotAvailable(slot.id, now, oneHour);
          return (
            <motion.div key={slot.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}>
              <div
                className={`relative rounded-lg p-4 text-center font-mono text-sm font-medium ${getSlotClass(slot)} ${isAvailable ? 'ring-2 ring-transparent hover:ring-primary' : ''}`}
                onClick={() => isAvailable && setSelectedSlot(slot.id)}
              >
                <Car className="h-5 w-5 mx-auto mb-1" />
                <div className="font-bold">{slot.label}</div>
                <div className="text-[10px] mt-0.5 opacity-80">{getSlotStatusLabel(slot)}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {areaSlots.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">No slots in this area</div>
      )}

      {/* Booking Dialog */}
      <Dialog open={!!selectedSlot} onOpenChange={() => setSelectedSlot(null)}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Book Slot {selectedSlotData?.label}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{area.name} — {area.address}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Start Time</Label>
              <Input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} min={new Date().toISOString().slice(0, 16)} />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">End Time</Label>
              <Input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} min={startTime || new Date().toISOString().slice(0, 16)} />
            </div>
            {startTime && endTime && !isSlotAvailable(selectedSlot!, new Date(startTime).toISOString(), new Date(endTime).toISOString()) && (
              <Badge variant="destructive">Slot not available for this time range</Badge>
            )}
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setSelectedSlot(null)}>Cancel</Button>
            <Button
              onClick={handleBook}
              disabled={!startTime || !endTime || new Date(endTime) <= new Date(startTime) || !isSlotAvailable(selectedSlot!, new Date(startTime).toISOString(), new Date(endTime).toISOString())}
            >
              Confirm Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AreaDetail;
