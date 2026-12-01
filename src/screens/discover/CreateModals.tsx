import React, { useState } from 'react';
import { BottomSheet, Button, ErrorBanner } from '../../components/ui';
import { SocialSession } from '../../types';
import { BuilderAsk } from './types';

interface CreateSessionSheetProps {
  open: boolean;
  onClose: () => void;
  hostUserId: string;
  hostName: string;
  womenOnly: boolean;
  onCreate: (session: SocialSession) => void;
}

export const CreateSessionSheet: React.FC<CreateSessionSheetProps> = ({
  open,
  onClose,
  hostUserId,
  hostName,
  womenOnly,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'Run' | 'Walk' | 'Gym' | 'Cook-along' | 'Coffee'>('Run');
  const [place, setPlace] = useState('');
  const [time, setTime] = useState('');

  const handlePublish = () => {
    if (!title.trim() || !place.trim() || !time.trim()) return;
    onCreate({
      id: `ses_${Date.now()}`,
      title: title.trim(),
      type,
      hostUserId,
      hostName,
      place: `${place.trim()} (Public)`,
      time: time.trim(),
      capacity: 6,
      attendees: 1,
      joined: true,
      womenOnly,
    });
    setTitle('');
    setPlace('');
    setTime('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Plan a Small Session (2–6)"
      footer={
        <Button
          variant="primary"
          fullWidth
          disabled={!title.trim() || !place.trim() || !time.trim()}
          onClick={handlePublish}
        >
          Publish Session
        </Button>
      }
    >
      <div className="space-y-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (e.g., Sunday 5 km Easy Jog)"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as typeof type)}
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        >
          <option value="Run">Run</option>
          <option value="Walk">Walk</option>
          <option value="Gym">Gym</option>
          <option value="Cook-along">Cook-along</option>
          <option value="Coffee">Coffee</option>
        </select>
        <input
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="Public meeting place"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        <input
          value={time}
          onChange={(e) => setTime(e.target.value)}
          placeholder="Day & time (e.g., Sun · 7:00 AM)"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
      </div>
    </BottomSheet>
  );
};

interface CollabRequestSheetProps {
  target: BuilderAsk | null;
  note: string;
  error: string;
  onChangeNote: (val: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export const CollabRequestSheet: React.FC<CollabRequestSheetProps> = ({
  target,
  note,
  error,
  onChangeNote,
  onClose,
  onSubmit,
}) => {
  return (
    <BottomSheet
      open={Boolean(target)}
      onClose={onClose}
      title={target ? `Collaborate with ${target.author}` : 'Collaborate'}
      subtitle="Required note: share what you're building, why them, and your time commitment."
      footer={
        <Button variant="primary" fullWidth onClick={onSubmit}>
          Send Collaboration Note
        </Button>
      }
    >
      <div className="space-y-3">
        <textarea
          rows={3}
          value={note}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="Hi! I'd love to help with UI/UX for 5 hrs/week..."
          className="w-full p-3 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        {error && <ErrorBanner message={error} />}
      </div>
    </BottomSheet>
  );
};

interface CreateRoomSheetProps {
  open: boolean;
  onClose: () => void;
  onCreate: (title: string, goal: string, checkIn: string) => string | null;
}

export const CreateRoomSheet: React.FC<CreateRoomSheetProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const err = onCreate(title, goal, checkIn);
    if (err) {
      setError(err);
      return;
    }
    setTitle('');
    setGoal('');
    setCheckIn('');
    setError('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="New Project Room"
      footer={
        <Button variant="primary" fullWidth onClick={handleSubmit}>
          Create Project Room
        </Button>
      }
    >
      <div className="space-y-3">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError('');
          }}
          placeholder="Room title"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        <input
          value={goal}
          onChange={(e) => {
            setGoal(e.target.value);
            setError('');
          }}
          placeholder="Written goal (required)"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        <input
          value={checkIn}
          onChange={(e) => {
            setCheckIn(e.target.value);
            setError('');
          }}
          placeholder="First check-in date (e.g., Wed · 8:00 PM)"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        {error && <ErrorBanner message={error} />}
      </div>
    </BottomSheet>
  );
};

interface CreateCommunitySheetProps {
  open: boolean;
  defaultModerator: string;
  onClose: () => void;
  onCreate: (name: string, rules: string, mods: string, plan: string) => string | null;
}

export const CreateCommunitySheet: React.FC<CreateCommunitySheetProps> = ({
  open,
  defaultModerator,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [rules, setRules] = useState('');
  const [mods, setMods] = useState(defaultModerator);
  const [plan, setPlan] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const err = onCreate(name, rules, mods, plan);
    if (err) {
      setError(err);
      return;
    }
    setName('');
    setRules('');
    setPlan('');
    setError('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Start a Community"
      footer={
        <Button variant="primary" fullWidth onClick={handleSubmit}>
          Launch Community
        </Button>
      }
    >
      <div className="space-y-3">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          placeholder="Community name"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        <textarea
          rows={2}
          value={rules}
          onChange={(e) => {
            setRules(e.target.value);
            setError('');
          }}
          placeholder="Community rules (required)"
          className="w-full p-2.5 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        <input
          value={mods}
          onChange={(e) => {
            setMods(e.target.value);
            setError('');
          }}
          placeholder="Moderator team (required)"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        <input
          value={plan}
          onChange={(e) => {
            setPlan(e.target.value);
            setError('');
          }}
          placeholder="First-month weekly ritual plan (required)"
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
        />
        {error && <ErrorBanner message={error} />}
      </div>
    </BottomSheet>
  );
};
