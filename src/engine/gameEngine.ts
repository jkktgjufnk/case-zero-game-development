import type { CaseDefinition, CaseProgress, SaveState, ValidBoardLink } from '../types/game';

export function createInitialCaseProgress(caseDef: CaseDefinition): CaseProgress {
  // تهيئة الخط الزمني بترتيب مبعثر متعمد حتى يرتّبه المحقق بنفسه
  const ids = caseDef.timelineEvents.map((e) => e.id);
  const scrambled = [...ids];
  if (scrambled.length >= 2) {
    // تدوير بسيط حتمي يضمن عدم تطابق الترتيب الابتدائي مع الترتيب الصحيح
    const first = scrambled.shift()!;
    scrambled.push(first);
    if (scrambled.length >= 4) {
      const temp = scrambled[1];
      scrambled[1] = scrambled[scrambled.length - 2];
      scrambled[scrambled.length - 2] = temp;
    }
  }

  return {
    caseId: caseDef.id,
    started: true,
    completed: false,
    bestScore: 0,
    inspectedHotspotIds: [],
    discoveredEvidenceIds: [],
    inspectedEvidenceIds: [],
    evidenceCustomStatus: {},
    interrogatedNodeIds: [],
    revealedFacts: [],
    discoveredLinkIds: [],
    timelineOrder: scrambled,
    timelineVerified: false,
    labSolved: false,
    hintsUsedCount: 0,
    revealedHintLevels: [],
    lastTab: 'brief',
  };
}

export function isCaseUnlocked(
  caseDef: CaseDefinition,
  state: SaveState,
  allCases: CaseDefinition[],
): { unlocked: boolean; reason?: string } {
  if (caseDef.id === 'case-01') {
    return { unlocked: true };
  }

  if (caseDef.isSecretZero) {
    const mainCases = allCases.filter((c) => !c.isSecretZero);
    const completedMainCount = mainCases.filter((c) => state.caseProgress[c.id]?.completed).length;
    const threadsCount = state.discoveredSecretThreads.length;
    const unlocked = completedMainCount >= mainCases.length && threadsCount >= 4;
    if (!unlocked) {
      return {
        unlocked: false,
        reason: `تُفتح بعد إكمال القضايا التسع الرئيسية (${completedMainCount}/${mainCases.length}) وجمع 4 خيوط سرية مشتركة على الأقل (${threadsCount}/4).`,
      };
    }
    return { unlocked: true };
  }

  if (caseDef.unlockAfterCaseId) {
    const prevDone = Boolean(state.caseProgress[caseDef.unlockAfterCaseId]?.completed);
    if (!prevDone) {
      const prevTitle = allCases.find((c) => c.id === caseDef.unlockAfterCaseId)?.title ?? 'القضية السابقة';
      return {
        unlocked: false,
        reason: `تُفتح تلقائيًا بعد إغلاق قضية «${prevTitle}».`,
      };
    }
  }

  return { unlocked: true };
}

export function findMatchingBoardLink(
  caseDef: CaseDefinition,
  entityA: string,
  entityB: string,
): ValidBoardLink | undefined {
  if (entityA === entityB) return undefined;
  return caseDef.validLinks.find(
    (link) =>
      (link.fromId === entityA && link.toId === entityB) ||
      (link.fromId === entityB && link.toId === entityA),
  );
}

export function isTimelineCorrect(caseDef: CaseDefinition, order: string[]): boolean {
  if (order.length !== caseDef.timelineEvents.length) return false;
  const expected = [...caseDef.timelineEvents]
    .sort((a, b) => a.correctOrder - b.correctOrder)
    .map((e) => e.id);
  return order.every((id, idx) => id === expected[idx]);
}

export function getCompletedCasesCount(state: SaveState): number {
  return Object.values(state.caseProgress).filter((p) => p.completed).length;
}

export function getTotalDiscoveredEvidenceCount(state: SaveState): number {
  return Object.values(state.caseProgress).reduce(
    (sum, p) => sum + p.discoveredEvidenceIds.length,
    0,
  );
}

export function getTotalHintsUsed(state: SaveState): number {
  return Object.values(state.caseProgress).reduce(
    (sum, p) => sum + p.hintsUsedCount,
    0,
  );
}
