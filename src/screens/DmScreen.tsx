import React, { useState } from 'react';
import { usePersistedState } from '../utils/storage';
import {
  ArrowLeft,
  Search,
  Send,
  CheckCheck,
  Dumbbell,
  Footprints,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
  read?: boolean;
  sharedWorkout?: {
    title: string;
    meta: string;
    sport: 'run' | 'strength';
  };
}

interface DmThread {
  id: string;
  name: string;
  initials: string;
  role: string;
  online: boolean;
  unread: number;
  messages: ChatMessage[];
}

const INITIAL_THREADS: DmThread[] = [
  {
    id: 'dm_1',
    name: 'Aarav Mehta',
    initials: 'AM',
    role: 'Running Partner',
    online: true,
    unread: 2,
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Are we still doing the Lakeside tempo loop at 6:30 AM?',
        time: '18:10',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Yes! Planning 3 × 6 min threshold.',
        time: '18:14',
        read: true,
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'Nice, here is my split pace from Tuesday for reference.',
        time: '18:22',
        sharedWorkout: {
          title: 'Lakeside Tempo Loop',
          meta: '6.40 km · 4:46 /km · +42m',
          sport: 'run',
        },
      },
    ],
  },
  {
    id: 'dm_2',
    name: 'Coach Priya',
    initials: 'PK',
    role: 'Strength & Conditioning',
    online: true,
    unread: 0,
    messages: [
      {
        id: 'm4',
        sender: 'them',
        text: 'Great consistency on bench press this week. Keep RPE around 8 on top sets.',
        time: 'Yesterday',
      },
      {
        id: 'm5',
        sender: 'me',
        text: 'Got it, logged 70 kg × 8 cleanly.',
        time: 'Yesterday',
        read: true,
        sharedWorkout: {
          title: 'Evening Upper & Core Strength',
          meta: '48 min · 3,840 kg volume · 8 sets',
          sport: 'strength',
        },
      },
    ],
  },
  {
    id: 'dm_3',
    name: 'Rohan Verma',
    initials: 'RV',
    role: 'Morning Runners Club',
    online: false,
    unread: 0,
    messages: [
      {
        id: 'm6',
        sender: 'them',
        text: 'Long run route for Sunday is posted in Discover.',
        time: 'Nov 23',
      },
    ],
  },
];

export const DmScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [threads, setThreads] = usePersistedState<DmThread[]>('dm_threads', INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  const openThread = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t))
    );
    setActiveThreadId(id);
  };

  const sendMessage = () => {
    const text = draft.trim();
    if (!text || !activeThread) return;
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m_${Date.now()}`,
                  sender: 'me',
                  text,
                  time: timeStr,
                  read: true,
                },
              ],
            }
          : t
      )
    );
    setDraft('');
  };

  /* Chat Thread View */
  if (activeThread) {
    return (
      <div className="flex flex-col h-full bg-[#0D0E10]">
        {/* Header */}
        <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveThreadId(null)}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025] cursor-pointer"
            aria-label="Back to messages"
          >
            <ArrowLeft className="w-5 h-5 text-[#ECE7DF]" />
          </button>
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-[#ECE7DF] text-[#0D0E10] text-[12px] font-bold flex items-center justify-center">
              {activeThread.initials}
            </div>
            {activeThread.online && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#8DAA91] border-2 border-white" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold text-[#ECE7DF] truncate">
              {activeThread.name}
            </div>
            <div className="text-[11px] text-[#A39D93]">
              {activeThread.online ? 'Active now' : activeThread.role}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
          {activeThread.messages.map((m) => {
            const isMe = m.sender === 'me';
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    isMe
                      ? 'bg-[#2A2B31] text-[#ECE7DF] rounded-br-sm'
                      : 'bg-[#16171B] border border-[#2A2B31] text-[#ECE7DF] rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>

                  {m.sharedWorkout && (
                    <div
                      className={`mt-2 p-2.5 rounded-xl border flex items-center gap-2.5 ${
                        isMe
                          ? 'bg-[#1F2025] border-[#2A2B31] text-[#ECE7DF]'
                          : 'bg-[#1F2025] border-[#2A2B31] text-[#ECE7DF]'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-[#F0A31A] text-[#0D0E10] flex items-center justify-center shrink-0">
                        {m.sharedWorkout.sport === 'run' ? (
                          <Footprints className="w-3.5 h-3.5" />
                        ) : (
                          <Dumbbell className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[12px] font-bold truncate">
                          {m.sharedWorkout.title}
                        </div>
                        <div
                          className={`text-[10.5px] font-mono-num ${
                            isMe ? 'text-[#A39D93]' : 'text-[#A39D93]'
                          }`}
                        >
                          {m.sharedWorkout.meta}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-[#A39D93] tabular-nums">
                  <span>{m.time}</span>
                  {isMe && m.read && <CheckCheck className="w-3 h-3 text-[#F0A31A]" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Composer */}
        <div className="p-3 bg-[#16171B] border-t border-[#2A2B31] flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') sendMessage();
            }}
            placeholder="Message..."
            className="flex-1 px-3.5 py-2.5 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[13px] focus:outline-none focus:border-[#0D0E10]"
          />
          <button
            onClick={sendMessage}
            disabled={!draft.trim()}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              draft.trim()
                ? 'bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] cursor-pointer'
                : 'bg-[#1F2025] text-[#A39D93]'
            }`}
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  /* Inbox List View */
  const filtered = threads.filter((t) =>
    t.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-[#0D0E10]">
      <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] space-y-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025] cursor-pointer"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-5 h-5 text-[#ECE7DF]" />
          </button>
          <div>
            <h1 className="text-[18px] font-extrabold text-[#ECE7DF]">Messages</h1>
            <p className="text-[11px] text-[#A39D93]">Athletes &amp; coaches</p>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#A39D93] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search messages..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] focus:outline-none focus:border-[#0D0E10]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-[#F1F3F6] bg-[#16171B]">
        {filtered.map((t) => {
          const lastMsg = t.messages[t.messages.length - 1];
          return (
            <button
              key={t.id}
              onClick={() => openThread(t.id)}
              className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-[#1F2025] transition-colors text-left cursor-pointer"
            >
              <div className="relative shrink-0">
                <div className="w-11 h-11 rounded-full bg-[#ECE7DF] text-[#0D0E10] text-[13px] font-bold flex items-center justify-center">
                  {t.initials}
                </div>
                {t.online && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#8DAA91] border-2 border-white" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-[#ECE7DF] truncate">
                    {t.name}
                  </span>
                  <span className="text-[11px] text-[#A39D93] shrink-0">
                    {lastMsg?.time}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p
                    className={`text-[12.5px] truncate ${
                      t.unread > 0
                        ? 'font-semibold text-[#ECE7DF]'
                        : 'text-[#A39D93]'
                    }`}
                  >
                    {lastMsg?.sender === 'me' ? `You: ${lastMsg.text}` : lastMsg?.text}
                  </p>
                  {t.unread > 0 && (
                    <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#F0A31A] text-[#0D0E10] text-[10px] font-bold flex items-center justify-center shrink-0">
                      {t.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
