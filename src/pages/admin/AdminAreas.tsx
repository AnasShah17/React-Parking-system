import React, { useState } from 'react';
import { useParking } from '@/contexts/ParkingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, MapPin, Car } from 'lucide-react';

const AdminAreas = () => {
  const { areas, slots, addArea, deleteArea, addSlot, deleteSlot, getAreaSlots } = useParking();
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaAddress, setNewAreaAddress] = useState('');
  const [newAreaDesc, setNewAreaDesc] = useState('');
  const [addAreaOpen, setAddAreaOpen] = useState(false);
  const [addSlotOpen, setAddSlotOpen] = useState<string | null>(null);
  const [newSlotLabel, setNewSlotLabel] = useState('');
  const [newSlotType, setNewSlotType] = useState<'normal' | 'disabled' | 'reserved'>('normal');

  const handleAddArea = () => {
    if (!newAreaName.trim() || !newAreaAddress.trim()) return;
    addArea({ name: newAreaName.trim(), address: newAreaAddress.trim(), description: newAreaDesc.trim() });
    setNewAreaName(''); setNewAreaAddress(''); setNewAreaDesc('');
    setAddAreaOpen(false);
  };

  const handleAddSlot = (areaId: string) => {
    if (!newSlotLabel.trim()) return;
    addSlot({ areaId, label: newSlotLabel.trim(), type: newSlotType, status: 'active' });
    setNewSlotLabel(''); setNewSlotType('normal');
    setAddSlotOpen(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Parking Areas</h1>
          <p className="text-muted-foreground">Manage areas and slots</p>
        </div>
        <Dialog open={addAreaOpen} onOpenChange={setAddAreaOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1" /> Add Area</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader><DialogTitle className="text-foreground">Add Parking Area</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-foreground">Name</Label>
                <Input value={newAreaName} onChange={e => setNewAreaName(e.target.value)} placeholder="Area name" maxLength={100} />
              </div>
              <div className="space-y-1">
                <Label className="text-foreground">Address</Label>
                <Input value={newAreaAddress} onChange={e => setNewAreaAddress(e.target.value)} placeholder="Address" maxLength={255} />
              </div>
              <div className="space-y-1">
                <Label className="text-foreground">Description</Label>
                <Input value={newAreaDesc} onChange={e => setNewAreaDesc(e.target.value)} placeholder="Description" maxLength={255} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddArea} disabled={!newAreaName.trim() || !newAreaAddress.trim()}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {areas.map(area => {
        const areaSlots = getAreaSlots(area.id);
        return (
          <Card key={area.id} className="glass-card">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-foreground text-lg">{area.name}</CardTitle>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" />{area.address}</p>
                </div>
                <div className="flex gap-2">
                  <Dialog open={addSlotOpen === area.id} onOpenChange={v => setAddSlotOpen(v ? area.id : null)}>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm"><Plus className="h-3.5 w-3.5 mr-1" /> Slot</Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-border">
                      <DialogHeader><DialogTitle className="text-foreground">Add Slot to {area.name}</DialogTitle></DialogHeader>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <Label className="text-foreground">Label</Label>
                          <Input value={newSlotLabel} onChange={e => setNewSlotLabel(e.target.value)} placeholder="e.g. C1" maxLength={10} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-foreground">Type</Label>
                          <Select value={newSlotType} onValueChange={v => setNewSlotType(v as any)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="normal">Normal</SelectItem>
                              <SelectItem value="disabled">Disabled</SelectItem>
                              <SelectItem value="reserved">Reserved</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={() => handleAddSlot(area.id)} disabled={!newSlotLabel.trim()}>Add Slot</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button variant="destructive" size="sm" onClick={() => deleteArea(area.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {areaSlots.map(slot => (
                  <div key={slot.id} className="relative rounded-lg p-3 text-center bg-secondary text-sm group">
                    <Car className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <div className="font-mono font-bold text-foreground">{slot.label}</div>
                    <Badge variant="outline" className="text-[10px] mt-1">
                      {slot.type}
                    </Badge>
                    <button
                      onClick={() => deleteSlot(slot.id)}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-xs hidden group-hover:flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              {areaSlots.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No slots</p>}
            </CardContent>
          </Card>
        );
      })}

      {areas.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Car className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No parking areas. Add one to get started.</p>
        </div>
      )}
    </div>
  );
};

export default AdminAreas;
