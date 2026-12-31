import React, { useState } from 'react';
import {
  Shield,
  Play,
  RotateCw,
  Lock,
  CheckCircle2,
  Award,
  Sliders,
  Download,
  Upload,
  Trash2,
  Send,
  BookOpen,
  Sparkles,
  FileSearch,
  ChevronLeft,
} from 'lucide-react';
import type { CaseDefinition, PlayerSettings, SaveState } from '../types/game';
import {
  ACHIEVEMENTS,
  calculateCaseCompletionPercent,
  getRankForXp,
} from '../engine/scoring';
import {
  getCompletedCasesCount,
  getTotalDiscoveredEvidenceCount,
  getTotalHintsUsed,
  isCaseUnlocked,
} from '../engine/gameEngine';
import { DETECTIVE_DESK_TIPS } from '../data/casesIndex';

/* 1. شاشة البداية */
export const SplashView: React.FC<{
  hasSavedProgress: boolean;
  onStartNewOrDesk: () => void;
  onContinueActive: () => void;
  onOpenCredits: () => void;
}> = ({ hasSavedProgress, onStartNewOrDesk, onContinueActive, onOpenCredits }) => {
  return (
    <section className="mx-auto flex min-h-[78dvh] max-w-3xl flex-col items-center justify-center py-8 text-center">
      <div className="dossier-surface relative w-full overflow-hidden border-[#C9A45C]/30 px-6 py-10 sm:px-12 sm:py-14">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#C9A45C]/60 bg-[#0D1422] text-[#C9A45C]">
          <Shield className="h-8 w-8" aria-hidden="true" />
        </div>

        <span className="stamp-badge border-[#C8323B] text-[#F18D93]">
          ملف جنائي تفاعلي • سري
        </span>

        <h1
          translate="no"
          className="mt-5 text-4xl font-black tracking-wider text-[#EDF1F7] sm:text-5xl"
        >
          CASE ZERO
        </h1>
        <p className="mt-1 text-xl font-bold text-[#C9A45C]">القضية صفر</p>
        <p className="mt-3 text-sm font-semibold tracking-wide text-[#9AA8BD]">
          حقّق • حلّل • اكشف الحقيقة
        </p>

        <p className="mx-auto mt-6 max-w-[54ch] text-sm leading-loose text-[#D5DFEC] sm:text-base">
          ادخل أرشيف التحقيقات المغلقة. افحص مسارح الجرائم، حلّل الوثائق في المختبر الجنائي، اربط التناقضات على لوحة الخيوط، وواجه المشتبه بهم لتكشف الحقيقة خلف تسع قضايا مترابطة تقودك إلى «القضية صفر».
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {hasSavedProgress && (
            <button
              type="button"
              onClick={onContinueActive}
              className="inline-flex items-center gap-2 rounded bg-[#C8323B] px-6 py-3 text-sm font-bold text-[#EDF1F7] hover:bg-[#DF414A]"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>متابعة التحقيق</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartNewOrDesk}
            className={`inline-flex items-center gap-2 rounded px-6 py-3 text-sm font-bold ${
              hasSavedProgress
                ? 'border border-[#C9A45C]/50 bg-[#131D30] text-[#EDF1F7] hover:border-[#C9A45C]'
                : 'bg-[#C9A45C] text-[#070B12] hover:bg-[#DAB872]'
            }`}
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>{hasSavedProgress ? 'دخول مكتب المحقق' : 'ابدأ التحقيق'}</span>
          </button>
        </div>

        <div className="mt-10 border-t border-[#243450] pt-5 text-xs text-[#9AA8BD]">
          <span>تطوير: </span>
          <strong className="text-[#EDF1F7]">محمد يحيى أبو جريدة</strong>
          <span className="mx-2 text-[#5B6D88]">•</span>
          <a
            href="https://t.me/ITV_K"
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
            className="code-token font-semibold text-[#C9A45C] hover:underline"
          >
            @ITV_K
          </a>
          <span className="mx-2 text-[#5B6D88]">•</span>
          <button
            type="button"
            onClick={onOpenCredits}
            className="text-[#A3B1C6] underline hover:text-[#EDF1F7]"
          >
            عن اللعبة
          </button>
        </div>
      </div>
    </section>
  );
};

/* 2. مكتب المحقق / الرئيسية */
export const DeskView: React.FC<{
  state: SaveState;
  allCases: CaseDefinition[];
  onOpenCase: (caseId: string) => void;
  onGoToArchive: () => void;
  onGoToProfile: () => void;
}> = ({ state, allCases, onOpenCase, onGoToArchive, onGoToProfile }) => {
  const rank = getRankForXp(state.xp);
  const activeCase = allCases.find((c) => c.id === state.activeCaseId) ?? allCases[0];
  const activeProgress = state.caseProgress[activeCase.id];
  const activePct = calculateCaseCompletionPercent(activeCase, activeProgress);

  const completedCount = getCompletedCasesCount(state);
  const evidenceCount = getTotalDiscoveredEvidenceCount(state);
  const hintsCount = getTotalHintsUsed(state);
  const accurateVerdicts = Object.values(state.caseProgress).filter(
    (p) => p.bestOutcome === 'full' || p.bestOutcome === 'secret',
  ).length;

  const latestAchId = state.unlockedAchievements[state.unlockedAchievements.length - 1];
  const latestAch = ACHIEVEMENTS.find((a) => a.id === latestAchId);

  const tipIndex = (completedCount + evidenceCount) % DETECTIVE_DESK_TIPS.length;
  const currentTip = DETECTIVE_DESK_TIPS[tipIndex];

  const mainCases = allCases.filter((c) => !c.isSecretZero);
  const secretZero = allCases.find((c) => c.isSecretZero)!;
  const zeroStatus = isCaseUnlocked(secretZero, state, allCases);

  return (
    <div className="space-y-6">
      {/* الترحيب والملف المختصر */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#C9A45C]">مكتب المحقق</span>
          <h2 className="text-2xl font-extrabold text-[#EDF1F7]">مرحبًا، {state.detectiveName}</h2>
        </div>
        <button
          type="button"
          onClick={onGoToProfile}
          className="flex items-center gap-3 rounded-md border border-[#C9A45C]/40 bg-[#131D30] px-4 py-2 text-right hover:border-[#C9A45C]"
        >
          <Award className="h-5 w-5 text-[#C9A45C]" aria-hidden="true" />
          <div>
            <div className="text-xs text-[#9AA8BD]">الرتبة الحالية</div>
            <div className="text-sm font-bold text-[#EDF1F7]">
              {rank.title} (<span className="tabular-nums text-[#C9A45C]">{state.xp}</span> XP)
            </div>
          </div>
        </button>
      </div>

      {/* الشبكة الرئيسية ذات الأولوية */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* القضية النشطة */}
        <div className="dossier-surface flex flex-col justify-between border-t-4 border-t-[#C8323B] p-5 lg:col-span-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="code-token rounded bg-[#2A1318] px-2.5 py-0.5 text-xs font-bold text-[#F59DA2]">
                {activeCase.code} • الملف النشط
              </span>
              <span className="text-xs font-bold text-[#C9A45C] tabular-nums">
                التقدم: {activePct}%
              </span>
            </div>
            <h3 className="mt-3 text-xl font-extrabold text-[#EDF1F7]">{activeCase.title}</h3>
            <p className="mt-1 text-sm text-[#A3B1C6]">{activeCase.subtitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#D7E0EC]">{activeCase.teaser}</p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0A101B]">
              <div className="h-full bg-[#C8323B]" style={{ width: `${activePct}%` }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#8FA0BA]">الميكانيكية: {activeCase.mechanicTag}</span>
              <button
                type="button"
                onClick={() => onOpenCase(activeCase.id)}
                className="inline-flex items-center gap-2 rounded bg-[#C8323B] px-5 py-2.5 text-sm font-bold text-[#EDF1F7] hover:bg-[#DF414A]"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{activeProgress?.started ? 'متابعة من آخر نقطة' : 'بدء التحقيق الآن'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* إحصائيات المحقق والمعلومة */}
        <div className="space-y-4">
          <div className="dossier-surface p-4">
            <h3 className="text-xs font-bold text-[#C9A45C]">إحصائيات السجل</h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded border border-[#243450] bg-[#0D1422] p-2.5">
                <div className="text-[11px] text-[#8FA0BA]">القضايا المكتملة</div>
                <div className="mt-0.5 text-lg font-bold text-[#EDF1F7] tabular-nums">
                  {completedCount} / {mainCases.length}
                </div>
              </div>
              <div className="rounded border border-[#243450] bg-[#0D1422] p-2.5">
                <div className="text-[11px] text-[#8FA0BA]">الأدلة المكتشفة</div>
                <div className="mt-0.5 text-lg font-bold text-[#EDF1F7] tabular-nums">
                  {evidenceCount}
                </div>
              </div>
              <div className="rounded border border-[#243450] bg-[#0D1422] p-2.5">
                <div className="text-[11px] text-[#8FA0BA]">استنتاجات كاملة</div>
                <div className="mt-0.5 text-lg font-bold text-[#3FA378] tabular-nums">
                  {accurateVerdicts}
                </div>
              </div>
              <div className="rounded border border-[#243450] bg-[#0D1422] p-2.5">
                <div className="text-[11px] text-[#8FA0BA]">التلميحات</div>
                <div className="mt-0.5 text-lg font-bold text-[#EDF1F7] tabular-nums">
                  {hintsCount}
                </div>
              </div>
            </div>
          </div>

          <div className="dossier-paper p-4">
            <h3 className="text-xs font-bold text-[#C9A45C]">معلومة من ملف القضية</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#D5DFEC]">{currentTip}</p>
            {latestAch && (
              <div className="mt-3 border-t border-[#2A3B59] pt-2.5 text-xs text-[#9CE6C4]">
                آخر شارة: <strong>{latestAch.title}</strong>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* الخيوط السرية وبوابة القضية صفر */}
      <div className="dossier-surface border-[#C9A45C]/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C9A45C]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              خيط الحملة الكبرى السرية
            </span>
            <h3 className="mt-1 text-base font-bold text-[#EDF1F7]">
              الخيوط المشتركة المجمّعة: <span className="tabular-nums">{state.discoveredSecretThreads.length}</span> / 9
            </h3>
            <p className="mt-0.5 text-xs text-[#9AA8BD]">
              {zeroStatus.unlocked
                ? 'اكتملت الشروط! تم فك ختم «القضية صفر» ويمكنك فتحها الآن.'
                : zeroStatus.reason}
            </p>
          </div>
          {zeroStatus.unlocked ? (
            <button
              type="button"
              onClick={() => onOpenCase(secretZero.id)}
              className="rounded bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#070B12] hover:bg-[#DAB872]"
            >
              فتح «القضية صفر» السرية
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-1.5 text-xs text-[#8FA0BA]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              ملف سري قيد التجميع
            </span>
          )}
        </div>
      </div>

      {/* القضايا القريبة */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#EDF1F7]">نظرة سريعة على الأرشيف</h3>
          <button
            type="button"
            onClick={onGoToArchive}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#C9A45C] hover:underline"
          >
            <span>عرض جميع القضايا</span>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {mainCases.slice(0, 6).map((c) => {
            const access = isCaseUnlocked(c, state, allCases);
            const prog = state.caseProgress[c.id];
            const pct = calculateCaseCompletionPercent(c, prog);
            return (
              <div
                key={c.id}
                className="dossier-surface flex flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="code-token font-bold text-[#C9A45C]">{c.code}</span>
                    {!access.unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[#7D8EA8]">
                        <Lock className="h-3 w-3" aria-hidden="true" /> مقفلة
                      </span>
                    ) : prog?.completed ? (
                      <span className="inline-flex items-center gap-1 text-[#3FA378]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> مكتملة
                      </span>
                    ) : (
                      <span className="text-[#E5C170] tabular-nums">{pct}%</span>
                    )}
                  </div>
                  <h4 className="mt-1.5 font-bold text-[#EDF1F7]">{c.title}</h4>
                  <p className="mt-1 line-clamp-2 text-xs text-[#9AA8BD]">{c.subtitle}</p>
                </div>
                <button
                  type="button"
                  disabled={!access.unlocked}
                  onClick={() => onOpenCase(c.id)}
                  className="mt-3 w-full rounded border border-[#2C3F60] bg-[#0D1422] py-1.5 text-xs font-bold text-[#EDF1F7] hover:border-[#C9A45C] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {!access.unlocked ? 'مقفلة' : prog?.completed ? 'إعادة / مراجعة' : 'فتح الملف'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* 3. أرشيف القضايا */
export const ArchiveView: React.FC<{
  state: SaveState;
  allCases: CaseDefinition[];
  onOpenCase: (caseId: string) => void;
}> = ({ state, allCases, onOpenCase }) => {
  const secretZero = allCases.find((c) => c.isSecretZero);
  const zeroAccess = secretZero ? isCaseUnlocked(secretZero, state, allCases) : { unlocked: false };

  // لا تظهر القضية صفر في الأرشيف العادي منذ البداية؛ تظهر فقط عند استيفاء شروطها
  const listedCases = allCases.filter((c) => !c.isSecretZero || zeroAccess.unlocked);

  return (
    <div className="space-y-5">
      <div>
        <span className="text-xs font-bold text-[#C9A45C]">الأرشيف الجنائي الكامل</span>
        <h2 className="text-2xl font-extrabold text-[#EDF1F7]">سجل القضايا</h2>
        <p className="text-sm text-[#A3B1C6]">
          كل قضية تملك مسرح جريمة وميكانيكية تحليل مختلفة. تُفتح القضايا تباعًا مع التقدم المنطقي.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {listedCases.map((c) => {
          const access = isCaseUnlocked(c, state, allCases);
          const prog = state.caseProgress[c.id];
          const pct = calculateCaseCompletionPercent(c, prog);

          const statusLabel = !access.unlocked
            ? 'مقفلة'
            : prog?.completed
              ? 'مكتملة'
              : prog?.started
                ? 'قيد التحقيق'
                : 'متاحة';

          const statusClasses = !access.unlocked
            ? 'border-[#334463] bg-[#0F1726] text-[#7D8EA8]'
            : prog?.completed
              ? 'border-[#3FA378]/50 bg-[#122820] text-[#8DE2BC]'
              : prog?.started
                ? 'border-[#C9A45C]/50 bg-[#251E10] text-[#EAD093]'
                : 'border-[#5390D9]/50 bg-[#132238] text-[#9CC7FA]';

          return (
            <article
              key={c.id}
              className="dossier-surface flex flex-col justify-between overflow-hidden"
            >
              {/* غلاف بصري مرمز دون صور ثقيلة */}
              <div
                className="border-b border-[#253654] px-4 py-3"
                style={{
                  background: `linear-gradient(135deg, ${c.coverTone}26 0%, #0D1422 85%)`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="code-token text-xs font-extrabold text-[#EDF1F7]">
                    {c.code}
                  </span>
                  <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${statusClasses}`}>
                    {statusLabel}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-[#EDF1F7]">{c.title}</h3>
                <p className="text-xs text-[#B6C3D6]">{c.subtitle}</p>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[#D5DFEC]">{c.teaser}</p>
                  <div className="flex flex-wrap gap-2 text-[11px] text-[#9AA8BD]">
                    <span className="rounded bg-[#0D1422] px-2 py-1">الصعوبة: {c.difficulty}</span>
                    <span className="rounded bg-[#0D1422] px-2 py-1 tabular-nums">
                      ~{c.estimatedMinutes} دقيقة
                    </span>
                    <span className="rounded bg-[#0D1422] px-2 py-1">{c.mechanicTag}</span>
                  </div>
                  {!access.unlocked && access.reason && (
                    <p className="rounded border border-[#2B3D5E] bg-[#0D1422] p-2 text-[11px] text-[#8FA0BA]">
                      <Lock className="ml-1 inline h-3 w-3" aria-hidden="true" />
                      {access.reason}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2.5">
                  {access.unlocked && (
                    <div className="flex items-center justify-between text-xs text-[#9AA8BD] tabular-nums">
                      <span>نسبة الإنجاز</span>
                      <span className="font-bold text-[#C9A45C]">{pct}%</span>
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={!access.unlocked}
                    onClick={() => onOpenCase(c.id)}
                    className={`w-full rounded py-2 text-xs font-bold transition-colors ${
                      !access.unlocked
                        ? 'cursor-not-allowed bg-[#162033] text-[#6B7C96]'
                        : prog?.completed
                          ? 'border border-[#C9A45C]/60 bg-[#131D30] text-[#EDF1F7] hover:bg-[#1E2C45]'
                          : 'bg-[#C9A45C] text-[#070B12] hover:bg-[#DAB872]'
                    }`}
                  >
                    {!access.unlocked
                      ? 'ملف مقفل'
                      : prog?.completed
                        ? 'إعادة لعب القضية'
                        : prog?.started
                          ? 'متابعة التحقيق'
                          : 'فتح ملف القضية'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

/* 4. الملف الشخصي والرتب والإنجازات */
export const ProfileView: React.FC<{
  state: SaveState;
  onUpdateDetectiveName: (name: string) => void;
}> = ({ state, onUpdateDetectiveName }) => {
  const [nameInput, setNameInput] = useState(state.detectiveName);
  const [savedMsg, setSavedMsg] = useState(false);

  const rank = getRankForXp(state.xp);
  const nextRankXp = rank.nextXp ?? rank.minXp;
  const rankProgress =
    rank.nextXp === null
      ? 100
      : Math.min(100, Math.round(((state.xp - rank.minXp) / Math.max(1, nextRankXp - rank.minXp)) * 100));

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold text-[#C9A45C]">بطاقة المحقق</span>
        <h2 className="text-2xl font-extrabold text-[#EDF1F7]">الملف الشخصي والرتب والإنجازات</h2>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="dossier-surface space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-[#9AA8BD]">الرتبة الحالية</div>
              <div className="mt-1 text-2xl font-black text-[#C9A45C]">{rank.title}</div>
            </div>
            <div className="rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-2 text-center">
              <div className="text-[11px] text-[#9AA8BD]">نقاط الخبرة</div>
              <div className="text-lg font-bold text-[#EDF1F7] tabular-nums">{state.xp} XP</div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-[#9AA8BD] tabular-nums">
              <span>التدرج للرتبة التالية</span>
              <span>{rank.nextXp ? `${state.xp} / ${rank.nextXp}` : 'أعلى رتبة'}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0A101B]">
              <div className="h-full bg-[#C9A45C]" style={{ width: `${rankProgress}%` }} />
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (nameInput.trim()) {
                onUpdateDetectiveName(nameInput.trim());
                setSavedMsg(true);
                setTimeout(() => setSavedMsg(false), 2000);
              }
            }}
            className="space-y-2 border-t border-[#243450] pt-4"
          >
            <label htmlFor="detective-name-input" className="block text-xs font-bold text-[#9AA8BD]">
              الاسم الظاهر في ملفات التحقيق
            </label>
            <div className="flex gap-2">
              <input
                id="detective-name-input"
                type="text"
                maxLength={40}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="min-w-0 flex-1 rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-2 text-sm text-[#EDF1F7]"
              />
              <button
                type="submit"
                className="rounded bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#070B12]"
              >
                حفظ
              </button>
            </div>
            {savedMsg && <p className="text-xs text-[#7BE0B2]">✓ تم تحديث الاسم في السجل المحلي.</p>}
          </form>
        </div>

        <div className="dossier-paper p-5">
          <h3 className="text-sm font-bold text-[#C9A45C]">
            الخيوط السرية المشتركة ({state.discoveredSecretThreads.length}/9)
          </h3>
          {state.discoveredSecretThreads.length === 0 ? (
            <p className="mt-3 text-xs text-[#8FA0BA]">
              ستظهر هنا الرموز والخيوط السرية التي تنتزعها عند حل كل قضية من القضايا الرئيسية.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {state.discoveredSecretThreads.map((t) => (
                <li
                  key={t}
                  className="rounded border border-[#C9A45C]/30 bg-[#0D1422] px-3 py-2 text-xs text-[#EAD093]"
                >
                  • خيط موثّق: <span className="code-token font-bold">{t}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* الشارات */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#EDF1F7]">
          الشارات والإنجازات ({state.unlockedAchievements.length}/{ACHIEVEMENTS.length})
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`dossier-surface p-4 ${
                  unlocked ? 'border-[#C9A45C]/50' : 'opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`h-5 w-5 ${unlocked ? 'text-[#C9A45C]' : 'text-[#677892]'}`}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-bold text-[#C9A45C] tabular-nums">
                    +{ach.xpBonus} XP
                  </span>
                </div>
                <h4 className="mt-2 font-bold text-[#EDF1F7]">{ach.title}</h4>
                <p className="mt-1 text-xs text-[#9AA8BD]">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* 5. الإعدادات والمساعدة */
export const SettingsView: React.FC<{
  settings: PlayerSettings;
  onUpdateSettings: (partial: Partial<PlayerSettings>) => void;
  onExportSave: () => void;
  onImportSave: (jsonText: string) => { ok: boolean; error?: string };
  onResetAll: () => void;
}> = ({ settings, onUpdateSettings, onExportSave, onImportSave, onResetAll }) => {
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImportSave(String(reader.result ?? ''));
      setImportMsg({
        ok: res.ok,
        text: res.ok ? 'تم استيراد النسخة الاحتياطية بنجاح!' : res.error ?? 'فشل الاستيراد.',
      });
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold text-[#C9A45C]">تخصيص التجربة</span>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#EDF1F7]">
          <Sliders className="h-6 w-6 text-[#C9A45C]" aria-hidden="true" />
          الإعدادات والمساعدة
        </h2>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="dossier-surface space-y-4 p-5">
          <h3 className="text-sm font-bold text-[#C9A45C]">تفضيلات اللعب والراحة البصرية</h3>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded border border-[#253654] bg-[#0D1422] p-3">
            <div>
              <div className="text-sm font-bold text-[#EDF1F7]">المؤثرات الصوتية الخفيفة</div>
              <div className="text-xs text-[#9AA8BD]">نقرات وأختام مولّدة محليًا (مغلقة افتراضيًا)</div>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#C9A45C]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded border border-[#253654] bg-[#0D1422] p-3">
            <div>
              <div className="text-sm font-bold text-[#EDF1F7]">تقليل الحركة والانتقالات</div>
              <div className="text-xs text-[#9AA8BD]">يحسّن السلاسة على الأجهزة الاقتصادية</div>
            </div>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })}
              className="h-4 w-4 accent-[#C9A45C]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded border border-[#253654] bg-[#0D1422] p-3">
            <div>
              <div className="text-sm font-bold text-[#EDF1F7]">وضع التحدي (بلا تلميحات)</div>
              <div className="text-xs text-[#9AA8BD]">يغلق جميع التلميحات والإرشادات داخل القضايا</div>
            </div>
            <input
              type="checkbox"
              checked={settings.challengeMode}
              onChange={(e) => onUpdateSettings({ challengeMode: e.target.checked })}
              className="h-4 w-4 accent-[#C8323B]"
            />
          </label>

          <div>
            <span className="mb-2 block text-xs font-bold text-[#9AA8BD]">حجم النص</span>
            <div className="flex gap-2">
              {([
                ['normal', 'عادي'],
                ['large', 'كبير'],
                ['xlarge', 'مكبر'],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onUpdateSettings({ fontScale: val })}
                  className={`flex-1 rounded border py-2 text-xs font-bold ${
                    settings.fontScale === val
                      ? 'border-[#C9A45C] bg-[#C9A45C] text-[#070B12]'
                      : 'border-[#2C3F60] bg-[#0D1422] text-[#A3B1C6]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* النسخ الاحتياطي وإعادة الضبط */}
        <div className="dossier-surface space-y-4 p-5">
          <h3 className="text-sm font-bold text-[#C9A45C]">النسخ الاحتياطي وإدارة الحفظ</h3>
          <p className="text-xs leading-relaxed text-[#A3B1C6]">
            يُحفظ تقدمك تلقائيًا داخل متصفحك فقط دون إرسال أي بيانات لأي خادم. يمكنك تصدير نسخة JSON أو استيرادها.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onExportSave}
              className="inline-flex items-center gap-1.5 rounded border border-[#C9A45C]/60 bg-[#131D30] px-4 py-2 text-xs font-bold text-[#EDF1F7] hover:bg-[#1E2C45]"
            >
              <Download className="h-4 w-4 text-[#C9A45C]" aria-hidden="true" />
              <span>تصدير نسخة احتياطية (JSON)</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#2C3F60] bg-[#0D1422] px-4 py-2 text-xs font-bold text-[#EDF1F7] hover:border-[#C9A45C]">
              <Upload className="h-4 w-4 text-[#5390D9]" aria-hidden="true" />
              <span>استيراد نسخة احتياطية</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {importMsg && (
            <p className={`text-xs font-semibold ${importMsg.ok ? 'text-[#7BE0B2]' : 'text-[#F59DA2]'}`}>
              {importMsg.text}
            </p>
          )}

          <div className="border-t border-[#243450] pt-4">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded border border-[#C8323B]/60 bg-[#251117] px-4 py-2 text-xs font-bold text-[#F59DA2] hover:bg-[#351720]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>إعادة ضبط كافة التقدم</span>
            </button>
          </div>
        </div>
      </div>

      {/* شرح طريقة اللعب */}
      <div className="dossier-paper p-5">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#EDF1F7]">
          <BookOpen className="h-5 w-5 text-[#C9A45C]" aria-hidden="true" />
          دليل المحقق السريع
        </h3>
        <ol className="mt-3 grid gap-3 text-xs leading-relaxed text-[#D5DFEC] sm:grid-cols-2 lg:grid-cols-3">
          <li className="rounded border border-[#243450] bg-[#0D1422] p-3">
            <strong className="block text-[#C9A45C]">1. مسرح الجريمة والأدلة</strong>
            افحص النقاط التفاعلية أو القائمة النصية لجمع الأدلة الأولية، ثم اقرأ تفاصيلها وصنّفها في غرفة الأدلة.
          </li>
          <li className="rounded border border-[#243450] bg-[#0D1422] p-3">
            <strong className="block text-[#C9A45C]">2. المختبر ولوحة الربط</strong>
            قارن الوثائق والسجلات في المختبر الجنائي، ثم اربط دليلين أو شخصية بدليل لكشف التناقضات المنطقية.
          </li>
          <li className="rounded border border-[#243450] bg-[#0D1422] p-3">
            <strong className="block text-[#C9A45C]">3. الاستجواب والحكم النهائي</strong>
            استخدم الأدلة والروابط لفتح خيارات المواجهة في غرفة الاستجواب، ورتّب الخط الزمني قبل إصدار الحكم.
          </li>
        </ol>
      </div>

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-all-title"
        >
          <div className="dossier-surface w-full max-w-md p-5">
            <h3 id="reset-all-title" className="text-base font-bold text-[#EDF1F7]">
              تحذير: مسح كامل التقدم
            </h3>
            <p className="mt-2 text-sm text-[#A3B1C6]">
              هل أنت متأكد من حذف جميع القضايا المحفوظة والرتب والشارات والملاحظات؟ لا يمكن التراجع عن هذه الخطوة إلا إذا كنت قد صدّرت نسخة JSON.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-[#2C3F60] bg-[#0D1422] px-4 py-2 text-xs font-bold text-[#A3B1C6]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAll();
                }}
                className="rounded bg-[#C8323B] px-4 py-2 text-xs font-bold text-[#EDF1F7]"
              >
                نعم، امسح التقدم
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 6. عن اللعبة والمطور (Credits / About) */
export const CreditsView: React.FC<{
  onBackToDesk: () => void;
}> = ({ onBackToDesk }) => {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="dossier-surface border-t-4 border-t-[#C9A45C] p-6 sm:p-8">
        <span className="stamp-badge border-[#C9A45C] text-[#C9A45C]">بطاقة الاعتماد والتعريف</span>
        <h2 translate="no" className="mt-4 text-3xl font-black text-[#EDF1F7]">
          CASE ZERO | القضية صفر
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#9AA8BD]">
          حقّق • حلّل • اكشف الحقيقة
        </p>

        <p className="mt-4 text-sm leading-loose text-[#D5DFEC]">
          لعبة تحقيق وغموض تفاعلية عربية أصلية تعمل بالكامل على المتصفح دون اتصال بالإنترنت أو خوادم أو تتبع، وتضم حملة من تسع قضايا رئيسية مترابطة تقود إلى القضية السرية النهائية.
        </p>

        <div className="mt-6 rounded-md border border-[#C9A45C]/40 bg-[#0D1422] p-5">
          <div className="text-xs font-bold text-[#C9A45C]">تطوير وتصميم وكتابة</div>
          <div className="mt-1.5 text-xl font-extrabold text-[#EDF1F7]">
            محمد يحيى أبو جريدة
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href="https://t.me/ITV_K"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#070B12] hover:bg-[#DAB872]"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Telegram:</span>
              <span translate="no" className="code-token font-extrabold">
                @ITV_K
              </span>
            </a>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onBackToDesk}
            className="inline-flex items-center gap-1.5 rounded border border-[#2C3F60] bg-[#131D30] px-4 py-2 text-xs font-bold text-[#EDF1F7] hover:border-[#C9A45C]"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>العودة لمكتب المحقق</span>
          </button>
        </div>
      </div>
    </div>
  );
};
