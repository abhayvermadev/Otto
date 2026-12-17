import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Users,
  Bell,
  Shield,
  LogOut,
  Trash2,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import type {
  UserProfile,
  FriendContact,
  UserPersonalDetails,
  NotificationPreferences,
} from '../types/index.ts';
import { NotificationsSettings } from './NotificationsSettings.tsx';

interface AccountModalProps {
  isOpen: boolean;
  userProfile: UserProfile;
  initialTab?: 'profile' | 'friends' | 'notifications' | 'privacy' | 'insights';
  onClose: () => void;
  onOpenPremium: () => void;
  onUpdateFriends: (friends: FriendContact[]) => Promise<void>;
  onUpdatePersonalDetails: (details: UserPersonalDetails) => Promise<void>;
  onUpdateNotifications: (prefs: NotificationPreferences) => Promise<void>;
  onClearMemory: () => Promise<void>;
  onSignOut: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  userProfile,
  initialTab = 'profile',
  onClose,
  onUpdateFriends,
  onUpdatePersonalDetails,
  onUpdateNotifications,
  onClearMemory,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'friends' | 'notifications' | 'privacy' | 'insights'>(initialTab);

  // Profile Details State
  const [name, setName] = useState(userProfile.personalDetails?.name || userProfile.firstName || '');
  const [occupation, setOccupation] = useState(userProfile.personalDetails?.occupation || '');
  const [hobbies, setHobbies] = useState(userProfile.personalDetails?.hobbies || '');
  const [groundingNotes, setGroundingNotes] = useState(userProfile.personalDetails?.groundingNotes || '');
  const [isSavingDetails, setIsSavingDetails] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Safe Friends State
  const [friendsList, setFriendsList] = useState<FriendContact[]>(
    userProfile.friends || (userProfile.friend ? [userProfile.friend] : [])
  );
  const [newFriendName, setNewFriendName] = useState('');
  const [newFriendPhone, setNewFriendPhone] = useState('');
  const [newFriendRelation, setNewFriendRelation] = useState('');
  const [isAddingFriend, setIsAddingFriend] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  useEffect(() => {
    setName(userProfile.personalDetails?.name || userProfile.firstName || '');
    setOccupation(userProfile.personalDetails?.occupation || '');
    setHobbies(userProfile.personalDetails?.hobbies || '');
    setGroundingNotes(userProfile.personalDetails?.groundingNotes || '');
    setFriendsList(userProfile.friends || (userProfile.friend ? [userProfile.friend] : []));
  }, [userProfile]);

  if (!isOpen) return null;

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingDetails(true);
    try {
      await onUpdatePersonalDetails({
        name,
        occupation,
        hobbies,
        groundingNotes,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.warn('Failed saving personal details:', err);
    } finally {
      setIsSavingDetails(false);
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim() || !newFriendPhone.trim()) return;

    const newContact: FriendContact = {
      name: newFriendName.trim(),
      phone: newFriendPhone.trim(),
      relationship: newFriendRelation.trim() || 'Trusted Friend',
      isDefault: friendsList.length === 0,
    };

    const updated = [...friendsList, newContact];
    setFriendsList(updated);
    await onUpdateFriends(updated);

    setNewFriendName('');
    setNewFriendPhone('');
    setNewFriendRelation('');
    setIsAddingFriend(false);
  };

  const handleRemoveFriend = async (index: number) => {
    const updated = friendsList.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((f) => f.isDefault)) {
      updated[0].isDefault = true;
    }
    setFriendsList(updated);
    await onUpdateFriends(updated);
  };

