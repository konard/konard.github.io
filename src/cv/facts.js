import { LinkNetwork, LinkQuery, TranslationRule, TranslationRuleSet } from 'meta-language';
import { Parser } from 'links-notation';
import en from '../data/hh/cv.en.lino?raw';
import ru from '../data/hh/cv.ru.lino?raw';
import { experience } from '../data/experience';
import { benefits, hhBenefits, summaryBenefits } from './benefits';

const fields = (group) => group.element.values.map(({ id }) => id);
const children = (node) => Object.fromEntries(node.children.map((child) => [fields(child)[0], child]));
const lines = (group) => group.children.map((child) => fields(child)[0].trim()).filter(Boolean);
const attributes = (group) => Object.fromEntries(group.children.filter((child) => !child.children.length).map(fields));

function readResume(text) {
  const [root] = new Parser().parseGroups(text);
  const { skills, about, jobs } = children(root);
  return {
    ...attributes(root),
    skills: lines(skills),
    about: lines(about),
    jobs: jobs.children.map((job) => {
      const { description, industries } = children(job);
      const entries = lines(description);
      const period = attributes(job);
      // LinksPlatform's full-time contract is a subset of its lifetime.
      const record = experience.find((item) => (item.employment || item).start === period.start);
      return {
        ...period,
        id: record.id,
        industries: industries.children.map(attributes),
        descriptions: entries.slice(0, -2),
        toolsLabel: entries.at(-2),
        tools: entries.at(-1),
      };
    }),
  };
}
export const resumes = { en: readResume(en), ru: readResume(ru) };

function statement(job, source, index, direct, impact, topics = []) {
  const id = job + '.' + source + index;
  const network = new LinkNetwork();
  const rule = new TranslationRule(id, LinkQuery.byTerm('concept:' + id));
  for (const [i, lang] of ['en', 'ru'].entries()) {
    network.insertConceptExpression(id, lang, direct[lang]);
    rule.withTemplate(lang, direct[lang]).withTemplate(lang + '-business', impact[i]);
  }
  const translations = new TranslationRuleSet(job, [rule]);
  return {
    id,
    job,
    source,
    topics,
    direct,
    render: (lang, tone) => translations.render(tone === 'business' ? lang + '-business' : lang, network),
  };
}

// The npm adapter is listed before Hasura in Russian. Do not zip those lines.
// The demo-projects subheading is context for the next nine statements.
const deepOrder = { 4: 5, 5: 7, 6: 4, 7: 8, 8: 6 };
export const statements = experience.flatMap((job) => {
  const site = job.bullets.map((bullet, i) => statement(job.id, 'site', i, bullet, benefits[job.id][i], bullet.topics));
  site.push(statement(job.id, 'site', 'Summary', job.summary, summaryBenefits[job.id]));
  const find = (resume) => resume.jobs.find((entry) => entry.id === job.id);
  const english = find(resumes.en);
  if (!english) return site;
  const russian = find(resumes.ru);
  const saved = english.descriptions.flatMap((line, i) => {
    const value = hhBenefits[job.id][i];
    if (value === null) return [];
    const impact = typeof value === 'number' ? benefits[job.id][value - 1] : value;
    const index = job.id === 'deep-foundation' ? (deepOrder[i] ?? i) : i;
    const direct = { en: line, ru: russian.descriptions[index] };
    return [statement(job.id, 'hh', i, direct, impact)];
  });
  return [...site, ...saved];
});

export function factsFor(lang, added = []) {
  return [
    ...statements,
    ...added.map(({ id, job, direct, business }) => ({
      id,
      job,
      source: 'local',
      direct: { [lang]: direct },
      render: (_, tone) => (tone === 'business' && business ? business : direct),
    })),
  ];
}
