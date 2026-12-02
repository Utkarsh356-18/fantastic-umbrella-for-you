import React, { useState } from 'react';
import { BottomSheet, Button } from '../../components/ui';
import { useUser } from '../../store';

export const EditProfileSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}> = ({ open, onClose, onSaved }) => {
  const { user, updateUser } = useUser();
  const [name, setName] = useState(user.name);
  const [tagline, setTagline] = useState(user.tagline);
  const [bio, setBio] = useState(user.bio);
  const [city, setCity] = useState(user.city);
  const [wasOpen, setWasOpen] = useState(open);

  if (open && !wasOpen) {
    setWasOpen(true);
    setName(user.name);
    setTagline(user.tagline);
    setBio(user.bio);
    setCity(user.city);
  } else if (!open && wasOpen) {
    setWasOpen(false);
  }

  const handleSave = () => {
    updateUser({
      name: name.trim() || user.name,
      tagline: tagline.trim() || user.tagline,
      bio: bio.trim(),
      city: city.trim() || user.city,
    });
    onSaved?.();
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Edit Profile"
      footer={
        <Button fullWidth onClick={handleSave}>
          Save Profile
        </Button>
      }
    >
      <div className="space-y-3">
        <div>
          <label
            htmlFor="profile-name-input"
            className="text-micro font-bold uppercase text-muted block"
          >
            Name
          </label>
          <input
            id="profile-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
          />
        </div>
        <div>
          <label
            htmlFor="profile-tagline-input"
            className="text-micro font-bold uppercase text-muted block"
          >
            Identity Tagline
          </label>
          <input
            id="profile-tagline-input"
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
          />
        </div>
        <div>
          <label
            htmlFor="profile-bio-input"
            className="text-micro font-bold uppercase text-muted block"
          >
            Bio (160 chars)
          </label>
          <textarea
            id="profile-bio-input"
            rows={2}
            maxLength={160}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink resize-none"
          />
        </div>
        <div>
          <label
            htmlFor="profile-city-input"
            className="text-micro font-bold uppercase text-muted block"
          >
            City
          </label>
          <input
            id="profile-city-input"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body text-ink"
          />
        </div>
      </div>
    </BottomSheet>
  );
};
