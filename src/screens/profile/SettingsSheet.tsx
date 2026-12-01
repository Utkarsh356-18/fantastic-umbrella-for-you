import React from 'react';
import { Shield } from 'lucide-react';
import { BottomSheet, Button } from '../../components/ui';
import { useUser } from '../../store';
import { UserVisibility } from '../../types';

const VISIBILITY_OPTIONS: UserVisibility[] = ['Everyone', 'Followers', 'Private'];

export const SettingsSheet: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { user, updateUser } = useUser();

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Privacy & Settings"
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-4">
        <div>
          <div className="text-micro font-bold uppercase text-muted mb-2">
            Profile Visibility
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {VISIBILITY_OPTIONS.map((v) => {
              const active = user.visibility === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateUser({ visibility: v })}
                  aria-pressed={active}
                  className={`min-h-[44px] py-2 rounded-xl text-body-sm font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-accent text-on-accent border-accent'
                      : 'bg-elevated text-muted border-border hover:text-ink'
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-elevated border border-border flex items-start gap-2.5 text-[11.5px] text-muted">
          <Shield className="w-4 h-4 text-ink shrink-0 mt-0.5" />
          <span>
            Non-critical notifications capped at 5/week. Health &amp; nutrition data are private by default.
          </span>
        </div>
      </div>
    </BottomSheet>
  );
};
