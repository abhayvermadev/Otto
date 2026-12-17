import React, { useEffect } from 'react';
import { ArrowLeft, Clock, Calendar, ShieldCheck, Heart, Sparkles, PhoneCall, ExternalLink, BookOpen } from 'lucide-react';
import { OttoLogo } from './OttoLogo.tsx';
import { ARTICLES_MAP, type ArticleData } from '../data/articlesData.ts';

interface ArticleReaderScreenProps {
  article: ArticleData;
  onNavigateHome: () => void;
  onOpenArticle: (slug: string) => void;
  onOpenAuth: () => void;
  isLoggedIn?: boolean;
}

export const ArticleReaderScreen: React.FC<ArticleReaderScreenProps> = ({
  article,
  onNavigateHome,
  onOpenArticle,
  onOpenAuth,
  isLoggedIn = false,
}) => {
  // Update document title and description dynamically for SEO & social sharing
  useEffect(() => {
    document.title = article.seoTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', article.metaDescription);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [article]);

  const relatedArticles = article.relatedSlugs
    .map((slug) => ARTICLES_MAP[slug])
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2825] font-['Plus_Jakarta_Sans',sans-serif] selection:bg-[#EBE2D3]">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#EFEAE1] px-4 sm:px-6 py-3 transition-all">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="p-1.5 -ml-1 rounded-xl text-[#7A6F62] hover:text-[#2C2825] hover:bg-black/5 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
              title="Return to OttO Chat"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to OttO</span>
            </button>
            <div className="h-4 w-px bg-[#E2DACB] hidden sm:block" />
            <div className="flex items-center gap-2 cursor-pointer" onClick={onNavigateHome}>
              <OttoLogo size="sm" theme="day_linen" showPresenceDot />
              <span className="font-['Fraunces',serif] font-bold text-sm tracking-tight text-[#2C2825]">
                OttO
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={isLoggedIn ? onNavigateHome : onOpenAuth}
              className="px-3.5 py-1.5 rounded-full bg-[#2C2825] text-white text-xs font-semibold hover:bg-[#3D3732] transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isLoggedIn ? 'Open Companion' : 'Talk with OttO'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Article Container */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Article Meta Header */}
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFE9DF] text-[#6E6152] text-[11px] font-semibold tracking-wide uppercase">
            <BookOpen className="w-3 h-3" />
            <span>{article.category}</span>
          </div>

          <h1 className="font-['Fraunces',serif] text-2xl sm:text-3.5xl font-extrabold text-[#26201B] tracking-tight leading-snug">
            {article.title}
          </h1>

          <p className="text-base text-[#6E6152] font-['Newsreader',serif] italic leading-relaxed">
            {article.excerpt}
          </p>

          {/* Clinical Reviewer Banner & Timestamps */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#EBE3D5] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#736758]">
            <div className="flex items-start sm:items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="font-semibold text-[#2C2825] block">
                  Clinically Reviewed by:
                </span>
                <span className="text-[#594F43]">
                  {article.reviewers.join(', ')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-[#8C7E6D] shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F5EFE6]">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {article.publishedDate}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.readingTime}
              </span>
            </div>
          </div>
        </header>

        {/* Lead / Intro */}
        <div
          className="text-sm leading-relaxed text-[#40382E] space-y-3 prose prose-stone max-w-none"
          dangerouslySetInnerHTML={{ __html: article.content.intro }}
        />

        {/* Mid-Article Contextual Callout (Soft Conversion Banner) */}
        <section className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#F5EFE5] via-[#EFE7D8] to-[#E8DCBF] border border-[#DDD0B8] shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#594729] uppercase tracking-wider">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <span>Gentle Moment of Pause</span>
          </div>
          <p className="text-sm text-[#2C2825] font-medium leading-relaxed">
            {article.midCtaText}
          </p>
          <div>
            <button
              type="button"
              onClick={isLoggedIn ? onNavigateHome : onOpenAuth}
              className="px-4 py-2.5 rounded-xl bg-[#2C2825] text-white text-xs font-semibold hover:bg-[#3E372E] transition-all cursor-pointer flex items-center gap-2 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{article.midCtaButton}</span>
            </button>
          </div>
        </section>

        {/* Article Sections */}
        <div className="space-y-8">
          {article.content.sections.map((sec, idx) => (
            <section key={idx} className="space-y-3 pt-2">
              <h2 className="font-['Fraunces',serif] text-xl font-bold text-[#26201B] tracking-tight">
                {sec.heading}
              </h2>
              <div
                className="text-sm leading-relaxed text-[#40382E] space-y-3 prose prose-stone max-w-none"
                dangerouslySetInnerHTML={{ __html: sec.bodyHtml }}
              />
            </section>
          ))}
        </div>

        {/* Clinical References Section */}
        <section className="pt-6 border-t border-[#EAE3D6] space-y-2">
          <h3 className="text-xs font-bold text-[#6B5F50] uppercase tracking-wider">
            Clinical References &amp; Evidence Base
          </h3>
          <ol className="text-xs text-[#7A6F60] space-y-1 list-decimal list-inside leading-relaxed">
            {article.references.map((ref, idx) => (
              <li key={idx}>{ref}</li>
            ))}
          </ol>
        </section>

        {/* Bottom CTA Block */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E6DDCE] shadow-sm text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F5EFE5] flex items-center justify-center">
            <OttoLogo size="sm" theme="day_linen" showPresenceDot />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-['Fraunces',serif] text-lg font-bold text-[#26201B]">
              Ready to feel a little lighter?
            </h3>
            <p className="text-xs text-[#6B5F50] leading-relaxed">
              OttO is here to listen without rushing, judgment, or ad tracking. Create a free account in 30 seconds with Google or email to begin.
            </p>
          </div>
          <div className="pt-1">
            <button
              type="button"
              onClick={isLoggedIn ? onNavigateHome : onOpenAuth}
              className="px-6 py-3 rounded-full bg-[#2C2825] text-white text-xs font-semibold hover:bg-[#3E372E] transition-all cursor-pointer shadow-sm inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{isLoggedIn ? 'Continue Talking to OttO' : 'Start Private Check-In with OttO'}</span>
            </button>
          </div>
        </section>

        {/* Emergency Crisis Contact Bar for India */}
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-amber-950 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>In crisis right now?</strong> Free 24/7 National Mental Health Helpline:
            </span>
          </div>
          <div className="flex items-center gap-3 font-semibold text-xs text-amber-900">
            <a href="tel:14416" className="underline hover:text-amber-950">
              Tele-MANAS: 14416
            </a>
            <span className="text-amber-400">•</span>
            <a href="tel:18005990019" className="underline hover:text-amber-950">
              KIRAN: 1800-599-0019
            </a>
          </div>
        </div>

        {/* Related Articles Navigation */}
        {relatedArticles.length > 0 && (
          <section className="pt-6 border-t border-[#EAE3D6] space-y-4">
            <h3 className="text-xs font-bold text-[#6B5F50] uppercase tracking-wider">
              Explore More Grounding Guides
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {relatedArticles.map((rel) => (
                <div
                  key={rel.slug}
                  onClick={() => onOpenArticle(rel.slug)}
                  className="p-4 rounded-2xl bg-white border border-[#EBE3D5] hover:border-[#D0C2AE] transition-all cursor-pointer space-y-2 group"
                >
                  <span className="text-[10px] font-semibold text-[#8C7E6D] uppercase">
                    {rel.category}
                  </span>
                  <h4 className="text-xs font-bold text-[#2C2825] group-hover:text-amber-900 transition-colors line-clamp-2">
                    {rel.title}
                  </h4>
                  <div className="flex items-center text-[11px] text-[#8C7E6D] gap-1 font-medium pt-1">
                    <span>Read guide</span>
                    <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-8 bg-[#F5EFE6] border-t border-[#E7DECF] text-center text-xs text-[#7A6F60] space-y-2">
        <p>© 2026 OttO. Here for now. Rooting for you to need me less.</p>
        <p className="text-[11px] text-[#948777]">
          Medical disclaimer: OttO provides self-care and emotional grounding tools, not clinical diagnoses or psychiatric treatment.
        </p>
      </footer>
    </div>
  );
};
