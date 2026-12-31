import { useEffect, useState, useCallback } from 'react';
import {
  Shield,
  Briefcase,
  FolderArchive,
  UserCheck,
  Sliders,
  Info,
  Bell,
} from 'lucide-react';
import type {
  AppRoute,
  CaseWorkspaceTab,
  CrimeSceneHotspot,
  EvidenceStatus,
  PlayerNote,
  PlayerSettings,
  SaveState,
} from './types/game';
import { ALL_CASES, getCaseById } from './data/casesIndex';
import {
  clearSaveState,
  exportSaveJson,
  importSaveJson,
  loadSaveState,
  persistSaveState,
} from './engine/storage';
import {
  createInitialCaseProgress,
  findMatchingBoardLink,
  isCaseUnlocked,
  isTimelineCorrect,
} from './engine/gameEngine';
import {
  ACHIEVEMENTS,
  evaluateNewAchievements,
  evaluateVerdict,
  getRankForXp,
} from './engine/scoring';
import { playCue } from './engine/audio';
import { CaseWorkspace } from './components/CaseWorkspace';
import {
  ArchiveView,
  CreditsView,
  DeskView,
  ProfileView,
  SettingsView,
  SplashView,
} from './components/Views';

export function App() {
  const [{ state: initialSave, hasExistingSave }] = useState(() => loadSaveState());
  const [saveState, setSaveState] = useState<SaveState>(initialSave);
  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(hasExistingSave);
  const [route, setRoute] = useState<AppRoute>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
    if (hash === 'desk' || hash === 'archive' || hash === 'profile' || hash === 'settings' || hash === 'credits') {
      return hash;
    }
    if (hash.startsWith('case-')) {
      return 'case';
    }
    return 'splash';
  });
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  // مزامنة إعدادات الخط وتقليل الحركة مع <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-font-scale', saveState.settings.fontScale);
    root.setAttribute('data-reduced-motion', String(saveState.settings.reducedMotion));
  }, [saveState.settings]);

  // مزامنة التوجيه مع Hash المتصفح لدعم زر الرجوع
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'desk' || hash === 'archive' || hash === 'profile' || hash === 'settings' || hash === 'credits') {
        setRoute(hash);
      } else if (hash.startsWith('case-') && getCaseById(hash)) {
        setSaveState((prev) => ({ ...prev, activeCaseId: hash }));
        setRoute('case');
      } else if (!hash || hash === 'splash') {
        setRoute('splash');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: AppRoute, caseId?: string) => {
    playCue('click', saveState.settings.soundEnabled);
    if (nextRoute === 'case' && caseId) {
      window.location.hash = caseId;
    } else {
      window.location.hash = nextRoute === 'splash' ? '' : nextRoute;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // دالة حفظ موحدة تفحص الإنجازات الجديدة وتخزن تلقائيًا
  const commitSave = useCallback(
    (updater: (prev: SaveState) => SaveState, activeCaseIdForAch?: string) => {
      setSaveState((prev) => {
        let next = updater(prev);
        if (activeCaseIdForAch) {
          const cDef = getCaseById(activeCaseIdForAch);
          const cProg = next.caseProgress[activeCaseIdForAch];
          if (cDef && cProg) {
            const { newIds, bonusXp } = evaluateNewAchievements(next, cDef, cProg);
            if (newIds.length > 0) {
              next = {
                ...next,
                xp: next.xp + bonusXp,
                unlockedAchievements: [...next.unlockedAchievements, ...newIds],
              };
              const firstTitle = ACHIEVEMENTS.find((a) => a.id === newIds[0])?.title ?? '';
              notify(`تم فتح شارة جديدة: «${firstTitle}» (+${bonusXp} XP)`);
            }
          }
        }
        persistSaveState(next);
        setHasSavedProgress(true);
        return next;
      });
    },
    [notify],
  );

  const openCase = (caseId: string) => {
    const cDef = getCaseById(caseId);
    if (!cDef) return;
    const access = isCaseUnlocked(cDef, saveState, ALL_CASES);
    if (!access.unlocked) {
      notify(access.reason ?? 'هذا الملف مقفل حاليًا.');
      return;
    }

    commitSave((prev) => {
      const existing = prev.caseProgress[caseId];
      return {
        ...prev,
        activeCaseId: caseId,
        caseProgress: {
          ...prev.caseProgress,
          [caseId]: existing ?? createInitialCaseProgress(cDef),
        },
      };
    });
    navigate('case', caseId);
  };

  const activeCaseDef = getCaseById(saveState.activeCaseId) ?? ALL_CASES[0];
  const activeProgress =
    saveState.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);

  // إجراءات داخل القضية
  const handleChangeTab = (tab: CaseWorkspaceTab) => {
    playCue('click', saveState.settings.soundEnabled);
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      return {
        ...prev,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: { ...prog, lastTab: tab },
        },
      };
    });
  };

  const handleInspectHotspot = (hotspot: CrimeSceneHotspot) => {
    const isNewHotspot = !activeProgress.inspectedHotspotIds.includes(hotspot.id);
    const evId = hotspot.evidenceId;
    const isNewEvidence = Boolean(evId && !activeProgress.discoveredEvidenceIds.includes(evId));

    playCue(isNewEvidence ? 'clue' : 'click', saveState.settings.soundEnabled);

    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      const nextHotspots = isNewHotspot
        ? [...prog.inspectedHotspotIds, hotspot.id]
        : prog.inspectedHotspotIds;
      const nextEvidence =
        evId && !prog.discoveredEvidenceIds.includes(evId)
          ? [...prog.discoveredEvidenceIds, evId]
          : prog.discoveredEvidenceIds;

      const xpGain = (isNewHotspot ? 5 : 0) + (isNewEvidence ? 15 : 0);

      return {
        ...prev,
        xp: prev.xp + xpGain,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            inspectedHotspotIds: nextHotspots,
            discoveredEvidenceIds: nextEvidence,
          },
        },
      };
    }, activeCaseDef.id);

    if (isNewEvidence && evId) {
      const ev = activeCaseDef.evidence.find((e) => e.id === evId);
      if (ev) notify(`دليل جديد مُضاف للغرفة: ${ev.code} — ${ev.name}`);
    }
  };

  const handleInspectEvidence = (evidenceId: string) => {
    if (activeProgress.inspectedEvidenceIds.includes(evidenceId)) return;
    playCue('click', saveState.settings.soundEnabled);
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      if (prog.inspectedEvidenceIds.includes(evidenceId)) return prev;
      return {
        ...prev,
        xp: prev.xp + 5,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            inspectedEvidenceIds: [...prog.inspectedEvidenceIds, evidenceId],
          },
        },
      };
    }, activeCaseDef.id);
  };

  const handleSetEvidenceStatus = (evidenceId: string, status: EvidenceStatus) => {
    playCue('click', saveState.settings.soundEnabled);
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      return {
        ...prev,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            evidenceCustomStatus: {
              ...prog.evidenceCustomStatus,
              [evidenceId]: status,
            },
          },
        },
      };
    });
  };

  const handleAttemptLink = (entityA: string, entityB: string) => {
    const match = findMatchingBoardLink(activeCaseDef, entityA, entityB);
    if (!match) {
      playCue('error', saveState.settings.soundEnabled);
      return {
        matched: false,
        message:
          'لا توجد علاقة منطقية مثبتة بين هذين العنصرين وحدهما. افحص تفاصيل التوقيت أو المختبر أو جرّب ربط الدليل بالشخصية المعنية مباشرة.',
      };
    }

    const alreadyKnown = activeProgress.discoveredLinkIds.includes(match.id);
    if (alreadyKnown) {
      return {
        matched: true,
        alreadyKnown: true,
        message: `هذه العلاقة موثقة مسبقًا: ${match.explanation}`,
      };
    }

    playCue('link', saveState.settings.soundEnabled);
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      if (prog.discoveredLinkIds.includes(match.id)) return prev;
      return {
        ...prev,
        xp: prev.xp + 25,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            discoveredLinkIds: [...prog.discoveredLinkIds, match.id],
          },
        },
      };
    }, activeCaseDef.id);

    return {
      matched: true,
      alreadyKnown: false,
      message: `تم إثبات العلاقة: ${match.explanation}`,
    };
  };

  const handleUpdateTimeline = (newOrder: string[]) => {
    playCue('click', saveState.settings.soundEnabled);
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      return {
        ...prev,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            timelineOrder: newOrder,
          },
        },
      };
    });
  };

  const handleVerifyTimeline = () => {
    const ok = isTimelineCorrect(activeCaseDef, activeProgress.timelineOrder);
    if (!ok) {
      playCue('error', saveState.settings.soundEnabled);
      return {
        correct: false,
        message:
          'الترتيب الزمني لا يزال غير دقيق؛ راجع التوقيتات المذكورة في مسرح الجريمة والأدلة.',
      };
    }
    playCue('link', saveState.settings.soundEnabled);
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      return {
        ...prev,
        xp: prev.xp + (prog.timelineVerified ? 0 : 30),
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            timelineVerified: true,
          },
        },
      };
    }, activeCaseDef.id);
    return {
      correct: true,
      message: 'تم اعتماد الخط الزمني بنجاح وكُشفت التناقضات المخفية داخل تسلسل الأحداث!',
    };
  };

  const handleVisitInterrogationNode = (suspectId: string, nodeId: string) => {
    const tree = activeCaseDef.interrogations.find((t) => t.suspectId === suspectId);
    const node = tree?.nodes[nodeId];
    if (!node) return;

    const visitKey = `${suspectId}:${nodeId}`;
    const isNewNode = !activeProgress.interrogatedNodeIds.includes(visitKey);
    const unlockedEvId = node.unlocksEvidenceId;
    const isNewEv = Boolean(
      unlockedEvId && !activeProgress.discoveredEvidenceIds.includes(unlockedEvId),
    );

    playCue(isNewEv || node.revealsFact ? 'clue' : 'click', saveState.settings.soundEnabled);

    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      const nextNodes = isNewNode
        ? [...prog.interrogatedNodeIds, visitKey]
        : prog.interrogatedNodeIds;
      const nextFacts =
        node.revealsFact && !prog.revealedFacts.includes(node.revealsFact)
          ? [...prog.revealedFacts, node.revealsFact]
          : prog.revealedFacts;
      const nextEv =
        unlockedEvId && !prog.discoveredEvidenceIds.includes(unlockedEvId)
          ? [...prog.discoveredEvidenceIds, unlockedEvId]
          : prog.discoveredEvidenceIds;

      return {
        ...prev,
        xp: prev.xp + (isNewEv ? 20 : 0) + (node.revealsFact && isNewNode ? 15 : 0),
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            interrogatedNodeIds: nextNodes,
            revealedFacts: nextFacts,
            discoveredEvidenceIds: nextEv,
          },
        },
      };
    }, activeCaseDef.id);

    if (isNewEv && unlockedEvId) {
      const ev = activeCaseDef.evidence.find((e) => e.id === unlockedEvId);
      if (ev) notify(`دليل انتُزع من الاستجواب: ${ev.code} — ${ev.name}`);
    }
  };

  const handleSolveLab = () => {
    playCue('link', saveState.settings.soundEnabled);
    const unlockedEvId = activeCaseDef.labPuzzle.unlocksEvidenceId;
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      const nextEv =
        unlockedEvId && !prog.discoveredEvidenceIds.includes(unlockedEvId)
          ? [...prog.discoveredEvidenceIds, unlockedEvId]
          : prog.discoveredEvidenceIds;
      return {
        ...prev,
        xp: prev.xp + (prog.labSolved ? 0 : 35),
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            labSolved: true,
            discoveredEvidenceIds: nextEv,
          },
        },
      };
    }, activeCaseDef.id);
    notify('تم اعتماد الفحص المخبري وتحديث الأدلة!');
  };

  const handleAddNote = (
    cat: PlayerNote['category'],
    text: string,
    linkedEvidenceId?: string,
  ) => {
    playCue('click', saveState.settings.soundEnabled);
    const newNote: PlayerNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      caseId: activeCaseDef.id,
      category: cat,
      text,
      linkedEvidenceId,
      createdAt: new Date().toISOString(),
    };
    commitSave((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
  };

  const handleUpdateNote = (id: string, text: string, category: PlayerNote['category']) => {
    commitSave((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, text, category } : n)),
    }));
  };

  const handleDeleteNote = (id: string) => {
    commitSave((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleRevealHint = (level: 1 | 2 | 3) => {
    if (saveState.settings.challengeMode) return;
    playCue('click', saveState.settings.soundEnabled);
    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      if (prog.revealedHintLevels.includes(level)) return prev;
      return {
        ...prev,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            hintsUsedCount: prog.hintsUsedCount + 1,
            revealedHintLevels: [...prog.revealedHintLevels, level],
          },
        },
      };
    });
  };

  const handleSubmitVerdict = (submission: {
    suspectId: string;
    motiveId: string;
    mechanismId: string;
    evidenceIds: string[];
  }) => {
    const result = evaluateVerdict(activeCaseDef, activeProgress, submission);
    playCue(result.outcome === 'wrong' ? 'error' : 'stamp', saveState.settings.soundEnabled);

    commitSave((prev) => {
      const prog = prev.caseProgress[activeCaseDef.id] ?? createInitialCaseProgress(activeCaseDef);
      const isCompletion = result.outcome === 'full' || result.outcome === 'partial' || result.outcome === 'secret';
      const prevWasCompleted = prog.completed;
      const xpReward =
        !prevWasCompleted && isCompletion
          ? result.outcome === 'secret'
            ? 160
            : result.outcome === 'full'
              ? 100
              : 50
          : 0;

      const rewardThread =
        activeCaseDef.secretThreadReward &&
        (result.outcome === 'full' || result.outcome === 'secret')
          ? activeCaseDef.secretThreadReward.code
          : null;

      const nextThreads =
        rewardThread && !prev.discoveredSecretThreads.includes(rewardThread)
          ? [...prev.discoveredSecretThreads, rewardThread]
          : prev.discoveredSecretThreads;

      return {
        ...prev,
        xp: prev.xp + xpReward,
        discoveredSecretThreads: nextThreads,
        caseProgress: {
          ...prev.caseProgress,
          [activeCaseDef.id]: {
            ...prog,
            completed: prevWasCompleted || isCompletion,
            bestOutcome:
              prog.bestOutcome === 'secret'
                ? 'secret'
                : prog.bestOutcome === 'full' && result.outcome !== 'secret'
                  ? 'full'
                  : result.outcome,
            bestScore: Math.max(prog.bestScore, result.score),
            verdictSubmission: {
              ...submission,
              outcome: result.outcome,
              score: result.score,
              submittedAt: new Date().toISOString(),
            },
          },
        },
      };
    }, activeCaseDef.id);
  };

  const handleRestartCase = () => {
    playCue('click', saveState.settings.soundEnabled);
    commitSave((prev) => ({
      ...prev,
      caseProgress: {
        ...prev.caseProgress,
        [activeCaseDef.id]: createInitialCaseProgress(activeCaseDef),
      },
    }));
    notify(`أُعيد تهيئة ملف «${activeCaseDef.title}» من نقطة البداية.`);
  };

  const handleUpdateSettings = (partial: Partial<PlayerSettings>) => {
    commitSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  };

  const handleExportSave = () => {
    const json = exportSaveJson(saveState);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `case-zero-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('تم تصدير النسخة الاحتياطية بنجاح.');
  };

  const handleImportSave = (jsonText: string) => {
    const res = importSaveJson(jsonText);
    if (res.ok) {
      setSaveState(res.state);
      setHasSavedProgress(true);
      notify('تمت استعادة التقدم من النسخة الاحتياطية.');
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const handleResetAll = () => {
    const fresh = clearSaveState();
    setSaveState(fresh);
    setHasSavedProgress(false);
    navigate('splash');
    notify('تم مسح التقدم وإعادة ضبط السجل بالكامل.');
  };

  // القضية التالية المتاحة بعد القضية النشطة
  const currentIdx = ALL_CASES.findIndex((c) => c.id === activeCaseDef.id);
  const nextCaseCandidate = currentIdx >= 0 && currentIdx + 1 < ALL_CASES.length ? ALL_CASES[currentIdx + 1] : undefined;
  const nextCaseUnlocked = Boolean(
    nextCaseCandidate && isCaseUnlocked(nextCaseCandidate, saveState, ALL_CASES).unlocked,
  );

  const rank = getRankForXp(saveState.xp);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        انتقل إلى المحتوى الرئيسي
      </a>

      {/* شريط التنقل العلوي */}
      {route !== 'splash' && (
        <header className="sticky top-0 z-40 border-b border-[#243450] bg-[#070B12]/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <button
              type="button"
              onClick={() => navigate('desk')}
              className="flex items-center gap-2.5 text-right"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded border border-[#C9A45C]/60 bg-[#131D30] text-[#C9A45C]">
                <Shield className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span translate="no" className="block text-sm font-black tracking-wider text-[#EDF1F7]">
                  CASE ZERO
                </span>
                <span className="block text-[11px] font-semibold text-[#C9A45C]">
                  القضية صفر • {rank.title}
                </span>
              </span>
            </button>

            <nav aria-label="التنقل الرئيسي" className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'desk' as const, label: 'المكتب', icon: Briefcase },
                { id: 'archive' as const, label: 'الأرشيف', icon: FolderArchive },
                { id: 'profile' as const, label: 'الملف الشخصي', icon: UserCheck },
                { id: 'settings' as const, label: 'الإعدادات', icon: Sliders },
                { id: 'credits' as const, label: 'عن اللعبة', icon: Info },
              ].map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#C9A45C] text-[#070B12]'
                        : 'text-[#B6C3D6] hover:bg-[#131D30] hover:text-[#EDF1F7]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </header>
      )}

      {/* إشعارات الحالة الحية */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-50 flex max-w-sm items-center gap-2.5 rounded-md border border-[#C9A45C] bg-[#131D30] px-4 py-3 text-xs font-bold text-[#EDF1F7] shadow-2xl"
        >
          <Bell className="h-4 w-4 shrink-0 text-[#C9A45C]" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {/* المحتوى الرئيسي */}
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {route === 'splash' && (
          <SplashView
            hasSavedProgress={hasSavedProgress}
            onStartNewOrDesk={() => navigate('desk')}
            onContinueActive={() => openCase(saveState.activeCaseId)}
            onOpenCredits={() => navigate('credits')}
          />
        )}

        {route === 'desk' && (
          <DeskView
            state={saveState}
            allCases={ALL_CASES}
            onOpenCase={openCase}
            onGoToArchive={() => navigate('archive')}
            onGoToProfile={() => navigate('profile')}
          />
        )}

        {route === 'archive' && (
          <ArchiveView state={saveState} allCases={ALL_CASES} onOpenCase={openCase} />
        )}

        {route === 'case' && (
          <CaseWorkspace
            caseDef={activeCaseDef}
            progress={activeProgress}
            notes={saveState.notes.filter((n) => n.caseId === activeCaseDef.id)}
            settings={saveState.settings}
            hasNextCaseUnlocked={nextCaseUnlocked}
            onChangeTab={handleChangeTab}
            onInspectHotspot={handleInspectHotspot}
            onInspectEvidence={handleInspectEvidence}
            onSetEvidenceStatus={handleSetEvidenceStatus}
            onAttemptLink={handleAttemptLink}
            onUpdateTimeline={handleUpdateTimeline}
            onVerifyTimeline={handleVerifyTimeline}
            onVisitInterrogationNode={handleVisitInterrogationNode}
            onSolveLab={handleSolveLab}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onRevealHint={handleRevealHint}
            onSubmitVerdict={handleSubmitVerdict}
            onRestartCase={handleRestartCase}
            onBackToDesk={() => navigate('desk')}
            onGoToNextCase={nextCaseCandidate ? () => openCase(nextCaseCandidate.id) : undefined}
          />
        )}

        {route === 'profile' && (
          <ProfileView
            state={saveState}
            onUpdateDetectiveName={(name) =>
              commitSave((prev) => ({ ...prev, detectiveName: name }))
            }
          />
        )}

        {route === 'settings' && (
          <SettingsView
            settings={saveState.settings}
            onUpdateSettings={handleUpdateSettings}
            onExportSave={handleExportSave}
            onImportSave={handleImportSave}
            onResetAll={handleResetAll}
          />
        )}

        {route === 'credits' && <CreditsView onBackToDesk={() => navigate('desk')} />}
      </main>

      {/* تذييل أنيق باسم المطور وحساب Telegram */}
      {route !== 'splash' && (
        <footer className="border-t border-[#1D2B42] bg-[#070B12] py-4 text-center text-xs text-[#8FA0BA]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4">
            <span>
              <strong translate="no" className="text-[#C9A45C]">
                CASE ZERO
              </strong>{' '}
              | القضية صفر — حقّق • حلّل • اكشف الحقيقة
            </span>
            <span>
              تطوير:{' '}
              <strong className="text-[#EDF1F7]">محمد يحيى أبو جريدة</strong> •{' '}
              <a
                href="https://t.me/ITV_K"
                target="_blank"
                rel="noopener noreferrer"
                translate="no"
                className="code-token font-semibold text-[#C9A45C] hover:underline"
              >
                @ITV_K
              </a>
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
