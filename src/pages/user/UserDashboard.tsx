import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useParking } from '@/contexts/ParkingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Car, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const UserDashboard = () => {
  const { areas, getAreaAvailability } = useParking();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Parking Areas</h1>
        <p className="text-muted-foreground">Select an area to view available slots and book</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((area, i) => {
          const { total, available } = getAreaAvailability(area.id);
          const full = available === 0;
          return (
            <motion.div key={area.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="glass-card hover:border-primary/50 transition-colors cursor-pointer group" onClick={() => navigate(`/user/area/${area.id}`)}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg text-foreground">{area.name}</CardTitle>
                    <Badge variant={full ? 'destructive' : 'default'} className={full ? '' : 'bg-success text-success-foreground'}>
                      {full ? 'FULL' : `${available} free`}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {area.address}
                  </div>
                  <p className="text-sm text-muted-foreground">{area.description}</p>
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Car className="h-3.5 w-3.5" />
                      {total} total slots
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary group-hover:translate-x-1 transition-transform">
                      View <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {areas.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Car className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No parking areas available right now.</p>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
