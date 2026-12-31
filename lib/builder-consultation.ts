export type BuilderIconKey =
  | 'filter'
  | 'users'
  | 'trending_up'
  | 'building'
  | 'target'
  | 'megaphone'
  | 'user_check'
  | 'star'
  | 'file_text'
  | 'message_square'
  | 'compass';

export interface BuilderChallengeCard {
  icon: BuilderIconKey;
  title: string;
  subtitle: string;
  description: string;
}

export interface BuilderHelpPillar {
  icon: BuilderIconKey;
  title: string;
  description: string;
}

export interface BuilderStatItem {
  icon: BuilderIconKey;
  value: string;
  label: string;
}

export interface BuilderProcessStep {
  icon: BuilderIconKey;
  title: string;
  description: string;
}

export interface BuilderConsultationContent {
  hero: {
    eyebrowText: string;
    titleLine1: string;
    titleLine2: string;
    titleLine3: string;
    description: string;
    primaryCtaText: string;
    phoneDisplay: string;
    phoneHref: string;
    whatsappNumber: string;
    heroImage: string;
    heroImageAlt: string;
  };
  challenges: {
    visible: boolean;
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    subtitleLine1: string;
    subtitleLine2: string;
    backgroundImage: string;
    cards: BuilderChallengeCard[];
    bottomHighlightBold: string;
    bottomHighlightText: string;
    bottomCtaText: string;
  };
  help: {
    visible: boolean;
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    pillars: BuilderHelpPillar[];
  };
  about: {
    visible: boolean;
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    image: string;
    imageAlt: string;
    paragraph1: string;
    paragraph2: string;
    stats: BuilderStatItem[];
  };
  howItWorks: {
    visible: boolean;
    eyebrow: string;
    heading: string;
    steps: BuilderProcessStep[];
  };
  form: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    submitButtonText: string;
    confidentialityText: string;
    successTitle: string;
    successMessage: string;
    redirectToWhatsapp: boolean;
    projectStages: string[];
    mainChallenges: string[];
  };
  bottomCta: {
    visible: boolean;
    backgroundImage: string;
    eyebrow: string;
    heading: string;
    description: string;
    ctaText: string;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
  };
}

