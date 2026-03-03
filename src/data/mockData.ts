import { ParkingArea, ParkingSlot } from '@/types/parking';

export const initialAreas: ParkingArea[] = [
  { id: 'area-1', name: 'City Center Parking', address: '123 Main Street, Downtown', description: 'Central parking near shopping district' },
  { id: 'area-2', name: 'Mall Underground', address: '456 Commerce Ave, Mall Complex', description: 'Underground parking at Grand Mall' },
  { id: 'area-3', name: 'Airport Long Stay', address: '789 Airport Road, Terminal 1', description: 'Long-term airport parking' },
];

const slotTypes: Array<'normal' | 'disabled' | 'reserved'> = ['normal', 'normal', 'normal', 'normal', 'disabled', 'reserved'];

export const initialSlots: ParkingSlot[] = initialAreas.flatMap((area, areaIdx) =>
  Array.from({ length: 12 }, (_, i) => ({
    id: `slot-${areaIdx}-${i}`,
    areaId: area.id,
    label: `${String.fromCharCode(65 + Math.floor(i / 6))}${(i % 6) + 1}`,
    type: slotTypes[i % 6],
    status: 'active' as const,
  }))
);
