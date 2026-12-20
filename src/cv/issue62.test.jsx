import { fireEvent, render, screen, within } from '@testing-library/react';
import { toNested } from '../lino';
import { chooseSelect } from '../test/select';
import CvPage from '../pages/CvPage';
import { buildCv } from './buildCv';
import { documentTree } from './document';
import { factsFor, resumes } from './facts';

const flatten = (node) => [node, ...(node.children || []).flatMap(flatten)];
const preset = (market, lang, studio = {}) =>
  flatten(documentTree(buildCv({ lang }), { market, ...studio }, factsFor(lang)));

beforeEach(() => localStorage.clear());

test('Overview and CV are distinct and a fresh or legacy CV opens directly in the editor', async () => {
  localStorage.setItem('cv.targets.v1.all.classic.en', toNested({ targets: [], entries: [], studio: null }));
  render(<CvPage />);
  const menu = within(document.querySelector('.pages'));
  expect(menu.getByText('Overview')).toHaveAttribute('href', '/');
  expect(menu.getByText('CV')).toHaveAttribute('href', '/cv/');
  expect(menu.getByText('CV')).toHaveAttribute('aria-current', 'page');
  expect(screen.queryByText('Edit CV')).toBeNull();
  await screen.findByText('Vacancy');
  expect(document.querySelector('.sheet-name')).toHaveAttribute('contenteditable', 'plaintext-only');
  expect(document.querySelector('select,datalist,input[type=color]')).toBeNull();
  expect(screen.getByLabelText('Market preset')).toHaveClass('ui-select');
});

test('the tree exposes nested and hidden blocks and can apply a template across local overrides', async () => {
  render(<CvPage />);
  const outline = within(await screen.findByRole('tree'));
  const section = outline.getByRole('treeitem', { name: /Section.*Profile/ });
  fireEvent.keyDown(section, { key: 'ArrowRight' });
  expect(section).toHaveAttribute('aria-expanded', 'true');
  fireEvent.keyDown(section, { key: 'ArrowRight' });
  const heading = outline.getByRole('treeitem', { name: /Heading.*Profile/ });
  expect(heading).toHaveFocus();
  fireEvent.change(screen.getByLabelText('Block text'), { target: { value: 'My profile' } });
  chooseSelect(screen.getByLabelText('Typeface'), 'Georgia');
  const headings = () => [...document.querySelectorAll('.sheet-heading')];
  expect(headings().filter((h) => h.style.fontFamily === 'Georgia')).toHaveLength(1);
  fireEvent.click(screen.getByText(/All · Heading/));
  chooseSelect(screen.getByLabelText('Typeface'), 'Verdana');
  expect(headings().every((h) => h.style.fontFamily === 'Verdana')).toBe(true);
  fireEvent.change(screen.getByLabelText('Text template'), { target: { value: '* {text} *' } });
  expect(headings()[0]).toHaveTextContent('* My profile *');
  expect(headings()[1]).toHaveTextContent('* Core strengths *');
  fireEvent.click(screen.getByText('Hide'));
  expect(headings()).toHaveLength(0);
  expect(outline.getByRole('treeitem', { name: /Hidden.*Heading.*My profile/ })).toBeInTheDocument();
  fireEvent.click(screen.getByText('Show'));
  expect(headings().length).toBeGreaterThan(3);
  fireEvent.change(screen.getByLabelText('Text template'), { target: { value: 'Shared heading' } });
  fireEvent.click(screen.getByText('This block'));
  expect(screen.getByLabelText('Block text')).toHaveValue('Shared heading');
  fireEvent.change(screen.getByLabelText('Block text'), { target: { value: 'Exception' } });
  expect(headings()[0]).toHaveTextContent('Exception');
  expect(headings()[1]).toHaveTextContent('Shared heading');
  expect(outline.getByRole('treeitem', { name: /^Heading.*Exception/ })).toBeInTheDocument();
  fireEvent.click(screen.getByText(/All · Heading/));
  fireEvent.change(screen.getByLabelText('Text template'), { target: { value: '* {text} *' } });
  expect(headings()[0]).toHaveTextContent('* Exception *');
});

