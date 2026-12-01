import React, { useState } from 'react';
import { Check, ShieldAlert } from 'lucide-react';
import { BottomSheet, Button } from '../../components/ui';
import { checkFocusModeration } from '../../utils/formatters';
import type { FocusCategory, FocusState } from '../../types';

export interface FocusSheetProps {
  focus: FocusState;
  onSave: (next: FocusState) => void;
  onClose: () => void;
  under18: boolean;
}

const FOCUS_CATEGORIES: { id: FocusCategory; label: string; desc: string }[] = [
  { id: 'build_fitness', label: 'Build fitness', desc: 'Progressive aerobic & strength stimulus' },
  { id: 'train_event', label: 'Train for an event', desc: 'Target date readiness & pacing' },
  { id: 'stay_active', label: 'Stay active', desc: 'Consistent weekly movement habit' },
  { id: 'recover', label: 'Recover', desc: 'Lower intensity, mobility & easy volume' },
  { id: 'none', label: 'None (Reset focus)', desc: 'Clear active focus' },
];

export const FocusSheet: React.FC<FocusSheetProps> = ({
  focus,
  onSave,
  onClose,
  under18,
}) => {
  const [category, setCategory] = useState<FocusCategory>(focus.category);
  const [details, setDetails] = useState(focus.details);
  const [targetDate, setTargetDate] = useState(focus.targetDate);

  const moderationMsg = checkFocusModeration(details);

  const handleCategoryChange = (nextCat: FocusCategory) => {
    if (nextCat !== category) {
      setCategory(nextCat);
      // PRD S10 rule: Changing category clears details and date
      setDetails('');
      setTargetDate('');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 2);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  return (
    <BottomSheet
      open
      onClose={onClose}
      title="Set Your Focus"
      maxHeightClass="max-h-[88%]"
      footer={
        <Button
          variant="primary"
          fullWidth
          onClick={() => onSave({ category, details, targetDate })}
        >
          Save Focus &amp; Refresh Batch
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="text-micro font-bold uppercase text-muted">
            Category
          </div>
          {FOCUS_CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleCategoryChange(c.id)}
                aria-pressed={active}
                className={`w-full min-h-[44px] p-3 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'border-accent bg-accent/10'
                    : 'border-border hover:bg-elevated'
                }`}
              >
                <div>
                  <div className="text-[13.5px] font-bold text-ink">{c.label}</div>
                  <div className="text-[11.5px] text-muted">{c.desc}</div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    active ? 'border-accent bg-accent' : 'border-border'
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-on-accent" />}
                </div>
              </button>
            );
          })}
        </div>

        {category !== 'none' && !under18 && (
          <>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="focus-details-input"
                  className="text-micro font-bold uppercase text-muted"
                >
                  Optional Details
                </label>
                <span className="text-[11px] text-muted tabular-nums">
                  {details.length}/300
                </span>
              </div>
              <textarea
                id="focus-details-input"
                rows={3}
                maxLength={300}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="e.g., Half marathon in March, aiming for sub-1:50..."
                className="w-full p-3 rounded-xl bg-elevated border border-border text-[13px] text-ink focus:outline-none focus:border-accent resize-none"
              />
              {moderationMsg && (
                <div className="mt-1.5 flex items-start gap-1.5 text-[11px] text-accent bg-accent/12 p-2 rounded-lg border border-accent/30">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{moderationMsg}</span>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="focus-date-input"
                className="block text-micro font-bold uppercase text-muted mb-1"
              >
                Target Date (up to 2 years)
              </label>
              <input
                id="focus-date-input"
                type="date"
                min={todayStr}
                max={maxDateStr}
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-elevated border border-border text-[13px] text-ink focus:outline-none focus:border-accent"
              />
            </div>
          </>
        )}

        {under18 && (
          <div className="p-3 rounded-xl bg-elevated border border-border text-[11.5px] text-muted">
            Free-text details are disabled for athletes under 18.
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
