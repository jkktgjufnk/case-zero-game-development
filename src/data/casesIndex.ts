import type { CaseDefinition } from '../types/game';
import { CASE_01 } from './case01';
import { CASE_02 } from './case02';
import { CASE_03 } from './case03';
import { CASE_04 } from './case04';
import { CASE_05 } from './case05';
import { CASE_06 } from './case06';
import { CASE_07 } from './case07';
import { CASE_08 } from './case08';
import { CASE_09 } from './case09';
import { CASE_00 } from './case00';

export const ALL_CASES: CaseDefinition[] = [
  CASE_01,
  CASE_02,
  CASE_03,
  CASE_04,
  CASE_05,
  CASE_06,
  CASE_07,
  CASE_08,
  CASE_09,
  CASE_00,
];

export function getCaseById(id: string): CaseDefinition | undefined {
  return ALL_CASES.find((c) => c.id === id);
}

export const DETECTIVE_DESK_TIPS: string[] = [
  'لا تثق بالساعة المكسورة أو التوقيت الظاهري وحده؛ قارن الأثر الفيزيائي دائمًا بالسجلات الآلية.',
  'بعض الأدلة المضللة لها تفسير بريء ومنطقي؛ دورك هو التمييز بين الخطأ العفوي والتمويه المقصود.',
  'إذا أُغلقت أمامك إجابة في غرفة الاستجواب، فابحث أولًا عن الدليل أو الرابط الناقص على لوحة الربط.',
  'ترتيب الخط الزمني من الأقدم للأحدث يكشف الفجوات التي يتذرع بها المشتبه بهم.',
  'الخيوط المشتركة بين القضايا (ختم S-0، حساب 00-K، كيان المدار، الشاهد السابع) هي مفتاح فتح القضية صفر.',
];
