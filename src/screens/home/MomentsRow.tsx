import React from 'react';
import { useBlocks } from '../../store';
import { MomentPerson } from './types';

export interface MomentsRowProps {
  moments: MomentPerson[];
  onSendKudos: (moment: MomentPerson) => void;
}

export const MomentsRow: React.FC<MomentsRowProps> = ({ moments, onSendKudos }) => {
  const { isBlocked, isMuted } = useBlocks();
  const visible = moments.filter((m) => !isBlocked(m.authorId) && !isMuted(m.authorId));

  if (visible.length === 0) return null;

  return (
    <section className="space-y-2" aria-label="Recent Moments">
      <div className="flex items-center justify-between">
        <span className="text-micro font-bold uppercase tracking-wider text-muted">
          Recent Moments
        </span>
        <span className="text-micro text-muted">Tap to cheer in 1 tap</span>
      </div>
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
        {visible.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSendKudos(m)}
            aria-label={
              m.kudosSent
                ? `Already sent kudos to ${m.name}`
                : `Send kudos to ${m.name} for ${m.summary}`
            }
            className="flex flex-col items-center gap-1 shrink-0 min-w-[60px] min-h-[44px] cursor-pointer group"
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-card relative transition-transform group-active:scale-95 ${
                m.kudosSent
                  ? 'bg-elevated text-muted border border-border'
                  : 'bg-active text-ink ring-2 ring-accent ring-offset-2 ring-offset-canvas'
              }`}
            >
              {m.initials}
              {m.justFinished && !m.kudosSent && (
                <span className="absolute -bottom-1 px-1.5 py-0.5 rounded-full bg-accent text-on-accent text-[9px] font-bold leading-none">
                  New
                </span>
              )}
            </div>
            <span className="text-body-sm font-semibold text-ink truncate w-14 text-center">
              {m.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};
