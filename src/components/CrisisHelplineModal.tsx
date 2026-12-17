import React from 'react';
import { X, HeartHandshake, Phone, ShieldAlert, Heart, ExternalLink } from 'lucide-react';
import type { FriendContact } from '../types/index.ts';

interface CrisisHelplineModalProps {
  isOpen: boolean;
  onClose: () => void;
  friends?: FriendContact[];
  friend?: FriendContact | null;
  onOpenFriends?: () => void;
}

export const CrisisHelplineModal: React.FC<CrisisHelplineModalProps> = ({
  isOpen,
  onClose,
  friends = [],
  friend = null,
  onOpenFriends,
}) => {
  if (!isOpen) return null;

  const safeFriends = Array.isArray(friends) && friends.length > 0 ? friends : (friend ? [friend] : []);
  const defaultFriend = safeFriends.find((f) => f.isDefault) || safeFriends[0] || friend || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl max-h-[88vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-[#FADBD8] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#FADBD8] flex items-center justify-between bg-[#FFF6F5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FDE8E5] text-[#C93B2B] flex items-center justify-center">
              <HeartHandshake className="w-5 h-5 text-[#C93B2B]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#8F2317]">24/7 Crisis Support &amp; Helplines</h3>
              <p className="text-xs text-[#784A45]">Free, confidential, and caring help is available right now</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#8F2317] hover:bg-[#FDE8E5] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-sm leading-relaxed">
          <p className="text-xs text-[#6E3029]">
            You do not have to carry this alone. If you are experiencing overwhelming pain, thoughts of ending your life, or severe distress, please connect with a trained, compassionate human who is ready to listen.
          </p>

          {/* India Hotlines */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A62F24]">India Helplines</span>
            <div className="grid grid-cols-1 gap-2.5">
              {/* Tele-MANAS */}
              <a
                href="tel:14416"
                className="p-3.5 rounded-2xl bg-[#FFF9F8] border border-[#F5C7C2] hover:bg-[#FDEFEF] transition-all flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-[#8F2317] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#C93B2B]" />
                    <span>Tele-MANAS (Govt of India)</span>
                  </div>
                  <div className="text-[11px] text-[#7A4B46] mt-0.5">Toll-free 24/7 National Helpline (20+ Indian languages)</div>
                </div>
                <span className="px-3 py-1 rounded-xl bg-[#C93B2B] text-white text-xs font-bold">Call 14416</span>
              </a>

              {/* Vandrevala Foundation */}
              <a
                href="tel:+919999666555"
                className="p-3.5 rounded-2xl bg-[#FFF9F8] border border-[#F5C7C2] hover:bg-[#FDEFEF] transition-all flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-[#8F2317] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#C93B2B]" />
                    <span>Vandrevala Foundation</span>
                  </div>
                  <div className="text-[11px] text-[#7A4B46] mt-0.5">24/7 Free &amp; Confidential Mental Health Support</div>
                </div>
                <span className="px-3 py-1 rounded-xl bg-[#C93B2B] text-white text-xs font-bold">Call Now</span>
              </a>

              {/* AASRA */}
              <a
                href="tel:+919820466726"
                className="p-3.5 rounded-2xl bg-[#FFF9F8] border border-[#F5C7C2] hover:bg-[#FDEFEF] transition-all flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-[#8F2317] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#C93B2B]" />
                    <span>AASRA 24/7 Suicide Prevention</span>
                  </div>
                  <div className="text-[11px] text-[#7A4B46] mt-0.5">+91 98204 66726 (24 Hours)</div>
                </div>
                <span className="px-3 py-1 rounded-xl bg-[#8F2317] text-white text-xs font-bold">Call</span>
              </a>
            </div>
          </div>

          {/* International Helplines */}
          <div className="space-y-2 pt-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A62F24]">Global &amp; International</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href="tel:988"
                className="p-3 rounded-xl bg-white border border-[#EBE3D8] hover:bg-[#FAF8F5] transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-[#2C241D]">US &amp; Canada: 988</div>
                  <div className="text-[10px] text-[#7A6E60]">24/7 Suicide &amp; Crisis Lifeline</div>
                </div>
                <span className="text-xs text-[#3182CE] font-semibold">Call 988</span>
              </a>

              <a
                href="tel:111"
                className="p-3 rounded-xl bg-white border border-[#EBE3D8] hover:bg-[#FAF8F5] transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-[#2C241D]">United Kingdom: 111</div>
                  <div className="text-[10px] text-[#7A6E60]">NHS Mental Health Support</div>
                </div>
                <span className="text-xs text-[#3182CE] font-semibold">Call 111</span>
              </a>
            </div>
          </div>

          {/* Quick Connection to Safe Friend */}
          {defaultFriend && (
            <div className="p-4 rounded-2xl bg-[#F2F8F4] border border-[#D1E7D7] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E0F0E4] text-[#2E7A3D] flex items-center justify-center">
                  <Heart className="w-4 h-4 text-[#2E7A3D]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#1E5229]">Reach your Safe Friend: {defaultFriend.name}</div>
                  <div className="text-[11px] text-[#3B6E46]">{defaultFriend.phone || 'Ready to contact'}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenFriends) {
                    onOpenFriends();
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-[#2E7A3D] text-white text-xs font-bold hover:bg-[#256332] transition-colors cursor-pointer"
              >
                Open Friend
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#FFF6F5] border-t border-[#FADBD8] flex items-center justify-between">
          <span className="text-[11px] text-[#8F2317]">Always free, confidential &amp; available</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#8F2317] text-white text-xs font-semibold hover:bg-[#A62F24] transition-colors cursor-pointer"
          >
            I Am Safe For Now
          </button>
        </div>
      </div>
    </div>
  );
};
