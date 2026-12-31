export type EvidenceCategory = 'مادي' | 'رقمي' | 'وثيقة' | 'شهادة' | 'أثر';

export type EvidenceStatus = 'new' | 'inspected' | 'linked' | 'contradictory' | 'inconclusive';

export interface EvidenceItem {
  id: string;
  code: string; // e.g., EV-101
  name: string;
  category: EvidenceCategory;
  source: string;
  discoveredAtText: string;
  summary: string;
  detailedText: string;
  inspectionNote?: string;
  requiresLab?: boolean;
  isRedHerring?: boolean;
  redHerringExplanation?: string;
  isCrossCaseThread?: boolean;
  threadLabel?: string;
}

export interface CrimeSceneHotspot {
  id: string;
  label: string;
  xPercent: number; // 0-100
  yPercent: number; // 0-100
  description: string;
  evidenceId?: string; // unlocks this evidence on inspect
  secondaryNote?: string;
  sceneRoom?: string; // for multi-room cases like Case 03 / 05 / 09
}

export interface CrimeSceneConfig {
  title: string;
  subtitle: string;
  atmosphereNote: string;
  sceneType:
    | 'alley'
    | 'bank'
    | 'house'
    | 'study'
    | 'hotel'
    | 'studio'
    | 'citymap'
    | 'archive'
    | 'train'
    | 'zero';
  rooms?: { id: string; name: string }[];
  hotspots: CrimeSceneHotspot[];
}

export interface SuspectProfile {
  id: string;
  name: string;
  role: string;
  age: number;
  relation: string;
  motiveHint: string;
  avatarColor: string;
  avatarInitials: string;
  publicStatement: string;
  verifiedFacts: string[];
  unverifiedClaims: string[];
  secretTruth: string; // shown in post-case report or when fully exposed
}

export interface InterrogationChoice {
  id: string;
  label: string;
  requiredEvidenceId?: string;
  requiredLinkId?: string;
  nextNodeId: string;
}

export interface InterrogationNode {
  id: string;
  speaker: string;
  text: string;
  mood?: 'calm' | 'tense' | 'defensive' | 'broken';
  unlocksEvidenceId?: string;
  revealsFact?: string;
  choices: InterrogationChoice[];
}

export interface SuspectInterrogation {
  suspectId: string;
  openingNodeId: string;
  nodes: Record<string, InterrogationNode>;
}

export interface BoardEntity {
  id: string;
  type: 'evidence' | 'suspect' | 'event';
  label: string;
  sublabel?: string;
  refId: string; // evidenceId or suspectId or timeline eventId
}

export interface ValidBoardLink {
  id: string;
  fromId: string; // BoardEntity id
  toId: string; // BoardEntity id
  explanation: string;
  unlocksContradiction?: string;
  isKeyDeduction?: boolean;
}

export interface TimelineEvent {
  id: string;
  title: string;
  timeHint: string;
  detail: string;
  correctOrder: number; // 0-based
  contradictionNote?: string;
}

export type LabPuzzleType =
  | 'document-diff'
  | 'timeline-matrix'
  | 'transcript-decode'
  | 'sequence-audit';

export interface LabPuzzleOption {
  id: string;
  label: string;
  detail: string;
  isAnomaly?: boolean;
}

export interface ForensicLabPuzzle {
  id: string;
  title: string;
  mechanicLabel: string;
  instructions: string;
  type: LabPuzzleType;
  leftDocumentTitle?: string;
  leftLines?: string[];
  rightDocumentTitle?: string;
  rightLines?: string[];
  options: LabPuzzleOption[];
  correctOptionIds: string[];
  successExplanation: string;
  unlocksEvidenceId?: string;
  hintText: string;
}

export interface HintTier {
  level: 1 | 2 | 3;
  title: string;
  text: string;
}

export interface VerdictOption {
  id: string;
  label: string;
}

