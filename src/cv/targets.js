import { Parser } from 'links-notation';
import market from '../data/market-titles.lino?raw';
import dictionary from '../data/position-synonyms.lino?raw';

export const clean = (text) => text.normalize('NFC').trim().replace(/\s+/gu, ' ');
const key = (text) => clean(text).toLowerCase();
const groups = (text) => new Parser().parseGroups(text);
const fields = (group) => group.element.values.map(({ id }) => clean(id));

// Keep metadata outside the shared dictionary. The automation parser rejects
// extra fields. Each language rule lists its translation as the first alias.
export const seed = { version: 1, source: 'konard/konard.github.io#56', date: '2026-12-16' };
export const catalog = groups(dictionary).map((group) => {
  const [tag, position] = fields(group);
  const children = Object.fromEntries(group.children.map((child) => [fields(child)[0], child]));
  const language = fields(children.language)[1];
  const synonyms = children.synonyms.children.map((item) => fields(item)[0]);
  if (
    tag !== 'position' ||
    !position ||
    !['en', 'ru'].includes(language) ||
    !synonyms.length ||
    fields(children.include_in_about)[1] !== 'false'
  )
    throw new Error('Invalid position dictionary');
  const title = { [language]: position, [language === 'en' ? 'ru' : 'en']: synonyms[0] };
  const seniority = /Developer|Engineer|Administrator/.test(title.en)
    ? ['Junior', 'Middle', 'Senior'].map((level) => level + ' ' + position)
    : [];
  return { ...seed, position, language, title, synonyms, seniority };
});

// The compact extension is one bilingual group per line. Adjacent market
// titles are suggestions only. Seniority is never asserted automatically.
for (const group of groups(market)) {
  const [en, ru, ...names] = fields(group);
  for (const language of ['en', 'ru']) {
    const position = language === 'en' ? en : ru;
    catalog.push({
      version: 2,
      source: 'konard/konard.github.io#58',
      date: '2026-12-20',
      position,
      language,
      title: { en, ru },
      synonyms: [language === 'en' ? ru : en, ...names],
    });
  }
}

export function suggestedPositions(text, lang, entries = []) {
  const normalize = (value) =>
    ' ' +
    key(value)
      .replace(/[^\p{L}\p{N}+#.]+/gu, ' ')
      .replace(/\.(?= |$)/g, '') +
    ' ';
  const vacancy = normalize(text);
  const matches = (name) => name.length >= 3 && vacancy.includes(normalize(name));
  const positions = catalog
    .filter((rule) => rule.language === lang && [rule.position, ...rule.synonyms].some(matches))
    .map((rule) => rule.position);
  for (const entry of entries) if (entry.verified && matches(entry.name)) positions.push(entry.position);
  return [...new Set(positions)];
}

export function harvest(text) {
  const names = groups(text).map((group) => {
    const [tag, title, ...extra] = fields(group);
    if (tag !== 'title' || !title || extra.length || group.children.length) throw new Error('Invalid title');
    return title;
  });
  if (!names.length) throw new Error('Empty harvest');
  return names;
}

export function additions(position, entries, names, source, date) {
  const seen = new Set([position, ...entries.map((entry) => entry.name), 'Prompt design', 'Промпт-дизайн'].map(key));
  return names
    .map(clean)
    .filter((name) => {
      if (!name || seen.has(key(name))) return false;
      seen.add(key(name));
      return true;
    })
    .map((name) => ({ position, name, source, date, verified: false, included: false }));
}

export function aliases(rule, entries) {
  const saved = entries.filter((item) => item.position === rule.position);
  const defaults = additions(rule.position, [], rule.synonyms, rule.source, rule.date);
  const rows = new Map(defaults.map((item) => [key(item.name), item]));
  for (const item of saved) rows.set(key(item.name), item);
  return [...rows.values()];
}

export function targetGroups(targets, entries) {
  const seen = new Set(targets.map(key));
  return targets.map((position) => ({
    position,
    names: entries
      .filter((item) => {
        if (item.position !== position || !item.verified || !item.included || seen.has(key(item.name))) return false;
        seen.add(key(item.name));
        return true;
      })
      .map((item) => item.name),
  }));
}