  const handleSetDefaultFriend = async (index: number) => {
    const updated = friendsList.map((f, i) => ({
      ...f,
      isDefault: i === index,
    }));
    setFriendsList(updated);
    await onUpdateFriends(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-[#EBE5DA] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFE9DF] flex items-center justify-between bg-[#FCFAF7] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F3EDE2] text-[#6E5A44] flex items-center justify-center font-bold text-base">
              {(userProfile.firstName || 'O').charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2C241D]">Account &amp; Care Settings</h3>
              <p className="text-xs text-[#7A6E60]">{userProfile.email || 'Private Account'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A6E60] hover:bg-[#EFE9DF] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#EFE9DF] bg-[#FAF8F5] px-6 gap-2 overflow-x-auto no-scrollbar shrink-0">
          {(
            [
              { id: 'profile', label: 'My Profile', icon: User },
              { id: 'friends', label: 'Safe Contacts', icon: Users },
              { id: 'notifications', label: 'Gentle Reminders', icon: Bell },
              { id: 'privacy', label: 'Memory & Privacy', icon: Shield },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-[#2C241D] text-[#2C241D]'
                    : 'border-transparent text-[#7A6E60] hover:text-[#2C241D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveDetails} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#52473C] mb-1">
                  Preferred Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="How should Otto address you?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm text-[#2C241D] focus:outline-none focus:border-[#8C7355]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52473C] mb-1">
                  Occupation / Routine
                </label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Graphic designer, student, nocturnal developer..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm text-[#2C241D] focus:outline-none focus:border-[#8C7355]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52473C] mb-1">
                  Hobbies &amp; Comfort Anchors
                </label>
                <input
                  type="text"
                  value={hobbies}
                  onChange={(e) => setHobbies(e.target.value)}
                  placeholder="e.g. Making chai, gardening, sketching, evening walks..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm text-[#2C241D] focus:outline-none focus:border-[#8C7355]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52473C] mb-1">
                  Custom Grounding Notes
                </label>
                <textarea
                  rows={2}
                  value={groundingNotes}
                  onChange={(e) => setGroundingNotes(e.target.value)}
                  placeholder="What specifically helps you feel safe when spiral thoughts hit?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm text-[#2C241D] focus:outline-none focus:border-[#8C7355]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {savedSuccess ? (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Changes saved
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={isSavingDetails}
                  className="px-5 py-2 rounded-xl bg-[#2C241D] text-white text-xs font-semibold hover:bg-[#3D3328] transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isSavingDetails ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'friends' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#2C241D]">Designated Safe Contacts</h4>
                  <p className="text-xs text-[#7A6E60]">Trusted people Otto can help you message during difficult moments.</p>
                </div>
                {!isAddingFriend && (
                  <button
                    type="button"
                    onClick={() => setIsAddingFriend(true)}
                    className="px-3 py-1.5 rounded-xl bg-[#8C7355] text-white text-xs font-semibold flex items-center gap-1 hover:bg-[#786146] transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Contact
                  </button>
                )}
              </div>

              {isAddingFriend && (
                <form onSubmit={handleAddFriend} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE3D6] space-y-3">
                  <h5 className="text-xs font-bold text-[#2C241D]">New Safe Contact</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Name"
                      required
                      value={newFriendName}
                      onChange={(e) => setNewFriendName(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs text-[#2C241D]"
                    />
                    <input
                      type="tel"
                      placeholder="Phone (+91...)"
                      required
                      value={newFriendPhone}
                      onChange={(e) => setNewFriendPhone(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs text-[#2C241D]"
                    />
                    <input
                      type="text"
                      placeholder="Relationship (e.g. Sister, Best Friend)"
                      value={newFriendRelation}
                      onChange={(e) => setNewFriendRelation(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs text-[#2C241D]"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingFriend(false)}
                      className="px-3 py-1.5 rounded-xl text-xs text-[#7A6E60] hover:bg-[#EFE9DF]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-[#2C241D] text-white text-xs font-semibold"
                    >
                      Save Contact
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {friendsList.length === 0 ? (
                  <p className="text-xs text-[#A39686] italic p-4 text-center border border-dashed rounded-2xl">
                    No safe contacts configured yet. Add someone you trust when things feel overwhelming.
                  </p>
                ) : (
                  friendsList.map((contact, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border border-[#EAE3D6] bg-white flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#2C241D]">{contact.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF6F0] text-[#7A6E60]">
                            {contact.relationship}
                          </span>
                          {contact.isDefault && (
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              Primary Anchor
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#7A6E60] font-mono mt-0.5">{contact.phone}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {!contact.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultFriend(idx)}
                            className="text-[11px] text-[#8C7355] hover:underline"
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveFriend(idx)}
                          className="text-[#B91C1C] p-1 hover:bg-rose-50 rounded-lg cursor-pointer"
                          aria-label="Remove contact"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <NotificationsSettings
              userProfile={userProfile}
              onUpdateNotifications={onUpdateNotifications}
            />
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE3D6]">
                <h4 className="text-xs font-bold text-[#2C241D] uppercase tracking-wider mb-1">
                  Active Rolling Emotional Summary
                </h4>
                <p className="text-xs text-[#52473C] leading-relaxed">
                  {userProfile.rollingSummary?.summaryText ||
                    'OttO keeps a calm, high-level summary of your coping patterns so you never have to repeat your story from scratch.'}
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm("Clear OttO's memory of past conversations and start fresh?")) {
                      await onClearMemory();
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-amber-700" />
                  Clear Conversation Memory
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Are you sure you want to sign out?')) {
                      onSignOut();
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-xs font-semibold hover:bg-rose-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-700" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
