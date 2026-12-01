import React from 'react';
import { Trophy } from 'lucide-react';
import { Card, Pill } from '../../components/ui';
import { TROPHIES } from './types';

export const ProfileAchievements: React.FC<{
  segmentOptIn: boolean;
  onToggleSegmentOptIn: () => void;
}> = ({ segmentOptIn, onToggleSegmentOptIn }) => {
  return (
    <div className="space-y-3">
      <Card padding="sm" className="flex items-center justify-between gap-3">
        <div>
          <div className="text-body font-bold text-ink">Local Segment Awards</div>
          <div className="text-[11px] text-muted">
            Only counts public (Everyone) activities
          </div>
        </div>
        <Pill active={segmentOptIn} onClick={onToggleSegmentOptIn}>
          {segmentOptIn ? 'Opted In' : 'Opted Out'}
        </Pill>
      </Card>

      {TROPHIES.map((tr) => (
        <Card key={tr.id} className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-card font-bold text-ink">{tr.title}</h3>
              <span className="text-[10.5px] text-muted shrink-0">{tr.earned}</span>
            </div>
            <p className="text-body-sm text-muted mt-0.5 leading-relaxed">
              {tr.story}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
};
