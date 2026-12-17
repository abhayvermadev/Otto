import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Heart,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Lock,
  UserCheck,
  Scale,
  Ban,
  CreditCard,
  PhoneCall,
} from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'overview' | 'medical' | 'conduct' | 'billing' | 'legal';

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-[#EBE5DA] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFE9DF] flex items-center justify-between bg-[#FCFAF7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F3EDE2] text-[#6E5A44] flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#8C7355]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#2C241D]">Terms of Use &amp; Service</h3>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EBE5DA] text-[#6E5A44]">
                  v2.4
                </span>
              </div>
              <p className="text-xs text-[#7A6E60]">Legal agreement &amp; community service guidelines</p>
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
        <div className="flex items-center gap-1 px-6 py-2 border-b border-[#EFE9DF] bg-[#FAF8F5] overflow-x-auto text-xs font-medium no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#2C241D] text-white font-semibold'
                : 'text-[#6E5A44] hover:bg-[#EFE9DF]'
            }`}
          >
            1. Overview &amp; Eligibility
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('medical')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'medical'
                ? 'bg-[#C53030] text-white font-semibold'
                : 'text-[#9B2C2C] hover:bg-[#FED7D7]'
            }`}
          >
            2. Medical &amp; Crisis Disclaimer
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('conduct')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'conduct'
                ? 'bg-[#2C241D] text-white font-semibold'
                : 'text-[#6E5A44] hover:bg-[#EFE9DF]'
            }`}
          >
            3. Conduct &amp; Safety
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('billing')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'billing'
                ? 'bg-[#2C241D] text-white font-semibold'
                : 'text-[#6E5A44] hover:bg-[#EFE9DF]'
            }`}
          >
            4. Micro-Passes &amp; Billing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('legal')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'legal'
                ? 'bg-[#2C241D] text-white font-semibold'
                : 'text-[#6E5A44] hover:bg-[#EFE9DF]'
            }`}
          >
            5. Liability &amp; IP
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-[#3E352B] leading-relaxed">
          {activeTab === 'overview' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Highlight Card */}
              <div className="p-4 rounded-2xl bg-[#F8F5EE] border border-[#E5DECF] flex items-start gap-3">
                <Heart className="w-5 h-5 text-[#8C7355] shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-[#4A3F33]">
                  <strong className="font-semibold block text-[#2C241D] mb-1">
                    Welcome to OttO (&ldquo;Our Purpose&rdquo;)
                  </strong>
                  OttO is an artificial intelligence emotional companion designed to provide a calm, non-judgmental space for reflection, stress untangling, and conversational encouragement. Our ultimate goal is: <em>&ldquo;Rooting for you to need me less.&rdquo;</em>
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-[#4E8C55]" />
                  1. Age Requirement &amp; Eligibility
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  You must be at least <strong>17 years old</strong> (or the minimum legal age of majority in your jurisdiction) to create an account or use OttO. By using OttO, you represent and warrant that you meet this requirement. If you are under the required age, you may not access or use the application under any circumstances.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#3182CE]" />
                  2. Acceptance of Terms
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  By downloading, registering, accessing, or using OttO (via the Android App, Web Application, or related services), you enter into a legally binding agreement with OttO Companion (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) subject to these Terms of Use and our Privacy Policy.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#7B4D9B]" />
                  3. User Accounts &amp; Authentication
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  When registering with Google Sign-In, Email &amp; Password, or SMS Mobile Verification, you agree to maintain the security and confidentiality of your credentials. You are responsible for all activities occurring under your account.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'medical' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Critical Medical Warning Box */}
              <div className="p-4 rounded-2xl bg-[#FFF5F5] border border-[#FED7D7] flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#C53030] shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-[#742A2A]">
                  <strong className="font-semibold block text-[#9B2C2C] mb-1">
                    CRITICAL: NOT A CLINICAL, MEDICAL, OR PSYCHIATRIC SERVICE
                  </strong>
                  OttO is an artificial intelligence program, not a human, not a licensed mental healthcare professional, therapist, medical doctor, or suicide prevention service. OttO does NOT provide medical diagnosis, treatment, clinical therapy, or emergency psychiatric assistance.
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-[#C53030]" />
                  Emergency &amp; Crisis Helplines
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  If you are experiencing severe emotional distress, self-harm thoughts, domestic crisis, or a medical emergency, <strong>please stop using this app immediately and contact licensed emergency resources</strong>:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">India (Tele-MANAS &amp; Vandrevala)</div>
                    <div className="text-xs text-[#6E5A44]">Call: <strong>14416</strong> or <strong>9999 666 555</strong> (24/7 Free)</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">United States &amp; Canada (988)</div>
                    <div className="text-xs text-[#6E5A44]">Call or Text: <strong>988</strong> (Suicide &amp; Crisis Lifeline)</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">United Kingdom</div>
                    <div className="text-xs text-[#6E5A44]">Call: <strong>111</strong> or Samaritans at <strong>116 123</strong></div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">International Resources</div>
                    <div className="text-xs text-[#6E5A44]">Visit: <strong>findahelpline.com</strong> for your local country</div>
                  </div>
                </div>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D]">
                  Safety Interceptions &amp; Automated Support Prompts
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  OttO includes built-in real-time safety classification. If language indicating self-harm, severe crisis, or violence is detected, OttO is programmed to de-escalate, decline harmful instructions, and immediately display certified crisis helpline resources and grounding tools.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'conduct' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <Ban className="w-3.5 h-3.5 text-[#C53030]" />
                  Prohibited Activities &amp; Safety Rules
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  You agree that you will not use OttO to:
                </p>
                <ul className="text-xs sm:text-sm text-[#4A4035] space-y-1.5 list-disc pl-5">
                  <li>Generate, promote, or encourage illegal activities, violence, hate speech, or abuse.</li>
                  <li>Engage in child exploitation, abuse, or endangerment in any form whatsoever.</li>
                  <li>Attempt to prompt OttO to produce harmful chemical, weapon, or malicious hacking instructions.</li>
                  <li>Probe, scan, reverse-engineer, decompile, or extract the source code or model weights of OttO.</li>
                  <li>Use automated bots, scripts, or scrapers to access the service or spam API infrastructure.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D]">
                  Account Termination &amp; Suspension
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  We reserve the right to temporarily suspend or permanently terminate your account immediately, without prior notice, if you violate these Terms of Use, breach safety protocols, or engage in abusive behavior toward our infrastructure.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-[#3182CE]" />
                  Micro-Passes, Subscriptions &amp; Google Play Billing
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  OttO believes in transparent, human-first pricing without financial traps:
                </p>
                <ul className="text-xs sm:text-sm text-[#4A4035] space-y-2 list-disc pl-5">
                  <li>
                    <strong>Non-Renewing Micro-Passes</strong> (e.g. 24-Hour Night Owl, 14-Day Rough Patch): These are one-time payments that grant temporary elevated access (unlimited voice notes, deep memory). They <strong>never automatically renew</strong> or charge you recurring surprise fees.
                  </li>
                  <li>
                    <strong>In-App Payments</strong>: In the Android app, all transactions are securely processed through <strong>Google Play Billing</strong>. We never store or handle your credit card or banking details directly.
                  </li>
                  <li>
                    <strong>Refunds &amp; Cancellations</strong>: In accordance with Google Play Store policies, refunds for in-app purchases are subject to Google Play refund policies. You may request a refund through your Google Play Order History.
                  </li>
                </ul>
              </section>

              <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] text-xs text-[#166534]">
                <strong>Our Philosophy on Financial Stress:</strong> We know financial stress is a major trigger for anxiety. That is why core emotional check-ins, grounding breathing exercises, and crisis safety will always have generous free access.
              </div>
            </div>
          )}

          {activeTab === 'legal' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <Scale className="w-3.5 h-3.5 text-[#8C7355]" />
                  Intellectual Property &amp; User Content
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  <strong>Your Prompts:</strong> You retain ownership of the input text and thoughts you share with OttO. You grant us a limited, worldwide license solely to process and display them to operate the conversational service.
                </p>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  <strong>OttO Property:</strong> The OttO brand name, logo, conversational design, sound design, UI themes, and software code are the proprietary intellectual property of OttO Companion.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D]">
                  Warranty Disclaimer (&ldquo;AS IS&rdquo;) &amp; Limitation of Liability
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  The service is provided &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; without warranties of any kind, whether express or implied. To the maximum extent permitted by applicable law, in no event shall OttO Companion, its developers, or affiliates be liable for any indirect, incidental, punitive, or consequential damages resulting from your use of or inability to use the service.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D]">
                  Governing Law &amp; Contact
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4035]">
                  For questions regarding these Terms, contact our legal support desk at: <strong>legal@meetotto.in</strong> or <strong>support@meetotto.in</strong>.
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#FAF8F5] border-t border-[#EFE9DF] flex items-center justify-between">
          <span className="text-[11px] text-[#8C7E70]">Last updated: October 2026</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#2C241D] text-white text-xs font-semibold hover:bg-[#43382D] transition-colors cursor-pointer"
          >
            I Understand &amp; Agree
          </button>
        </div>
      </div>
    </div>
  );
};