export interface CaseVerdictConfig {
  suspectOptions: VerdictOption[];
  motiveOptions: VerdictOption[];
  mechanismOptions: VerdictOption[];
  requiredEvidenceCount: number;
  correctSuspectId: string;
  correctMotiveId: string;
  correctMechanismId: string;
  keyEvidenceIds: string[];
  minDiscoveryPercentToSubmit: number;
  endings: {
    full: {
      title: string;
      badge: string;
      narrative: string;
    };
    partial: {
      title: string;
      badge: string;
      narrative: string;
    };
    wrong: {
      title: string;
      badge: string;
      narrative: string;
    };
    secretBonus?: {
      title: string;
      badge: string;
      narrative: string;
    };
  };
}

export interface CaseMeta {
  id: string;
  numberLabel: string; // e.g. "01"
  code: string; // e.g. "CZ-01"
  title: string;
  subtitle: string;
  difficulty: 'مبتدئ' | 'متوسط' | 'متقدم' | 'سري';
  estimatedMinutes: number;
  mechanicTag: string;
  coverTone: string;
  teaser: string;
  unlockAfterCaseId?: string;
  isSecretZero?: boolean;
}

export interface CaseDefinition extends CaseMeta {
  location: string;
  dateTimeText: string;
  briefing: string;
  objectives: { id: string; text: string; checkType: 'evidence' | 'link' | 'timeline' | 'lab' | 'interrogate' | 'verdict'; targetCount?: number }[];
  crimeScene: CrimeSceneConfig;
  evidence: EvidenceItem[];
  suspects: SuspectProfile[];
  interrogations: SuspectInterrogation[];
  boardEntities: BoardEntity[];
  validLinks: ValidBoardLink[];
  timelineEvents: TimelineEvent[];
  labPuzzle: ForensicLabPuzzle;
  hints: HintTier[];
  verdict: CaseVerdictConfig;
  secretThreadReward?: {
    id: string;
    code: string;
    title: string;
    note: string;
  };
}

export interface PlayerNote {
  id: string;
  caseId: string;
  category: 'ملاحظة' | 'تضارب' | 'فرضية' | 'دليل';
  text: string;
  linkedEvidenceId?: string;
  createdAt: string;
}

export interface CaseProgress {
  caseId: string;
  started: boolean;
  completed: boolean;
  bestOutcome?: 'full' | 'partial' | 'wrong' | 'secret';
  bestScore: number;
  inspectedHotspotIds: string[];
  discoveredEvidenceIds: string[];
  inspectedEvidenceIds: string[];
  evidenceCustomStatus: Record<string, EvidenceStatus>;
  interrogatedNodeIds: string[];
  revealedFacts: string[];
  discoveredLinkIds: string[];
  timelineOrder: string[];
  timelineVerified: boolean;
  labSolved: boolean;
  hintsUsedCount: number;
  revealedHintLevels: number[];
  lastTab: CaseWorkspaceTab;
  verdictSubmission?: {
    suspectId: string;
    motiveId: string;
    mechanismId: string;
    evidenceIds: string[];
    outcome: 'full' | 'partial' | 'wrong' | 'secret';
    score: number;
    submittedAt: string;
  };
}

export type CaseWorkspaceTab =
  | 'brief'
  | 'scene'
  | 'evidence'
  | 'board'
  | 'timeline'
  | 'suspects'
  | 'interrogation'
  | 'lab'
  | 'notebook'
  | 'verdict';

export type AppRoute =
  | 'splash'
  | 'desk'
  | 'archive'
  | 'case'
  | 'profile'
  | 'settings'
  | 'credits';

export interface PlayerSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  fontScale: 'normal' | 'large' | 'xlarge';
  challengeMode: boolean; // disables hints
}

export interface SaveState {
  version: number;
  detectiveName: string;
  activeCaseId: string;
  xp: number;
  unlockedAchievements: string[];
  discoveredSecretThreads: string[];
  caseProgress: Record<string, CaseProgress>;
  notes: PlayerNote[];
  settings: PlayerSettings;
  lastSavedAt: string;
}
