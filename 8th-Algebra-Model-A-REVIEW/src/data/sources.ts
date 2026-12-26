import rawCatalog from './sourceCatalog.json';
import { branches, branchMarks } from './exam';
import type { LessonCode, SourceReference } from '../types';

export const curriculumRevision = 'd7a44e848d6ca0d0dc93c46c43eda10bd5606e37';
export const curriculumUrl = 'https://github.com/teteerhys1984-star/Interactive-Algebra-Grade8';
export interface SourceBlock {
  page: number;
  section: string;
  title: string;
  line: number;
  pageLabel?: string;
  support?: { path: string; line: number };
}
export interface SourceLesson {
  unit: number;
  lesson: number;
  title: string;
  path: string;
  pages: number[];
  blocks: Record<string, SourceBlock>;
}
export const sourceCatalog = rawCatalog as Record<LessonCode, SourceLesson>;
export function resolveSource(ref: SourceReference) {
  const lesson = sourceCatalog[ref.code];
  const block = lesson.blocks[ref.block];
  return {
    ...lesson,
    ...block,
    title: lesson.title,
    blockTitle: block.title,
    blockId: ref.block,
    item: ref.item,
    pageText: block.page ? `صفحة ${block.page}` : 'المصدر غير مرقّم الصفحات',
    url: `${curriculumUrl}/blob/${curriculumRevision}/${lesson.path}#L${block.line}`,
    supportUrl: block.support ? `${curriculumUrl}/blob/${curriculumRevision}/${block.support.path}#L${block.support.line}` : undefined,
  };
}
export const coverage = (Object.entries(sourceCatalog) as [LessonCode, SourceLesson][]).map(([code, lesson]) => {
  const selected = branches.filter(b => b.sources[0].code === code);
  return { code, ...lesson, branches: selected.map(b => b.id), count: selected.length, marks: selected.reduce((sum, b) => sum + branchMarks(b), 0) };
});
export const sourceDecisions = [
  'الأسئلة أصلية؛ استُخدمت المهارات والقواعد الموثقة لا نصوص التمارين المنسوخة. لكل درس 5 فروع أساسية بالضبط.',
  'تمارين الوحدة الثانية لا تحمل أرقام صفحات في الصور الأصلية. تُذكر أرقام الأسئلة الأصلية وملفها الداعم بدلاً من اختراع رقم صفحة.',
  'استُبعد البندان غير المحسومين في درس الضرب: ترتيب الصيغ المبسّطة في ص9 والجداء المزدحم في تحقق ص10. قاعدة الإشارة نفسها موثقة مستقلاً.',
  'اعتمدت أرقام sourceRef الفعلية لتمارين الوحدة الأولى عند اختلافها عن قوائم الصفحات الإجمالية القديمة في ملف التدقيق.',
  'حُفظت شروط الأساس غير الصفري للأسس الصفرية والسالبة، وصُحّحت قراءة عدد الأصفار في القوى السالبة وفق الأمثلة الموثقة.',
  'لم تُستخدم الكلمة غير المقروءة قبل مثال قوة الجذر في ص36، ولا المساواة العددية غير المتسقة في تمرين 9 من مراجعة الوحدة الثانية، ولا وحدة dcg.',
  'اعتمد التصويب الموثّق للقوس المسبوق بزائد في ص50، ولعلامة الجمع المفقودة في مثال الاختزال ص52، ولم تُنقل الأخطاء المطبعية كحقائق.',
  'لا تُقيّم حلول معادلات الوحدة الرابعة، ولا دروس الوحدة الثالثة 4 أو 5 أو 6، ولا الهويات الخاصة أو ضرب قوسين كمهارات جديدة.',
];