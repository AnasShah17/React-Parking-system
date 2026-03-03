import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users, Mail, Calendar } from 'lucide-react';
import { StoredUser } from '@/types/parking';
import { format } from 'date-fns';

const AdminUsers = () => {
  const users: StoredUser[] = JSON.parse(localStorage.getItem('pk_users') || '[]');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Registered Users</h1>
        <p className="text-muted-foreground">{users.length} user(s)</p>
      </div>

      <div className="space-y-3">
        {users.map(user => (
          <Card key={user.id} className="glass-card">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-primary font-bold text-sm">{user.name.charAt(0).toUpperCase()}</span>
              </div>
              <div className="flex-1 space-y-0.5">
                <p className="font-medium text-foreground">{user.name}</p>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Mail className="h-3 w-3" /> {user.email}
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" /> Joined: {format(new Date(user.createdAt), 'PPp')}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {users.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No registered users yet</p>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
