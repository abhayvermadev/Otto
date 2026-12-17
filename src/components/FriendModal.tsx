import React, { useState } from 'react';
import { X, Heart } from 'lucide-react';
import type { FriendContact } from '../types/index.ts';

interface FriendModalProps {
  isOpen: boolean;
  friend: FriendContact | null;
  onClose: () => void;
  onSave: (friend: FriendContact | null) => void;
}

export const FriendModal: React.FC<FriendModalProps> = ({
  isOpen,
  friend,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(friend?.name || '');
  const [phone, setPhone] = useState(friend?.phone || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() && !phone.trim()) {
      onSave(null);
    } else {
      onSave({
        name: name.trim() || 'Friend',
        phone: phone.trim(),
      });
    }
    onClose();
  };

  const handleClear = () => {
    onSave(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E5DFD4] p-6 shadow-lg text-[#2C2825]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#8C7355]" />
            <h3 className="text-base font-semibold text-[#1F1B18] font-['Newsreader',serif]">
              Your Safe Friend
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#948B80] hover:text-[#2C2825] hover:bg-[#F6F2EA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#6F665C] mb-5 leading-relaxed">
          Otto uses this to draft easy, one-tap WhatsApp messages or calls when reaching out to someone real feels too overwhelming.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#5E554B] mb-1">
              Friend&apos;s First Name
            </label>
            <input
              type="text"
              placeholder="e.g. Maya, David, Sam"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCD5CB] bg-[#FDFBF7] text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5E554B] mb-1">
              Phone Number (for WhatsApp / Call)
            </label>
            <input
              type="tel"
              placeholder="e.g. +1 555 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCD5CB] bg-[#FDFBF7] text-sm text-[#1F1B18] focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355]"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-2">
            {friend ? (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-[#9E3E34] hover:underline cursor-pointer"
              >
                Remove contact
              </button>
            ) : <span />}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-xl border border-[#DCD5CB] text-xs text-[#6E645A] hover:bg-[#F6F2EA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#3B342C] hover:bg-[#28231D] text-white text-xs font-medium"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
