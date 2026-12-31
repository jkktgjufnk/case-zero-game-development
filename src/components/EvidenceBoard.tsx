import React, { useState } from 'react';
import { Link2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import type { BoardEntity, ValidBoardLink } from '../types/game';

interface EvidenceBoardProps {
  entities: BoardEntity[];
  validLinks: ValidBoardLink[];
  discoveredEvidenceIds: string[];
  discoveredLinkIds: string[];
  onAttemptLink: (entityA: string, entityB: string) => {
    matched: boolean;
    alreadyKnown?: boolean;
    message: string;
    link?: ValidBoardLink;
  };
}

export const EvidenceBoard: React.FC<EvidenceBoardProps> = ({
  entities,
  validLinks,
  discoveredEvidenceIds,
  discoveredLinkIds,
  onAttemptLink,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragSourceId, setDragSourceId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'warn'; text: string } | null>(null);

  const visibleEntities = entities.filter(
    (e) => e.type !== 'evidence' || discoveredEvidenceIds.includes(e.refId),
  );

  const handlePair = (firstId: string, secondId: string) => {
    if (firstId === secondId) {
      setSelectedId(null);
      return;
    }
    const res = onAttemptLink(firstId, secondId);
    setSelectedId(null);
    setDragSourceId(null);
    if (res.matched) {
      setFeedback({
        type: res.alreadyKnown ? 'info' : 'success',
        text: res.message,
      });
    } else {
      setFeedback({
        type: 'warn',
        text: res.message,
      });
    }
  };

  const handleEntityClick = (entityId: string) => {
    if (!selectedId) {
      setSelectedId(entityId);
      setFeedback(null);
      return;
    }
    if (selectedId === entityId) {
      setSelectedId(null);
      return;
    }
    handlePair(selectedId, entityId);
  };

  const discoveredLinks = validLinks.filter((l) => discoveredLinkIds.includes(l.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#EDF1F7]">لوحة ربط الأدلة والخيوط</h3>
          <p className="text-sm text-[#A3B1C6]">
            اختر عنصرًا ثم انقر على عنصر آخر لربطهما منطقيًا (أو اسحب بطاقة وأفلتها فوق أخرى).
          </p>
        </div>
        <div className="rounded border border-[#2C3F60] bg-[#10192A] px-3 py-1.5 text-xs font-semibold text-[#C9A45C] tabular-nums">
          الروابط المثبتة: {discoveredLinks.length} / {validLinks.length}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded border p-3 text-sm ${
            feedback.type === 'success'
              ? 'border-[#3FA378]/50 bg-[#122820] text-[#9CE6C4]'
              : feedback.type === 'info'
                ? 'border-[#5390D9]/50 bg-[#132238] text-[#B7D4F6]'
                : 'border-[#DDA036]/50 bg-[#2A2010] text-[#F4D08A]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <p>{feedback.text}</p>
        </div>
      )}

      {selectedId && (
        <div className="flex items-center justify-between rounded border border-[#C9A45C]/50 bg-[#1F2733] px-3 py-2 text-xs text-[#E7C983]">
          <span>
            العنصر المحدد:{' '}
            <strong>{visibleEntities.find((e) => e.id === selectedId)?.label}</strong> — اختر
            الطرف الثاني الآن.
          </span>
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="rounded px-2 py-0.5 text-[#EDF1F7] underline hover:text-[#C9A45C]"
          >
            إلغاء التحديد
          </button>
        </div>
      )}

      {/* شبكة العناصر */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleEntities.map((entity) => {
          const isSelected = selectedId === entity.id;
          const linkCount = discoveredLinks.filter(
            (l) => l.fromId === entity.id || l.toId === entity.id,
          ).length;

          const typeLabel =
            entity.type === 'evidence'
              ? 'دليل'
              : entity.type === 'suspect'
                ? 'شخصية'
                : 'حدث';

          const badgeClasses =
            entity.type === 'evidence'
              ? 'border-[#C9A45C]/40 text-[#C9A45C]'
              : entity.type === 'suspect'
                ? 'border-[#C8323B]/50 text-[#F18D93]'
                : 'border-[#5390D9]/50 text-[#88B8F2]';

          return (
            <button
              key={entity.id}
              type="button"
              draggable
              onDragStart={() => setDragSourceId(entity.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragSourceId && dragSourceId !== entity.id) {
                  handlePair(dragSourceId, entity.id);
                }
              }}
              onClick={() => handleEntityClick(entity.id)}
              className={`flex flex-col items-start justify-between rounded-md border p-3.5 text-right transition-colors ${
                isSelected
                  ? 'border-[#C9A45C] bg-[#222F46] ring-1 ring-[#C9A45C]'
                  : 'border-[#283958] bg-[#131D30] hover:border-[#4D6896]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${badgeClasses}`}>
                  {typeLabel}
                </span>
                {linkCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3FA378] tabular-nums">
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {linkCount}
                  </span>
                )}
              </div>
              <div className="mt-2 font-bold text-[#EDF1F7]">{entity.label}</div>
              {entity.sublabel && (
                <div className="mt-0.5 text-xs text-[#9AA8BD]">{entity.sublabel}</div>
              )}
            </button>
          );
        })}
      </div>

      {visibleEntities.length < entities.length && (
        <p className="text-xs text-[#8FA0BA]">
          تظهر بطاقات الأدلة الإضافية على اللوحة تلقائيًا فور اكتشافها في مسرح الجريمة أو الاستجواب.
        </p>
      )}

      {/* خيوط الاستنتاج المثبتة */}
      <div className="space-y-2.5">
        <h4 className="text-sm font-bold text-[#C9A45C]">العلاقات المنطقية المثبتة</h4>
        {discoveredLinks.length === 0 ? (
          <div className="rounded border border-dashed border-[#2C3E5E] bg-[#0D1422] p-4 text-sm text-[#8E9EB7]">
            لم تُثبت أي علاقة بعد. ابدأ بربط دليل بشخصية أو بحدث متعارض لكشف التناقض.
          </div>
        ) : (
          <div className="space-y-2.5">
            {discoveredLinks.map((link) => {
              const a = entities.find((e) => e.id === link.fromId);
              const b = entities.find((e) => e.id === link.toId);
              return (
                <div
                  key={link.id}
                  className="dossier-paper border-r-4 border-r-[#C8323B] p-3.5"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#EDF1F7]">
                    <span className="rounded bg-[#1E2C45] px-2 py-1">{a?.label}</span>
                    <span className="text-[#C8323B]">⟷</span>
                    <span className="rounded bg-[#1E2C45] px-2 py-1">{b?.label}</span>
                    {link.isKeyDeduction && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#2B2413] px-2 py-0.5 text-[#E5C170]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        استنتاج جوهري
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-[#D5DFEC]">{link.explanation}</p>
                  {link.unlocksContradiction && (
                    <p className="mt-1.5 text-xs font-semibold text-[#F18D93]">
                      التناقض المكتشف: {link.unlocksContradiction}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
