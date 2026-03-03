import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useParking } from '@/contexts/ParkingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Send } from 'lucide-react';
import { format } from 'date-fns';

const UserFeedback = () => {
  const { currentUser } = useAuth();
  const { feedbacks, submitFeedback } = useParking();
  const [message, setMessage] = useState('');

  const myFeedbacks = feedbacks.filter(f => f.userId === currentUser?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !currentUser) return;
    submitFeedback({ userId: currentUser.id, userName: currentUser.name, userEmail: currentUser.email, message: message.trim() });
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Feedback</h1>
        <p className="text-muted-foreground">Share your experience or report issues</p>
      </div>

      <Card className="glass-card">
        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea placeholder="Write your feedback here..." value={message} onChange={e => setMessage(e.target.value)} className="min-h-[100px]" maxLength={1000} required />
            <Button type="submit" disabled={!message.trim()}>
              <Send className="h-4 w-4 mr-2" /> Submit Feedback
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Your Feedback History</h2>
        {myFeedbacks.map(fb => (
          <Card key={fb.id} className="glass-card">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{format(new Date(fb.createdAt), 'PPp')}</span>
                <Badge variant={fb.status === 'responded' ? 'default' : 'secondary'}
                  className={fb.status === 'responded' ? 'bg-success text-success-foreground' : ''}>
                  {fb.status}
                </Badge>
              </div>
              <p className="text-sm text-foreground">{fb.message}</p>
              {fb.response && (
                <div className="mt-2 p-3 rounded-lg bg-secondary">
                  <p className="text-xs text-muted-foreground mb-1 font-medium">Admin Response:</p>
                  <p className="text-sm text-foreground">{fb.response}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {myFeedbacks.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">No feedback submitted yet</p>
        )}
      </div>
    </div>
  );
};

export default UserFeedback;
