import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';
import { useBookingForm } from '@/hooks/useFormValidation';
import { areasAPI, slotsAPI } from '@/lib/api_complete';

const bookingSchema = z.object({
  slot_id: z.number().positive('Please select a parking slot'),
  user_id: z.number().positive('User ID is required'),
  start_time: z.string().min(1, 'Start time is required'),
  end_time: z.string().min(1, 'End time is required'),
  vehicle_number: z.string().min(3, 'Vehicle number must be at least 3 characters'),
  vehicle_type: z.enum(['car', 'bike', 'truck'], {
    errorMap: () => ({ message: 'Please select a vehicle type' }),
  }),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  onSubmit: (data: BookingFormData) => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
  userId?: number;
}

export function BookingForm({ onSubmit, isLoading = false, error, userId }: BookingFormProps) {
  const { form, isSubmitting, submitError, handleSubmit } = useBookingForm();
  const [areas, setAreas] = React.useState<any[]>([]);
  const [slots, setSlots] = React.useState<any[]>([]);
  const [selectedArea, setSelectedArea] = React.useState<string>('');
  const [loadingAreas, setLoadingAreas] = React.useState(false);
  const [loadingSlots, setLoadingSlots] = React.useState(false);

  // Load areas on component mount
  useEffect(() => {
    loadAreas();
  }, []);

  // Load slots when area is selected
  useEffect(() => {
    if (selectedArea) {
      loadSlots(selectedArea);
    }
  }, [selectedArea]);

  const loadAreas = async () => {
    setLoadingAreas(true);
    try {
      const response = await areasAPI.getAll();
      if (response.status === 'success') {
        setAreas(response.data || []);
      }
    } catch (error) {
      console.error('Failed to load areas:', error);
    } finally {
      setLoadingAreas(false);
    }
  };

  const loadSlots = async (areaId: string) => {
    setLoadingSlots(true);
    try {
      const response = await slotsAPI.getByArea(parseInt(areaId));
      if (response.status === 'success') {
        setSlots(response.data?.filter((slot: any) => slot.status === 'available') || []);
      }
    } catch (error) {
      console.error('Failed to load slots:', error);
    } finally {
      setLoadingSlots(false);
    }
  };

  const onFormSubmit = async (data: BookingFormData) => {
    const submitData = {
      ...data,
      user_id: userId || data.user_id,
    };
    await onSubmit(submitData);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Book Parking Slot</CardTitle>
        <CardDescription>
          Select your parking preferences to book a slot
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Area Selection */}
          <div className="space-y-2">
            <Label htmlFor="area">Parking Area</Label>
            <Select 
              value={selectedArea} 
              onValueChange={(value) => {
                setSelectedArea(value);
                form.setValue('slot_id', 0); // Reset slot selection
              }}
              disabled={loadingAreas}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select parking area" />
              </SelectTrigger>
              <SelectContent>
                {areas.map((area) => (
                  <SelectItem key={area.id} value={area.id.toString()}>
                    {area.name} - {area.location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Slot Selection */}
          <div className="space-y-2">
            <Label htmlFor="slot_id">Parking Slot</Label>
            <Select 
              onValueChange={(value) => form.setValue('slot_id', parseInt(value))}
              disabled={!selectedArea || loadingSlots}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select parking slot" />
              </SelectTrigger>
              <SelectContent>
                {slots.map((slot) => (
                  <SelectItem key={slot.id} value={slot.id.toString()}>
                    Slot {slot.slot_number} - {slot.slot_type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.slot_id && (
              <p className="text-sm text-red-500">
                {form.formState.errors.slot_id.message}
              </p>
            )}
          </div>

          {/* Vehicle Type */}
          <div className="space-y-2">
            <Label htmlFor="vehicle_type">Vehicle Type</Label>
            <Select 
              onValueChange={(value) => form.setValue('vehicle_type', value as 'car' | 'bike' | 'truck')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select vehicle type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="car">Car</SelectItem>
                <SelectItem value="bike">Bike</SelectItem>
                <SelectItem value="truck">Truck</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.vehicle_type && (
              <p className="text-sm text-red-500">
                {form.formState.errors.vehicle_type.message}
              </p>
            )}
          </div>

          {/* Vehicle Number */}
          <div className="space-y-2">
            <Label htmlFor="vehicle_number">Vehicle Number</Label>
            <Input
              id="vehicle_number"
              placeholder="Enter vehicle number (e.g., ABC-1234)"
              {...form.register('vehicle_number')}
              disabled={isSubmitting || isLoading}
            />
            {form.formState.errors.vehicle_number && (
              <p className="text-sm text-red-500">
                {form.formState.errors.vehicle_number.message}
              </p>
            )}
          </div>

          {/* Start Time */}
          <div className="space-y-2">
            <Label htmlFor="start_time">Start Time</Label>
            <Input
              id="start_time"
              type="datetime-local"
              {...form.register('start_time')}
              disabled={isSubmitting || isLoading}
              min={new Date().toISOString().slice(0, 16)}
            />
            {form.formState.errors.start_time && (
              <p className="text-sm text-red-500">
                {form.formState.errors.start_time.message}
              </p>
            )}
          </div>

          {/* End Time */}
          <div className="space-y-2">
            <Label htmlFor="end_time">End Time</Label>
            <Input
              id="end_time"
              type="datetime-local"
              {...form.register('end_time')}
              disabled={isSubmitting || isLoading}
              min={new Date().toISOString().slice(0, 16)}
            />
            {form.formState.errors.end_time && (
              <p className="text-sm text-red-500">
                {form.formState.errors.end_time.message}
              </p>
            )}
          </div>

          {/* User ID (hidden if provided) */}
          {!userId && (
            <div className="space-y-2">
              <Label htmlFor="user_id">User ID</Label>
              <Input
                id="user_id"
                type="number"
                placeholder="Enter user ID"
                {...form.register('user_id', { valueAsNumber: true })}
                disabled={isSubmitting || isLoading}
              />
              {form.formState.errors.user_id && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.user_id.message}
                </p>
              )}
            </div>
          )}

          {(submitError || error) && (
            <Alert variant="destructive">
              <AlertDescription>
                {submitError || error}
              </AlertDescription>
            </Alert>
          )}

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting || isLoading || !form.formState.isValid}
          >
            {(isSubmitting || isLoading) && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Book Slot
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
