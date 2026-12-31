import React, { useState } from 'react';
import { FlaskConical, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import type { ForensicLabPuzzle } from '../types/game';

interface ForensicLabProps {
  puzzle: ForensicLabPuzzle;
  solved: boolean;
  challengeMode: boolean;
  onSolve: () => void;
}

export const ForensicLab: React.FC<ForensicLabProps> = ({
  puzzle,
  solved,
  challengeMode,
  onSolve,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(solved ? puzzle.correctOptionIds : []);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showPuzzleHint, setShowPuzzleHint] = useState(false);

  const toggleOption = (id: string) => {
    if (solved) return;
    setFeedback(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0) {
      setFeedback({ ok: false, text: 'اختر بندًا واحدًا على الأقل قبل اعتماد الفحص المخبري.' });
      return;
    }
    const expected = [...puzzle.correctOptionIds].sort();
    const chosen = [...selectedIds].sort();
    const exactMatch =
      expected.length === chosen.length && expected.every((val, i) => val === chosen[i]);

    if (exactMatch) {
      setFeedback({ ok: true, text: puzzle.successExplanation });
      onSolve();
    } else {
      setFeedback({
        ok: false,
        text: 'الفحص غير مطابق؛ راجع الفروقات والتوقيتات في المستندات بدقة وأعد الاختيار.',
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C9A45C]">
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            {puzzle.mechanicLabel}
          </span>
          <h3 className="mt-1 text-lg font-bold text-[#EDF1F7]">{puzzle.title}</h3>
          <p className="mt-1 text-sm text-[#A3B1C6]">{puzzle.instructions}</p>
        </div>
        {solved && (
          <span className="inline-flex items-center gap-1.5 rounded border border-[#3FA378]/50 bg-[#122920] px-3 py-1 text-xs font-bold text-[#7BE0B2]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            الفحص مكتمل ومعتمد
          </span>
        )}
      </div>

      {/* عرض الوثائق للمقارنة أو التفريغ عند توفرها */}
      {(puzzle.leftLines || puzzle.rightLines) && (
        <div className="grid gap-4 md:grid-cols-2">
          {puzzle.leftLines && (
            <div className="dossier-paper p-4">
              <h4 className="border-b border-[#2B3D5E] pb-2 text-xs font-bold text-[#C9A45C]">
                {puzzle.leftDocumentTitle ?? 'النسخة المرجعية'}
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[#D7E0EC]">
                {puzzle.leftLines.map((line, i) => (
                  <li key={i} className="rounded bg-[#0D1422]/80 px-2.5 py-1.5 leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {puzzle.rightLines && (
            <div className="dossier-paper p-4">
              <h4 className="border-b border-[#2B3D5E] pb-2 text-xs font-bold text-[#F18D93]">
                {puzzle.rightDocumentTitle ?? 'النسخة قيد التدقيق'}
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[#D7E0EC]">
                {puzzle.rightLines.map((line, i) => (
                  <li key={i} className="rounded bg-[#0D1422]/80 px-2.5 py-1.5 leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* خيارات اللغز */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold text-[#9AA8BD]">
          حدّد العناصر الشاذة أو الاستنتاجات المطابقة ({puzzle.correctOptionIds.length} مطلوب):
        </h4>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {puzzle.options.map((opt) => {
            const active = selectedIds.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                disabled={solved}
                onClick={() => toggleOption(opt.id)}
                className={`flex flex-col items-start rounded-md border p-3.5 text-right transition-colors ${
                  active
                    ? 'border-[#C9A45C] bg-[#212E46] text-[#EDF1F7]'
                    : 'border-[#283958] bg-[#111A2B] text-[#C8D3E3] hover:border-[#4B6694]'
                } disabled:cursor-default`}
              >
                <span className="font-bold">{opt.label}</span>
                <span className="mt-1 text-xs text-[#9AA8BD]">{opt.detail}</span>
              </button>
            );
          })}
        </div>
      </div>

      {(feedback || solved) && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded border p-3.5 text-sm ${
            solved || feedback?.ok
              ? 'border-[#3FA378]/50 bg-[#122820] text-[#9CE6C4]'
              : 'border-[#DDA036]/50 bg-[#2A2010] text-[#F4D08A]'
          }`}
        >
          {solved || feedback?.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <p>{solved ? puzzle.successExplanation : feedback?.text}</p>
        </div>
      )}

      {!solved && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!challengeMode ? (
            <button
              type="button"
              onClick={() => setShowPuzzleHint((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded border border-[#2C3F60] bg-[#10192A] px-3 py-2 text-xs font-medium text-[#A3B1C6] hover:border-[#C9A45C] hover:text-[#EDF1F7]"
            >
              <HelpCircle className="h-4 w-4 text-[#C9A45C]" aria-hidden="true" />
              <span>{showPuzzleHint ? 'إخفاء إرشاد المختبر' : 'إرشاد مخبري سريع'}</span>
            </button>
          ) : (
            <span className="text-xs text-[#8FA0BA]">وضع التحدي مفعّل — الإرشادات مغلقة.</span>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            className="rounded bg-[#C9A45C] px-5 py-2.5 text-sm font-bold text-[#070B12] hover:bg-[#DAB872]"
          >
            اعتماد نتيجة الفحص
          </button>
        </div>
      )}

      {showPuzzleHint && !solved && !challengeMode && (
        <div className="rounded border border-[#C9A45C]/40 bg-[#1B1F29] p-3 text-xs text-[#EAD093]">
          <strong>إرشاد المختبر:</strong> {puzzle.hintText}
        </div>
      )}
    </div>
  );
};