export const DEFAULT_BUILDER_CONSULTATION_CONTENT: BuilderConsultationContent = {
  hero: {
    eyebrowText: 'REAL ESTATE CONSULTANT | EDUCATOR | AHMEDABAD & GANDHINAGAR',
    titleLine1: 'Builder Bhai,',
    titleLine2: 'Let’s Build More Than Buildings.',
    titleLine3: 'Let’s Build a Stronger Real Estate Business.',
    description:
      'Get expert guidance on project positioning, marketing strategy, lead generation, site visits, and sales conversion.',
    primaryCtaText: 'BOOK A CONSULTATION',
    phoneDisplay: '+91 97270 27052',
    phoneHref: '+919727027052',
    whatsappNumber: '919376996179',
    heroImage: '/images/sudhir-hero-final.jpg',
    heroImageAlt: 'Sudhir Prajapati - Veer Real Estate - Builder Bhai',
  },
  challenges: {
    visible: true,
    eyebrow: 'THE REAL CHALLENGES',
    headingLine1: 'Your Project Is Ready,',
    headingLine2: 'Is Your Sales Strategy?',
    subtitleLine1: 'Many builders and developers face similar challenges.',
    subtitleLine2: 'Do any of these sound familiar?',
    backgroundImage: '/images/builder-challenge-skyline.jpg',
    cards: [
      {
        icon: 'filter',
        title: 'Quality Leads',
        subtitle: 'but Fewer Site Visits',
        description: 'Leads are coming, but not converting into site visits.',
      },
      {
        icon: 'users',
        title: 'Site Visits',
        subtitle: 'but Low Conversions',
        description: 'People visit the site but bookings are not happening.',
      },
      {
        icon: 'trending_up',
        title: 'Hard to Differentiate',
        subtitle: 'the Project',
        description: 'Project looks similar to many other options in the market.',
      },
      {
        icon: 'building',
        title: 'Unsold Inventory',
        subtitle: '& Inconsistent Sales',
        description: 'Inventory is unsold and follow-ups are not consistent.',
      },
    ],
    bottomHighlightBold: 'Every project has different challenges.',
    bottomHighlightText: 'The right strategy starts by identifying yours.',
    bottomCtaText: 'Identify Your Project Challenge',
  },
  help: {
    visible: true,
    eyebrow: 'HOW I CAN HELP',
    headingLine1: 'Let’s Identify What’s',
    headingLine2: 'Holding Your Project Back.',
    pillars: [
      {
        icon: 'target',
        title: 'Project Positioning',
        description:
          'Define your target buyers, project differentiators, and market positioning.',
      },
      {
        icon: 'megaphone',
        title: 'Marketing Strategy',
        description:
          'Identify opportunities to improve campaign messaging and lead quality.',
      },
      {
        icon: 'user_check',
        title: 'Site Visits & Conversion',
        description:
          'Review the buyer journey, follow-up process, and booking barriers.',
      },
      {
        icon: 'trending_up',
        title: 'Sales Growth Planning',
        description:
          "Practical next steps based on your project's current stage and challenges.",
      },
    ],
  },
  about: {
    visible: true,
    eyebrow: 'ABOUT ME',
    headingLine1: 'Real Estate Understanding.',
    headingLine2: 'Practical Business Guidance.',
    image: '/images/sudhir-about-final.jpg',
    imageAlt: 'Sudhir Prajapati - Real Estate Consultant',
    paragraph1:
      'With 15+ years of experience in Ahmedabad & Gandhinagar real estate, I have worked with builders, developers, investors and home buyers.',
    paragraph2:
      'My focus is on providing practical guidance and helping real estate stakeholders make informed decisions.',
    stats: [
      { icon: 'star', value: '15+', label: 'Years of Experience' },
      { icon: 'users', value: '2,000+', label: 'Customers Served' },
      { icon: 'building', value: '40+', label: 'Team Members' },
    ],
  },
  howItWorks: {
    visible: true,
    eyebrow: 'HOW IT WORKS',
    heading: 'A Simple Process. A Clearer Direction.',
    steps: [
      {
        icon: 'file_text',
        title: 'Share Your Project Details',
        description: 'Tell us about your development and current challenge.',
      },
      {
        icon: 'message_square',
        title: 'Discuss Your Priorities',
        description: 'Understand the issues around positioning, marketing or sales.',
      },
      {
        icon: 'compass',
        title: 'Explore the Next Steps',
        description:
          'Discuss relevant strategies and whether consulting is the right fit.',
      },
    ],
  },
  form: {
    eyebrow: 'GET STARTED',
    heading: 'Book a Builder Consultation',
    subtitle:
      'Share a few details about your project. Our team will connect with you to discuss the next steps.',
    submitButtonText: 'REQUEST A CONSULTATION',
    confidentialityText:
      'Your details will be kept confidential and used only for consultation purposes.',
    successTitle: 'Consultation Request Sent!',
    successMessage:
      'Thank you, {name}. Your project details have been shared directly with Sudhir Prajapati and the Veer Real Estate team.',
    redirectToWhatsapp: true,
    projectStages: [
      'Planning & Permissions',
      'Under Construction (Early Phase)',
      'Mid Construction / Structure Ready',
      'Near Completion / Sample House Ready',
      'Ready for Possession',
      'Completed with Unsold Units',
    ],
    mainChallenges: [
      'Quality Leads but Fewer Site Visits',
      'Site Visits but Low Conversions',
      'Hard to Differentiate the Project',
      'Unsold Inventory & Inconsistent Sales',
      'Project Positioning & Pricing Strategy',
      'Marketing Strategy & Launch Plan',
      'Other Business Challenge',
    ],
  },
  bottomCta: {
    visible: true,
    backgroundImage: '/images/builder-bottom-skyline-clean.jpg',
    eyebrow: "LET'S BUILD TOGETHER",
    heading: 'Your Next Project Deserves a Clear Strategy.',
    description:
      'Connect with Sudhir Prajapati to discuss your project, current challenges, and potential growth opportunities.',
    ctaText: "LET'S DISCUSS YOUR PROJECT",
  },
  seo: {
    metaTitle: 'Builder Consultation | Sudhir Prajapati - Veer Real Estate',
    metaDescription:
      'Expert guidance for builders and real estate developers in Ahmedabad & Gandhinagar on project positioning, marketing strategy, lead generation, site visits, and sales conversion.',
  },
};

