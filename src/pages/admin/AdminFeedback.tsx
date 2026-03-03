import React, { useState } from 'react';
import { useParking } from '@/contexts/ParkingContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Send } from 'lucide-react';
import { format } from 'date-fns';

const AdminFeedback = () => {
  const { feedbacks, respondFeedback } = useParking();
  const [responseMap, setResponseMap] = useState<Record<string, string>>({});

  const handleRespond = (id: string) => {
    const text = responseMap[id]?.trim();
    if (!text) return;
    respondFeedback(id, text);
    setResponseMap(prev => { const n = { ...prev }; delete n[id]; return n; });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">User Feedback</h1>
        <p className="text-muted-foreground">{feedbacks.filter(f => f.status === 'new').length} pending</p>
      </div>

      <div className="space-y-3">
        {feedbacks.map(fb => (
          <Card key={fb.id} className={`glass-card ${fb.status === 'new' ? 'border-primary/30' : ''}`}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="font-medium text-foreground">{fb.userName}</span>
                  <span className="text-muted-foreground text-sm ml-2">({fb.userEmail})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{format(new Date(fb.createdAt), 'PPp')}</span>
                  <Badge variant={fb.status === 'new' ? 'destructive' : 'default'}
                    className={fb.status === 'responded' ? 'bg-success text-success-foreground' : ''}>
                    {fb.status}
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-foreground bg-secondary p-3 rounded-lg">{fb.message}</p>
              {fb.response && (
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1 font-medium">Your Response:</p>
                  <p className="text-sm text-foreground">{fb.response}</p>
                </div>
              )}
              {fb.status === 'new' && (
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Write a response..."
                    value={responseMap[fb.id] || ''}
                    onChange={e => setResponseMap(prev => ({ ...prev, [fb.id]: e.target.value }))}
                    className="min-h-[60px] flex-1"
                    maxLength={1000}
                  />
                  <Button size="sm" className="self-end" onClick={() => handleRespond(fb.id)} disabled={!responseMap[fb.id]?.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {feedbacks.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No feedback received yet</p>
        </div>
      )}
    </div>
  );
};

export default AdminFeedback;
