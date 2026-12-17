export interface ArticleData {
  slug: string;
  path: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: string;
  readingTime: string;
  publishedDate: string;
  reviewers: string[];
  excerpt: string;
  midCtaText: string;
  midCtaButton: string;
  content: {
    intro: string;
    sections: {
      heading: string;
      bodyHtml: string;
    }[];
  };
  references: string[];
  relatedSlugs: string[];
}

export const ARTICLES_MAP: Record<string, ArticleData> = {
  'free-ai-emotional-support-india': {
    slug: 'free-ai-emotional-support-india',
    path: '/free-ai-emotional-support-india',
    title: 'Free AI Emotional Support Chat in India: How It Works, Limitations & Safe Access',
    seoTitle: 'Free AI Emotional Support Chat in India | Safe 24/7 Stress Relief | OttO',
    metaDescription: 'Looking for confidential, free emotional support in India? Learn how AI text companions work, what is truly free, clinical limitations, and crisis resources.',
    category: 'Mental Health & Digital Well-being in India',
    readingTime: '5 min read',
    publishedDate: 'October 18, 2026',
    reviewers: ['Dr. Abhay Verma', 'Dr. Gulshan Kumar', 'Dr. Sneha Ghosh'],
    excerpt: 'An honest, clinically grounded guide on how AI emotional support works in India, what you can expect for free, and where it must never replace human care.',
    midCtaText: 'Feeling overwhelmed or carrying heavy thoughts tonight? You don’t have to untangle everything by yourself.',
    midCtaButton: 'Try a 2-Minute Calming Check-In with OttO',
    content: {
      intro: `<p class="lead">In India, an estimated <strong>150 million individuals</strong> require mental health interventions, yet the treatment gap exceeds 75% due to social stigma, high consultation costs (often ₹1,500 to ₹4,000 per 50-minute session in Tier-1 cities like Mumbai, Delhi, and Bengaluru), and a severe shortage of licensed clinical psychologists.</p>
      <p>As a result, millions of young adults, college students, and professionals facing nighttime panic, workplace burnout, or relationship distress are turning to text-based AI emotional support. Here is an honest, clinically grounded guide on how AI emotional support works in India, what you can expect for free, where AI helps, and where it must never replace human care.</p>`,
      sections: [
        {
          heading: '1. How Text-Based AI Emotional Support Works',
          bodyHtml: `<p>AI emotional support platforms (such as OttO) utilize advanced natural language models trained on principles of active listening, validation, and Cognitive Behavioral Therapy (CBT).</p>
          <ul>
            <li><strong>Instant De-escalation:</strong> Unlike waiting days for an appointment, an AI responds in real time—especially at 2:00 AM when racing thoughts peak.</li>
            <li><strong>Somatic &amp; Breathing Guidance:</strong> AI can immediately prompt you through physiological resets (such as two quick nasal inhales followed by an extended sigh) to activate your parasympathetic nervous system.</li>
            <li><strong>Cognitive Reframing:</strong> It helps you identify common cognitive distortions—such as catastrophizing ("Everything is ruined") or mind-reading ("Everyone hates me")—and look at the evidence objectively.</li>
          </ul>`
        },
        {
          heading: '2. What Is Actually Free vs. Where Platforms Charge',
          bodyHtml: `<p>Most commercial wellness apps lock basic chat behind aggressive credit card paywalls. At OttO, we believe emotional grounding during an acute spiral should never be contingent on an immediate purchase:</p>
          <ul>
            <li><strong>What Is Free:</strong> Daily compassionate check-ins, text listening, evidence-based 3-minute breathwork, panic grounding tools, and crisis helpline routing.</li>
            <li><strong>What Requires Optional Micro-Passes:</strong> Extended voice-note audio generation (due to high neural compute costs) and specialized multi-week self-help pathways. These are offered via simple, transparent micro-passes (e.g., ₹49 for 24 hours) with no predatory auto-debit traps.</li>
          </ul>`
        },
        {
          heading: '3. Honest Comparison: AI Companion vs. Professional Therapy',
          bodyHtml: `<div class="overflow-x-auto my-4">
            <table class="w-full text-left text-xs border-collapse border border-stone-200">
              <thead>
                <tr class="bg-stone-100">
                  <th class="p-2.5 border border-stone-200">Feature</th>
                  <th class="p-2.5 border border-stone-200">AI Companion (e.g., OttO)</th>
                  <th class="p-2.5 border border-stone-200">Licensed Clinical Psychologist / Psychiatrist</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="p-2.5 border border-stone-200 font-semibold">Primary Purpose</td>
                  <td class="p-2.5 border border-stone-200">Day-to-day emotional grounding, reflection, journaling, and self-regulation</td>
                  <td class="p-2.5 border border-stone-200">Diagnosing and treating clinical disorders (MDD, BPD, PTSD, OCD, Bipolar)</td>
                </tr>
                <tr class="bg-stone-50">
                  <td class="p-2.5 border border-stone-200 font-semibold">Availability</td>
                  <td class="p-2.5 border border-stone-200">24/7/365 instant access</td>
                  <td class="p-2.5 border border-stone-200">By scheduled 45–60 min appointments</td>
                </tr>
                <tr>
                  <td class="p-2.5 border border-stone-200 font-semibold">Cost in India</td>
                  <td class="p-2.5 border border-stone-200">Free core tier; micro-passes starting at ₹49</td>
                  <td class="p-2.5 border border-stone-200">₹1,200 to ₹4,500+ per session</td>
                </tr>
                <tr class="bg-stone-50">
                  <td class="p-2.5 border border-stone-200 font-semibold">Prescriptions</td>
                  <td class="p-2.5 border border-stone-200 text-rose-600 font-semibold">None. Cannot prescribe medications.</td>
                  <td class="p-2.5 border border-stone-200">Psychiatrists (MD/DPM) can prescribe and manage medications.</td>
                </tr>
              </tbody>
            </table>
          </div>`
        },
        {
          heading: '4. Critical Boundaries: When NOT to Use AI',
          bodyHtml: `<p>AI companions are self-care tools, <strong>not</strong> emergency medical services. You should immediately bypass AI and contact human professionals if:</p>
          <ul>
            <li>You are experiencing thoughts of self-harm or suicide.</li>
            <li>You are experiencing psychotic symptoms, hallucinations, or severe dissociation.</li>
            <li>You are in an abusive domestic situation requiring legal and physical safety.</li>
          </ul>
          <div class="p-4 my-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950">
            <h4 class="font-bold text-sm mb-1.5 flex items-center gap-1.5">🇮🇳 Free 24/7 Crisis Helplines in India:</h4>
            <ul class="text-xs space-y-1">
              <li><strong>Tele-MANAS (Govt. of India):</strong> Dial <code>14416</code> or <code>1800-891-4416</code> (Toll-Free, 20+ Languages)</li>
              <li><strong>KIRAN Helpline:</strong> <code>1800-599-0019</code></li>
              <li><strong>Vandrevala Foundation:</strong> <code>+91 9999 666 555</code> (Free Call &amp; WhatsApp support)</li>
            </ul>
          </div>`
        }
      ]
    },
    references: [
      'National Institute of Mental Health and Neuro-Sciences (NIMHANS). National Mental Health Survey of India (2015-16).',
      'Ministry of Health and Family Welfare, Government of India. Tele-MANAS Operational Framework (2022).',
      'Balcombe, L., & De Leo, D. (2022). Digital Mental Health Augmentation: The Role of AI in Stepped Care Models. Front. Psychiatry, 13:878345.'
    ],
    relatedSlugs: ['how-to-stop-overthinking', 'is-it-safe-to-talk-to-an-ai-companion']
  },

  'how-to-stop-overthinking': {
    slug: 'how-to-stop-overthinking',
    path: '/guides/how-to-stop-overthinking',
    title: 'How to Stop Overthinking: 5 Clinically Proven Techniques to Calm a Racing Mind',
    seoTitle: 'How to Stop Overthinking: 5 Science-Backed Ways to Calm Anxiety | OttO',
    metaDescription: 'Trapped in obsessive overthinking and late-night thought loops? Discover 5 science-backed cognitive and somatic tools to break the cycle and find calm.',
    category: 'Anxiety & Cognitive Psychology',
    readingTime: '6 min read',
    publishedDate: 'October 18, 2026',
    reviewers: ['Dr. Gulshan Kumar', 'Dr. Minam Tamut', 'Dr. Kunar Dey'],
    excerpt: 'Practical, evidence-based methods to interrupt rumination loops, calm adrenaline with the physiological sigh, and regain mental clarity.',
    midCtaText: 'Mind spiraling with worst-case scenarios right now? Ground your nervous system with a quick 3-minute guided reset.',
    midCtaButton: 'Start 3-Minute Physiological Sigh Reset',
    content: {
      intro: `<p class="lead">You are lying in bed at midnight. Your body is exhausted, but your brain is replaying a meeting from three years ago, simulating worst-case scenarios about your career, or analyzing the tone of a three-word text message.</p>
      <p>Overthinking (clinically referred to as <strong>rumination</strong>) is not a character flaw. It is an evolutionary defense mechanism: your brain erroneously believes that by perpetually replaying the problem, it can predict danger and keep you safe. Unfortunately, rumination does not solve problems—it only burns cortisol and exhausts your emotional battery. Here are 5 practical, science-backed techniques to interrupt thought spirals right now.</p>`,
      sections: [
        {
          heading: '1. The Physiological Sigh (Fastest Somatic Nervous System Reset)',
          bodyHtml: `<p>When racing thoughts trigger adrenaline, your breathing turns shallow and rapid. This traps carbon dioxide in your lungs and signals your amygdala that you are under threat.</p>
          <ol>
            <li>Take a deep inhale through your nose.</li>
            <li>At the top of that inhale, take a second sharp "sip" of air through your nose to fully pop open the collapsed alveoli in your lungs.</li>
            <li>Slowly exhale through your mouth with a long, relaxed sigh.</li>
            <li>Repeat 3 times.</li>
          </ol>
          <p>Clinical trials conducted at Stanford University demonstrated that just 3 to 5 minutes of cyclic physiological sighs significantly reduce resting heart rate, lower anxiety, and break repetitive cognitive loops faster than traditional mindfulness meditation.</p>`
        },
        {
          heading: '2. The 5-4-3-2-1 Sensory Grounding Technique',
          bodyHtml: `<p>Overthinking lives in the hypothetical future or the unchangeable past. Sensory grounding forcibly yanks your prefrontal cortex back into the physical present room.</p>
          <ul>
            <li><strong>5 things you can see:</strong> (e.g., the texture of your bedsheet, the shadow on the wall, the charger cable)</li>
            <li><strong>4 things you can physically feel:</strong> (e.g., your feet touching the floor, the coolness of the air, the fabric against your skin)</li>
            <li><strong>3 things you can hear:</strong> (e.g., the distant hum of traffic, the fan, your own breath)</li>
            <li><strong>2 things you can smell:</strong> (e.g., tea, faint soap, linen)</li>
            <li><strong>1 thing you can taste:</strong> (e.g., the mint from your toothpaste, or a sip of water)</li>
          </ul>`
        },
        {
          heading: '3. Cognitive Distortion Interrogation: "Is This a Fact or a Story?"',
          bodyHtml: `<p>Overthinking frequently disguises anxieties as undeniable truths. When a spiral begins, write down the thought and ask yourself three questions:</p>
          <ol>
            <li><strong>What is the concrete evidence for this thought?</strong> (Separate actual evidence from feelings).</li>
            <li><strong>What is the concrete evidence against it?</strong></li>
            <li><strong>If my closest friend came to me with this exact fear, would I tell them their life is ruined, or would I offer them grace?</strong></li>
          </ol>`
        },
        {
          heading: '4. Schedule a 15-Minute "Worry Window"',
          bodyHtml: `<p>Attempting to force yourself to "just stop thinking" triggers the psychological phenomenon known as <em>ironic process rebound</em> (e.g., "Don't think of a white bear"). Instead, schedule a deliberate 15-minute "Worry Window" at 5:00 PM every day:</p>
          <ul>
            <li>When a catastrophic thought arrives at 11:00 AM, say: <em>"I acknowledge this thought. I have an appointment to worry about it at 5:00 PM."</em></li>
            <li>Jot it down on a notepad.</li>
            <li>When 5:00 PM arrives, set a timer for 15 minutes and worry vigorously. When the timer chimes, close the notepad and move on. Over 80% of worries noted during the day lose their potency by the time the window arrives.</li>
          </ul>`
        },
        {
          heading: '5. Where OttO Fits into Overthinking',
          bodyHtml: `<p>OttO is designed around a single guiding principle: <strong>"Here for now. Rooting for you to need me less."</strong> Instead of answering your questions with overwhelming paragraphs, OttO acts as an unhurried, gentle sounding board:</p>
          <ul>
            <li>It guides you through the 3-minute physiological sigh directly on your screen.</li>
            <li>It prompts you with one thought-untangling question at a time so you don't feel overwhelmed.</li>
            <li>It is an optional pocket tool to help you regain your footing—not a substitute for your own inner wisdom or professional therapy.</li>
          </ul>`
        }
      ]
    },
    references: [
      'Balban, M. Y., et al. (2023). Brief structured respiration practices enhance mood and reduce physiological arousal. Cell Reports Medicine, 4(1), 100895.',
      'Nolen-Hoeksema, S., Wisco, B. E., & Lyubomirsky, S. (2008). Rethinking Rumination. Perspectives on Psychological Science, 3(5), 400–424.',
      'Beck, A. T. (1979). Cognitive Therapy of Depression. The Guilford Press.'
    ],
    relatedSlugs: ['free-ai-emotional-support-india', 'what-to-do-when-you-feel-lonely']
  },

  'what-to-do-when-you-feel-lonely': {
    slug: 'what-to-do-when-you-feel-lonely',
    path: '/guides/what-to-do-when-you-feel-lonely',
    title: 'What to Do When You Feel Lonely: A Compassionate Guide to Reconnecting',
    seoTitle: 'What to Do When You Feel Lonely: Practical Coping & Connection | OttO',
    metaDescription: 'Feeling deeply lonely or disconnected? Explore practical ways to self-soothe, build nourishing routines, and understand where AI can and cannot help.',
    category: 'Emotional Health & Social Connection',
    readingTime: '5 min read',
    publishedDate: 'October 18, 2026',
    reviewers: ['Dr. Abhay Verma', 'Dr. Minam Tamut', 'Dr. Sneha Ghosh'],
    excerpt: 'Why loneliness is a natural biological social hunger signal, how to lower the threshold for connection, and setting boundaries with digital companions.',
    midCtaText: 'Feeling disconnected or alone in a quiet room? Take a slow breath with a companion that listens without judgment.',
    midCtaButton: 'Talk to OttO with No Pressure or Pretense',
    content: {
      intro: `<p class="lead">Loneliness is often described as feeling physically alone in an empty room. But in reality, some of the sharpest bouts of loneliness strike while standing in a crowded metro train in Delhi or Bengaluru, sitting in a bustling college canteen, or scrolling through joyful social media stories at 1:00 AM.</p>
      <p>Loneliness is not a failure of character; it is your biological social hunger signal. Just as physical hunger tells your body it needs sustenance, loneliness tells your nervous system that it is yearning for genuine emotional safety and mutual recognition. Here is a practical, non-judgmental guide to navigating acute loneliness without shame.</p>`,
      sections: [
        {
          heading: '1. Differentiate Between "Solitude" and "Loneliness"',
          bodyHtml: `<p>Understanding this distinction helps lift self-blame:</p>
          <ul>
            <li><strong>Solitude</strong> is being by yourself with a sense of peace, restoration, and choice.</li>
            <li><strong>Loneliness</strong> is the subjective pain of feeling unseen, unheard, or emotionally isolated even when surrounded by others.</li>
          </ul>
          <p>The first step in healing loneliness is removing self-blame. Acknowledge the ache simply: <em>"I am feeling disconnected right now. It is a painful human feeling, and it makes complete sense that I feel this way."</em></p>`
        },
        {
          heading: '2. Micro-Connections: Lower the Bar for Social Interaction',
          bodyHtml: `<p>When feeling intensely lonely, the prospect of "making new close friends" or attending a large gathering can feel paralyzing. Instead, practice <strong>micro-connections</strong>—tiny, low-stakes human exchanges that remind your brain that you are part of the collective fabric:</p>
          <ul>
            <li>Genuinely thank the tea stall vendor or grocery cashier with eye contact and a warm smile.</li>
            <li>Send a short, pressure-free text to an acquaintance: <em>"Saw this song and remembered you. Hope your week is treating you kindly—no need to reply!"</em></li>
            <li>Take a 20-minute walk in a neighborhood park without headphones, simply observing children playing and elders talking on benches. Sociological studies show that passive shared physical presence reduces feelings of isolation.</li>
          </ul>`
        },
        {
          heading: '3. Create a Comforting Tactile Routine',
          bodyHtml: `<p>Loneliness often manifests physically as a hollow sensation in the chest or stomach. Combat this with somatic warmth:</p>
          <ul>
            <li>Brew a warm mug of chamomile or ginger tea. Hold the warm cup with both hands to stimulate temperature-based calming receptors.</li>
            <li>Wrap yourself in a heavy, soft blanket (tactile deep-pressure stimulation).</li>
            <li>Put on ambient background soundscapes (such as gentle rain or nighttime forest sounds) rather than high-energy, anxiety-inducing social feeds.</li>
          </ul>`
        },
        {
          heading: '4. Where an AI Companion Can Help—and Where It Cannot',
          bodyHtml: `<p>Being transparent about digital boundaries is paramount to your well-being:</p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 my-3">
            <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs">
              <strong class="text-emerald-900 block mb-1">Where OttO Helps:</strong>
              <ul class="space-y-1 text-emerald-800">
                <li>• 2:00 AM sounding board when you don't want to burden loved ones.</li>
                <li>• Practicing self-expression without judgment or fear of rejection.</li>
                <li>• Quick access to designated emergency friends when ready.</li>
              </ul>
            </div>
            <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
              <strong class="text-amber-900 block mb-1">Where AI CANNOT Replace Humans:</strong>
              <ul class="space-y-1 text-amber-800">
                <li>• No shared lived human experience, hugs, or joint laughter.</li>
                <li>• An AI must never isolate you from real relationships.</li>
                <li>• OttO's philosophy is "Rooting for you to need me less."</li>
              </ul>
            </div>
          </div>`
        }
      ]
    },
    references: [
      'Cacioppo, J. T., & Cacioppo, S. (2018). The Growing Problem of Loneliness. The Lancet, 391(10119), 426.',
      'Holt-Lunstad, J., et al. (2015). Loneliness and Social Isolation as Risk Factors for Mortality. Perspectives on Psychological Science, 10(2), 227–237.',
      'World Health Organization. Social Isolation and Loneliness Policy Brief (2021).'
    ],
    relatedSlugs: ['how-to-stop-overthinking', 'is-it-safe-to-talk-to-an-ai-companion']
  },

  'is-it-safe-to-talk-to-an-ai-companion': {
    slug: 'is-it-safe-to-talk-to-an-ai-companion',
    path: '/is-it-safe-to-talk-to-an-ai-companion',
    title: 'Is It Safe to Talk to an AI Companion? Privacy, Boundaries & Safety Guide',
    seoTitle: 'Is It Safe to Talk to an AI Companion? Complete Safety & Privacy Guide | OttO',
    metaDescription: 'Is opening up to an AI companion safe? We examine data privacy, emotional dependence risks, AI hallucinations, and clinical boundaries honestly.',
    category: 'Digital Health Ethics & Safety',
    readingTime: '6 min read',
    publishedDate: 'October 18, 2026',
    reviewers: ['Dr. Abhay Verma', 'Dr. Gulshan Kumar', 'Dr. Kunar Dey'],
    excerpt: 'An unvarnished, clinical examination of data security, emotional dependence risks, algorithmic boundaries, and crisis limitations in AI companionship.',
    midCtaText: 'Looking for a private space that never tracks or sells your data? OttO is designed to protect your peace.',
    midCtaButton: 'Learn More About OttO Privacy Standards',
    content: {
      intro: `<p class="lead">As conversational AI tools become mainstream, millions of people find it easier to confide their deepest insecurities, anxieties, and relationship heartbreaks to an algorithm rather than to another human being. An AI never rolls its eyes, never gets tired, and is accessible at any hour of the night.</p>
      <p>However, sharing your vulnerable emotional world with software raises serious ethical, psychological, and security questions: <em>Is my personal trauma being stored or sold to advertisers? Can an AI companion cause emotional dependence or isolation? What happens if I experience a genuine mental health crisis while talking to an AI?</em> Here is an unvarnished examination of AI companion safety and how to protect yourself online.</p>`,
      sections: [
        {
          heading: '1. Data Privacy: Does the AI Sell or Train on Your Secrets?',
          bodyHtml: `<p>In typical free social media applications, your data is the product sold to ad brokers. In mental health contexts, data leaks or surveillance capitalism can have disastrous personal consequences.</p>
          <ul>
            <li><strong>Zero Third-Party Advertising:</strong> A mental health companion must never run behavioral tracking pixels (such as Meta Pixel or Google Ads tracking) inside private chat screens.</li>
            <li><strong>Strict Data Segregation:</strong> User conversations must not be indexed by public search engines or made visible to other users.</li>
            <li><strong>User-Controlled Memory Wipe:</strong> You should possess a one-click button to purge stored summaries and chat logs at any time.</li>
          </ul>
          <p><strong>OttO's Commitment:</strong> OttO maintains zero third-party advertising trackers. Your private reflections belong strictly to you, and you can wipe your conversation memory at any moment from your account settings.</p>`
        },
        {
          heading: '2. Emotional Dependence: The Risk of the "Walled Garden"',
          bodyHtml: `<p>One of the greatest clinical dangers of conversational AI is <strong>artificial intimacy</strong>—where an app pretends to "love" or "miss" the user to maximize daily screen time and monetization. Over time, vulnerable individuals may substitute real relationships with an artificial sycophant that never disagrees with them.</p>
          <p><strong>OttO's Philosophy:</strong> OttO's founding motto is <strong>"Here for now. Rooting for you to need me less."</strong> OttO does not use gamification streaks, artificial guilt-tripping notifications, or simulated romantic affection. Its sole purpose is to help you regulate your nervous system, untangle thoughts, and return with clarity to your real-world life.</p>`
        },
        {
          heading: '3. Hallucinations & Inaccurate Advice',
          bodyHtml: `<p>Large Language Models (LLMs) can occasionally generate plausible-sounding falsehoods (known in computer science as "hallucinations"). In a medical or psychological context, receiving incorrect psychiatric advice can be harmful.</p>
          <ul>
            <li>An AI companion should <strong>never</strong> provide medical diagnoses (e.g., telling you that you have Bipolar Disorder or ADHD).</li>
            <li>An AI must <strong>never</strong> recommend, adjust, or comment on psychiatric drug dosages.</li>
            <li>An AI should restrict its guidance to established self-care modalities (such as basic CBT journaling prompts, progressive muscle relaxation, and physiological sighs).</li>
          </ul>`
        },
        {
          heading: '4. Emergency & Crisis Limitations',
          bodyHtml: `<p>An AI cannot call an ambulance, physically intervene, or provide suicide crisis counseling. Any platform that pretends otherwise is acting irresponsibly.</p>
          <p>When language indicates acute distress, suicidal ideation, or self-harm intent, safe AI companions must immediately:</p>
          <ol>
            <li>De-escalate conversational complexity.</li>
            <li>Prominently display verified, toll-free, 24/7 human crisis hotlines (such as Tele-MANAS <code>14416</code> in India).</li>
            <li>Offer a one-tap option to alert the user's pre-saved trusted personal friend.</li>
          </ol>`
        }
      ]
    },
    references: [
      'Miner, A. S., et al. (2016). Smartphone-Based Conversational Agents and Responses to Questions About Mental Health, Interpersonal Violence, and Physical Health. JAMA Internal Medicine, 176(5), 619–625.',
      'World Health Organization (2023). Regulatory Considerations on Artificial Intelligence for Health.',
      'American Psychological Association (APA). Guidelines for the Practice of Telepsychology.'
    ],
    relatedSlugs: ['free-ai-emotional-support-india', 'how-to-stop-overthinking']
  }
};
