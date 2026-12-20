import { loadKernel } from 'meta-ontology-kernel';
import { Parser } from 'links-notation';
import technology from '../data/hh/technology-aliases.lino?raw';
import { experience } from '../data/experience';
import { resumes } from './facts';

const normalize = (text) => text.normalize('NFKC').toLowerCase().replace(/ё/g, 'е');
const tokens = (text) => normalize(text).match(/\.?[\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*(?:\+\+|#)?/gu) || [];
const spelling = (group) => group.element.values.map(({ id }) => id).join(' ');
const vocabulary = new Parser()
  .parseGroups(technology)
  .map((group) => [spelling(group), ...group.children.map(spelling)]);
vocabulary.push(
  ['TradingView'],
  ['AI', 'artificial intelligence', 'ИИ', 'искусственный интеллект'],
  ['leadership', 'team lead', 'led', 'руководство', 'руководил', 'управление командой'],
  ['architecture', 'architect', 'архитектура', 'архитектор'],
  ['trading', 'трейдинг', 'торговля', 'торговли'],
  ['testing', 'tests', 'тестирование', 'тестирования'],
  ['automation', 'automated', 'автоматизация', 'автоматизировал'],
  ['mobile', 'мобильных', 'мобильные'],
  ['data', 'данные', 'данных'],
  ['research', 'исследование', 'исследования'],
  ['monitoring', 'мониторинг', 'мониторинга'],
  ['high load', 'highload', 'высоконагруженного'],
  ['distributed', 'распределённой', 'распределенные'],
  ['payments', 'платежи', 'платежей'],
  ['security', 'безопасность'],
  ['management', 'управление'],
  ['machine learning', 'ML', 'машинное обучение'],
  ['code review', 'проверка кода', 'ревью'],
  ['mentoring', 'mentorship', 'наставничество'],
);
const technical = new Set(
  vocabulary
    .slice(
      0,
      vocabulary.findIndex((names) => names[0] === 'leadership'),
    )
    .map((names) => names[0]),
);
const phrases = new Map();
for (const names of vocabulary) for (const name of names) phrases.set(tokens(name).join(' '), names[0]);
const maxLength = Math.max(...[...phrases.keys()].map((phrase) => phrase.split(' ').length));
const stop = new Set(
  tokens(
    'with from into that your this will have experience years team work software engineer developer using skills knowledge required ability must should good strong senior development looking about other tools through working build technical systems and the for are you our can who has all опыт работы навыки знание разработки разработчик инженер команды лет более для при или как это что над под нам вас нас',
  ),
);

// Respect token boundaries (Java vs JavaScript, C# vs C++). Keep unfamiliar
// terms for exact matching, including company-specific domain vocabulary.
function concepts(text) {
  const words = tokens(text);
  const result = new Set();
  for (let i = 0; i < words.length; i++) {
    let found;
    for (let n = Math.min(maxLength, words.length - i); n > 0; n--) {
      found = phrases.get(words.slice(i, i + n).join(' '));
      if (found) {
        i += n - 1;
        break;
      }
    }
    const word = words[i];
    if (found) result.add(found);
    else if (word.length >= 3 && !stop.has(word) && /\p{L}/u.test(word)) result.add(word);
  }
  return result;
}

let kernel;
export async function matchRequirements(text, facts) {
  const terms = [...concepts(text)];
  const wanted = new Map(terms.map((term, i) => [term, 't' + i]));
  const sources = { site: [], hh: [], local: [] };
  const rows = [];
  const skills = new Set();
  function evidence(source, id, body) {
    const hits = [...concepts(body)].filter((term) => wanted.has(term));
    if (!hits.length) return;
    const key = 'f' + rows.length;
    rows.push({ id, hits });
    for (const term of hits) if (technical.has(term)) skills.add(term);
    sources[source].push(
      key + ': evidence ' + source + '\n' + hits.map((term) => '  supports ' + wanted.get(term)).join('\n'),
    );
  }
  for (const fact of facts) evidence(fact.source, fact.id, Object.values(fact.direct).join(' '));
  for (const job of experience)
    evidence('site', job.id, [...job.tags, job.role.en, job.role.ru, job.title.en, job.title.ru].join(' '));
  for (const resume of Object.values(resumes))
    for (const job of resume.jobs) evidence('hh', job.id, [job.tools, job.position, job.company].join(' '));
  evidence(
    'hh',
    'skills',
    [...resumes.en.skills, ...resumes.ru.skills, ...resumes.en.about.slice(2), ...resumes.ru.about.slice(2)].join(' '),
  );
  const inputs = Object.entries(sources)
    .filter(([, lines]) => lines.length)
    .map(([name, lines]) => ({ name, text: lines.join('\n') }));
  if (!inputs.length) return { matched: [], missing: terms, scores: {} };
  // Merge scoped evidence in the ontology kernel. Only synthetic identifiers
  // enter its notation. A requirement can never assert itself as a fact.
  kernel ??= loadKernel().catch((error) => {
    kernel = undefined;
    throw error;
  });
  const result = (await kernel).run({ command: 'merge', inputs });
  if (!result.ok || result.conflicts.length || result.isolated.length) throw new Error('Evidence merge failed');
  const matched = new Set();
  const scores = {};
  const support = {};
  for (const group of new Parser().parseGroups(result.lino)) {
    const key = group.element.id;
    if (!key?.startsWith('f')) continue;
    const row = rows[Number(key.slice(1))];
    for (const child of group.children) {
      const [edge, target] = child.element.values;
      if (edge.id !== 'supports') continue;
      const term = terms[Number(target.id.slice(1))];
      if (!row.hits.includes(term) || support[row.id]?.includes(term)) continue;
      (support[row.id] ??= []).push(term);
      matched.add(term);
      scores[row.id] = (scores[row.id] || 0) + (technical.has(term) ? 3 : 1);
    }
  }
  return {
    skills: terms.filter((t) => skills.has(t) && matched.has(t)),
    matched: terms.filter((t) => matched.has(t)),
    missing: terms.filter((t) => !matched.has(t)),
    scores,
    support,
  };
}
