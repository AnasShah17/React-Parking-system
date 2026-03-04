import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';

// Common validation schemas
export const authSchemas = {
  login: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
  
  register: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    phone: z.string().min(10, 'Phone number must be at least 10 characters'),
    confirmPassword: z.string().min(6, 'Password confirmation is required'),
  }).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  }),
  
  verification: z.object({
    user_id: z.number().positive('Invalid user ID'),
    verification_code: z.string().min(4, 'Verification code must be at least 4 characters'),
  }),
};

export const parkingSchemas = {
  area: z.object({
    name: z.string().min(2, 'Area name is required'),
    location: z.string().min(2, 'Location is required'),
    total_slots: z.number().min(1, 'At least 1 slot is required'),
    description: z.string().optional(),
  }),
  
  slot: z.object({
    area_id: z.number().positive('Area ID is required'),
    slot_number: z.string().min(1, 'Slot number is required'),
    slot_type: z.enum(['car', 'bike', 'truck', 'disabled'], {
      errorMap: () => ({ message: 'Invalid slot type' }),
    }),
  }),
  
  booking: z.object({
    slot_id: z.number().positive('Slot ID is required'),
    user_id: z.number().positive('User ID is required'),
    start_time: z.string().min(1, 'Start time is required'),
    end_time: z.string().min(1, 'End time is required'),
    vehicle_number: z.string().min(3, 'Vehicle number is required'),
  }),
};

// Custom hook for form handling with validation
export function useFormValidation<T extends z.ZodSchema>(
  schema: T,
  defaultValues?: Partial<z.infer<T>>
) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  const form = useForm<z.infer<T>>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as z.infer<T>,
    mode: 'onChange',
  });

  const handleSubmit = async (onSubmit: (data: z.infer<T>) => Promise<any>) => {
    return form.handleSubmit(async (data) => {
      setIsSubmitting(true);
      setSubmitError(null);
      
      try {
        const result = await onSubmit(data);
        return result;
      } catch (error: any) {
        const errorMessage = error?.message || 'An error occurred';
        setSubmitError(errorMessage);
        throw error;
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  const reset = () => {
    form.reset();
    setSubmitError(null);
    setIsSubmitting(false);
  };

  return {
    form,
    isSubmitting,
    submitError,
    handleSubmit,
    reset,
    errors: form.formState.errors,
    isValid: form.formState.isValid,
    isDirty: form.formState.isDirty,
  };
}

// Specific form hooks for common use cases
export function useLoginForm() {
  return useFormValidation(authSchemas.login);
}

export function useRegisterForm() {
  return useFormValidation(authSchemas.register);
}

export function useVerificationForm() {
  return useFormValidation(authSchemas.verification);
}

export function useAreaForm() {
  return useFormValidation(parkingSchemas.area);
}

export function useSlotForm() {
  return useFormValidation(parkingSchemas.slot);
}

export function useBookingForm() {
  return useFormValidation(parkingSchemas.booking);
}
