import React, { useState } from 'react';
import {
  ArrowLeft,
  Search,
  Send,
  CheckCheck,
  Dumbbell,
  Footprints,
  Ban,
  MessageCircle,
} from 'lucide-react';
import {
  ScreenHeader,
  EmptyState,
  ErrorBanner,
  OverflowMenu,
  ToastBanner,
  useToast,
} from '../components/ui';
import { useDm, useBlocks, useUser } from '../store';

export interface DmScreenProps {
  onBack: () => void;
  stateMode?: 'default' | 'loading' | 'empty' | 'error';
}

export const DmScreen: React.FC<DmScreenProps> = ({
  onBack,
  stateMode = 'default',
}) => {
  const { threads, sendMessage: sendDmMessage, markRead } = useDm();
  const { isBlocked, blockUser } = useBlocks();
  const { offline } = useUser();
  const { toast, showToast, dismissToast } = useToast();

  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');

  const visibleThreads = threads.filter((t) => !isBlocked(t.userId));
  const activeThread = visibleThreads.find((t) => t.id === activeThreadId) ?? null;

  const openThread = (id: string) => {
    markRead(id);
    setActiveThreadId(id);
  };

  const handleSendMessage = () => {
    const text = draft.trim();
    if (!text || !activeThread) return;
    if (offline) {
      showToast('Offline — message queued when back online', { tone: 'info' });
      return;
    }
    sendDmMessage(activeThread.id, text);
    setDraft('');
  };

  const handleBlockActive = () => {
    if (!activeThread) return;
    const name = activeThread.name;
    blockUser(activeThread.userId);
    setActiveThreadId(null);
    showToast(`Blocked ${name}`, { tone: 'danger' });
  };

  /* Chat Thread View */
  if (activeThread) {
    return (
      <div className="relative flex flex-col h-full bg-canvas text-ink">
        <ScreenHeader
          title={activeThread.name}
          subtitle={activeThread.online ? 'Active now' : activeThread.role}
          onBack={() => setActiveThreadId(null)}
          backLabel="Back to messages"
          leftSlot={
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-ink text-on-accent text-body-sm font-bold flex items-center justify-center">
                {activeThread.initials}
              </div>
              {activeThread.online && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success border-2 border-surface" />
              )}
            </div>
          }
          rightSlot={
            <OverflowMenu
              ariaLabel="Conversation actions"
              items={[
                {
                  id: 'block',
                  label: `Block ${activeThread.name}`,
                  icon: <Ban className="w-4 h-4" />,
                  danger: true,
                  onSelect: handleBlockActive,
                },
              ]}
            />
          }
        />

        {activeThread.reason && (
          <div className="px-4 py-2 bg-elevated border-b border-border text-micro text-muted">
            {activeThread.reason}
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
          {activeThread.messages.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="w-5 h-5" />}
              title="Say hello"
              description={`Start a conversation with ${activeThread.name}.`}
            />
          ) : (
            activeThread.messages.map((m) => {
              if (m.sender === 'system') {
                return (
                  <div key={m.id} className="text-center py-1">
                    <span className="inline-block px-3 py-1 rounded-full bg-elevated border border-border text-micro text-muted">
                      {m.text}
                    </span>
                  </div>
                );
              }

              const isMe = m.sender === 'me';
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-body leading-relaxed ${
                      isMe
                        ? 'bg-active text-ink rounded-br-sm'
                        : 'bg-surface border border-border text-ink rounded-bl-sm'
                    }`}
                  >
                    <p>{m.text}</p>

                    {m.sharedWorkout && (
                      <div className="mt-2 p-2.5 rounded-xl border bg-elevated border-border text-ink flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-accent text-on-accent flex items-center justify-center shrink-0">
                          {m.sharedWorkout.sport === 'run' ? (
                            <Footprints className="w-3.5 h-3.5" />
                          ) : (
                            <Dumbbell className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-body-sm font-bold truncate">
                            {m.sharedWorkout.title}
                          </div>
                          <div className="text-micro font-mono-num text-muted">
                            {m.sharedWorkout.meta}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-muted tabular-nums">
                    <span>{m.time}</span>
                    {isMe && m.read && <CheckCheck className="w-3 h-3 text-accent" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Composer */}
        <div className="p-3 bg-surface border-t border-border flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder={offline ? 'Offline — cannot send' : 'Message...'}
            aria-label="Message text"
            className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-full bg-elevated border border-border text-body text-ink placeholder:text-muted focus:outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!draft.trim()}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              draft.trim()
                ? 'bg-accent hover:bg-accent-hover text-on-accent cursor-pointer'
                : 'bg-elevated text-muted cursor-not-allowed'
            }`}
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        <ToastBanner toast={toast} onDismiss={dismissToast} />
      </div>
    );
  }

  /* Inbox List View */
  const filtered = visibleThreads.filter((t) =>
    t.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      <div className="px-4 py-3 bg-surface border-b border-border space-y-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="w-11 h-11 -ml-2 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-5 h-5 text-ink" />
          </button>
          <div>
            <h1 className="text-title font-extrabold text-ink">Messages</h1>
            <p className="text-micro text-muted">Athletes &amp; coaches</p>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search messages..."
            aria-label="Search messages"
            className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink placeholder:text-muted focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar bg-surface">
        {stateMode === 'loading' ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-16 rounded-2xl bg-elevated animate-pulse" />
            ))}
          </div>
        ) : stateMode === 'error' ? (
          <div className="p-4">
            <ErrorBanner message="Could not load messages. Check your connection." />
          </div>
        ) : stateMode === 'empty' || filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<MessageCircle className="w-5 h-5" />}
              title={query.trim() ? 'No matching conversations' : 'No messages yet'}
              description={
                query.trim()
                  ? 'Try another name or clear your search.'
                  : 'Say hi to someone in Discover to start a thread.'
              }
              action={
                query.trim()
                  ? { label: 'Clear search', onClick: () => setQuery('') }
                  : undefined
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((t) => {
              const lastMsg = t.messages[t.messages.length - 1];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openThread(t.id)}
                  className="w-full min-h-[64px] px-4 py-3.5 flex items-center gap-3 hover:bg-elevated transition-colors text-left cursor-pointer"
                >
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-full bg-ink text-on-accent text-body font-bold flex items-center justify-center">
                      {t.initials}
                    </div>
                    {t.online && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success border-2 border-surface" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-card font-bold text-ink truncate">
                        {t.name}
                      </span>
                      <span className="text-micro text-muted shrink-0">
                        {lastMsg?.time ?? ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p
                        className={`text-body-sm truncate ${
                          t.unread > 0 ? 'font-semibold text-ink' : 'text-muted'
                        }`}
                      >
                        {lastMsg
                          ? lastMsg.sender === 'me'
                            ? `You: ${lastMsg.text}`
                            : lastMsg.text
                          : t.reason ?? 'Start chatting'}
                      </p>
                      {t.unread > 0 && (
                        <span className="min-w-5 h-5 px-1.5 rounded-full bg-accent text-on-accent text-[10px] font-bold flex items-center justify-center shrink-0">
                          {t.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
};