test.each(['en', 'ru'])('HH includes the complete source in its own order in %s', (lang) => {
  const resume = resumes[lang];
  const nodes = preset('ru', lang);
  const content = nodes
    .map((n) => n.text)
    .filter(Boolean)
    .join('\n');
  expect(nodes.filter((n) => n.kind === 'job').map((n) => n.id)).toEqual(resume.jobs.map((j) => j.id));
  expect(content).toContain(resume.title);
  for (const entry of [...resume.skills, ...resume.about]) expect(content).toContain(entry);
  for (const job of resume.jobs) {
    const text = flatten(nodes.find((n) => n.id === job.id))
      .map((n) => n.text)
      .join('\n');
    let index = -1;
    for (const entry of [
      job.company,
      job.id === 'linksplatform' ? (lang === 'en' ? 'Owner' : 'Владелец') : job.position,
      ...job.descriptions,
      job.toolsLabel,
      job.tools,
    ]) {
      const next = text.indexOf(entry, index + 1);
      expect(next, job.id + ' ' + entry).toBeGreaterThan(index);
      index = next;
    }
  }
});

test('US two-page example keeps technical skills, dated work and earlier experience', () => {
  const nodes = preset('usResume', 'en');
  expect(nodes[0].style.paper).toBe('Letter');
  expect(nodes.filter((n) => n.kind === 'heading').map((n) => n.text)).toEqual([
    'Professional summary',
    'Technical skills',
    'Professional experience',
    'Earlier experience',
    'Education',
    'Languages',
  ]);
  expect(nodes.filter((n) => n.kind === 'job')).toHaveLength(12);
  expect(nodes.find((n) => n.id === 'continuation').style.breakBefore).toBe(true);
  expect(nodes.find((n) => n.id === 'linksplatform.where').text).toContain('Jan 2015');
  expect(nodes.find((n) => n.id === 'linksplatform.role').text).toContain('Owner');
});

test('reference layouts keep target aliases, optional skills and manually pinned facts', () => {
  for (const market of ['ru', 'usResume']) {
    const cv = buildCv({
      lang: 'en',
      config: {
        targets: ['Engineer'],
        entries: [{ position: 'Engineer', name: 'Engineer II', verified: true, included: true }],
        promptDesign: true,
      },
    });
    const studio = { market, choices: { 'deep-gpt.site0': true, 'evirma.hh0': false }, tools: false };
    const nodes = flatten(documentTree(cv, studio, factsFor('en')));
    expect(nodes.find((n) => n.id === 'keywords').text).toContain('Engineer II');
    expect(nodes.find((n) => n.id === 'promptDesign').text).toContain('Prompt design');
    expect(nodes.find((n) => n.id === 'title').text).toBe('Engineer');
    expect(nodes.some((n) => n.id === 'deep-gpt.site0')).toBe(true);
    expect(nodes.some((n) => n.id === 'evirma.hh0' || n.kind === 'stack')).toBe(false);
  }
});

test.each(['ru', 'usResume'])('%s uses the selected profile until All employers is checked', (market) => {
  const cv = buildCv({ role: 'rust', lang: 'en' });
  const nodes = (options) => flatten(documentTree(cv, { market, ...options }, factsFor('en')));
  const employers = (options) =>
    nodes(options)
      .filter((n) => n.kind === 'job')
      .map((n) => n.id);
  expect(employers().sort()).toEqual(cv.jobs.map((j) => j.id).sort());
  expect(nodes().find((n) => n.id === 'intro').text).toBe(cv.profile);
  expect(employers({ full: true })).toHaveLength(15);
  expect(employers({ choices: { 'artbridge.site0': true } })).toContain('artbridge');
  const compact = buildCv({ style: 'compact', lang: 'en' });
  const shortened = flatten(documentTree(compact, { market }, factsFor('en')));
  expect(shortened.filter((n) => n.kind === 'job')).toHaveLength(compact.jobs.length);
});

test('stored portrait values cannot load remote images or invalid base64', async () => {
  for (const photo of ['https://example.invalid/photo.png', 'data:image/png;base64,abcde']) {
    const studio = { market: 'ru', blocks: { portrait: { photo } } };
    localStorage.setItem('cv.targets.v1.all.classic.en', toNested({ targets: [], entries: [], studio }));
    const view = render(<CvPage />);
    const image = await screen.findByAltText('Konstantin Diachenko');
    expect(image.getAttribute('src')).toContain('portrait.jpg');
    view.unmount();
  }
});
