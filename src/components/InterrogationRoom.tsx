import React, { useState } from 'react';
import { MessageSquare, Lock, ShieldAlert, CheckCircle2, RotateCcw } from 'lucide-react';
import type { SuspectInterrogation, SuspectProfile } from '../types/game';

interface InterrogationRoomProps {
  suspects: SuspectProfile[];
  interrogations: SuspectInterrogation[];
  discoveredEvidenceIds: string[];
  discoveredLinkIds: string[];
  interrogatedNodeIds: string[];
  revealedFacts: string[];
  onVisitNode: (suspectId: string, nodeId: string) => void;
}

export const InterrogationRoom: React.FC<InterrogationRoomProps> = ({
  suspects,
  interrogations,
  discoveredEvidenceIds,
  discoveredLinkIds,
  interrogatedNodeIds,
  revealedFacts,
  onVisitNode,
}) => {
  const [activeSuspectId, setActiveSuspectId] = useState<string>(suspects[0]?.id ?? '');
  const [currentNodeBySuspect, setCurrentNodeBySuspect] = useState<Record<string, string>>({});

  const activeSuspect = suspects.find((s) => s.id === activeSuspectId) ?? suspects[0];
  const activeTree = interrogations.find((t) => t.suspectId === activeSuspect?.id);

  if (!activeSuspect || !activeTree) return null;

  const currentNodeId = currentNodeBySuspect[activeSuspect.id] ?? activeTree.openingNodeId;
  const currentNode = activeTree.nodes[currentNodeId] ?? activeTree.nodes[activeTree.openingNodeId];

  const handleSelectSuspect = (suspectId: string) => {
    setActiveSuspectId(suspectId);
    const tree = interrogations.find((t) => t.suspectId === suspectId);
    if (tree) {
      const nodeId = currentNodeBySuspect[suspectId] ?? tree.openingNodeId;
      onVisitNode(suspectId, nodeId);
    }
  };

  const handleChoice = (nextNodeId: string) => {
    setCurrentNodeBySuspect((prev) => ({
      ...prev,
      [activeSuspect.id]: nextNodeId,
    }));
    onVisitNode(activeSuspect.id, nextNodeId);
  };

  const handleRestartBranch = () => {
    setCurrentNodeBySuspect((prev) => ({
      ...prev,
      [activeSuspect.id]: activeTree.openingNodeId,
    }));
    onVisitNode(activeSuspect.id, activeTree.openingNodeId);
  };

  const moodLabel =
    currentNode.mood === 'tense'
      ? 'متوتر'
      : currentNode.mood === 'defensive'
        ? 'دفاعي'
        : currentNode.mood === 'broken'
          ? 'مرتبك / منهار'
          : 'هادئ';

  const moodClasses =
    currentNode.mood === 'broken'
      ? 'border-[#C8323B]/60 bg-[#2C1117] text-[#F7B6BA]'
      : currentNode.mood === 'defensive'
        ? 'border-[#DDA036]/50 bg-[#2A2010] text-[#F4D08A]'
        : 'border-[#2D4266] bg-[#131E32] text-[#A3B1C6]';

  // سجل العقد التي تمت زيارتها لهذه الشخصية
  const visitedForSuspect = Object.values(activeTree.nodes).filter((n) =>
    interrogatedNodeIds.includes(`${activeSuspect.id}:${n.id}`),
  );

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-bold text-[#EDF1F7]">غرفة الاستجواب</h3>
        <p className="text-sm text-[#A3B1C6]">
          اختر أحد المشتبه بهم أو الشهود، وتابع مسار الأسئلة وواجهه بالأدلة التي جمعتها لكشف التناقضات.
        </p>
      </div>

      {/* شريط المشتبه بهم */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="اختيار الشخص المستجوب">
        {suspects.map((suspect) => {
          const isActive = suspect.id === activeSuspect.id;
          return (
            <button
              key={suspect.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectSuspect(suspect.id)}
              className={`flex items-center gap-2.5 rounded-md border px-3.5 py-2 text-sm transition-colors ${
                isActive
                  ? 'border-[#C9A45C] bg-[#1D2B44] text-[#EDF1F7]'
                  : 'border-[#263653] bg-[#10192A] text-[#A3B1C6] hover:border-[#49638E]'
              }`}
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-[#070B12]"
                style={{ backgroundColor: suspect.avatarColor }}
              >
                {suspect.avatarInitials}
              </span>
              <span className="text-right">
                <span className="block font-bold leading-tight">{suspect.name}</span>
                <span className="block text-[11px] text-[#8EA0BA]">{suspect.role}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* نافذة الحوار */}
      <div className="dossier-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#253654] pb-3">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="h-4 w-4 text-[#C9A45C]" aria-hidden="true" />
            <span className="font-bold text-[#EDF1F7]">{currentNode.speaker}</span>
            <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${moodClasses}`}>
              الحالة: {moodLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRestartBranch}
            className="inline-flex items-center gap-1 rounded border border-[#2C3F60] bg-[#0D1422] px-2.5 py-1 text-xs text-[#A3B1C6] hover:border-[#C9A45C] hover:text-[#EDF1F7]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>العودة لبداية الاستجواب</span>
          </button>
        </div>

        <div className="mt-4 rounded border border-[#253654] bg-[#0B121E] p-4">
          <p className="text-base leading-relaxed text-[#EDF1F7]">{currentNode.text}</p>

          {currentNode.revealsFact && (
            <div className="mt-3 flex items-start gap-2 rounded border border-[#3FA378]/40 bg-[#11261E] px-3 py-2 text-xs font-semibold text-[#9CE6C4]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>معلومة موثّقة في الدفتر: {currentNode.revealsFact}</span>
            </div>
          )}

          {currentNode.unlocksEvidenceId && (
            <div className="mt-2 flex items-start gap-2 rounded border border-[#C9A45C]/40 bg-[#251E10] px-3 py-2 text-xs font-semibold text-[#EAD093]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>تمت إضافة دليل جديد إلى غرفة الأدلة نتيجة هذا الاستجواب!</span>
            </div>
          )}
        </div>

        {/* خيارات التحقيق */}
        <div className="mt-4 space-y-2">
          <h4 className="text-xs font-bold text-[#9AA8BD]">مسارات الاستجواب المتاحة:</h4>
          {currentNode.choices.length === 0 ? (
            <button
              type="button"
              onClick={handleRestartBranch}
              className="rounded border border-[#C9A45C] bg-[#1E2A40] px-4 py-2 text-sm font-semibold text-[#EDF1F7] hover:bg-[#273754]"
            >
              طرح زاوية أخرى على {activeSuspect.name}
            </button>
          ) : (
            <div className="space-y-2">
              {currentNode.choices.map((choice) => {
                const missingEvidence =
                  choice.requiredEvidenceId &&
                  !discoveredEvidenceIds.includes(choice.requiredEvidenceId);
                const missingLink =
                  choice.requiredLinkId && !discoveredLinkIds.includes(choice.requiredLinkId);
                const locked = Boolean(missingEvidence || missingLink);

                if (locked) {
                  return (
                    <div
                      key={choice.id}
                      className="flex items-center justify-between gap-3 rounded border border-dashed border-[#2C3D5C] bg-[#0D1422] px-3.5 py-2.5 text-xs text-[#7D8EA8]"
                    >
                      <span className="flex items-center gap-2">
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#C9A45C]" aria-hidden="true" />
                        <span>
                          خيار مواجهة موثّق — يتطلب{' '}
                          {missingEvidence
                            ? 'اكتشاف الدليل المرتبط به أولًا من المسرح أو المختبر'
                            : 'إثبات العلاقة المرتبطة به على لوحة الربط أولًا'}
                          .
                        </span>
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleChoice(choice.nextNodeId)}
                    className="flex w-full items-center justify-between gap-3 rounded border border-[#304568] bg-[#142035] px-4 py-3 text-right text-sm font-medium text-[#EDF1F7] transition-colors hover:border-[#C9A45C] hover:bg-[#1B2B46]"
                  >
                    <span>{choice.label}</span>
                    {(choice.requiredEvidenceId || choice.requiredLinkId) && (
                      <span className="shrink-0 rounded bg-[#2B171D] px-2 py-0.5 text-[11px] font-bold text-[#F59DA2]">
                        مواجهة بدليل
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* سجل الحقائق المكتشفة في الاستجواب */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="dossier-paper p-4">
          <h4 className="text-xs font-bold text-[#C9A45C]">
            ما تم سؤاله لهذه الشخصية ({visitedForSuspect.length})
          </h4>
          {visitedForSuspect.length === 0 ? (
            <p className="mt-2 text-xs text-[#8D9DB7]">لم تبدأ استجواب هذه الشخصية بعد.</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-xs text-[#C8D3E3]">
              {visitedForSuspect.map((n) => (
                <li key={n.id} className="truncate">
                  • {n.text}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="dossier-paper p-4">
          <h4 className="text-xs font-bold text-[#3FA378]">
            الحقائق الموثقة من الاستجوابات ({revealedFacts.length})
          </h4>
          {revealedFacts.length === 0 ? (
            <p className="mt-2 text-xs text-[#8D9DB7]">لا توجد اعترافات أو حقائق مكسورة بعد.</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-xs text-[#D5DFEC]">
              {revealedFacts.map((fact, idx) => (
                <li key={idx}>✓ {fact}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
