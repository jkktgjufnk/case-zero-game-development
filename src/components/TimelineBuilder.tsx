import React, { useState } from 'react';
import { ArrowUp, ArrowDown, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import type { TimelineEvent } from '../types/game';

interface TimelineBuilderProps {
  events: TimelineEvent[];
  currentOrder: string[];
  verified: boolean;
  onUpdateOrder: (newOrder: string[]) => void;
  onVerifyOrder: () => { correct: boolean; message: string };
}

export const TimelineBuilder: React.FC<TimelineBuilderProps> = ({
  events,
  currentOrder,
  verified,
  onUpdateOrder,
  onVerifyOrder,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [checkFeedback, setCheckFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const orderedEvents = currentOrder
    .map((id) => events.find((e) => e.id === id))
    .filter((e): e is TimelineEvent => Boolean(e));

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= orderedEvents.length) return;
    const next = [...currentOrder];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setCheckFeedback(null);
    onUpdateOrder(next);
  };

  const handleDrop = (dropIndex: number) => {
    if (dragIndex === null || dragIndex === dropIndex) return;
    const next = [...currentOrder];
    const [removed] = next.splice(dragIndex, 1);
    next.splice(dropIndex, 0, removed);
    setDragIndex(null);
    setCheckFeedback(null);
    onUpdateOrder(next);
  };

  const handleVerify = () => {
    const res = onVerifyOrder();
    setCheckFeedback({ ok: res.correct, text: res.message });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#EDF1F7]">إعادة بناء الخط الزمني</h3>
          <p className="text-sm text-[#A3B1C6]">
            رتّب الأحداث من الأقدم إلى الأحدث باستخدام الأسهم أو السحب، ثم تحقق من التسلسل لكشف التناقض.
          </p>
        </div>
        {verified && (
          <span className="inline-flex items-center gap-1.5 rounded border border-[#3FA378]/50 bg-[#122920] px-3 py-1 text-xs font-bold text-[#7BE0B2]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            التسلسل الزمني معتمد
          </span>
        )}
      </div>

      {checkFeedback && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded border p-3 text-sm ${
            checkFeedback.ok
              ? 'border-[#3FA378]/50 bg-[#122820] text-[#9CE6C4]'
              : 'border-[#DDA036]/50 bg-[#2A2010] text-[#F4D08A]'
          }`}
        >
          {checkFeedback.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <p>{checkFeedback.text}</p>
        </div>
      )}

      <ol className="space-y-2.5">
        {orderedEvents.map((ev, index) => (
          <li
            key={ev.id}
            draggable={!verified}
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleDrop(index);
            }}
            className={`dossier-surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between ${
              verified ? 'border-[#3FA378]/40' : 'hover:border-[#49638E]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#C9A45C]/40 bg-[#0D1422] text-sm font-bold text-[#C9A45C] tabular-nums">
                {index + 1}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#EDF1F7]">{ev.title}</span>
                  <span className="inline-flex items-center gap-1 rounded bg-[#1B2840] px-2 py-0.5 text-xs text-[#9AA8BD] tabular-nums">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {ev.timeHint}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#C8D3E3]">{ev.detail}</p>
                {verified && ev.contradictionNote && (
                  <p className="mt-2 rounded border border-[#C8323B]/40 bg-[#261116] px-2.5 py-1.5 text-xs font-semibold text-[#F6B0B5]">
                    تناقض مكشوف: {ev.contradictionNote}
                  </p>
                )}
              </div>
            </div>

            {!verified && (
              <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => moveItem(index, -1)}
                  disabled={index === 0}
                  aria-label={`تحريك "${ev.title}" للأعلى`}
                  className="rounded border border-[#2C3E5E] bg-[#0D1422] p-2 text-[#EDF1F7] hover:border-[#C9A45C] disabled:opacity-35"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(index, 1)}
                  disabled={index === orderedEvents.length - 1}
                  aria-label={`تحريك "${ev.title}" للأسفل`}
                  className="rounded border border-[#2C3E5E] bg-[#0D1422] p-2 text-[#EDF1F7] hover:border-[#C9A45C] disabled:opacity-35"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>

      {!verified && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleVerify}
            className="rounded bg-[#C9A45C] px-5 py-2.5 text-sm font-bold text-[#070B12] hover:bg-[#DAB872]"
          >
            التحقق من تسلسل الأحداث
          </button>
        </div>
      )}
    </div>
  );
};
