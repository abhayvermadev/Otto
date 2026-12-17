import React, { useState } from 'react';
import { MessageCircle, Phone, Copy, Check, UserPlus, Edit3, Users } from 'lucide-react';
import type { FriendContact } from '../types/index.ts';

interface HelpMeSayThisCardProps {
  initialDraft: string;
  friend?: FriendContact | null;
  friends?: FriendContact[];
  onSaveFriend?: (friend: FriendContact) => void;
  onOpenManageFriends?: () => void;
}

export const HelpMeSayThisCard: React.FC<HelpMeSayThisCardProps> = ({
  initialDraft,
  friend,
  friends = [],
  onSaveFriend,
  onOpenManageFriends,
}) => {
  const [draft, setDraft] = useState(initialDraft);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friendNameInput, setFriendNameInput] = useState('');
  const [friendPhoneInput, setFriendPhoneInput] = useState('');
  const [friendRelInput, setFriendRelInput] = useState('Friend');

  // Compute available friends list
  const safeFriendsList = Array.isArray(friends) && friends.length > 0 ? friends : (friend ? [friend] : []);
  const availableFriends: FriendContact[] = safeFriendsList;

  const [selectedFriendIndex, setSelectedFriendIndex] = useState(0);

  // Active friend to contact
  const activeFriend: FriendContact | null =
    availableFriends[selectedFriendIndex] || availableFriends[0] || friend || null;

  // Sanitize phone number for wa.me and tel:
  const cleanPhone = (phoneStr: string) => {
    return phoneStr.replace(/[^0-9]/g, '');
  };

  const rawPhone = activeFriend?.phone ? cleanPhone(activeFriend.phone) : '';
  const whatsAppUrl = rawPhone
    ? `https://wa.me/${rawPhone}?text=${encodeURIComponent(draft)}`
    : '#';
  const callUrl = activeFriend?.phone ? `tel:${activeFriend.phone}` : '#';

  const handleCopy = () => {
    navigator.clipboard.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendPhoneInput.trim()) return;
    const newFriend: FriendContact = {
      id: `friend-${Date.now()}`,
      name: friendNameInput.trim() || 'Friend',
      phone: friendPhoneInput.trim(),
      relationship: friendRelInput.trim() || 'Friend',
      isDefault: availableFriends.length === 0,
    };
    onSaveFriend?.(newFriend);
    setShowAddFriend(false);
    setFriendNameInput('');
    setFriendPhoneInput('');
    setFriendRelInput('Friend');
  };

  return (
    <div
      id="help-me-say-this-card"
      className="my-3 p-4 sm:p-5 rounded-2xl bg-[#F6F2EA] border border-[#E7E0D2] text-[#2C2825] shadow-xs"
    >
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E5DDD0] text-[#635546] text-xs font-semibold">
            💬
          </span>
          <span className="text-xs font-semibold tracking-wide uppercase text-[#736555]">
            Help me say this
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          className="text-[11px] text-[#827464] hover:text-[#3B342C] flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Edit3 className="w-3 h-3" />
          {isEditing ? 'Done' : 'Edit words'}
        </button>
      </div>

      {isEditing ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          className="w-full p-2.5 rounded-xl bg-white border border-[#D9D0C1] text-sm text-[#2C2825] focus:outline-none focus:ring-2 focus:ring-[#8C7355]/30 focus:border-[#8C7355] resize-none mb-3"
        />
      ) : (
        <div className="p-3 rounded-xl bg-white/80 border border-[#ECE5D8] text-sm leading-relaxed text-[#2C2825] font-['Newsreader',serif] italic mb-3">
          &ldquo;{draft}&rdquo;
        </div>
      )}

      {/* Recipient Selector if user has multiple friends */}
      {availableFriends.length > 1 && (
        <div className="mb-3">
          <span className="text-[11px] text-[#7A7065] block mb-1 font-medium">
            Send to:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {availableFriends.map((f, idx) => (
              <button
                key={f.id || f.phone}
                type="button"
                onClick={() => setSelectedFriendIndex(idx)}
                className={`px-2.5 py-1 rounded-xl text-xs font-medium cursor-pointer transition-colors flex items-center gap-1 ${
                  selectedFriendIndex === idx
                    ? 'bg-[#3B342C] text-white'
                    : 'bg-white border border-[#DCD5CB] text-[#5C5247] hover:bg-[#EFE9DF]'
                }`}
              >
                <span>{f.name}</span>
                {f.relationship && (
                  <span
                    className={`text-[10px] opacity-75 ${
                      selectedFriendIndex === idx ? 'text-[#E5DFD4]' : 'text-[#8A8074]'
                    }`}
                  >
                    ({f.relationship})
                  </span>
                )}
              </button>
            ))}
            {onOpenManageFriends && (
              <button
                type="button"
                onClick={onOpenManageFriends}
                className="px-2 py-1 rounded-xl text-[11px] text-[#7A7065] hover:text-[#2C2825] underline cursor-pointer"
              >
                + Manage friends
              </button>
            )}
          </div>
        </div>
      )}

      {/* If friend contact is missing or user wants to add */}
      {availableFriends.length === 0 && !showAddFriend && (
        <div className="mb-3 p-3 rounded-xl bg-[#EDE7DB] text-xs text-[#635546] flex items-center justify-between">
          <span>Add someone you feel safe texting (e.g. Maya):</span>
          <button
            type="button"
            onClick={() => setShowAddFriend(true)}
            className="font-medium text-[#3B342C] underline hover:no-underline cursor-pointer flex items-center gap-1"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add person
          </button>
        </div>
      )}

      {showAddFriend && (
        <form onSubmit={handleSaveContact} className="mb-3 p-3 rounded-xl bg-white border border-[#DCD5CB] space-y-2">
          <div className="text-xs font-medium text-[#5E554B]">
            Add someone to send this to:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Name (e.g. Maya)"
              value={friendNameInput}
              onChange={(e) => setFriendNameInput(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#D4CCC0] text-xs"
              required
            />
            <input
              type="tel"
              placeholder="Phone (e.g. +1 555 123 4567)"
              value={friendPhoneInput}
              onChange={(e) => setFriendPhoneInput(e.target.value)}
              required
              className="px-2.5 py-1.5 rounded-lg border border-[#D4CCC0] text-xs"
            />
            <input
              type="text"
              placeholder="Relationship (e.g. Sister)"
              value={friendRelInput}
              onChange={(e) => setFriendRelInput(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#D4CCC0] text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddFriend(false)}
              className="px-2.5 py-1 rounded text-xs text-[#7B7165]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-[#3B342C] text-white text-xs font-medium"
            >
              Save contact
            </button>
          </div>
        </form>
      )}

      {/* Two Main Action Buttons: WhatsApp & Call */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {rawPhone ? (
          <a
            id="whatsapp-send-link"
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20BE5A] text-white text-xs font-medium transition-colors shadow-xs"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>WhatsApp {activeFriend?.name ? activeFriend.name : ''}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddFriend(true)}
            className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#25D366]/70 text-white text-xs font-medium cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>WhatsApp (Add person)</span>
          </button>
        )}

        {rawPhone ? (
          <a
            id="call-friend-link"
            href={callUrl}
            className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#3B342C] hover:bg-[#25201A] text-white text-xs font-medium transition-colors shadow-xs"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call {activeFriend?.name ? activeFriend.name : ''}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddFriend(true)}
            className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#5C5347] text-white text-xs font-medium cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call (Add person)</span>
          </button>
        )}

        {/* Discreet Copy text button for normal SMS / iMessage */}
        <button
          type="button"
          onClick={handleCopy}
          title="Copy drafted message"
          className="py-2.5 px-3 rounded-xl border border-[#D5CDC0] bg-white hover:bg-[#F2ECE1] text-[#4A4035] text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
};

