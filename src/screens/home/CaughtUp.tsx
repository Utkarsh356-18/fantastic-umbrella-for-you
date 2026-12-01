import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button, Card } from '../../components/ui';

export interface CaughtUpProps {
  kudosSentCount: number;
  onStartWorkout: () => void;
}

export const CaughtUp: React.FC<CaughtUpProps> = ({ kudosSentCount, onStartWorkout }) => (
  <Card variant="surface" padding="md" className="text-center space-y-2.5">
    <CheckCircle2 className="w-7 h-7 text-success mx-auto" />
    <h2 className="text-section font-extrabold text-ink">You’re all caught up</h2>
    <p className="text-body-sm text-muted">
      You sent {kudosSentCount} kudos today.
    </p>
    <div className="flex items-center justify-center pt-1">
      <Button variant="primary" size="sm" onClick={onStartWorkout}>
        Start Today’s Plan
      </Button>
    </div>
  </Card>
);
