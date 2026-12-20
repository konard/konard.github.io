// Adaptable starting points. Preserve semantic order in print and never add
// personal data to satisfy an assumed local convention.
const orders = {
  hh: 'header desired experience education courses strengths driving profile',
  resume: 'header profile strengths experience earlier education languages',
  work: 'header profile experience strengths products research practices education',
  skills: 'header profile strengths experience products research education practices',
  projects: 'header profile strengths products experience education research practices',
  education: 'header profile education strengths experience research products practices',
  research: 'header profile research education experience products strengths practices',
};
const market = (en, ru, sequence, accent, fontSize, margin, options = {}) => ({
  en,
  ru,
  order: orders[sequence].split(' '),
  style: { accent, fontSize, margin, paper: 'A4', fontFamily: 'Arial', lineHeight: 1.35, gap: 7, ...options },
});
export const markets = {
  international: market('International · balanced', 'Международный · баланс', 'skills', '#1f4e79', 10, 14),
  us: market('US · résumé', 'США · резюме', 'work', '#192537', 10.5, 16, { paper: 'Letter', gap: 6 }),
  usResume: market('US · two-page résumé', 'США · две страницы', 'resume', '#1d3657', 10.5, 16, {
    paper: 'Letter',
    lineHeight: 1.2,
    gap: 8,
  }),
  eu: market('Europe · experience', 'Европа · опыт', 'work', '#164ca0', 11, 18, { lineHeight: 1.45 }),
  cn: market('China · project portfolio', 'Китай · проекты', 'projects', '#9a2838', 10, 15, { gap: 6 }),
  in: market('India · technical skills', 'Индия · технологии', 'skills', '#065b53', 10, 13, { gap: 5 }),
  vn: market('Vietnam · career objective', 'Вьетнам · карьерная цель', 'projects', '#145c86', 10.5, 16, {
    lineHeight: 1.4,
  }),
  ca: market('Canada · skills', 'Канада · навыки', 'skills', '#7a2632', 11, 17, { paper: 'Letter' }),
  uk: market('UK · professional CV', 'Великобритания · опыт', 'work', '#233354', 11, 19, { fontFamily: 'Georgia' }),
  de: market('Germany · chronology', 'Германия · хронология', 'work', '#323b43', 10.5, 20, { gap: 9 }),
  au: market('Australia · projects', 'Австралия · проекты', 'projects', '#125965', 11, 18, { gap: 9 }),
  jp: market('Japan · education first', 'Япония · образование', 'education', '#262b34', 10.5, 18, {
    fontFamily: 'Georgia',
  }),
  sg: market('Singapore · concise', 'Сингапур · кратко', 'skills', '#244360', 9.5, 13, { gap: 5, lineHeight: 1.25 }),
  ru: market('Russia · HH experience', 'Россия · опыт HH', 'hh', '#666666', 11, 15, {
    column: 32,
    lineHeight: 1.25,
    gap: 16,
  }),
  academic: market('Academic · publications', 'Академический · публикации', 'research', '#49365d', 11, 20, {
    fontFamily: 'Georgia',
    lineHeight: 1.5,
  }),
  ats: market('Plain text · ATS', 'Простой · ATS', 'work', '#111111', 10, 15, { gap: 6 }),
};
