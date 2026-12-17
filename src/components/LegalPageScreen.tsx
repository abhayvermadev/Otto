import React from 'react';
import {
  ArrowLeft,
  FileText,
  Shield,
  Heart,
  UserCheck,
  CheckCircle2,
  Lock,
  AlertTriangle,
  PhoneCall,
  Ban,
  CreditCard,
  Scale,
  Database,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { OttoLogo } from './OttoLogo.tsx';

interface LegalPageScreenProps {
  docType: 'terms' | 'privacy';
  onSwitchDoc: (docType: 'terms' | 'privacy') => void;
  onNavigateHome: () => void;
}

export const LegalPageScreen: React.FC<LegalPageScreenProps> = ({
  docType,
  onSwitchDoc,
  onNavigateHome,
}) => {
  const isTerms = docType === 'terms';

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#2C241D] font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#FCFAF7]/95 backdrop-blur-md border-b border-[#EFE9DF]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#6E5A44] hover:text-[#2C241D] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to OttO</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchDoc('terms')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isTerms
                  ? 'bg-[#2C241D] text-white'
                  : 'text-[#6E5A44] hover:bg-[#EFE9DF]'
              }`}
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onSwitchDoc('privacy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !isTerms
                  ? 'bg-[#2C241D] text-white'
                  : 'text-[#6E5A44] hover:bg-[#EFE9DF]'
              }`}
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EBE5DA]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#F3EDE2] text-[#8C7355] flex items-center justify-center shrink-0">
              {isTerms ? <FileText className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold text-[#2C241D]">
                  {isTerms ? 'Terms of Use & Service' : 'Privacy Policy'}
                </h1>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EBE5DA] text-[#6E5A44]">
                  {isTerms ? 'v2.4' : 'v2.0'}
                </span>
              </div>
              <p className="text-sm text-[#7A6E60] mt-0.5">
                {isTerms
                  ? 'Legal agreement & community service guidelines for OttO Companion (meetotto.in)'
                  : 'How OttO guards your reflections and emotional journey'}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <OttoLogo theme="day_linen" size="sm" />
          </div>
        </div>

        {isTerms ? (
          <div className="space-y-8 text-sm text-[#3E352B] leading-relaxed">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8F5EE] border border-[#E5DECF] flex items-start gap-3">
              <Heart className="w-5 h-5 text-[#8C7355] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm leading-relaxed text-[#4A3F33]">
                <strong className="font-semibold block text-[#2C241D] mb-1">
                  Welcome to OttO (&ldquo;Our Purpose&rdquo;)
                </strong>
                OttO is an artificial intelligence emotional companion designed to provide a calm, non-judgmental space for reflection, stress untangling, and conversational encouragement. Our ultimate goal is:{' '}
                <em>&ldquo;Rooting for you to need me less.&rdquo;</em>
              </div>
            </div>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#4E8C55]" />
                1. Age Requirement &amp; Eligibility
              </h2>
              <p className="text-[#4A4035]">
                You must be at least <strong>17 years old</strong> (or the minimum legal age of majority in your jurisdiction) to create an account or use OttO. By using OttO, you represent and warrant that you meet this requirement. If you are under the required age, you may not access or use the application under any circumstances.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#3182CE]" />
                2. Acceptance of Terms
              </h2>
              <p className="text-[#4A4035]">
                By downloading, registering, accessing, or using OttO (via the Android App, Web Application at meetotto.in, or related services), you enter into a legally binding agreement with OttO Companion (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) subject to these Terms of Use and our Privacy Policy.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#7B4D9B]" />
                3. User Accounts &amp; Authentication
              </h2>
              <p className="text-[#4A4035]">
                When registering with Google Sign-In, Email &amp; Password, or SMS Mobile Verification, you agree to maintain the security and confidentiality of your credentials. You are responsible for all activities occurring under your account.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#9B2C2C] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#C53030]" />
                4. Medical &amp; Crisis Disclaimer
              </h2>
              <div className="p-4 rounded-2xl bg-[#FFF5F5] border border-[#FED7D7] text-xs sm:text-sm leading-relaxed text-[#742A2A]">
                <strong className="font-semibold block text-[#9B2C2C] mb-1">
                  CRITICAL: NOT A CLINICAL, MEDICAL, OR PSYCHIATRIC SERVICE
                </strong>
                OttO is an artificial intelligence program, not a human, not a licensed mental healthcare professional, therapist, medical doctor, or suicide prevention service. OttO does NOT provide medical diagnosis, treatment, clinical therapy, or emergency psychiatric assistance.
              </div>
              <div className="space-y-2 pt-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-[#C53030]" />
                  Emergency &amp; Crisis Helplines
                </h3>
                <p className="text-[#4A4035]">
                  If you are experiencing severe emotional distress, self-harm thoughts, domestic crisis, or a medical emergency, <strong>please stop using this app immediately and contact licensed emergency resources</strong>:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-white border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">India (Tele-MANAS &amp; Vandrevala)</div>
                    <div className="text-xs text-[#6E5A44]">Call: <strong>14416</strong> or <strong>9999 666 555</strong> (24/7 Free)</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">United States &amp; Canada (988)</div>
                    <div className="text-xs text-[#6E5A44]">Call or Text: <strong>988</strong> (Suicide &amp; Crisis Lifeline)</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">United Kingdom</div>
                    <div className="text-xs text-[#6E5A44]">Call: <strong>111</strong> or Samaritans at <strong>116 123</strong></div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#EBE5DA]">
                    <div className="font-bold text-xs text-[#2C241D]">International Resources</div>
                    <div className="text-xs text-[#6E5A44]">Visit: <strong>findahelpline.com</strong> for your local country</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <Ban className="w-4 h-4 text-[#C53030]" />
                5. Conduct, Safety &amp; Account Termination
              </h2>
              <p className="text-[#4A4035]">You agree that you will not use OttO to:</p>
              <ul className="text-[#4A4035] space-y-1.5 list-disc pl-5">
                <li>Generate, promote, or encourage illegal activities, violence, hate speech, or abuse.</li>
                <li>Engage in child exploitation, abuse, or endangerment in any form whatsoever.</li>
                <li>Attempt to prompt OttO to produce harmful chemical, weapon, or malicious hacking instructions.</li>
                <li>Probe, scan, reverse-engineer, decompile, or extract the source code or infrastructure of OttO.</li>
                <li>Use automated bots, scripts, or scrapers to access the service or spam API infrastructure.</li>
              </ul>
              <p className="text-[#4A4035] pt-1">
                We reserve the right to temporarily suspend or permanently terminate your account immediately if you violate these Terms of Use, breach safety protocols, or engage in abusive behavior toward our infrastructure.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#3182CE]" />
                6. Micro-Passes, Subscriptions &amp; Google Play Billing
              </h2>
              <ul className="text-[#4A4035] space-y-2 list-disc pl-5">
                <li>
                  <strong>Non-Renewing Micro-Passes</strong> (e.g., 24-Hour Night Owl, 14-Day Rough Patch): One-time payments granting temporary elevated access (unlimited voice notes, deep memory). They <strong>never automatically renew</strong>.
                </li>
                <li>
                  <strong>In-App Payments</strong>: On Android, purchases are processed securely through <strong>Google Play Billing</strong>. On web, eligible contributions/passes are processed via Cashfree. We never store your card or banking details directly.
                </li>
                <li>
                  <strong>Refunds &amp; Cancellations</strong>: Refunds for Google Play in-app purchases follow Google Play refund policies and can be requested via your Google Play Order History.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#8C7355]" />
                7. Intellectual Property, Liability &amp; Contact
              </h2>
              <p className="text-[#4A4035]">
                <strong>Your Content:</strong> You retain ownership of the thoughts and text you share with OttO, granting us a limited license solely to process and display them to operate the service.
              </p>
              <p className="text-[#4A4035]">
                <strong>OttO Property:</strong> The OttO brand name, logo, conversational design, sound design, UI themes, and software code remain the proprietary intellectual property of OttO Companion.
              </p>
              <p className="text-[#4A4035]">
                <strong>Disclaimer:</strong> The service is provided &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; without warranties of any kind. To the maximum extent permitted by law, OttO Companion shall not be liable for any indirect, incidental, punitive, or consequential damages arising from use of the service.
              </p>
              <p className="text-[#4A4035]">
                <strong>Contact:</strong> For questions regarding these Terms, contact{' '}
                <a href="mailto:legal@meetotto.in" className="underline font-medium">legal@meetotto.in</a> or{' '}
                <a href="mailto:support@meetotto.in" className="underline font-medium">support@meetotto.in</a>.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-8 text-sm text-[#4A4036] leading-relaxed">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8F5EF] border border-[#EBE3D5]">
              <h2 className="text-sm font-bold text-[#2C241D] flex items-center gap-2 mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                You Own Your Story
              </h2>
              <p className="text-xs sm:text-sm text-[#6B5E50]">
                OttO exists to hold space for you when you need it, and root for you to need it less. We never sell your thoughts, feelings, or conversation data to advertisers, brokers, or third parties.
              </p>
            </div>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#8C7355]" />
                1. Core Principles &amp; Zero Ad Tracking
              </h2>
              <p>
                OttO uses zero cross-site advertising pixels, ad-tracking cookies, or commercial telemetry brokers. Conversations are processed through secure API routes solely to deliver supportive reflections and are never sold or shared for advertising.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#8C7355]" />
                2. Data Storage &amp; Continuity
              </h2>
              <p>
                Account details, profile preferences, and optional session memory summaries are stored securely using Google Cloud Firestore and encrypted local device storage for fast offline recovery on web, PWA, and Android.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-[#8C7355]" />
                3. Security &amp; Encryption
              </h2>
              <p>
                All communications between your device and OttO servers are encrypted in transit via HTTPS/TLS, and cloud storage utilizes industry-standard AES-256 encryption at rest.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A6C5D] flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-[#8C7355]" />
                4. Your Rights, Export &amp; Account Deletion
              </h2>
              <p>
                You can export your reflection summaries or permanently purge your profile, chat history, and emotional logs at any time directly inside the app (&ldquo;Memory &amp; Privacy&rdquo;) or by emailing{' '}
                <a href="mailto:support@meetotto.in" className="underline font-medium">support@meetotto.in</a>.
              </p>
            </section>
          </div>
        )}

        <footer className="mt-12 pt-6 border-t border-[#EBE5DA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8C7E70]">
          <span>OttO Companion · meetotto.in · Last updated: November 2026</span>
          <span>
            Contact:{' '}
            <a href="mailto:support@meetotto.in" className="underline hover:text-[#2C241D]">
              support@meetotto.in
            </a>
          </span>
        </footer>
      </main>
    </div>
  );
};
