import React, { useState } from 'react';
import {
  FileText,
  Search,
  FolderOpen,
  Link2,
  Clock,
  Users,
  MessageSquare,
  FlaskConical,
  BookOpen,
  Scale,
  Lightbulb,
  RotateCcw,
  CheckCircle2,
  Circle,
  ArrowRight,
  Microscope,
} from 'lucide-react';
import type {
  CaseDefinition,
  CaseProgress,
  CaseWorkspaceTab,
  CrimeSceneHotspot,
  EvidenceStatus,
  PlayerNote,
  PlayerSettings,
} from '../types/game';
import { calculateCaseCompletionPercent } from '../engine/scoring';
import { CrimeSceneCanvas } from './CrimeSceneCanvas';
import { EvidenceBoard } from './EvidenceBoard';
import { TimelineBuilder } from './TimelineBuilder';
import { InterrogationRoom } from './InterrogationRoom';
import { ForensicLab } from './ForensicLab';
import { DetectiveNotebook } from './DetectiveNotebook';
import { VerdictPanel } from './VerdictPanel';
import { HintsModal } from './HintsModal';

interface CaseWorkspaceProps {
  caseDef: CaseDefinition;
  progress: CaseProgress;
  notes: PlayerNote[];
  settings: PlayerSettings;
  hasNextCaseUnlocked: boolean;
  onChangeTab: (tab: CaseWorkspaceTab) => void;
  onInspectHotspot: (hotspot: CrimeSceneHotspot) => void;
  onInspectEvidence: (evidenceId: string) => void;
  onSetEvidenceStatus: (evidenceId: string, status: EvidenceStatus) => void;
  onAttemptLink: (a: string, b: string) => {
    matched: boolean;
    alreadyKnown?: boolean;
    message: string;
  };
  onUpdateTimeline: (order: string[]) => void;
  onVerifyTimeline: () => { correct: boolean; message: string };
  onVisitInterrogationNode: (suspectId: string, nodeId: string) => void;
  onSolveLab: () => void;
  onAddNote: (category: PlayerNote['category'], text: string, linkedEvidenceId?: string) => void;
  onUpdateNote: (id: string, text: string, category: PlayerNote['category']) => void;
  onDeleteNote: (id: string) => void;
  onRevealHint: (level: 1 | 2 | 3) => void;
  onSubmitVerdict: (submission: {
    suspectId: string;
    motiveId: string;
    mechanismId: string;
    evidenceIds: string[];
  }) => void;
  onRestartCase: () => void;
  onBackToDesk: () => void;
  onGoToNextCase?: () => void;
}

const TABS: { id: CaseWorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'brief', label: 'ملف القضية', icon: FileText },
  { id: 'scene', label: 'مسرح الجريمة', icon: Search },
  { id: 'evidence', label: 'غرفة الأدلة', icon: FolderOpen },
  { id: 'board', label: 'لوحة الربط', icon: Link2 },
  { id: 'timeline', label: 'الخط الزمني', icon: Clock },
  { id: 'suspects', label: 'المشتبه بهم', icon: Users },
  { id: 'interrogation', label: 'الاستجواب', icon: MessageSquare },
  { id: 'lab', label: 'المختبر', icon: FlaskConical },
  { id: 'notebook', label: 'الدفتر', icon: BookOpen },
  { id: 'verdict', label: 'الحكم', icon: Scale },
];

const STATUS_META: Record<EvidenceStatus, { label: string; classes: string }> = {
  new: { label: 'جديد', classes: 'border-[#C9A45C]/50 bg-[#251E10] text-[#EAD093]' },
  inspected: { label: 'مفحوص', classes: 'border-[#5390D9]/50 bg-[#122238] text-[#9CC7FA]' },
  linked: { label: 'مرتبط', classes: 'border-[#3FA378]/50 bg-[#11281E] text-[#8DE2BC]' },
  contradictory: { label: 'متناقض', classes: 'border-[#C8323B]/50 bg-[#2C1117] text-[#F59DA2]' },
  inconclusive: { label: 'غير حاسم', classes: 'border-[#72829B]/50 bg-[#172133] text-[#B6C3D6]' },
};

