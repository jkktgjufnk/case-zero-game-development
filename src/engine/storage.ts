import type { SaveState } from '../types/game';

export const SAVE_STORAGE_KEY = 'case_zero_save_data';
export const CURRENT_SAVE_VERSION = 1;

export function createDefaultSaveState(): SaveState {
  return {
    version: CURRENT_SAVE_VERSION,
    detectiveName: 'المحقق المناوب',
    activeCaseId: 'case-01',
    xp: 0,
    unlockedAchievements: [],
    discoveredSecretThreads: [],
    caseProgress: {},
    notes: [],
    settings: {
      soundEnabled: false,
      reducedMotion: false,
      fontScale: 'normal',
      challengeMode: false,
    },
    lastSavedAt: new Date().toISOString(),
  };
}

export function migrateSaveState(raw: unknown): SaveState {
  const defaults = createDefaultSaveState();
  if (!raw || typeof raw !== 'object') return defaults;

  const obj = raw as Partial<SaveState>;
  return {
    version: CURRENT_SAVE_VERSION,
    detectiveName: typeof obj.detectiveName === 'string' && obj.detectiveName.trim() ? obj.detectiveName.trim().slice(0, 40) : defaults.detectiveName,
    activeCaseId: typeof obj.activeCaseId === 'string' && obj.activeCaseId ? obj.activeCaseId : defaults.activeCaseId,
    xp: typeof obj.xp === 'number' && obj.xp >= 0 ? obj.xp : 0,
    unlockedAchievements: Array.isArray(obj.unlockedAchievements) ? obj.unlockedAchievements.filter((x): x is string => typeof x === 'string') : [],
    discoveredSecretThreads: Array.isArray(obj.discoveredSecretThreads) ? obj.discoveredSecretThreads.filter((x): x is string => typeof x === 'string') : [],
    caseProgress: obj.caseProgress && typeof obj.caseProgress === 'object' ? obj.caseProgress : {},
    notes: Array.isArray(obj.notes) ? obj.notes : [],
    settings: {
      soundEnabled: Boolean(obj.settings?.soundEnabled),
      reducedMotion: Boolean(obj.settings?.reducedMotion),
      fontScale:
        obj.settings?.fontScale === 'large' || obj.settings?.fontScale === 'xlarge'
          ? obj.settings.fontScale
          : 'normal',
      challengeMode: Boolean(obj.settings?.challengeMode),
    },
    lastSavedAt: typeof obj.lastSavedAt === 'string' ? obj.lastSavedAt : defaults.lastSavedAt,
  };
}

export function loadSaveState(): { state: SaveState; hasExistingSave: boolean } {
  try {
    const rawText = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!rawText) {
      return { state: createDefaultSaveState(), hasExistingSave: false };
    }
    const parsed = JSON.parse(rawText);
    const migrated = migrateSaveState(parsed);
    const hasProgress =
      Object.values(migrated.caseProgress).some((c) => c.started) || migrated.xp > 0;
    return { state: migrated, hasExistingSave: hasProgress };
  } catch {
    return { state: createDefaultSaveState(), hasExistingSave: false };
  }
}

export function persistSaveState(state: SaveState): void {
  try {
    const payload: SaveState = {
      ...state,
      version: CURRENT_SAVE_VERSION,
      lastSavedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // في حال امتلاء التخزين أو التصفح الخاص الصارم
  }
}

export function clearSaveState(): SaveState {
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
  return createDefaultSaveState();
}

export function exportSaveJson(state: SaveState): string {
  return JSON.stringify(
    {
      app: 'CASE_ZERO',
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2,
  );
}

export function importSaveJson(jsonText: string): { ok: true; state: SaveState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText);
    const rawData = parsed?.data && parsed?.app === 'CASE_ZERO' ? parsed.data : parsed;
    if (!rawData || typeof rawData !== 'object' || !('caseProgress' in rawData)) {
      return { ok: false, error: 'صيغة الملف غير صالحة أو لا تخص لعبة CASE ZERO.' };
    }
    const migrated = migrateSaveState(rawData);
    persistSaveState(migrated);
    return { ok: true, state: migrated };
  } catch {
    return { ok: false, error: 'تعذّر قراءة ملف النسخة الاحتياطية؛ تأكد من أنه JSON سليم.' };
  }
}
