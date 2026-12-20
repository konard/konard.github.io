import { localized } from '../i18n/localizer';
import { experience } from '../data/experience';
import { achievements, publications } from '../data/profile';
import { formatPeriod } from './paths';
import { markets } from './markets';
import { resumes } from './facts';

import { line, block, section, referenceFacts, referenceJob, referenceSections } from './reference';
const list = (id, items) => items.map((item, i) => line(id + i, 'item', item));
const urlLabel = (url) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
const rank = (order, key) => (order.includes(key) ? order.indexOf(key) : order.length);

function employment(cv, studio, facts) {
  const { lang, labels } = cv;
  const { scores = {}, choices = {}, tone, support = {} } = studio;
  const hh = studio.market === 'ru';
  const reference = hh || studio.market === 'usResume';
  const useProfile = cv.tailored || cv.style === 'compact';
  const filter =
    studio.matchOnly && experience.some((job) => scores[job.id] || facts.some((f) => f.job === job.id && scores[f.id]));
  const resume = resumes[lang];
  const shown = new Map(cv.jobs.map((job) => [job.id, job]));
  const jobs = experience
    .map((job) => {
      const base = shown.get(job.id);
      const saved = resume.jobs.find((entry) => entry.id === job.id);
      const candidates = facts.filter((fact) => fact.job === job.id);
      const score = Math.max(scores[job.id] || 0, ...candidates.map((fact) => scores[fact.id] || 0));
      const pinned = candidates.filter((f) => choices[f.id]);
      // Start from the example's employers unless the user chose a role or a short version.
      const inSelection = reference && !useProfile ? saved : base;
      if (!score && !pinned.length && (filter || (!studio.full && !inSelection))) return null;
      const selected = new Set(base?.bullets.map((text) => candidates.find((fact) => fact.direct[lang] === text)?.id));
      if (base && job.id === 'kaiten' && cv.style !== 'compact') selected.add('kaiten.hh0');
      const count = Math.max(cv.style === 'compact' ? 1 : 2, selected.size);
      if (score) {
        const matches = candidates
          .filter((f) => scores[f.id] && choices[f.id] !== false)
          .sort((a, b) => scores[b.id] - scores[a.id]);
        if (matches.length || filter) {
          selected.clear();
          // Prefer coverage over repeating a longer HH version of a site bullet.
          const covered = new Set();
          if (!matches.length) selected.add(candidates[0].id);
          for (const fact of matches) {
            const terms = support[fact.id] || [fact.id];
            if (terms.every((term) => covered.has(term))) continue;
            selected.add(fact.id);
            terms.forEach((term) => covered.add(term));
            if (selected.size === count) break;
          }
        }
      }
      const title = job.id === 'linksplatform' ? job.role[lang] : saved?.position || job.role[lang];
      if (reference) {
        const entry = saved ?? {
          id: job.id,
          company: job.title[lang],
          website: job.url?.replace(/^https:\/\//, ''),
          industries: [],
          start: job.start,
          end: job.end || 'present',
          toolsLabel: labels.stackLine + ':',
          tools: job.tags.join(', '),
        };
        const chosen =
          filter || (useProfile && base) || !saved
            ? candidates.filter((f) => selected.has(f.id))
            : referenceFacts(saved, candidates, lang, hh);
        if (!chosen.length && !pinned.length) chosen.push(candidates[0]);
        const lines = [...new Set([...chosen, ...pinned])]
          .filter((f) => choices[f.id] !== false)
          .map((f) => line(f.id, 'bullet', f.render(lang, studio.tones?.[f.id] || tone)));
        return {
          start: entry.start,
          end: entry.end,
          score,
          node: referenceJob(entry, title, lines, studio.tools ?? hh, cv, hh),
        };
      }
      const included = candidates.filter((fact) => choices[fact.id] ?? selected.has(fact.id));
      if (!base && !included.length && choices[candidates[0].id] !== false) included.push(candidates[0]);
      const period = formatPeriod(job.start, job.end, lang);
      const place = job.location?.[lang] || saved?.area;
      const items = [
        line(job.id + '.company', 'company', saved?.company || job.title[lang]),
        line(job.id + '.role', 'role', title),
        line(job.id + '.where', 'where', [period, place].filter(Boolean).join(' · ')),
        ...included.map((fact) => line(fact.id, 'bullet', fact.render(lang, studio.tones?.[fact.id] || tone))),
      ];
      if (cv.style === 'technical' || studio.tools)
        items.push(line(job.id + '.stack', 'stack', labels.stackLine + ': ' + (saved?.tools || job.tags.join(', '))));
      else if (filter) {
        const tools = (support[job.id] || []).filter(
          (term) => studio.focus?.includes(term) && !included.some((fact) => support[fact.id]?.includes(term)),
        );
        if (tools.length) items.push(line(job.id + '.stack', 'stack', labels.stackLine + ': ' + tools.join(', ')));
      }
      return { start: job.start, end: job.end || '9999', score, node: block(job.id, 'job', items) };
    })
    .filter(Boolean)
    .sort(
      (a, b) =>
        (studio.relevant ? b.score - a.score : 0) || b.end.localeCompare(a.end) || b.start.localeCompare(a.start),
    );
  const content = jobs.map((job) => job.node);
  if (cv.earlier && !filter && !reference) {
    const earlier = cv.earlier
      .split(' · ')
      .filter(
        (item) =>
          !jobs.some(({ node }) => item.startsWith(experience.find((job) => job.id === node.id).title[lang] + ' (')),
      );
    if (earlier.length) content.push(line('earlier', 'paragraph', labels.earlier + ': ' + earlier.join(' · ')));
  }
  return section('experience', labels.experience, content);
}

export function documentTree(cv, studio, facts) {
  const { lang, labels, targets } = cv;
  const { company, market = 'international', extra = [], matched = [] } = studio;
  const resume = resumes[lang];
  const preset = markets[market];
  const t = (en, ru) => (lang === 'en' ? en : ru);
  const header = block('header', 'header', [
    line('name', 'name', cv.name),
    line('title', 'title', cv.title),
    company && line('company', 'application', t('Application to ', 'Отклик в ') + company),
    targets.length > 1 &&
      line(
        'other',
        'paragraph',
        localized('cvOtherPositions')[lang] +
          ': ' +
          targets
            .slice(1)
            .map((target) => target.position)
            .join(', '),
      ),
    block('contacts', 'contacts', [
      line('location', 'contact', cv.location),
      ...cv.contacts.map((c) => line(c.id, 'contact', c.label + ': ' + c.text, c.url)),
    ]),
  ]);
  const aliases = targets.filter((target) => target.names.length);
  const summary =
    market === 'vn'
      ? t('Career objective', 'Карьерная цель')
      : market === 'us' || market === 'usResume'
        ? t('Professional summary', 'Профессиональное резюме')
        : labels.profile;
  const profile = section('profile', targets.length ? localized('cvAbout')[lang] : summary, [
    line('intro', 'paragraph', cv.profile),
    ...aliases.map((target) =>
      line(
        'aliases.' + targets.indexOf(target),
        'paragraph',
        (targets.length > 1 ? target.position + ' · ' : '') +
          localized('cvAliases')[lang] +
          ': ' +
          target.names.join(', '),
      ),
    ),
    aliases.length && line('disclosure', 'paragraph', localized('cvDisclosure')[lang]),
    ...(studio.about && market !== 'ru' ? list('about', resume.about) : []),
  ]);
  const skills = section('strengths', cv.style === 'technical' || market === 'in' ? labels.stack : labels.strengths, [
    studio.focus?.length &&
      line('focus', 'skill', t('Relevant technologies', 'Подходящие технологии') + ': ' + studio.focus.join(', ')),
    ...(studio.skills ? [line('hh.skills', 'skill', resume.skills.join(', '))] : []),
    ...cv.strengths
      .map((s, i) => ({
        ...line(s.id || 'strength' + i, 'skill', s.label + ': ' + s.items.join(', ')),
        score: matched.filter((term) => s.items.some((item) => item.toLowerCase() === term.toLowerCase())).length,
      }))
      .sort((a, b) => b.score - a.score),
  ]);
  const projects = section('products', cv.style === 'technical' ? labels.projects : labels.products, [
    ...cv.products.map((p) =>
      block(p.id + '.product', 'project', [
        line(p.id + '.name', 'projectName', p.name),
        cv.style !== 'compact' && line(p.id + '.summary', 'description', p.summary),
        line(p.id + '.url', 'link', urlLabel(p.url), p.url),
        ...(cv.style === 'technical'
          ? p.packages.map((pkg, i) => line(p.id + '.pkg' + i, 'link', pkg.registry, pkg.url))
          : []),
      ]),
    ),
    ...cv.registries.map((r, i) =>
      line('registry' + i, 'link', r.name + ': ' + r.text + ' · ' + urlLabel(r.url), r.url),
    ),
  ]);
  const education = section('education', labels.education, [
    ...cv.education.map((e, i) =>
      block('education' + i, 'school', [
        line('degree' + i, 'degree', e.title),
        line('detail' + i, 'description', e.detail),
        line('year' + i, 'year', e.period),
      ]),
    ),
    line('languages', 'paragraph', labels.languages + ': ' + cv.languages.join('; ')),
  ]);
  const history = employment(cv, studio, facts);
  const reference = market === 'ru' || market === 'usResume';
  const sections = reference
    ? referenceSections(cv, studio, resume, header, profile, skills, history, t)
    : [header, profile, skills, history, projects, education];
  if (!reference && cv.practices.length)
    sections.push(section('practices', labels.practices, list('practice', cv.practices)));
  if (cv.style === 'academic' || market === 'academic' || studio.research)
    sections.push(
      section('research', labels.research, [
        ...publications.map((p, i) =>
          line(
            'paper' + i,
            'link',
            p.date.slice(0, 4) + ' — ' + p.title + ' (' + p.venue + ') · ' + urlLabel(p.url),
            p.url,
          ),
        ),
        ...list(
          'highlight',
          achievements.map((a) => a[lang]),
        ),
      ]),
    );
  sections.sort((a, b) => rank(preset.order, a.id) - rank(preset.order, b.id));

  function configure(node, parent) {
    const { templates = {}, blocks = {} } = studio;
    const style = {
      ...(node.id === 'document' ? preset.style : {}),
      ...node.defaults,
      ...templates[node.kind],
      ...blocks[node.id],
    };
    const result = { ...node, style, parent };
    if (node.children) {
      const children = [...node.children, ...extra.filter((item) => item.parent === node.id)];
      const order = style.order || [];
      const sorted = children.sort(
        (a, b) =>
          rank(order, a.id) - rank(order, b.id) || rank(style.slots || [], a.kind) - rank(style.slots || [], b.kind),
      );
      result.children = sorted.map((child) => configure(child, result));
    } else {
      const text = style.text ?? node.text;
      result.displayText = typeof style.pattern === 'string' ? style.pattern.replaceAll('{text}', () => text) : text;
    }
    return result;
  }
  return configure({ ...block('document', 'document', sections), market });
}
