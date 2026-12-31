import type { CaseDefinition, CaseProgress, SaveState } from '../types/game';

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
  badgeColor: string;
}

export const RANKS: RankInfo[] = [
  { title: 'متدرب', minXp: 0, nextXp: 150, badgeColor: '#9AA8BD' },
  { title: 'مساعد محقق', minXp: 150, nextXp: 400, badgeColor: '#5390D9' },
  { title: 'محقق', minXp: 400, nextXp: 850, badgeColor: '#3FA378' },
  { title: 'محقق خبير', minXp: 850, nextXp: 1500, badgeColor: '#C9A45C' },
  { title: 'محقق أسطوري', minXp: 1500, nextXp: null, badgeColor: '#C8323B' },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'falcon-eye',
    title: 'عين الصقر',
    description: 'اكتشاف جميع نقاط التفاعل في مسرح جريمة واحد.',
    xpBonus: 40,
  },
  {
    id: 'no-clue-left',
    title: 'لا يفوتك دليل',
    description: 'جمع وفحص كافة الأدلة المتاحة في إحدى القضايا.',
    xpBonus: 50,
  },
  {
    id: 'master-interrogator',
    title: 'استجواب ناجح',
    description: 'كشف حقيقتين مخفيتين على الأقل عبر مواجهة المشتبه بهم بالأدلة.',
    xpBonus: 45,
  },
  {
    id: 'no-hints',
    title: 'بلا تلميحات',
    description: 'إنهاء قضية بنجاح كامل دون استخدام أي تلميح.',
    xpBonus: 60,
  },
  {
    id: 'timeline-architect',
    title: 'صائد التناقضات',
    description: 'ترتيب الخط الزمني بنجاح وكشف التناقض الخفي.',
    xpBonus: 45,
  },
  {
    id: 'first-closure',
    title: 'إغلاق الملف الأول',
    description: 'حل القضية الافتتاحية «الظل الغامض» بنجاح كامل.',
    xpBonus: 70,
  },
  {
    id: 'halfway-archive',
    title: 'عميد الأرشيف',
    description: 'إكمال خمس قضايا من الأرشيف الجنائي.',
    xpBonus: 120,
  },
  {
    id: 'zero-revealed',
    title: 'كاشف القضية صفر',
    description: 'كشف الحقيقة الكبرى وإغلاق «القضية صفر» السرية.',
    xpBonus: 200,
  },
];

export function getRankForXp(xp: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}

export function calculateCaseCompletionPercent(
  caseDef: CaseDefinition,
  progress?: CaseProgress,
): number {
  if (!progress || !progress.started) return 0;
  if (progress.completed && (progress.bestOutcome === 'full' || progress.bestOutcome === 'secret')) {
    return 100;
  }

  const totalHotspots = Math.max(1, caseDef.crimeScene.hotspots.length);
  const totalEvidence = Math.max(1, caseDef.evidence.length);
  const totalLinks = Math.max(1, caseDef.validLinks.length);

  const hotspotRatio = Math.min(1, progress.inspectedHotspotIds.length / totalHotspots);
  const evidenceRatio = Math.min(1, progress.discoveredEvidenceIds.length / totalEvidence);
  const linkRatio = Math.min(1, progress.discoveredLinkIds.length / totalLinks);
  const timelineBonus = progress.timelineVerified ? 1 : 0;
  const labBonus = progress.labSolved ? 1 : 0;
  const verdictBonus = progress.completed ? 1 : 0;

  const weighted =
    hotspotRatio * 20 +
    evidenceRatio * 25 +
    linkRatio * 20 +
    timelineBonus * 12 +
    labBonus * 13 +
    verdictBonus * 10;

  return Math.min(99, Math.round(weighted));
}

