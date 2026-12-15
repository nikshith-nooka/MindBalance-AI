// Public guidance that the Library's exercises, meditations and prompts are based on. The app's text is written
// for MindBalance, not copied; each item names the source it follows. These are general self-help practices, not
// treatment.

export interface Source { id: string; org: string; title: string; url: string; note: string }

export const SOURCES = [
  { id: 'nhs-breathing', org: 'NHS', title: 'Breathing exercises for stress', url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/',
    note: 'Slow, steady breathing with a longer out-breath as a way to calm stress.' },
  { id: 'cleveland-box', org: 'Cleveland Clinic', title: 'Box breathing benefits and techniques', url: 'https://health.clevelandclinic.org/box-breathing-benefits',
    note: 'Breathing in, holding, breathing out and holding, each for the same count.' },
  { id: 'nhs-mindfulness', org: 'NHS', title: 'Mindfulness', url: 'https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/',
    note: 'Paying attention to the present moment: the body, the breath, sounds and thoughts.' },
  { id: 'urmc-grounding', org: 'University of Rochester Medical Center', title: '5-4-3-2-1 coping technique for anxiety',
    url: 'https://www.urmc.rochester.edu/behavioral-health-partners/bhp-blog/april-2018/5-4-3-2-1-coping-technique-for-anxiety',
    note: 'Grounding through the five senses during anxious moments.' },
  { id: 'ggia-self-compassion', org: 'Greater Good in Action, UC Berkeley', title: 'Self-compassion break', url: 'https://ggia.berkeley.edu/practice/self_compassion_break',
    note: 'Noticing that a moment is hard, remembering others feel this too, and offering yourself kindness.' },
  { id: 'nhs-worry', org: 'NHS Every Mind Matters', title: 'Tackling your worries', url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/tackling-your-worries/',
    note: 'Setting aside a short "worry time" and postponing worries until then.' },
  { id: 'nhs-cbt', org: 'NHS Every Mind Matters', title: 'Self-help CBT techniques', url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/',
    note: 'Noticing unhelpful thoughts and looking at them from a more balanced angle.' },
  { id: 'nhs-sleep', org: 'NHS', title: 'How to get to sleep', url: 'https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/',
    note: 'A calm wind-down routine and relaxation before bed.' },
  { id: 'nhs-wellbeing', org: 'NHS', title: '5 steps to mental wellbeing', url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/',
    note: 'Connecting with others, being active, learning, giving and paying attention to the present.' },
  { id: 'nimh-care', org: 'National Institute of Mental Health (NIMH)', title: 'Caring for your mental health', url: 'https://www.nimh.nih.gov/health/topics/caring-for-your-mental-health',
    note: 'Everyday self-care, including relaxing activities, gratitude and staying connected.' },
  { id: 'urmc-journal', org: 'University of Rochester Medical Center', title: 'Journaling for emotional wellness',
    url: 'https://www.urmc.rochester.edu/encyclopedia/content?ContentTypeID=1&ContentID=4552',
    note: 'Writing down thoughts and feelings to understand them more clearly.' },
] as const satisfies readonly Source[];

export type SourceId = (typeof SOURCES)[number]['id'];

export const sourceOf = (id: SourceId): Source => SOURCES.find(s => s.id === id)!;