export const CaseWorkspace: React.FC<CaseWorkspaceProps> = ({
  caseDef,
  progress,
  notes,
  settings,
  hasNextCaseUnlocked,
  onChangeTab,
  onInspectHotspot,
  onInspectEvidence,
  onSetEvidenceStatus,
  onAttemptLink,
  onUpdateTimeline,
  onVerifyTimeline,
  onVisitInterrogationNode,
  onSolveLab,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onRevealHint,
  onSubmitVerdict,
  onRestartCase,
  onBackToDesk,
  onGoToNextCase,
}) => {
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);

  const activeTab = progress.lastTab ?? 'brief';
  const completionPct = calculateCaseCompletionPercent(caseDef, progress);

  const discoveredEvidence = caseDef.evidence.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id),
  );

  const getComputedStatus = (evId: string): EvidenceStatus => {
    const manual = progress.evidenceCustomStatus[evId];
    if (manual) return manual;
    const isLinked = caseDef.validLinks.some(
      (l) =>
        progress.discoveredLinkIds.includes(l.id) &&
        (caseDef.boardEntities.find((b) => b.id === l.fromId)?.refId === evId ||
          caseDef.boardEntities.find((b) => b.id === l.toId)?.refId === evId),
    );
    if (isLinked) return 'linked';
    if (progress.inspectedEvidenceIds.includes(evId)) return 'inspected';
    return 'new';
  };

  const selectedEvidence =
    discoveredEvidence.find((e) => e.id === selectedEvidenceId) ?? discoveredEvidence[0] ?? null;

  const checkObjectiveDone = (obj: CaseDefinition['objectives'][number]): boolean => {
    switch (obj.checkType) {
      case 'evidence':
        return progress.discoveredEvidenceIds.length >= (obj.targetCount ?? 1);
      case 'link':
        return progress.discoveredLinkIds.length >= (obj.targetCount ?? 1);
      case 'timeline':
        return progress.timelineVerified;
      case 'lab':
        return progress.labSolved;
      case 'interrogate':
        return progress.revealedFacts.length >= (obj.targetCount ?? 1);
      case 'verdict':
        return progress.completed;
      default:
        return false;
    }
  };

  return (
    <div className="space-y-4">
      {/* رأس القضية النشطة */}
      <div className="dossier-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDesk}
              className="inline-flex items-center gap-1 rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-1.5 text-xs font-semibold text-[#A3B1C6] hover:border-[#C9A45C] hover:text-[#EDF1F7]"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>المكتب</span>
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="code-token rounded bg-[#231C11] px-2 py-0.5 text-xs font-bold text-[#C9A45C]">
                  {caseDef.code}
                </span>
                <h2 className="text-lg font-extrabold text-[#EDF1F7] sm:text-xl">
                  {caseDef.title}
                </h2>
              </div>
              <p className="text-xs text-[#9AA8BD]">{caseDef.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded border border-[#2A3B59] bg-[#0D1422] px-3 py-1.5 text-xs font-bold text-[#C9A45C] tabular-nums">
              التقدم: {completionPct}%
            </div>
            <button
              type="button"
              onClick={() => setHintsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded border border-[#C9A45C]/50 bg-[#201A10] px-3 py-1.5 text-xs font-bold text-[#EAD093] hover:bg-[#2B2314]"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>التلميحات ({progress.hintsUsedCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmRestartOpen(true)}
              className="inline-flex items-center gap-1 rounded border border-[#2C3F60] bg-[#0D1422] px-2.5 py-1.5 text-xs text-[#A3B1C6] hover:border-[#C8323B] hover:text-[#F59DA2]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إعادة القضية</span>
            </button>
          </div>
        </div>

        {/* شريط التقدم المرئي */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#0A101B]">
          <div
            className="h-full bg-[#C9A45C] transition-[width] duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        {/* تبويبات أدوات التحقيق */}
        <nav
          aria-label="أقسام التحقيق في القضية"
          className="mt-4 flex gap-1.5 overflow-x-auto pb-1"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'border-[#C9A45C] bg-[#C9A45C] text-[#070B12]'
                    : 'border-[#253552] bg-[#0D1422] text-[#B7C4D8] hover:border-[#49638E] hover:text-[#EDF1F7]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* محتوى التبويب النشط */}
      <div className="dossier-surface p-4 sm:p-6">
        {activeTab === 'brief' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#243450] pb-4">
              <div className="space-y-1">
                <span className="stamp-badge border-[#C8323B] text-[#F18D93]">
                  ملف تحقيق مفتوح
                </span>
                <h3 className="pt-2 text-xl font-bold text-[#EDF1F7]">ملخص الحادثة والسياق</h3>
                <p className="text-xs text-[#9AA8BD]">
                  المكان: {caseDef.location} • الزمان: {caseDef.dateTimeText}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onChangeTab('scene')}
                className="inline-flex items-center gap-2 rounded bg-[#C8323B] px-5 py-2.5 text-sm font-bold text-[#EDF1F7] hover:bg-[#DF414A]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>الدخول إلى مسرح الجريمة</span>
              </button>
            </div>

            <p className="max-w-[72ch] text-base leading-loose text-[#DDE5F0]">
              {caseDef.briefing}
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="dossier-paper p-4">
                <h4 className="text-sm font-bold text-[#C9A45C]">الأهداف الحالية للتحقيق</h4>
                <ul className="mt-3 space-y-2.5">
                  {caseDef.objectives.map((obj) => {
                    const done = checkObjectiveDone(obj);
                    return (
                      <li key={obj.id} className="flex items-start gap-2.5 text-sm">
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3FA378]" aria-hidden="true" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#6F809C]" aria-hidden="true" />
                        )}
                        <span className={done ? 'text-[#9CE6C4] line-through' : 'text-[#EDF1F7]'}>
                          {obj.text}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="dossier-paper p-4">
                <h4 className="text-sm font-bold text-[#C9A45C]">الأطراف المرتبطة بالملف</h4>
                <ul className="mt-3 space-y-2.5">
                  {caseDef.suspects.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded border border-[#243450] bg-[#0D1422] px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-[#070B12]"
                          style={{ backgroundColor: s.avatarColor }}
                        >
                          {s.avatarInitials}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#EDF1F7]">{s.name}</div>
                          <div className="text-xs text-[#9AA8BD]">{s.role}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeTab('interrogation')}
                        className="text-xs font-semibold text-[#88B8F2] hover:underline"
                      >
                        استجواب
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scene' && (
          <CrimeSceneCanvas
            scene={caseDef.crimeScene}
            inspectedHotspotIds={progress.inspectedHotspotIds}
            onInspectHotspot={onInspectHotspot}
          />
        )}

        {activeTab === 'evidence' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#EDF1F7]">غرفة الأدلة</h3>
                <p className="text-sm text-[#A3B1C6]">
                  افحص كل دليل بالتفصيل، وصنّفه وفق مسار استنتاجك.
                </p>
              </div>
              <span className="rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-1 text-xs font-bold text-[#C9A45C] tabular-nums">
                الأدلة المكتشفة: {discoveredEvidence.length} / {caseDef.evidence.length}
              </span>
            </div>

            {discoveredEvidence.length === 0 ? (
              <div className="rounded border border-dashed border-[#2C3E5E] bg-[#0D1422] p-6 text-center">
                <p className="text-sm text-[#9AA8BD]">
                  لم تكتشف أي دليل بعد. انتقل إلى مسرح الجريمة أو المختبر لجمع الأدلة الأولى.
                </p>
                <button
                  type="button"
                  onClick={() => onChangeTab('scene')}
                  className="mt-3 rounded bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#070B12]"
                >
                  فتح مسرح الجريمة
                </button>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-5">
                <div className="space-y-2 lg:col-span-2">
                  {discoveredEvidence.map((ev) => {
                    const st = getComputedStatus(ev.id);
                    const active = selectedEvidence?.id === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          setSelectedEvidenceId(ev.id);
                          onInspectEvidence(ev.id);
                        }}
                        className={`flex w-full flex-col items-start gap-1.5 rounded-md border p-3 text-right transition-colors ${
                          active
                            ? 'border-[#C9A45C] bg-[#1F2D46]'
                            : 'border-[#253654] bg-[#0D1422] hover:border-[#49638E]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="code-token text-xs font-bold text-[#C9A45C]">
                            {ev.code}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-bold ${STATUS_META[st].classes}`}
                          >
                            {STATUS_META[st].label}
                          </span>
                        </div>
                        <div className="font-bold text-[#EDF1F7]">{ev.name}</div>
                        <div className="text-xs text-[#9AA8BD]">
                          {ev.category} • المصدر: {ev.source}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedEvidence && (
                  <div className="dossier-paper space-y-4 p-5 lg:col-span-3">
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#2A3B59] pb-3">
                      <div>
                        <span className="code-token text-xs font-bold text-[#C9A45C]">
                          {selectedEvidence.code} • {selectedEvidence.category}
                        </span>
                        <h4 className="mt-1 text-lg font-bold text-[#EDF1F7]">
                          {selectedEvidence.name}
                        </h4>
                        <p className="text-xs text-[#9AA8BD]">
                          المصدر: {selectedEvidence.source} • توقيت الاكتشاف:{' '}
                          <span className="tabular-nums">{selectedEvidence.discoveredAtText}</span>
                        </p>
                      </div>
                      {!progress.inspectedEvidenceIds.includes(selectedEvidence.id) && (
                        <button
                          type="button"
                          onClick={() => onInspectEvidence(selectedEvidence.id)}
                          className="inline-flex items-center gap-1.5 rounded bg-[#C9A45C] px-3 py-1.5 text-xs font-bold text-[#070B12]"
                        >
                          <Microscope className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>فحص إضافي للدليل</span>
                        </button>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-[#EDF1F7]">
                      {selectedEvidence.detailedText}
                    </p>

                    {selectedEvidence.inspectionNote && (
                      <div className="rounded border border-[#C9A45C]/40 bg-[#1F1C14] p-3 text-xs text-[#EAD093]">
                        <strong>ملاحظة الفحص الجنائي:</strong> {selectedEvidence.inspectionNote}
                      </div>
                    )}

                    {selectedEvidence.isCrossCaseThread && selectedEvidence.threadLabel && (
                      <div className="rounded border border-[#C8323B]/50 bg-[#261117] p-3 text-xs font-semibold text-[#F7B6BA]">
                        {selectedEvidence.threadLabel}
                      </div>
                    )}

                    {/* تصنيف المحقق اليدوي */}
                    <div className="border-t border-[#2A3B59] pt-3">
                      <span className="mb-2 block text-xs font-bold text-[#9AA8BD]">
                        تصنيف الدليل في ملفك:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(['inspected', 'linked', 'contradictory', 'inconclusive'] as EvidenceStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => onSetEvidenceStatus(selectedEvidence.id, st)}
                              className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                                getComputedStatus(selectedEvidence.id) === st
                                  ? STATUS_META[st].classes
                                  : 'border-[#283958] bg-[#0D1422] text-[#8FA0BA] hover:text-[#EDF1F7]'
                              }`}
                            >
                              {STATUS_META[st].label}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'board' && (
          <EvidenceBoard
            entities={caseDef.boardEntities}
            validLinks={caseDef.validLinks}
            discoveredEvidenceIds={progress.discoveredEvidenceIds}
            discoveredLinkIds={progress.discoveredLinkIds}
            onAttemptLink={onAttemptLink}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineBuilder
            events={caseDef.timelineEvents}
            currentOrder={progress.timelineOrder}
            verified={progress.timelineVerified}
            onUpdateOrder={onUpdateTimeline}
            onVerifyOrder={onVerifyTimeline}
          />
        )}

        {activeTab === 'suspects' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[#EDF1F7]">ملفات الشخصيات والمشتبه بهم</h3>
              <p className="text-sm text-[#A3B1C6]">
                ميّز بين ما ثبت بالدليل القاطع وما لا يزال مجرد ادعاء غير مؤكد.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {caseDef.suspects.map((s) => (
                <div key={s.id} className="dossier-paper flex flex-col justify-between p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-[#070B12]"
                          style={{ backgroundColor: s.avatarColor }}
                        >
                          {s.avatarInitials}
                        </span>
                        <div>
                          <h4 className="text-base font-bold text-[#EDF1F7]">{s.name}</h4>
                          <p className="text-xs text-[#C9A45C]">
                            {s.role} • العمر <span className="tabular-nums">{s.age}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-[#A3B1C6]">
                      <strong>العلاقة:</strong> {s.relation}
                    </div>
                    <div className="text-xs text-[#E5C170]">
                      <strong>الدافع المحتمل:</strong> {s.motiveHint}
                    </div>

                    <div className="rounded border border-[#253654] bg-[#0D1422] p-3 text-xs leading-relaxed text-[#DDE5F0]">
                      <strong className="block text-[#9AA8BD]">الإفادة المعلنة:</strong>
                      «{s.publicStatement}»
                    </div>

                    <div>
                      <span className="text-xs font-bold text-[#3FA378]">ما ثبت بالتحقيق:</span>
                      <ul className="mt-1 space-y-1 text-xs text-[#C8D3E3]">
                        {s.verifiedFacts.map((f, idx) => (
                          <li key={idx}>✓ {f}</li>
                        ))}
                      </ul>
                    </div>

                    {s.unverifiedClaims.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-[#DDA036]">ادعاءات غير مثبتة:</span>
                        <ul className="mt-1 space-y-1 text-xs text-[#B6C3D6]">
                          {s.unverifiedClaims.map((c, idx) => (
                            <li key={idx}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {progress.completed && (
                      <div className="rounded border border-[#C8323B]/40 bg-[#251117] p-2.5 text-xs text-[#F7B6BA]">
                        <strong>الحقيقة الكاملة بعد الإغلاق:</strong> {s.secretTruth}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-2">
                    <button
                      type="button"
                      onClick={() => onChangeTab('interrogation')}
                      className="w-full rounded border border-[#2E4266] bg-[#131D30] py-2 text-xs font-bold text-[#EDF1F7] hover:border-[#C9A45C]"
                    >
                      الانتقال لاستجواب {s.name}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'interrogation' && (
          <InterrogationRoom
            suspects={caseDef.suspects}
            interrogations={caseDef.interrogations}
            discoveredEvidenceIds={progress.discoveredEvidenceIds}
            discoveredLinkIds={progress.discoveredLinkIds}
            interrogatedNodeIds={progress.interrogatedNodeIds}
            revealedFacts={progress.revealedFacts}
            onVisitNode={onVisitInterrogationNode}
          />
        )}

        {activeTab === 'lab' && (
          <ForensicLab
            puzzle={caseDef.labPuzzle}
            solved={progress.labSolved}
            challengeMode={settings.challengeMode}
            onSolve={onSolveLab}
          />
        )}

        {activeTab === 'notebook' && (
          <DetectiveNotebook
            caseDef={caseDef}
            progress={progress}
            notes={notes}
            onAddNote={onAddNote}
            onUpdateNote={onUpdateNote}
            onDeleteNote={onDeleteNote}
            onJumpToEvidence={(evId) => {
              setSelectedEvidenceId(evId);
              onChangeTab('evidence');
            }}
          />
        )}

        {activeTab === 'verdict' && (
          <VerdictPanel
            caseDef={caseDef}
            progress={progress}
            onSubmitVerdict={onSubmitVerdict}
            onGoToNextCase={onGoToNextCase}
            hasNextCaseUnlocked={hasNextCaseUnlocked}
          />
        )}
      </div>

      {/* نافذة التلميحات */}
      <HintsModal
        open={hintsOpen}
        hints={caseDef.hints}
        revealedLevels={progress.revealedHintLevels}
        challengeMode={settings.challengeMode}
        onRevealHint={onRevealHint}
        onClose={() => setHintsOpen(false)}
      />

      {/* نافذة تأكيد إعادة ضبط القضية */}
      {confirmRestartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-case-title"
        >
          <div className="dossier-surface w-full max-w-md p-5">
            <h3 id="restart-case-title" className="text-base font-bold text-[#EDF1F7]">
              تأكيد إعادة تشغيل القضية
            </h3>
            <p className="mt-2 text-sm text-[#A3B1C6]">
              هل تريد إعادة فتح قضية «{caseDef.title}» من نقطة البداية؟ ستُمسح أدلتها وروابطها الحالية، مع بقاء رتبتك وإنجازاتك والقضايا الأخرى محفوظة.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRestartOpen(false)}
                className="rounded border border-[#2C3F60] bg-[#0D1422] px-4 py-2 text-xs font-bold text-[#A3B1C6]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmRestartOpen(false);
                  onRestartCase();
                }}
                className="rounded bg-[#C8323B] px-4 py-2 text-xs font-bold text-[#EDF1F7]"
              >
                نعم، أعد القضية
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
