const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

function createInvestorMemo() {
  const outputPathPublic = path.resolve(__dirname, '../public/otto-investment-memo.pdf');
  const outputPathReleases = path.resolve(__dirname, '../releases/otto-investment-memo.pdf');

  // Ensure directories exist
  fs.mkdirSync(path.dirname(outputPathPublic), { recursive: true });
  fs.mkdirSync(path.dirname(outputPathReleases), { recursive: true });

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 40, bottom: 45, left: 45, right: 45 },
    bufferPages: true,
    info: {
      Title: 'OttO Companion - Confidential Investment Memorandum & Pitch Document',
      Author: 'OttO Technologies / Abhay Verma',
      Subject: 'VC & Angel Investor Memorandum - India Mental Health & AI Companion Market',
      Keywords: 'OttO, Mental Health, AI Companion, Seed Funding, Venture Capital, India TAM, Generative AI',
    },
  });

  const writeStream = fs.createWriteStream(outputPathPublic);
  doc.pipe(writeStream);

  // Palette
  const NAVY = '#0B192C';
  const DARK_SLATE = '#1E293B';
  const LIGHT_SLATE = '#334155';
  const MUTED_GRAY = '#64748B';
  const LIGHT_BG = '#F8FAFC';
  const AMBER_GOLD = '#D97706';
  const TEAL_ACCENT = '#0D9488';
  const ROSE_ACCENT = '#E11D48';
  const BORDER_COLOR = '#E2E8F0';
  const WHITE = '#FFFFFF';

  const PAGE_WIDTH = 595.28;
  const MARGIN = 45;
  const CONTENT_WIDTH = PAGE_WIDTH - (MARGIN * 2); // 505.28

  function drawHeaderBanner(title, category = 'CONFIDENTIAL INSTITUTIONAL INVESTMENT MEMORANDUM') {
    doc.save();
    // Top border accent line
    doc.rect(MARGIN, doc.y, CONTENT_WIDTH, 3).fill(AMBER_GOLD);
    doc.y += 8;

    doc.font('Helvetica-Bold').fontSize(8).fillColor(AMBER_GOLD).text(category.toUpperCase(), MARGIN, doc.y, { letterSpacing: 1 });
    doc.y += 4;
    doc.font('Helvetica-Bold').fontSize(18).fillColor(NAVY).text(title, MARGIN, doc.y);
    doc.y += 6;
    doc.restore();
  }

  function drawSectionTitle(number, title) {
    doc.y += 10;
    doc.font('Helvetica-Bold').fontSize(12).fillColor(TEAL_ACCENT).text(`${number}.  ${title.toUpperCase()}`, MARGIN, doc.y);
    doc.strokeColor(BORDER_COLOR).lineWidth(0.8).moveTo(MARGIN, doc.y + 4).lineTo(MARGIN + CONTENT_WIDTH, doc.y + 4).stroke();
    doc.y += 10;
  }

  function drawSubSectionTitle(title) {
    doc.y += 6;
    doc.font('Helvetica-Bold').fontSize(10).fillColor(DARK_SLATE).text(title, MARGIN, doc.y);
    doc.y += 4;
  }

  function drawParagraph(text, options = {}) {
    doc.font('Helvetica').fontSize(9).fillColor(DARK_SLATE).text(text, MARGIN, doc.y, {
      width: CONTENT_WIDTH,
      lineGap: 3,
      align: options.align || 'left',
      ...options,
    });
    doc.y += 6;
  }

  function drawCalloutCard(title, items, bgColor = LIGHT_BG, borderColor = BORDER_COLOR, titleColor = NAVY) {
    const cardY = doc.y;
    const padding = 10;
    const cardWidth = CONTENT_WIDTH;

    // Approximate height calculation
    const titleHeight = title ? 16 : 0;
    const itemsHeight = items.length * 15 + 8;
    const cardHeight = titleHeight + itemsHeight + (padding * 2);

    doc.save();
    doc.roundedRect(MARGIN, cardY, cardWidth, cardHeight, 6).fillAndStroke(bgColor, borderColor);

    let currentY = cardY + padding;
    if (title) {
      doc.font('Helvetica-Bold').fontSize(10).fillColor(titleColor).text(title, MARGIN + padding, currentY);
      currentY += 16;
    }

    doc.font('Helvetica').fontSize(8.5).fillColor(DARK_SLATE);
    for (const item of items) {
      doc.circle(MARGIN + padding + 4, currentY + 5, 2).fill(AMBER_GOLD);
      doc.fillColor(DARK_SLATE).text(item, MARGIN + padding + 12, currentY, { width: cardWidth - (padding * 2) - 15, lineGap: 2 });
      currentY += 15;
    }

    doc.restore();
    doc.y = cardY + cardHeight + 8;
  }

  function drawStatGrid(stats) {
    const startY = doc.y;
    const gap = 10;
    const colWidth = (CONTENT_WIDTH - (gap * (stats.length - 1))) / stats.length;
    const cardHeight = 52;

    stats.forEach((st, idx) => {
      const colX = MARGIN + idx * (colWidth + gap);
      doc.save();
      doc.roundedRect(colX, startY, colWidth, cardHeight, 5).fillAndStroke(LIGHT_BG, BORDER_COLOR);

      doc.font('Helvetica-Bold').fontSize(14).fillColor(st.color || AMBER_GOLD)
         .text(st.value, colX + 8, startY + 8, { width: colWidth - 16, align: 'center' });
      doc.font('Helvetica').fontSize(7.5).fillColor(MUTED_GRAY)
         .text(st.label, colX + 6, startY + 28, { width: colWidth - 12, align: 'center', lineGap: 1 });
      doc.restore();
    });

    doc.y = startY + cardHeight + 10;
  }

  function drawTable(headers, rows, colWidths) {
    const tableY = doc.y;
    const rowHeight = 18;
    const tableWidth = CONTENT_WIDTH;

    doc.save();
    // Header
    doc.rect(MARGIN, tableY, tableWidth, rowHeight).fill(NAVY);
    let xOffset = MARGIN;
    doc.font('Helvetica-Bold').fontSize(8).fillColor(WHITE);
    headers.forEach((h, idx) => {
      doc.text(h, xOffset + 6, tableY + 5, { width: colWidths[idx] - 12 });
      xOffset += colWidths[idx];
    });

    let currentY = tableY + rowHeight;
    rows.forEach((row, rIdx) => {
      const bg = rIdx % 2 === 0 ? LIGHT_BG : WHITE;
      doc.rect(MARGIN, currentY, tableWidth, rowHeight).fillAndStroke(bg, BORDER_COLOR);

      xOffset = MARGIN;
      row.forEach((cell, cIdx) => {
        doc.font(cIdx === 0 ? 'Helvetica-Bold' : 'Helvetica').fontSize(7.5).fillColor(DARK_SLATE);
        doc.text(String(cell), xOffset + 6, currentY + 5, { width: colWidths[cIdx] - 12 });
        xOffset += colWidths[cIdx];
      });
      currentY += rowHeight;
    });

    doc.restore();
    doc.y = currentY + 8;
  }

  // ==========================================
  // PAGE 1: COVER & EXECUTIVE FOUNDATION
  // ==========================================
  drawHeaderBanner('OttO Companion — Institutional Investment Memorandum', 'SERIES SEED ROUND • MARCH 2026');

  // Executive Header Badge
  doc.save();
  doc.roundedRect(MARGIN, doc.y, CONTENT_WIDTH, 48, 6).fillAndStroke('#0F172A', '#1E293B');
  doc.font('Helvetica-Bold').fontSize(13).fillColor(WHITE).text('OttO: The Empathetic, India-First AI Mental Wellness Companion', MARGIN + 14, doc.y + 10);
  doc.font('Helvetica').fontSize(8.5).fillColor('#94A3B8').text('Target Seed Raise: $1,000,000 (INR 8.25 Crore)  |  Valuation Cap: $6.0M Post  |  Founder & Lead: Abhay Verma', MARGIN + 14, doc.y + 26);
  doc.restore();
  doc.y += 58;

  // Key Headline Stats Grid
  drawStatGrid([
    { value: '150M+', label: 'Indians Facing Distress & Burnout', color: ROSE_ACCENT },
    { value: '0.75 / 100k', label: 'Therapists vs 3.0 WHO Norm', color: AMBER_GOLD },
    { value: '88%+', label: 'Gross Margin via Token Routing', color: TEAL_ACCENT },
    { value: 'INR 49 - 249', label: 'UPI Frictionless Micro-Pricing', color: NAVY },
  ]);

  drawSectionTitle('1', 'Executive Summary');
  drawParagraph(
    'OttO is an empathetic, culturally calibrated AI mental wellness and nocturnal companion built specifically for India\'s 650M+ digital natives. Combining proprietary therapeutic emotion guidance, real-time voice interaction, somatic grounding (binaural soundscapes, guided tea rituals), and native UPI micro-subscriptions, OttO bridges the catastrophic gap between high-cost clinical therapy and silent, solitary suffering.'
  );
  drawParagraph(
    'While Western mental health platforms (Headspace, Calm, BetterHelp) charge prohibitive $15-$70 monthly subscriptions and lack vernacular cultural nuance, OttO operates at the price of a cup of tea (INR 49 - 249) powered by localized multilingual cognition, midnight availability, and total stigma-free anonymity.'
  );

  drawSectionTitle('2', 'Vision & Mission');
  drawCalloutCard('Core Philosophy & Operating Creed', [
    'Mission: To democratize 24/7 empathetic, evidence-based emotional support for every Indian with a smartphone, eradicating stigma and cost barriers.',
    'Vision: To become the universal nocturnal sanctuary and primary mental wellness companion across Bharat, touching 10M+ active lives by 2029.',
    'Ethical AI Creed: Privacy-first, zero advertising, non-clinical companion safety with instant emergency crisis triage routing.',
  ], '#F0FDF4', '#BBF7D0', '#166534');

  drawSectionTitle('3', 'The Crisis in Bharat: Problem Statement & Why Now');
  drawParagraph(
    '1. The Stigma Vacuum: Over 80% of urban and tier-2 Indian youth facing clinical or sub-clinical anxiety, exam stress, and depression never consult a therapist due to familial shame and fear of judgment.'
  );
  drawParagraph(
    '2. Severe Therapist Scarcity: India possesses only ~0.75 psychiatrists per 100,000 citizens. Private clinical sessions cost INR 1,500 - 4,000 per hour, making professional care an elite luxury accessible to less than 2% of the population.'
  );
  drawParagraph(
    '3. The "3:00 AM Crisis": Over 64% of acute rumination, emotional spiraling, and loneliness occurs between 11:00 PM and 4:00 AM when therapists, clinics, and helplines are entirely offline.'
  );
  drawParagraph(
    '4. Cultural & Linguistic Disconnect: Generic LLMs lack therapeutic emotional guardrails, while Western apps misunderstand Indian family dynamics, parental pressures, competitive entrance exams, and Hinglish vocabulary.'
  );

  // ==========================================
  // PAGE 2: ARCHITECTURE & DEEP TECH STACK
  // ==========================================
  doc.addPage();
  drawHeaderBanner('Technology Architecture & Deep-Tech Moat', 'TECHNICAL SPECIFICATION & PRODUCT INFRASTRUCTURE');

  drawSectionTitle('4', 'OttO Platform Architecture');
  drawParagraph(
    'OttO is engineered from the ground up as a resilient, high-concurrency cross-platform system combining native Android mobile performance, edge streaming, and dual-layer safety guardrails:'
  );

  drawTable(
    ['Layer', 'Technologies Used', 'Strategic Advantage & Moat'],
    [
      ['Client Layer', 'Capacitor Native Android + React Vite SPA', 'Single clean codebase, 60fps animations, offline resilience, <5MB apk size'],
      ['Cognitive AI Core', 'Google Gemini 2.5 Flash + Custom Prompt Mesh', 'Multi-turn emotional memory, empathetic tone steering, sub-250ms stream latency'],
      ['Voice Engine', 'Neural TTS Streaming + Nocturnal Pacing', 'Comforting, conversational audio avatars designed for bedtime calming'],
      ['Sensory Modalities', 'Zen Flow Tea Rituals, Binaural Ambience', 'Combines digital self-talk with real-world somatic grounding and breathing'],
      ['Safety & Triage', 'Deterministic Regex + Semantic Crisis Net', 'Instantly detects self-harm/suicide intent and surfaces Tele-MANAS (14416) helplines'],
      ['Payment Rails', 'Cashfree UPI Gateway + Google Play Billing', 'Zero-friction Indian UPI autopay and card checkout, alongside Play Store in-app billing'],
      ['Data Security', 'Encrypted Firestore + Anonymous Auth Vault', 'DPDP Act 2023 compliant, client-side session options, zero PII harvesting'],
    ],
    [90, 200, 215]
  );

  drawSectionTitle('5', 'Deep-Tech Competitive Moats');
  drawCalloutCard('Proprietary Technical & Behavioral Moats', [
    'Culturally Calibrated Emotional Tuning: Proprietary system prompt directives understand Indian societal constructs (arranged marriage friction, UPSC/JEE burnout, joint family boundaries, Tier-2 migration anxiety).',
    'Nocturnal Acoustic Pacing: Proprietary voice modulation with cadence deceleration and calming pitch curves specifically tailored to induce alpha brainwave relaxation and overcome sleep onset insomnia.',
    'Dual-Rail Hybrid Monetization: Eliminates the 85% credit card failure rate in India by providing instant 1-click UPI payments (PhonePe, Google Pay, Paytm) alongside native Play Store subscriptions.',
    'Zero-Friction Anonymity: Users can engage without providing phone numbers, Aadhaar, or email credentials initially, eliminating the barrier of identity vulnerability.',
  ], '#F8FAFC', BORDER_COLOR, NAVY);

  drawSectionTitle('6', 'Clinical Safety & The Red Line Policy');
  drawParagraph(
    'OttO adheres to a strict non-clinical companion classification. It does not diagnose, prescribe, or claim clinical equivalence. If crisis markers (ideation, severe self-harm, medical emergencies) are detected, the system immediately intervenes with comforting grounding words while locking high-risk dialogues and presenting direct one-touch calling buttons to certified Indian helplines: National Tele-MANAS (14416), Vandrevala Foundation (9999 666 555), and AASRA.'
  );

  // ==========================================
  // PAGE 3: MARKET, BUSINESS MODEL & UNIT ECONOMICS
  // ==========================================
  doc.addPage();
  drawHeaderBanner('Market Opportunity & Unit Economics', 'INDIAN TAM/SAM/SOM & MONETIZATION BLUEPRINT');

  drawSectionTitle('7', 'Addressable Market: The Bharat Mental Health Boom');
  drawStatGrid([
    { value: '$2.4 Billion', label: 'India Addressable Wellness TAM', color: TEAL_ACCENT },
    { value: '45 Million', label: 'SAM: Urban & Semi-Urban Digital Youth', color: NAVY },
    { value: '2.5 Million', label: 'SOM: 24-Month Target Active Base', color: AMBER_GOLD },
    { value: '11:1', label: 'Projected LTV to CAC Ratio', color: ROSE_ACCENT },
  ]);

  drawParagraph(
    'India is experiencing an unprecedented surge in digital health adoption powered by 650M+ smartphones, UPI ubiquity (14B+ monthly transactions), and an acute post-pandemic realization of mental burnout among youth, engineering/medical aspirants, and corporate professionals.'
  );

  drawSectionTitle('8', 'The Micro-Pricing Strategy: Unlocking Bharat Willingness-to-Pay');
  drawParagraph(
    'Western apps fail in India because recurring $12.99/month credit-card mandates alienate students and young earners. OttO introduces psychological price elasticity tailored to India\'s sachet economy:'
  );

  drawTable(
    ['Plan Tier', 'Price (INR)', 'Target Persona', 'Core Features & Value Proposition'],
    [
      ['Free Tier', 'INR 0', 'New Explorers', 'Unlimited text journaling, daily mood check-in, 3 voice sessions/mo'],
      ['Night Owl Pass', 'INR 49 ($0.59)', 'Exam/Deadline Students', '48-hour all-access nocturnal voice companion & calming sensory audio'],
      ['Fortnight Reset', 'INR 149 ($1.79)', 'Stressed Young Adults', '14-day voice coaching, guided CBT reframing, sleep tea rituals'],
      ['Monthly Club', 'INR 249 ($2.99)', 'Committed Daily Users', 'Unlimited conversational voice, priority LLM routing, weekly progress reports'],
    ],
    [90, 95, 120, 200]
  );

  drawSectionTitle('9', 'Unit Economics & Scalability Model (Per Paying User)');
  drawCalloutCard('Exceptional Gross Margin Dynamics (INR)', [
    'Average Monthly Revenue Per User (Blended ARPU): INR 165 ($1.98)',
    'Average LLM Token Inference Cost (Gemini 2.5 Flash via Server Proxy): INR 18.50 ($0.22)',
    'Cloud Server, Audio TTS & Payment Gateway Fees: INR 8.20 ($0.10)',
    'Total Direct Cost of Goods Sold (COGS): INR 26.70 ($0.32) per user/month',
    'Gross Margin: 83.8% – 88.5% (High software leverage with zero manual therapist payroll)',
    'Blended Customer Acquisition Cost (CAC): INR 125 via campus flywheels and organic reels',
    'Customer Lifetime Value (12-Mo LTV): INR 1,485  ===>  LTV:CAC Ratio = 11.8x',
  ], '#EFF6FF', '#BFDBFE', '#1E40AF');

  // ==========================================
  // PAGE 4: COMPETITION, GTM & FINANCIAL ROADMAP
  // ==========================================
  doc.addPage();
  drawHeaderBanner('Competitive Advantage & Financial Roadmap', 'COMPETITIVE MATRIX, 3-YEAR PROJECTIONS & THE ASK');

  drawSectionTitle('10', 'Competitive Landscape Matrix');
  drawTable(
    ['Feature / Dimension', 'OttO Companion', 'Wysa (India/Global)', 'Headspace / Calm', 'Generic ChatGPT'],
    [
      ['India Sachet Pricing', 'Yes (INR 49 - 249)', 'No (High USD focus)', 'No ($69.99/year)', 'No ($20/mo Plus)'],
      ['Nocturnal Focus', 'Yes (Dedicated mode)', 'Partial', 'Sleep audio only', 'No'],
      ['Vernacular / Hinglish', 'Native Deep Nuance', 'Primarily English', 'English only', 'Generic translation'],
      ['Sensory Grounding', 'Tea Rituals + Audio', 'Text CBT Exercises', 'Meditation Audio', 'None (Text only)'],
      ['Therapeutic Pacing', 'Empathetic & Gentle', 'Rule-based CBT bot', 'One-way audio', 'Analytical / cold'],
      ['UPI Micro-Checkout', 'Native UPI 1-Click', 'Credit Card / Play', 'Credit Card recurring', 'International Card'],
    ],
    [105, 100, 100, 100, 100]
  );

  drawSectionTitle('11', 'Go-To-Market & Growth Flywheels');
  drawCalloutCard('Three-Pronged Organic Customer Acquisition Strategy', [
    'Campus Ambassador Network: Deploying student wellness ambassadors across 100+ universities (IITs, NITs, DU, Christ, Symbiosis) during high-anxiety exam seasons.',
    'Midnight Creator Loops: Sponsoring nocturnal micro-influencers, sleep podcasters, and mental health storytellers sharing candid stories between 11 PM and 3 AM.',
    'B2B Corporate Night-Shift Pilots: Enterprise wellness subscriptions for IT consulting, BPO, and healthcare staff experiencing severe circadian disruption.',
  ], '#FDF4FF', '#F0ABFC', '#86198F');

  drawSectionTitle('12', 'Three-Year Financial Projections (INR)');
  drawTable(
    ['Financial Metric', 'Year 1 (FY 2026-27)', 'Year 2 (FY 2027-28)', 'Year 3 (FY 2028-29)'],
    [
      ['Monthly Active Users (MAU)', '250,000', '1,200,000', '4,500,000'],
      ['Paid Subscribers (Blended)', '20,000', '110,000', '450,000'],
      ['Annual Recurring Revenue (ARR)', 'INR 5.2 Crore ($630K)', 'INR 28.5 Crore ($3.45M)', 'INR 118.0 Crore ($14.3M)'],
      ['Gross Profit (85%)', 'INR 4.4 Crore', 'INR 24.2 Crore', 'INR 100.3 Crore'],
      ['Operating Expenses (OPEX)', 'INR 6.8 Crore', 'INR 19.5 Crore', 'INR 68.0 Crore'],
      ['EBITDA Margin', '-46% (Investment phase)', '+16% (Cash-flow positive)', '+27.4% (Scale profitability)'],
    ],
    [155, 115, 115, 120]
  );

  drawSectionTitle('13', 'The Investment Ask & Allocation of Capital');
  drawParagraph(
    'We are raising a $1,000,000 (INR 8.25 Crore) Seed Round on a post-money SAFE / Convertible Note structure to accelerate growth and capture the dominant position in Bharat\'s digital emotional wellness sector.'
  );

  drawTable(
    ['Allocation Category', 'Share (%)', 'Amount (INR / USD)', 'Key Deliverables & Milestones'],
    [
      ['AI & Tech Engineering', '40%', 'INR 3.30 Cr ($400K)', 'Proprietary emotional steering models, low-latency voice, offline mode'],
      ['User Growth & GTM', '35%', 'INR 2.88 Cr ($350K)', 'Campus ambassador network, nocturnal viral campaigns, 1M+ downloads'],
      ['Clinical & Safety Governance', '15%', 'INR 1.24 Cr ($150K)', 'Psychiatry advisory board, clinical safety audit, DPDP compliance'],
      ['Working Capital & Reserves', '10%', 'INR 0.83 Cr ($100K)', 'Operating runway for 24 months, administrative and legal setup'],
    ],
    [130, 65, 110, 200]
  );

  doc.y += 10;
  doc.save();
  doc.roundedRect(MARGIN, doc.y, CONTENT_WIDTH, 40, 5).fillAndStroke('#0F172A', AMBER_GOLD);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(AMBER_GOLD).text('INVESTOR RELATIONS & FOUNDER CONTACT', MARGIN + 14, doc.y + 10);
  doc.font('Helvetica').fontSize(8.5).fillColor(WHITE).text('Founder & CEO: Abhay Verma  |  Email: abhayverma2951@gmail.com  |  Product: OttO Companion (Android / Web)', MARGIN + 14, doc.y + 24);
  doc.restore();

  // Add Footers and Page Numbers
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    doc.save();
    doc.strokeColor(BORDER_COLOR).lineWidth(0.5).moveTo(MARGIN, 841.89 - 30).lineTo(MARGIN + CONTENT_WIDTH, 841.89 - 30).stroke();
    doc.font('Helvetica').fontSize(7.5).fillColor(MUTED_GRAY);
    doc.text('OttO Technologies • Private & Confidential Investment Memorandum • For Accredited Investors Only', MARGIN, 841.89 - 22, { width: CONTENT_WIDTH - 60 });
    doc.text(`Page ${i + 1} of ${totalPages}`, MARGIN + CONTENT_WIDTH - 50, 841.89 - 22, { width: 50, align: 'right' });
    doc.restore();
  }

  doc.end();

  writeStream.on('finish', () => {
    // Copy also to releases/ and dist/
    fs.copyFileSync(outputPathPublic, outputPathReleases);
    const distPath = path.resolve(__dirname, '../dist/otto-investment-memo.pdf');
    try {
      fs.copyFileSync(outputPathPublic, distPath);
    } catch (e) {
      // dist may not exist yet
    }
    console.log(`Successfully generated investment memorandum PDF (${fs.statSync(outputPathPublic).size} bytes)`);
  });
}

createInvestorMemo();
