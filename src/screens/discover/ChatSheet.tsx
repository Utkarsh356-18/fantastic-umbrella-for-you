import React, { useState } from 'react';
import { Ban, Share2, Video } from 'lucide-react';
import { BottomSheet, Button } from '../../components/ui';
import { DmThread } from '../../types';
import { PersonCard, PlannedSessionMeta } from './types';

interface SayHiSheetProps {
  target: PersonCard | null;
  openerText: string;
  onChangeText: (text: string) => void;
  onClose: () => void;
  onSend: () => void;
}

export const SayHiSheet: React.FC<SayHiSheetProps> = ({
  target,
  openerText,
  onChangeText,
  onClose,
  onSend,
}) => {
  return (
    <BottomSheet
      open={Boolean(target)}
      onClose={onClose}
      title={target ? `Say hi to ${target.name}` : 'Say hi'}
      subtitle="Mutual consent is required before private chat."
      footer={
        <Button
          variant="primary"
          fullWidth
          disabled={!openerText.trim()}
          onClick={onSend}
        >
          Send Intro
        </Button>
      }
    >
      <div className="space-y-2">
        <label className="block text-micro font-bold uppercase tracking-wider text-muted">
          Edit your opener
        </label>
        <textarea
          rows={3}
          value={openerText}
          onChange={(e) => onChangeText(e.target.value)}
          className="w-full p-3 rounded-xl bg-elevated border border-border text-body text-ink focus:outline-none focus:border-accent"
        />
      </div>
    </BottomSheet>
  );
};

interface ChatSheetProps {
  thread: DmThread | null;
  plannedSession?: PlannedSessionMeta;
  onClose: () => void;
  onSendMessage: (threadId: string, text: string) => void;
  onOpenPlanIt: () => void;
  onConfirmShowedUp: (threadId: string) => void;
  onVideoCall: (name: string) => void;
  onBlock: (userId: string, name: string) => void;
}

export const ChatSheet: React.FC<ChatSheetProps> = ({
  thread,
  plannedSession,
  onClose,
  onSendMessage,
  onOpenPlanIt,
  onConfirmShowedUp,
  onVideoCall,
  onBlock,
}) => {
  const [chatInput, setChatInput] = useState('');

  const effectivePlan = plannedSession ?? (thread?.plannedSession
    ? {
        type: thread.plannedSession.type as PlannedSessionMeta['type'],
        place: thread.plannedSession.place,
        time: thread.plannedSession.time,
        trustedShared: thread.plannedSession.trustedShared,
        confirmed: thread.plannedSession.confirmed,
      }
    : undefined);

  const handleSend = () => {
    if (!thread || !chatInput.trim()) return;
    onSendMessage(thread.id, chatInput.trim());
    setChatInput('');
  };

  return (
    <BottomSheet
      open={Boolean(thread)}
      onClose={onClose}
      title={thread?.name ?? 'Chat'}
      subtitle={thread?.reason}
      maxHeightClass="max-h-[85%]"
      footer={
        <div className="flex items-center gap-2">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="Write a message..."
            aria-label="Chat message"
            className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink placeholder:text-muted focus:outline-none focus:border-accent"
          />
          <Button variant="primary" size="sm" disabled={!chatInput.trim()} onClick={handleSend}>
            Send
          </Button>
        </div>
      }
    >
      {thread && (
        <div className="space-y-3">
          {/* Quick safety & plan actions */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onVideoCall(thread.name)}
                className="w-11 h-11 rounded-full bg-elevated border border-border text-ink flex items-center justify-center hover:bg-active cursor-pointer"
                aria-label="In-app video call before meeting"
              >
                <Video className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onBlock(thread.userId, thread.name)}
                className="w-11 h-11 rounded-full bg-elevated border border-border text-muted hover:text-danger-text flex items-center justify-center cursor-pointer"
                aria-label={`Block ${thread.name}`}
              >
                <Ban className="w-4 h-4" />
              </button>
            </div>
            <Button variant="primary" size="sm" onClick={onOpenPlanIt}>
              Plan it
            </Button>
          </div>

          {/* Core Loop Progress Strip */}
          <div className="flex items-center justify-between text-micro font-bold text-muted bg-elevated rounded-xl px-2.5 py-2">
            <span className="text-success">Intro</span>
            <span>→</span>
            <span className="text-success">Say hi</span>
            <span>→</span>
            <span className={effectivePlan ? 'text-success' : 'text-accent'}>Plan it</span>
            <span>→</span>
            <span className={effectivePlan ? 'text-ink' : ''}>Meet</span>
            <span>→</span>
            <span className={effectivePlan?.confirmed ? 'text-success' : ''}>Showed up</span>
          </div>

          {/* Messages */}
          <div className="space-y-2 py-1">
            {thread.messages.map((m) => (
              <div
                key={m.id}
                className={`text-body-sm p-2.5 rounded-xl max-w-[85%] ${
                  m.sender === 'me'
                    ? 'ml-auto bg-active text-ink'
                    : m.sender === 'system'
                    ? 'mx-auto bg-elevated text-muted text-micro text-center'
                    : 'bg-elevated text-ink'
                }`}
              >
                {m.text}
              </div>
            ))}

            {thread.messages.length >= 2 && !effectivePlan && (
              <div className="bg-accent/10 border border-accent/30 rounded-xl p-3 space-y-2">
                <div className="text-body-sm font-bold text-ink">
                  Ready to turn this chat into a real plan?
                </div>
                <Button variant="primary" size="sm" fullWidth onClick={onOpenPlanIt}>
                  Pick a Session Template (Run / Walk / Coffee)
                </Button>
              </div>
            )}

            {effectivePlan && (
              <div className="bg-success/10 border border-success/30 rounded-xl p-3 space-y-1.5 text-body-sm">
                <div className="font-bold text-success">
                  Planned: {effectivePlan.type} · {effectivePlan.time}
                </div>
                <div className="text-ink">{effectivePlan.place}</div>
                {effectivePlan.trustedShared && (
                  <div className="text-muted flex items-center gap-1 text-micro">
                    <Share2 className="w-3 h-3" /> Plan shared with trusted contact
                  </div>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  onClick={() => onConfirmShowedUp(thread.id)}
                >
                  {effectivePlan.confirmed
                    ? 'Showed up Confirmed ✓'
                    : 'Post-Meet: Confirm "Showed up"'}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </BottomSheet>
  );
};
