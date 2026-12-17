import React from 'react';
import { X } from 'lucide-react';
import { OttoLogo } from './OttoLogo.tsx';
import { isCapacitorNative } from '../services/apiConfig.ts';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const isNative = isCapacitorNative();

  return (
    <div
      id="about-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="about-modal-card"
        className="relative w-full max-w-lg max-h-[88vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-[#EBE5DA] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header with Title and Prominent Top Close Button */}
        <div className="px-6 py-4 border-b border-[#EFE9DF] flex items-center justify-between bg-[#FCFAF7] shrink-0">
          <div className="flex items-center gap-2.5">
            <OttoLogo size="sm" />
            <div>
              <h3 className="text-base font-bold text-[#2C241D] leading-none">About Otto</h3>
              <p className="text-[11px] text-[#7A6E60] mt-0.5">Here for now</p>
            </div>
          </div>
          <button
            id="about-modal-top-close-btn"
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5C4F40] bg-[#F2ECE1] hover:bg-[#E7DFC5] active:scale-95 transition-all cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Area containing strictly the requested content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-[#453B30] text-[14px] sm:text-[15px] leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h4 className="text-base sm:text-lg font-bold text-[#2C241D] tracking-tight">
              Why we called him Otto
            </h4>
            <p className="text-justify sm:text-left">
              Otto is named after the character from <em>A Man Called Otto</em> — the Tom Hanks film based on Fredrik Backman&apos;s novel <em>A Man Called Ove</em>. Otto Anderson kept the world at arm&apos;s length — gruff, closed-off, seemingly done with people — but underneath it, someone who felt everything deeply and was quietly waiting for someone to make the first move. Give him even a little effort, and he&apos;d show up for you completely. He&apos;d just never say so out loud.
            </p>
            <p className="text-justify sm:text-left">
              There&apos;s a bit of that in a lot of us — days we&apos;d rather push through alone than explain how we&apos;re really doing to anyone, not because we don&apos;t want connection, but because reaching for it feels harder than just getting through the day quietly.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 pt-2 border-t border-[#F2ECE1]">
            <h4 className="text-base sm:text-lg font-bold text-[#2C241D] tracking-tight">
              What &ldquo;here for now&rdquo; actually means
            </h4>
            <p className="text-justify sm:text-left">
              Most apps want you to open them every day, forever. We didn&apos;t want to build that. Otto is built around one honest idea: it&apos;s here for the moment you need it — the 1am overthinking, the day something small wrecked your whole mood, the message you can&apos;t find the words for — but the actual goal is that you need it less over time, not more.
            </p>
            <p className="text-justify sm:text-left">
              That&apos;s why Otto doesn&apos;t just talk back to you. It remembers what&apos;s actually going on in your life, gently nudges you toward the people already in it, and sometimes just tells you to go look outside for a second. Not because it doesn&apos;t want to talk to you — but because a good friend wants you to have a full life outside of them too, not just inside a chat window.
            </p>
          </section>

          {/* Sign-off */}
          <div className="pt-3 border-t border-[#F2ECE1] space-y-1">
            <p className="font-semibold text-[#2C241D]">Otto,</p>
            <p className="italic text-[#705F4E] font-['Newsreader',serif] text-base">
              Here for now. Rooting for you to need me less.
            </p>
          </div>

          {/* Connect with OttO */}
          <div className="pt-4 border-t border-[#F2ECE1] flex flex-wrap items-center justify-between gap-2 text-xs">
            <a
              href="https://instagram.com/meetotto.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#963E63] font-semibold hover:underline"
            >
              Instagram: @meetotto.in
            </a>
            <a
              href="https://play.google.com/store/apps/details?id=in.talktootto.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#7A6436] font-semibold hover:underline"
            >
              Rate on Google Play ★
            </a>
          </div>

          {/* Website & WebApp verification section (Excluded on native app) */}
          {!isNative && (
            <div className="pt-4 border-t border-[#F2ECE1] text-xs text-[#7A6E60]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="font-semibold text-[#2C241D]">
                  Developed by : Abhay Verma
                </span>
                <a
                  href="mailto:abhayverma2951@gmail.com"
                  className="text-[#705F4E] hover:underline"
                  title="Contact Developer"
                >
                  abhayverma2951@gmail.com
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer with Clear, Full-Width Close Button */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#EFE9DF] shrink-0">
          <button
            id="about-modal-bottom-close-btn"
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-[#2C241D] text-white text-sm font-semibold hover:bg-[#43382D] active:scale-[0.99] transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
          >
            <span>Close</span>
          </button>
        </div>
      </div>
    </div>
  );
};