export function mergeBuilderConsultationContent(
  raw: any
): BuilderConsultationContent {
  const def = DEFAULT_BUILDER_CONSULTATION_CONTENT;
  if (!raw || typeof raw !== 'object') {
    return structuredCloneFallback(def);
  }

  return {
    hero: { ...def.hero, ...(raw.hero || {}) },
    challenges: {
      ...def.challenges,
      ...(raw.challenges || {}),
      cards:
        Array.isArray(raw.challenges?.cards) && raw.challenges.cards.length > 0
          ? raw.challenges.cards
          : def.challenges.cards.map((c) => ({ ...c })),
    },
    help: {
      ...def.help,
      ...(raw.help || {}),
      pillars:
        Array.isArray(raw.help?.pillars) && raw.help.pillars.length > 0
          ? raw.help.pillars
          : def.help.pillars.map((p) => ({ ...p })),
    },
    about: {
      ...def.about,
      ...(raw.about || {}),
      stats:
        Array.isArray(raw.about?.stats) && raw.about.stats.length > 0
          ? raw.about.stats
          : def.about.stats.map((s) => ({ ...s })),
    },
    howItWorks: {
      ...def.howItWorks,
      ...(raw.howItWorks || {}),
      steps:
        Array.isArray(raw.howItWorks?.steps) && raw.howItWorks.steps.length > 0
          ? raw.howItWorks.steps
          : def.howItWorks.steps.map((s) => ({ ...s })),
    },
    form: {
      ...def.form,
      ...(raw.form || {}),
      projectStages:
        Array.isArray(raw.form?.projectStages) &&
        raw.form.projectStages.length > 0
          ? raw.form.projectStages
          : [...def.form.projectStages],
      mainChallenges:
        Array.isArray(raw.form?.mainChallenges) &&
        raw.form.mainChallenges.length > 0
          ? raw.form.mainChallenges
          : [...def.form.mainChallenges],
    },
    bottomCta: { ...def.bottomCta, ...(raw.bottomCta || {}) },
    seo: { ...def.seo, ...(raw.seo || {}) },
  };
}

function structuredCloneFallback<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export const BUILDER_WHATSAPP_NUMBER = '919376996179';

export interface BuilderConsultationSubmissionPayload {
  fullName: string;
  phone: string;
  companyName: string;
  projectLocation: string;
  projectStage: string;
  mainChallenge: string;
  otherInformation?: string;
}

export function buildBuilderConsultationWhatsappMessage(
  data: BuilderConsultationSubmissionPayload
): string {
  const otherInfo = (data.otherInformation || '').trim() || 'Not provided';
  return [
    'Hello Sudhir Bhai,',
    '',
    'A new Builder Consultation Request has been received from the Veer Real Estate website.',
    '',
    'CUSTOMER DETAILS:',
    '',
    `Full Name: ${data.fullName.trim()}`,
    '',
    `WhatsApp Number: ${data.phone.trim()}`,
    '',
    `Builder / Company Name: ${data.companyName.trim()}`,
    '',
    `Project Location: ${data.projectLocation.trim()}`,
    '',
    `Project Stage: ${data.projectStage.trim()}`,
    '',
    `Main Challenge: ${data.mainChallenge.trim()}`,
    '',
    'Other Information:',
    otherInfo,
    '',
    'Source: Veer Real Estate Website – Builder Consultation Form.',
    '',
    'Please follow up with this inquiry.',
  ].join('\n');
}

export function buildBuilderConsultationWhatsappUrl(
  data: BuilderConsultationSubmissionPayload,
  configuredNumber?: string
): string {
  const digits = (configuredNumber || '').replace(/[^\d]/g, '');
  const targetNumber =
    !digits || digits === '919727027052' ? BUILDER_WHATSAPP_NUMBER : digits;
  const message = buildBuilderConsultationWhatsappMessage(data);
  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
}
