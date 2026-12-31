import React from 'react';
import { Lightbulb, X, Lock, ShieldAlert } from 'lucide-react';
import type { HintTier } from '../types/game';

interface HintsModalProps {
  open: boolean;
  hints: HintTier[];
  revealedLevels: number[];
  challengeMode: boolean;
  onRevealHint: (level: 1 | 2 | 3) => void;
  onClose: () => void;
}

export const HintsModal: React.FC<HintsModalProps> = ({
  open,
  hints,
  revealedLevels,
  challengeMode,
  onRevealHint,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hints-modal-title"
    >
      <div className="dossier-surface max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#253654] pb-3">
          <h2 id="hints-modal-title" className="flex items-center gap-2 text-base font-bold text-[#EDF1F7]">
            <Lightbulb className="h-5 w-5 text-[#C9A45C]" aria-hidden="true" />
            مركز التلميحات المتدرجة
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التلميحات"
            className="rounded p-1.5 text-[#9AA8BD] hover:bg-[#1E2C45] hover:text-[#EDF1F7]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {challengeMode ? (
          <div className="mt-4 flex items-start gap-3 rounded border border-[#C8323B]/40 bg-[#251117] p-4 text-sm text-[#F6B6BA]">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">وضع التحدي مفعّل حاليًا</p>
              <p className="mt-1 text-xs">
                التلميحات مغلقة في وضع التحدي لاختبار مهاراتك التحقيقية دون مساعدة. يمكنك تغييره من الإعدادات.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-[#A3B1C6]">
              تتدرج التلميحات من إشارة خفيفة إلى توجيه أوضح دون إفساد متعة الاستنتاج. يؤثر عدد التلميحات المستخدمة على التقييم النهائي بنسبة محدودة.
            </p>

            {hints.map((hint) => {
              const isRevealed = revealedLevels.includes(hint.level);
              const prevRevealed = hint.level === 1 || revealedLevels.includes(hint.level - 1);

              return (
                <div
                  key={hint.level}
                  className="rounded border border-[#2B3D5E] bg-[#0D1422] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#C9A45C]">
                      المستوى {hint.level}: {hint.title}
                    </span>
                    {!isRevealed && (
                      <button
                        type="button"
                        disabled={!prevRevealed}
                        onClick={() => onRevealHint(hint.level)}
                        className="inline-flex items-center gap-1 rounded bg-[#C9A45C] px-3 py-1 text-xs font-bold text-[#070B12] hover:bg-[#DAB872] disabled:cursor-not-allowed disabled:bg-[#23314A] disabled:text-[#7E8FA8]"
                      >
                        {!prevRevealed && <Lock className="h-3 w-3" aria-hidden="true" />}
                        <span>{prevRevealed ? 'كشف التلميح' : 'اكشف السابق أولًا'}</span>
                      </button>
                    )}
                  </div>

                  {isRevealed ? (
                    <p className="mt-2 text-sm leading-relaxed text-[#EDF1F7]">{hint.text}</p>
                  ) : (
                    <p className="mt-1.5 text-xs text-[#73849E]">محتوى التلميح مخفي حتى تطلبه.</p>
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
