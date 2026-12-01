import React, { useState } from 'react';
import { BottomSheet, Button, Pill } from '../../components/ui';
import { PlannedSessionMeta } from './types';

interface PlanItSheetProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (plan: PlannedSessionMeta) => void;
}

const SESSION_TYPES: PlannedSessionMeta['type'][] = ['Run', 'Walk', 'Coffee', 'Cook-along'];

export const PlanItSheet: React.FC<PlanItSheetProps> = ({
  open,
  onClose,
  onConfirm,
}) => {
  const [planType, setPlanType] = useState<PlannedSessionMeta['type']>('Run');
  const [planPlace, setPlanPlace] = useState('Osho Teerth Park Main Gate (Public)');
  const [planTime, setPlanTime] = useState('Sat · 6:30 AM');
  const [shareTrusted, setShareTrusted] = useState(true);

  const handleConfirm = () => {
    if (!planPlace.trim() || !planTime.trim()) return;
    onConfirm({
      type: planType,
      place: planPlace.trim(),
      time: planTime.trim(),
      trustedShared: shareTrusted,
      confirmed: false,
    });
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Plan First Meeting"
      subtitle="Public places recommended for first-time meetups"
      footer={
        <Button variant="primary" fullWidth onClick={handleConfirm}>
          Confirm Plan
        </Button>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {SESSION_TYPES.map((t) => (
            <Pill key={t} active={planType === t} onClick={() => setPlanType(t)}>
              {t}
            </Pill>
          ))}
        </div>

        <div className="space-y-2">
          <label className="block text-micro font-bold uppercase tracking-wider text-muted">
            Public meeting place
          </label>
          <input
            value={planPlace}
            onChange={(e) => setPlanPlace(e.target.value)}
            placeholder="Public place (required for first meet)"
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink focus:outline-none focus:border-accent"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-micro font-bold uppercase tracking-wider text-muted">
            Day &amp; time
          </label>
          <input
            value={planTime}
            onChange={(e) => setPlanTime(e.target.value)}
            placeholder="Day & time"
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink focus:outline-none focus:border-accent"
          />
        </div>

        <label className="flex items-center gap-2.5 min-h-[44px] text-body-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={shareTrusted}
            onChange={(e) => setShareTrusted(e.target.checked)}
            className="w-4 h-4"
          />
          <span>Share my plan with a trusted contact (recommended)</span>
        </label>
      </div>
    </BottomSheet>
  );
};
