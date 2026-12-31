import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, Edit3, ExternalLink, Check, X } from 'lucide-react';
import type { CaseDefinition, CaseProgress, PlayerNote } from '../types/game';

interface DetectiveNotebookProps {
  caseDef: CaseDefinition;
  progress: CaseProgress;
  notes: PlayerNote[];
  onAddNote: (category: PlayerNote['category'], text: string, linkedEvidenceId?: string) => void;
  onUpdateNote: (id: string, text: string, category: PlayerNote['category']) => void;
  onDeleteNote: (id: string) => void;
  onJumpToEvidence: (evidenceId: string) => void;
}

export const DetectiveNotebook: React.FC<DetectiveNotebookProps> = ({
  caseDef,
  progress,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onJumpToEvidence,
}) => {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<PlayerNote['category']>('ملاحظة');
  const [linkedEvidenceId, setLinkedEvidenceId] = useState<string>('');
  const [filterCat, setFilterCat] = useState<'الكل' | PlayerNote['category']>('الكل');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editCat, setEditCat] = useState<PlayerNote['category']>('ملاحظة');

  const discoveredEvidence = caseDef.evidence.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id),
  );

  const filteredNotes = notes.filter((n) => filterCat === 'الكل' || n.category === filterCat);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) return;
    onAddNote(category, cleaned, linkedEvidenceId || undefined);
    setText('');
    setLinkedEvidenceId('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="flex items-center gap-2 text-lg font-bold text-[#EDF1F7]">
          <BookOpen className="h-5 w-5 text-[#C9A45C]" aria-hidden="true" />
          دفتر المحقق
        </h3>
        <p className="text-sm text-[#A3B1C6]">
          سجل تلقائي للأدلة والحقائق المكتشفة، مع مساحة منظمة لملاحظاتك واستنتاجاتك الشخصية.
        </p>
      </div>

      {/* نموذج إضافة ملاحظة */}
      <form onSubmit={handleSubmit} className="dossier-surface space-y-3 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="note-category" className="mb-1 block text-xs font-bold text-[#9AA8BD]">
              تصنيف الملاحظة
            </label>
            <select
              id="note-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as PlayerNote['category'])}
              className="w-full rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-2 text-sm text-[#EDF1F7]"
            >
              <option value="ملاحظة">ملاحظة</option>
              <option value="تضارب">تضارب</option>
              <option value="فرضية">فرضية</option>
              <option value="دليل">دليل</option>
            </select>
          </div>
          <div>
            <label htmlFor="note-evidence" className="mb-1 block text-xs font-bold text-[#9AA8BD]">
              ربط بدليل مكتشف (اختياري)
            </label>
            <select
              id="note-evidence"
              value={linkedEvidenceId}
              onChange={(e) => setLinkedEvidenceId(e.target.value)}
              className="w-full rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-2 text-sm text-[#EDF1F7]"
            >
              <option value="">بدون ربط بدليل</option>
              {discoveredEvidence.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.code} — {ev.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="note-text" className="mb-1 block text-xs font-bold text-[#9AA8BD]">
            نص الملاحظة
          </label>
          <textarea
            id="note-text"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="دوّن التناقض أو المشتبه به أو الفرضية هنا…"
            className="w-full rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-2 text-sm text-[#EDF1F7] placeholder:text-[#687892]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex items-center gap-1.5 rounded bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#070B12] hover:bg-[#DAB872] disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>حفظ الملاحظة</span>
          </button>
        </div>
      </form>

      {/* ملاحظات اللاعب */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#C9A45C]">ملاحظاتك الخاصة ({notes.length})</h4>
          <div className="flex flex-wrap gap-1.5">
            {(['الكل', 'ملاحظة', 'تضارب', 'فرضية', 'دليل'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`rounded px-2.5 py-1 text-xs font-semibold ${
                  filterCat === cat
                    ? 'bg-[#C9A45C] text-[#070B12]'
                    : 'border border-[#2A3B59] bg-[#101828] text-[#9AA8BD]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredNotes.length === 0 ? (
          <p className="rounded border border-dashed border-[#2C3E5E] bg-[#0D1422] p-4 text-xs text-[#8D9DB7]">
            لا توجد ملاحظات ضمن هذا التصنيف بعد.
          </p>
        ) : (
          <div className="space-y-2.5">
            {filteredNotes.map((note) => {
              const linkedEv = caseDef.evidence.find((e) => e.id === note.linkedEvidenceId);
              const isEditing = editingId === note.id;

              return (
                <div key={note.id} className="dossier-paper p-3.5">
                  {isEditing ? (
                    <div className="space-y-2">
                      <select
                        value={editCat}
                        onChange={(e) => setEditCat(e.target.value as PlayerNote['category'])}
                        aria-label="تعديل تصنيف الملاحظة"
                        className="rounded border border-[#2C3F60] bg-[#0D1422] px-2.5 py-1 text-xs text-[#EDF1F7]"
                      >
                        <option value="ملاحظة">ملاحظة</option>
                        <option value="تضارب">تضارب</option>
                        <option value="فرضية">فرضية</option>
                        <option value="دليل">دليل</option>
                      </select>
                      <textarea
                        rows={2}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        aria-label="تعديل نص الملاحظة"
                        className="w-full rounded border border-[#2C3F60] bg-[#0D1422] px-3 py-2 text-sm text-[#EDF1F7]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 rounded border border-[#2C3F60] px-2.5 py-1 text-xs text-[#A3B1C6]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          إلغاء
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editText.trim()) {
                              onUpdateNote(note.id, editText.trim(), editCat);
                              setEditingId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded bg-[#3FA378] px-2.5 py-1 text-xs font-bold text-[#070B12]"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          حفظ
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded border border-[#C9A45C]/40 bg-[#1B2230] px-2 py-0.5 text-[11px] font-bold text-[#C9A45C]">
                          {note.category}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(note.id);
                              setEditText(note.text);
                              setEditCat(note.category);
                            }}
                            aria-label="تعديل الملاحظة"
                            className="rounded p-1 text-[#9AA8BD] hover:bg-[#1E2C45] hover:text-[#EDF1F7]"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            aria-label="حذف الملاحظة"
                            className="rounded p-1 text-[#9AA8BD] hover:bg-[#31171D] hover:text-[#F18D93]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-[#EDF1F7]">{note.text}</p>
                      {linkedEv && (
                        <button
                          type="button"
                          onClick={() => onJumpToEvidence(linkedEv.id)}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#88B8F2] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          <span>
                            فتح الدليل الأصلي: {linkedEv.code} ({linkedEv.name})
                          </span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* السجل التلقائي للأدلة والحقائق */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="dossier-surface p-4">
          <h4 className="text-xs font-bold text-[#C9A45C]">
            الأدلة الموثقة تلقائيًا ({discoveredEvidence.length}/{caseDef.evidence.length})
          </h4>
          {discoveredEvidence.length === 0 ? (
            <p className="mt-2 text-xs text-[#8D9DB7]">لم يتم جمع أدلة في هذه القضية بعد.</p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {discoveredEvidence.map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded border border-[#243450] bg-[#0D1422] px-3 py-2 text-xs"
                >
                  <span className="min-w-0 truncate text-[#EDF1F7]">
                    <span className="code-token ml-1.5 text-[#C9A45C]">{ev.code}</span>
                    {ev.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToEvidence(ev.id)}
                    className="shrink-0 text-[#88B8F2] hover:underline"
                  >
                    عرض
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="dossier-surface p-4">
          <h4 className="text-xs font-bold text-[#3FA378]">
            ملخص حقائق الاستجواب والأحداث ({progress.revealedFacts.length})
          </h4>
          {progress.revealedFacts.length === 0 ? (
            <p className="mt-2 text-xs text-[#8D9DB7]">
              ستُسجّل هنا الحقائق التي تنتزعها أثناء الاستجواب.
            </p>
          ) : (
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#D5DFEC]">
              {progress.revealedFacts.map((fact, idx) => (
                <li key={idx} className="rounded bg-[#0D1422] px-2.5 py-1.5">
                  ✓ {fact}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
