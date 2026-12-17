import React from 'react';
import { Phone, HeartHandshake, Globe, ExternalLink } from 'lucide-react';
import type { FriendContact } from '../types/index.ts';

interface CrisisResourcesCardProps {
  friend: FriendContact | null;
  onSelectPrompt?: (text: string) => void;
}

export const CrisisResourcesCard: React.FC<CrisisResourcesCardProps> = ({ friend, onSelectPrompt }) => {
  return (
    <div
      id="crisis-resources-card"
      className="my-3 p-4 sm:p-5 rounded-2xl bg-[#FFF6F5] border border-[#F8D4D0] text-[#4A201C] shadow-xs"
    >
      <div className="flex items-center gap-2 mb-2">
        <HeartHandshake className="w-5 h-5 text-[#C93B2B]" />
        <h4 className="text-sm font-semibold tracking-tight text-[#8F2317]">
          Support is available right now
        </h4>
      </div>

      <p className="text-xs leading-relaxed text-[#6E3029] mb-4">
        You don&apos;t have to carry this alone. If you are in deep distress, thinking about hurting yourself, or need immediate care, free and confidential support is available 24/7.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
        {/* India Primary: Tele-MANAS */}
        <a
          href="tel:14416"
          className="p-3 rounded-xl bg-white border border-[#F4C5C0] hover:bg-[#FDF0EE] text-left transition-colors flex items-center justify-between"
        >
          <div>
            <div className="text-xs font-semibold text-[#8F2317] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#C93B2B]" />
              <span>Tele-MANAS (Govt of India)</span>
            </div>
            <div className="text-[11px] text-[#784A45]">Toll-free 24/7: Call 14416 or 1800 891 4416</div>
          </div>
          <span className="text-xs font-medium text-[#C93B2B] bg-[#FDF0EE] px-2 py-0.5 rounded-md border border-[#F4C5C0]">Call 14416</span>
        </a>

        {/* India Primary: Vandrevala Foundation */}
        <a
          href="tel:+919999666555"
          className="p-3 rounded-xl bg-white border border-[#F4C5C0] hover:bg-[#FDF0EE] text-left transition-colors flex items-center justify-between"
        >
          <div>
            <div className="text-xs font-semibold text-[#8F2317] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#C93B2B]" />
              <span>Vandrevala Foundation (India)</span>
            </div>
            <div className="text-[11px] text-[#784A45]">24/7 Free &amp; Confidential: +91 9999 666 555</div>
          </div>
          <span className="text-xs font-medium text-[#C93B2B] bg-[#FDF0EE] px-2 py-0.5 rounded-md border border-[#F4C5C0]">Call</span>
        </a>

        {/* US / Canada */}
        <a
          href="tel:988"
          className="p-2.5 rounded-xl bg-white/80 border border-[#F4C5C0]/80 hover:bg-[#FDF0EE] text-left transition-colors flex items-center justify-between"
        >
          <div>
            <div className="text-xs font-semibold text-[#8F2317] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#C93B2B]" />
              <span>988 Lifeline (US &amp; Canada)</span>
            </div>
            <div className="text-[11px] text-[#784A45]">Call or text 988</div>
          </div>
          <span className="text-xs font-medium text-[#C93B2B]">988</span>
        </a>

        {/* Crisis Text Line */}
        <a
          href="sms:741741&body=HOME"
          className="p-2.5 rounded-xl bg-white/80 border border-[#F4C5C0]/80 hover:bg-[#FDF0EE] text-left transition-colors flex items-center justify-between"
        >
          <div>
            <div className="text-xs font-semibold text-[#8F2317] flex items-center gap-1.5">
              <span>💬</span>
              <span>Crisis Text Line</span>
            </div>
            <div className="text-[11px] text-[#784A45]">Text HOME to 741741</div>
          </div>
          <span className="text-xs font-medium text-[#C93B2B]">Text</span>
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F8D4D0]/60">
        {friend?.phone && (
          <a
            href={`tel:${friend.phone}`}
            className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#8F2317] text-white text-xs font-medium hover:bg-[#781B10] transition-colors"
          >
            <Phone className="w-3 h-3" />
            <span>Call {friend.name || 'Friend'} ({friend.phone})</span>
          </a>
        )}

        <a
          href="https://findahelpline.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] text-[#8F2317] hover:underline"
        >
          <Globe className="w-3 h-3" />
          <span>International hotlines (Findahelpline.com)</span>
          <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
        </a>
      </div>

      {/* Gentle Otto presence & engagement follow-up */}
      <div className="mt-3.5 pt-3 border-t border-[#F4C5C0] bg-white/70 rounded-xl p-3">
        <p className="text-xs font-medium text-[#782218] mb-2 leading-relaxed">
          💙 <strong>I&apos;m not going anywhere.</strong> If you feel up to it, tell me what&apos;s hurting right now. You can take your time—I am right here listening:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {onSelectPrompt && (
            <>
              <button
                type="button"
                onClick={() => onSelectPrompt("Things just feel way too heavy right now")}
                className="text-xs px-2.5 py-1 rounded-lg bg-white border border-[#F4C5C0] text-[#782218] hover:bg-[#FDF0EE] transition-colors cursor-pointer"
              >
                &ldquo;Things feel too heavy right now&rdquo;
              </button>
              <button
                type="button"
                onClick={() => onSelectPrompt("I'm overwhelmed and don't know where to start")}
                className="text-xs px-2.5 py-1 rounded-lg bg-white border border-[#F4C5C0] text-[#782218] hover:bg-[#FDF0EE] transition-colors cursor-pointer"
              >
                &ldquo;I&apos;m overwhelmed&rdquo;
              </button>
              <button
                type="button"
                onClick={() => onSelectPrompt("Can you stay and talk with me for a bit?")}
                className="text-xs px-2.5 py-1 rounded-lg bg-white border border-[#F4C5C0] text-[#782218] hover:bg-[#FDF0EE] transition-colors cursor-pointer"
              >
                &ldquo;Can you stay and talk with me?&rdquo;
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