export function evaluateVerdict(
  caseDef: CaseDefinition,
  progress: CaseProgress,
  submission: {
    suspectId: string;
    motiveId: string;
    mechanismId: string;
    evidenceIds: string[];
  },
): {
  outcome: 'full' | 'partial' | 'wrong' | 'secret';
  score: number;
  correctSuspect: boolean;
  correctMotive: boolean;
  correctMechanism: boolean;
  matchedKeyEvidenceCount: number;
  feedbackPoints: string[];
} {
  const v = caseDef.verdict;
  const correctSuspect = submission.suspectId === v.correctSuspectId;
  const correctMotive = submission.motiveId === v.correctMotiveId;
  const correctMechanism = submission.mechanismId === v.correctMechanismId;

  const matchedKeyEvidenceCount = submission.evidenceIds.filter((id) =>
    v.keyEvidenceIds.includes(id),
  ).length;

  const requiredEvidenceMet =
    matchedKeyEvidenceCount >= Math.min(2, v.keyEvidenceIds.length);

  let score = 0;
  if (correctSuspect) score += 35;
  if (correctMotive) score += 20;
  if (correctMechanism) score += 20;
  score += Math.min(25, matchedKeyEvidenceCount * 8);
  if (progress.timelineVerified) score += 5;
  if (progress.labSolved) score += 5;
  score -= Math.min(18, progress.hintsUsedCount * 6);
  score = Math.max(0, Math.min(100, score));

  const feedbackPoints: string[] = [];
  if (correctSuspect) {
    feedbackPoints.push('✓ تحديد الفاعل/الفرضية الرئيسية جاء مطابقًا للأدلة.');
  } else {
    feedbackPoints.push('✕ الجهة التي اتهمتها لا تتطابق مع تسلسل الوقائع المثبت.');
  }

  if (correctMotive) {
    feedbackPoints.push('✓ الدافع الذي اخترته يفسر تصرفات الأطراف بدقة.');
  } else {
    feedbackPoints.push('✕ الدافع المحدد لا ينسجم مع القرائن النفسية والمادية.');
  }

  if (correctMechanism) {
    feedbackPoints.push('✓ آلية التنفيذ/تسلسل الحدث الذي اعتمدته سليم منطقيًا.');
  } else {
    feedbackPoints.push('✕ آلية التنفيذ تحتاج مراجعة دقيقة للخط الزمني وتقرير المختبر.');
  }

  if (requiredEvidenceMet) {
    feedbackPoints.push(`✓ استندت إلى ${matchedKeyEvidenceCount} من الأدلة الجوهرية الحاسمة.`);
  } else {
    feedbackPoints.push('✕ الأدلة المرفقة غير كافية لإثبات التهمة أمام جهة التحقيق.');
  }

  let outcome: 'full' | 'partial' | 'wrong' | 'secret' = 'wrong';

  if (correctSuspect && correctMotive && correctMechanism && requiredEvidenceMet) {
    // شروط النهاية السرية الإضافية في القضية صفر
    if (
      caseDef.isSecretZero &&
      v.endings.secretBonus &&
      progress.hintsUsedCount === 0 &&
      progress.timelineVerified &&
      progress.labSolved &&
      progress.discoveredEvidenceIds.length === caseDef.evidence.length
    ) {
      outcome = 'secret';
    } else {
      outcome = 'full';
    }
  } else if (correctSuspect && (correctMotive || correctMechanism || requiredEvidenceMet)) {
    outcome = 'partial';
  } else {
    outcome = 'wrong';
  }

  return {
    outcome,
    score,
    correctSuspect,
    correctMotive,
    correctMechanism,
    matchedKeyEvidenceCount,
    feedbackPoints,
  };
}

export function evaluateNewAchievements(
  state: SaveState,
  caseDef: CaseDefinition,
  progress: CaseProgress,
): { newIds: string[]; bonusXp: number } {
  const already = new Set(state.unlockedAchievements);
  const earned: string[] = [];

  if (
    !already.has('falcon-eye') &&
    progress.inspectedHotspotIds.length >= caseDef.crimeScene.hotspots.length
  ) {
    earned.push('falcon-eye');
  }

  if (
    !already.has('no-clue-left') &&
    progress.discoveredEvidenceIds.length >= caseDef.evidence.length &&
    progress.inspectedEvidenceIds.length >= caseDef.evidence.length
  ) {
    earned.push('no-clue-left');
  }

  if (!already.has('master-interrogator') && progress.revealedFacts.length >= 2) {
    earned.push('master-interrogator');
  }

  if (!already.has('timeline-architect') && progress.timelineVerified) {
    earned.push('timeline-architect');
  }

  if (
    !already.has('no-hints') &&
    progress.completed &&
    (progress.bestOutcome === 'full' || progress.bestOutcome === 'secret') &&
    progress.hintsUsedCount === 0
  ) {
    earned.push('no-hints');
  }

  if (
    !already.has('first-closure') &&
    caseDef.id === 'case-01' &&
    progress.completed &&
    progress.bestOutcome === 'full'
  ) {
    earned.push('first-closure');
  }

  const completedCount = Object.values(state.caseProgress).filter((c) => c.completed).length;
  if (!already.has('halfway-archive') && completedCount >= 5) {
    earned.push('halfway-archive');
  }

  if (
    !already.has('zero-revealed') &&
    caseDef.id === 'case-00' &&
    progress.completed &&
    (progress.bestOutcome === 'full' || progress.bestOutcome === 'secret')
  ) {
    earned.push('zero-revealed');
  }

  const bonusXp = earned.reduce((acc, id) => {
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    return acc + (def?.xpBonus ?? 0);
  }, 0);

  return { newIds: earned, bonusXp };
}
