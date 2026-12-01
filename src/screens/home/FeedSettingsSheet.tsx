import React from 'react';
import { BottomSheet, Button } from '../../components/ui';
import { usersById } from '../../data/people';
import { useBlocks } from '../../store';

export interface FeedSettingsSheetProps {
  open: boolean;
  onClose: () => void;
  dataSaver: boolean;
  onChangeDataSaver: (val: boolean) => void;
  mutePrBadges: boolean;
  onChangeMutePrBadges: (val: boolean) => void;
}

export const FeedSettingsSheet: React.FC<FeedSettingsSheetProps> = ({
  open,
  onClose,
  dataSaver,
  onChangeDataSaver,
  mutePrBadges,
  onChangeMutePrBadges,
}) => {
  const {
    blockedUserIds,
    mutedUserIds,
    mutedSports,
    unblockUser,
    unmuteUser,
    unmuteSport,
  } = useBlocks();

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Feed settings"
      subtitle="Control playback, badges, and muted or blocked content"
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-3 text-body-sm">
        <label className="min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-elevated border border-border cursor-pointer">
          <span className="font-semibold text-ink">Data-saver mode (no video autoplay)</span>
          <input
            type="checkbox"
            checked={dataSaver}
            onChange={(e) => onChangeDataSaver(e.target.checked)}
            className="w-4 h-4"
          />
        </label>

        <label className="min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-elevated border border-border cursor-pointer">
          <span className="font-semibold text-ink">Mute PR & achievement badges</span>
          <input
            type="checkbox"
            checked={mutePrBadges}
            onChange={(e) => onChangeMutePrBadges(e.target.checked)}
            className="w-4 h-4"
          />
        </label>

        {mutedSports.length > 0 && (
          <div className="bg-elevated border border-border rounded-xl p-3 space-y-2">
            <div className="text-micro font-bold uppercase text-muted">Muted sports</div>
            <div className="flex flex-wrap gap-1.5">
              {mutedSports.map((sport) => (
                <button
                  key={sport}
                  type="button"
                  onClick={() => unmuteSport(sport)}
                  className="min-h-[44px] px-3 rounded-full bg-surface border border-border text-body-sm font-semibold text-ink hover:border-accent cursor-pointer"
                >
                  {sport} · Unmute
                </button>
              ))}
            </div>
          </div>
        )}

        {mutedUserIds.length > 0 && (
          <div className="bg-elevated border border-border rounded-xl p-3 space-y-2">
            <div className="text-micro font-bold uppercase text-muted">Muted people</div>
            <div className="space-y-1.5">
              {mutedUserIds.map((id) => {
                const person = usersById[id];
                return (
                  <div key={id} className="flex items-center justify-between gap-2">
                    <span className="text-ink font-medium truncate">
                      {person ? person.displayName : id}
                    </span>
                    <button
                      type="button"
                      onClick={() => unmuteUser(id)}
                      className="min-h-[44px] px-3 font-bold text-accent hover:text-accent-hover cursor-pointer shrink-0"
                    >
                      Unmute
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {blockedUserIds.length > 0 && (
          <div className="bg-elevated border border-border rounded-xl p-3 space-y-2">
            <div className="text-micro font-bold uppercase text-muted">Blocked people</div>
            <div className="space-y-1.5">
              {blockedUserIds.map((id) => {
                const person = usersById[id];
                return (
                  <div key={id} className="flex items-center justify-between gap-2">
                    <span className="text-ink font-medium truncate">
                      {person ? person.displayName : id}
                    </span>
                    <button
                      type="button"
                      onClick={() => unblockUser(id)}
                      className="min-h-[44px] px-3 font-bold text-accent hover:text-accent-hover cursor-pointer shrink-0"
                    >
                      Unblock
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
