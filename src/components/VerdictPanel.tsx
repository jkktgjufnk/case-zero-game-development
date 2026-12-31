import React, { useState } from 'react';
import { Scale, CheckCircle2, AlertTriangle, RotateCcw, ArrowLeft, Award } from 'lucide-react';
import type { CaseDefinition, CaseProgress } from '../types/game';
import { calculateCaseCompletionPercent, evaluateVerdict } from '../engine/scoring';

interface VerdictPanelProps {
  caseDef: CaseDefinition;
  progress: CaseProgress;
  onSubmitVerdict: (submission: {
    suspectId: string;
    motiveId: string;
    mechanismId: string;
    evidenceIds: string[];
  }) => void;
  onGoToNextCase?: () => void;
  hasNextCaseUnlocked: boolean;
}

export const VerdictPanel: React.FC<VerdictPanelProps> = ({
  caseDef,
  progress,
  onSubmitVerdict,
  onGoToNextCase,
  hasNextCaseUnlocked,
}) => {
  const [suspectId, setSuspectId] = useState<string>(progress.verdictSubmission?.suspectId ?? '');
  const [motiveId, setMotiveId] = useState<string>(progress.verdictSubmission?.motiveId ?? '');
  const [mechanismId, setMechanismId] = useState<string>(progress.verdictSubmission?.mechanismId ?? '');
  const [evidenceIds, setEvidenceIds] = useState<string[]>(progress.verdictSubmission?.evidenceIds ?? []);
  const [editingAgain, setEditingAgain] = useState<boolean>(!progress.verdictSubmission);
  const [formError, setFormError] = useState<string | null>(null);

  const discoveryPercent = Math.round(
    (progress.discoveredEvidenceIds.length / Math.max(1, caseDef.evidence.length)) * 100,
  );
  const meetsMinimum = discoveryPercent >= caseDef.verdict.minDiscoveryPercentToSubmit;

  const discoveredEvidence = caseDef.evidence.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id),
  );

  const toggleEvidence = (id: string) => {
    setFormError(null);
    setEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suspectId || !motiveId || !mechanismId) {
      setFormError('يجب تحديد الفاعل/الفرضية، والدافع، وآلية التنفيذ قبل رفع التقرير النهائي.');
      return;
    }
    if (evidenceIds.length < caseDef.verdict.requiredEvidenceCount) {
      setFormError(
        `أرفق ما لا يقل عن ${caseDef.verdict.requiredEvidenceCount} أدلة داعمة لحكمك.`,
      );
      return;
    }
    setFormError(null);
    onSubmitVerdict({ suspectId, motiveId, mechanismId, evidenceIds });
    setEditingAgain(false);
  };

  const savedSubmission = progress.verdictSubmission;
  const reportEval = savedSubmission
    ? evaluateVerdict(caseDef, progress, savedSubmission)
    : null;

  const endingData =
    reportEval?.outcome === 'secret' && caseDef.verdict.endings.secretBonus
      ? caseDef.verdict.endings.secretBonus
      : reportEval?.outcome === 'full'
        ? caseDef.verdict.endings.full
        : reportEval?.outcome === 'partial'
          ? caseDef.verdict.endings.partial
          : caseDef.verdict.endings.wrong;

  if (savedSubmission && reportEval && !editingAgain) {
    const completionPct = calculateCaseCompletionPercent(caseDef, progress);
    const stampColor =
      reportEval.outcome === 'secret'
        ? 'text-[#E5C170] border-[#E5C170]'
        : reportEval.outcome === 'full'
          ? 'text-[#3FA378] border-[#3FA378]'
          : reportEval.outcome === 'partial'
            ? 'text-[#DDA036] border-[#DDA036]'
            : 'text-[#DF4B54] border-[#DF4B54]';

    return (
      <div className="space-y-6">
        <div className="dossier-surface border-t-4 border-t-[#C9A45C] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className={`stamp-badge ${stampColor}`}>{endingData.badge}</span>
              <h3 className="mt-3 text-xl font-bold text-[#EDF1F7]">{endingData.title}</h3>
            </div>
            <div className="rounded border border-[#2C3F60] bg-[#0D1422] px-4 py-2 text-center">
              <div className="text-xs text-[#9AA8BD]">التقييم النهائي</div>
              <div className="text-2xl font-extrabold text-[#C9A45C] tabular-nums">
                {reportEval.score}%
              </div>
            </div>
          </div>

          <p className="mt-4 leading-relaxed text-[#D7E0EC]">{endingData.narrative}</p>

          {caseDef.secretThreadReward &&
            (reportEval.outcome === 'full' || reportEval.outcome === 'secret') && (
              <div className="mt-4 rounded border border-[#C9A45C]/50 bg-[#231D11] p-3.5 text-sm text-[#EAD093]">
                <div className="flex items-center gap-2 font-bold">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>تم فك خيط من الأرشيف السري: {caseDef.secretThreadReward.title}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed">{caseDef.secretThreadReward.note}</p>
              </div>
            )}

          <div className="mt-5 space-y-2 border-t border-[#253654] pt-4">
            <h4 className="text-sm font-bold text-[#C9A45C]">تفاصيل التقييم المنطقي</h4>
            <ul className="space-y-1.5 text-sm text-[#D5DFEC]">
              {reportEval.feedbackPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>

          {/* إحصائيات التقرير */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded border border-[#243450] bg-[#0D1422] p-3">
              <div className="text-xs text-[#8FA0BA]">الأدلة المكتشفة</div>
              <div className="mt-1 text-lg font-bold text-[#EDF1F7] tabular-nums">
                {progress.discoveredEvidenceIds.length} / {caseDef.evidence.length}
              </div>
            </div>
            <div className="rounded border border-[#243450] bg-[#0D1422] p-3">
              <div className="text-xs text-[#8FA0BA]">الروابط المثبتة</div>
              <div className="mt-1 text-lg font-bold text-[#EDF1F7] tabular-nums">
                {progress.discoveredLinkIds.length} / {caseDef.validLinks.length}
              </div>
            </div>
            <div className="rounded border border-[#243450] bg-[#0D1422] p-3">
              <div className="text-xs text-[#8FA0BA]">التلميحات المستخدمة</div>
              <div className="mt-1 text-lg font-bold text-[#EDF1F7] tabular-nums">
                {progress.hintsUsedCount}
              </div>
            </div>
            <div className="rounded border border-[#243450] bg-[#0D1422] p-3">
              <div className="text-xs text-[#8FA0BA]">اكتمال الملف</div>
              <div className="mt-1 text-lg font-bold text-[#EDF1F7] tabular-nums">
                {completionPct}%
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setEditingAgain(true)}
              className="inline-flex items-center gap-1.5 rounded border border-[#2C3F60] bg-[#0D1422] px-4 py-2.5 text-sm font-semibold text-[#EDF1F7] hover:border-[#C9A45C]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>مراجعة الاستنتاج وإعادة المحاولة</span>
            </button>

            {hasNextCaseUnlocked && onGoToNextCase && (
              <button
                type="button"
                onClick={onGoToNextCase}
                className="inline-flex items-center gap-2 rounded bg-[#C9A45C] px-5 py-2.5 text-sm font-bold text-[#070B12] hover:bg-[#DAB872]"
              >
                <span>الانتقال إلى القضية التالية</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="flex items-center gap-2 text-lg font-bold text-[#EDF1F7]">
          <Scale className="h-5 w-5 text-[#C8323B]" aria-hidden="true" />
          إصدار الحكم وتقديم الاستنتاج النهائي
        </h3>
        <p className="text-sm text-[#A3B1C6]">
          لا يكفي تسمية الفاعل وحده؛ يجب إسناد قرارك بالدافع، وتسلسل التنفيذ، والأدلة المادية والرقمية الداعمة.
        </p>
      </div>

      {!meetsMinimum ? (
        <div className="flex items-start gap-3 rounded border border-[#DDA036]/50 bg-[#2A2010] p-4 text-sm text-[#F4D08A]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">ملف التحقيق لا يزال ناقصًا ({discoveryPercent}%)</p>
            <p className="mt-1 text-xs">
              يجب جمع {caseDef.verdict.minDiscoveryPercentToSubmit}% على الأقل من أدلة القضية عبر مسرح الجريمة والاستجواب والمختبر قبل تقديم الاتهام الرسمي.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. الفاعل أو الفرضية */}
          <fieldset className="dossier-surface p-4">
            <legend className="px-2 text-sm font-bold text-[#C9A45C]">
              1. المسؤول الرئيسي / الفرضية المثبتة
            </legend>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {caseDef.verdict.suspectOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-center gap-3 rounded border p-3 text-sm transition-colors ${
                    suspectId === opt.id
                      ? 'border-[#C9A45C] bg-[#1F2D46] text-[#EDF1F7]'
                      : 'border-[#263653] bg-[#0D1422] text-[#C8D3E3] hover:border-[#49638E]'
                  }`}
                >
                  <input
                    type="radio"
                    name="verdict-suspect"
                    value={opt.id}
                    checked={suspectId === opt.id}
                    onChange={() => setSuspectId(opt.id)}
                    className="accent-[#C9A45C]"
                  />
                  <span className="font-semibold">{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* 2. الدافع */}
          <fieldset className="dossier-surface p-4">
            <legend className="px-2 text-sm font-bold text-[#C9A45C]">
              2. الدافع الحقيقي وراء الحادثة
            </legend>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {caseDef.verdict.motiveOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-center gap-3 rounded border p-3 text-sm transition-colors ${
                    motiveId === opt.id
                      ? 'border-[#C9A45C] bg-[#1F2D46] text-[#EDF1F7]'
                      : 'border-[#263653] bg-[#0D1422] text-[#C8D3E3] hover:border-[#49638E]'
                  }`}
                >
                  <input
                    type="radio"
                    name="verdict-motive"
                    value={opt.id}
                    checked={motiveId === opt.id}
                    onChange={() => setMotiveId(opt.id)}
                    className="accent-[#C9A45C]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* 3. آلية التنفيذ وتسلسل الأحداث */}
          <fieldset className="dossier-surface p-4">
            <legend className="px-2 text-sm font-bold text-[#C9A45C]">
              3. تسلسل الحدث وآلية التنفيذ
            </legend>
            <div className="mt-2 space-y-2">
              {caseDef.verdict.mechanismOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-center gap-3 rounded border p-3 text-sm transition-colors ${
                    mechanismId === opt.id
                      ? 'border-[#C9A45C] bg-[#1F2D46] text-[#EDF1F7]'
                      : 'border-[#263653] bg-[#0D1422] text-[#C8D3E3] hover:border-[#49638E]'
                  }`}
                >
                  <input
                    type="radio"
                    name="verdict-mechanism"
                    value={opt.id}
                    checked={mechanismId === opt.id}
                    onChange={() => setMechanismId(opt.id)}
                    className="accent-[#C9A45C]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* 4. الأدلة المرفقة */}
          <fieldset className="dossier-surface p-4">
            <legend className="px-2 text-sm font-bold text-[#C9A45C]">
              4. الأدلة المستند إليها (اختر {caseDef.verdict.requiredEvidenceCount} على الأقل)
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {discoveredEvidence.map((ev) => {
                const checked = evidenceIds.includes(ev.id);
                return (
                  <label
                    key={ev.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded border p-3 text-xs transition-colors ${
                      checked
                        ? 'border-[#3FA378] bg-[#132920] text-[#EDF1F7]'
                        : 'border-[#263653] bg-[#0D1422] text-[#C8D3E3] hover:border-[#49638E]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEvidence(ev.id)}
                      className="mt-0.5 accent-[#3FA378]"
                    />
                    <span>
                      <span className="code-token ml-1 font-bold text-[#C9A45C]">{ev.code}</span>
                      <span className="font-bold">{ev.name}</span>
                      <span className="mt-0.5 block text-[#9AA8BD]">{ev.summary}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {formError && (
            <div
              role="alert"
              className="rounded border border-[#DF4B54]/50 bg-[#2C1117] px-4 py-3 text-sm text-[#F7B6BA]"
            >
              {formError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            {savedSubmission && (
              <button
                type="button"
                onClick={() => setEditingAgain(false)}
                className="rounded border border-[#2C3F60] bg-[#0D1422] px-4 py-2.5 text-sm text-[#A3B1C6]"
              >
                العودة للتقرير السابق
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded bg-[#C8323B] px-6 py-3 text-sm font-bold text-[#EDF1F7] hover:bg-[#DF414A]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>اعتماد التقرير النهائي وإصدار الحكم</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
