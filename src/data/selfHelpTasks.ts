export interface SelfHelpTask {
  id: string;
  title: string;
  category: 'Anxiety & Panic' | 'Sleep & Rest' | 'Overthinking & CBT' | 'Low Mood' | 'Quick Calming';
  description: string;
  duration: string;
  isFree: boolean; // Exactly ONE task is free, the rest require Premium
  tag: string;
  color: string;
  iconName: string;
}

export const SELF_HELP_TASKS: SelfHelpTask[] = [
  {
    id: 'calm_breathing',
    title: '4-7-8 Deep Calm Breathing',
    category: 'Anxiety & Panic',
    description: 'Scientifically calibrated breathwork to stimulate the vagus nerve and slow your heart rate down.',
    duration: '2 mins',
    isFree: true, // Only this task is free as requested
    tag: 'FREE TOOL',
    color: '#3B82F6',
    iconName: 'Wind',
  },
  {
    id: 'sensory_grounding',
    title: '5-4-3-2-1 Sensory Grounding',
    category: 'Anxiety & Panic',
    description: 'Pull yourself out of a spiral by engaging your five physical senses in real time.',
    duration: '3 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#8B5CF6',
    iconName: 'Eye',
  },
  {
    id: 'cbt_reframing',
    title: 'Thought Reframing (CBT Re-think)',
    category: 'Overthinking & CBT',
    description: 'Identify unhelpful cognitive traps and formulate a gentler, grounded perspective.',
    duration: '4 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#EC4899',
    iconName: 'Brain',
  },
  {
    id: 'worry_box',
    title: 'Worry Box & Thought Dump',
    category: 'Anxiety & Panic',
    description: 'Empty racing thoughts onto paper and lock them away safely so your mind can rest.',
    duration: '3 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#F59E0B',
    iconName: 'Archive',
  },
  {
    id: 'bedtime_scan',
    title: 'Bedtime Progressive Body Scan',
    category: 'Sleep & Rest',
    description: 'Systematically release clenched jaw, shoulders, and chest tension before sleep.',
    duration: '5 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#6366F1',
    iconName: 'Moon',
  },
  {
    id: 'distortions_untangle',
    title: 'Untangle Cognitive Distortions',
    category: 'Overthinking & CBT',
    description: 'Check for catastrophizing, mind-reading, and all-or-nothing thinking.',
    duration: '4 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#10B981',
    iconName: 'Sparkles',
  },
  {
    id: 'self_compassion',
    title: 'Self-Compassion Reset',
    category: 'Low Mood',
    description: 'Silence the harsh inner critic by speaking to yourself like you would to someone you love.',
    duration: '3 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#F43F5E',
    iconName: 'Heart',
  },
  {
    id: 'micro_steps',
    title: 'Micro Steps Forward',
    category: 'Low Mood',
    description: 'Break monumental overwhelm into one ridiculously small 2-minute actionable victory.',
    duration: '2 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#06B6D4',
    iconName: 'CheckCircle2',
  },
  {
    id: 'vagus_reset',
    title: 'Vagus Nerve Quick Reset',
    category: 'Quick Calming',
    description: 'Physical orienting and eye movements to signal somatic safety to your nervous system.',
    duration: '3 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#14B8A6',
    iconName: 'Zap',
  },
  {
    id: 'sleep_winddown',
    title: 'Deep Sleep Wind Down',
    category: 'Sleep & Rest',
    description: 'Gentle mental deceleration to transition from daytime vigilance to serene sleep.',
    duration: '6 mins',
    isFree: false,
    tag: 'PREMIUM',
    color: '#475569',
    iconName: 'Shield',
  },
];
