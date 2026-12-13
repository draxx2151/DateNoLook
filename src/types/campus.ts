export interface CampusSpot {
  id: string;
  name: string;
  area: string;
  vibe: string;
  walkTime: string;
  description: string;
}

export interface CampusPromptSample {
  id: string;
  question: string;
  answer: string;
  authorAlias: string;
  year: string;
  department: string;
  audioDuration: string;
}

export interface CampusDepartment {
  id: string;
  name: string;
  shortCode: string;
  building: string;
}

export interface CampusGraduationBatch {
  id: string;
  label: string;
  cohortName: string;
}

export interface CampusInterestOption {
  id: string;
  label: string;
  categoryHint: string;
}

export interface VibeQuestionOption {
  id: string;
  label: string;
  description: string;
  traitTag: string;
}

export interface VibeQuestion {
  id: string;
  category: string;
  question: string;
  options: VibeQuestionOption[];
}

export interface CampusConfig {
  id: string;
  collegeName: string;
  shortName: string;
  monogram: string;
  emailDomain: string;
  city: string;
  cohortLabel: string;
  currentTerm: string;
  tagline: string;
  academicYears: string[];
  departments: CampusDepartment[];
  graduationBatches: CampusGraduationBatch[];
  academicStatuses: string[];
  promptTemplates: string[];
  interestOptions: CampusInterestOption[];
  minInterestsRequired: number;
  vibeQuestions: VibeQuestion[];
  revealThresholdMessages: number;
  spots: CampusSpot[];
  samplePrompts: CampusPromptSample[];
  communityValues: {
    title: string;
    description: string;
  }[];
}
