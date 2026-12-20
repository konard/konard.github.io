import { fireEvent, render, screen, within } from '@testing-library/react';
import { buildCv } from './buildCv';
import { documentTree } from './document';
import { markets } from './markets';
import { factsFor } from './facts';
import { matchRequirements } from './match';
import { readNotation, toNested } from '../lino';
import Studio from './Studio';
import CvPage from '../pages/CvPage';

const flatten = (node) => [node, ...(node.children || []).flatMap(flatten)];
const tree = (studio, lang = 'en', style = 'classic') =>
  documentTree(buildCv({ role: 'backend', style, lang }), studio, factsFor(lang, studio.added));

test('market presets set print dimensions and order and preserve destinations in both languages', () => {
  for (const market of Object.keys(markets)) {
    for (const lang of ['en', 'ru']) {
      const doc = tree({ market }, lang, 'technical');
      expect(doc.style.paper).toBe(['us', 'ca', 'usResume'].includes(market) ? 'Letter' : 'A4');
      const nodes = flatten(doc);
      const ids = nodes.map((n) => n.id);
      expect(
        ids.filter((id, i) => ids.indexOf(id) !== i),
        market + ' ' + lang,
      ).toEqual([]);
      expect(nodes.filter((n) => n.url).length).toBeGreaterThan(3);
      expect(nodes.filter((n) => !n.children).every((n) => !!n.text)).toBe(true);
      expect(doc.children[2].id).toBe(markets[market].order[2]);
    }
  }
});

test('vacancy and pinned facts select from the complete history and never invent missing skills', async () => {
  const { scores, skills, support } = await matchRequirements('TradingView, Rust, Postgres, COBOL', factsFor('en'));
  const added = [{ id: 'local-1', job: 'artbridge', direct: 'Edited the catalogue', business: 'Kept pricing current' }];
  const studio = {
    scores,
    support,
    matchOnly: true,
    focus: skills,
    added,
    choices: { 'local-1': true },
    tone: 'business',
    relevant: true,
  };
  const nodes = flatten(tree(readNotation(toNested(studio)).value));
  expect(nodes.find((n) => n.kind === 'job').id).toBe('capico');
  expect(
    nodes
      .filter((n) => n.kind === 'job')
      .every((n) => scores[n.id] || n.id === 'artbridge' || n.children.some((child) => scores[child.id])),
  ).toBe(true);
  expect(nodes.find((n) => n.id === 'local-1').text).toBe('Kept pricing current');
  expect(nodes.find((n) => n.id === 'focus').text).toContain('PostgreSQL');
  expect(nodes.find((n) => n.id === 'evirma.stack').text).toContain('PostgreSQL');
  expect(nodes.map((n) => n.text).join(' ')).not.toMatch(/cobol/i);
});

test('individual overrides win over template settings and follow stable IDs after reordering', () => {
  const studio = {
    templates: { job: { slots: ['where', 'role', 'company', 'bullet'] }, company: { color: '#005599' } },
    blocks: {
      'capico.company': { color: '#aa0000' },
      'evirma.role': { hidden: true },
      document: { order: ['education', 'header'] },
    },
  };
  const nodes = flatten(tree(studio));
  expect(nodes[1].id).toBe('education');
  expect(nodes.find((n) => n.id === 'capico').children[0].kind).toBe('where');
  expect(nodes.find((n) => n.id === 'capico.company').style.color).toBe('#aa0000');
  expect(nodes.find((n) => n.id === 'evirma.company').style.color).toBe('#005599');
  expect(nodes.find((n) => n.id === 'evirma.role').style.hidden).toBe(true);
});

test('visual edits persist, undo, redo, save a copy and return to the original download', async () => {
  const view = render(<CvPage />);
  const paper = () => document.querySelector('.studio-paper');
  await screen.findByText('Vacancy');
  expect(screen.getByText('Download standard PDF')).toBeInTheDocument();
  const heading = paper().querySelector('h2');
  fireEvent.focus(heading);
  heading.textContent = 'Expertise';
  fireEvent.blur(heading);
  expect(paper().querySelector('h2')).toHaveTextContent('Expertise');
  expect(screen.getByText('Download standard PDF')).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText('Undo'));
  expect(paper().querySelector('h2')).toHaveTextContent('Profile');
  fireEvent.click(screen.getByLabelText('Redo'));
  fireEvent.click(screen.getByText('Copies'));
  fireEvent.change(screen.getByLabelText('Copy name'), { target: { value: 'Trading' } });
  fireEvent.click(screen.getByText('Save a copy'));
  fireEvent.click(screen.getByText('Reset editor'));
  expect(paper().querySelector('h2')).toHaveTextContent('Profile');
  fireEvent.click(screen.getByText('Trading'));
  view.unmount();
  render(<CvPage />);
  expect(paper().querySelector('h2')).toHaveTextContent('Expertise');
  fireEvent.click(screen.getByText('Copies'));
  fireEvent.click(screen.getByText('Discard edits and use standard CV'));
  expect(screen.getByText('Download PDF')).toBeInTheDocument();
  expect(screen.getByText('Back to editor')).toBeInTheDocument();
  fireEvent.click(screen.getByText('Back to editor'));
  expect(await screen.findByRole('tree')).toBeInTheDocument();
});

test('a live Russian variant exposes business wording and academic content', () => {
  const cv = buildCv({ lang: 'ru' });
  const config = { studio: { tone: 'business', market: 'academic' } };
  const { container } = render(<Studio cv={cv} config={config} update={() => {}} />);
  const paper = within(container.querySelector('.studio-paper'));
  expect(paper.getByText('Исследования и публикации')).toBeInTheDocument();
  expect(paper.getByText(/Внедрил разработку сервисов/)).toBeInTheDocument();
});

test('a suggested position replaces manual wording everywhere, without changing past job titles', async () => {
  render(<CvPage />);
  fireEvent.click(await screen.findByText('Vacancy'));
  const paper = document.querySelector('.studio-paper');
  const role = paper.querySelector('.sheet-role').textContent;
  fireEvent.change(screen.getByLabelText('Desired title'), { target: { value: 'Programmer' } });
  fireEvent.change(screen.getByPlaceholderText('Paste requirements here'), { target: { value: 'Rust Engineer' } });
  fireEvent.click(screen.getByText('Tailor CV'));
  fireEvent.click(await screen.findByRole('button', { name: 'Rust Developer' }));
  expect(paper.querySelector('.sheet-title')).toHaveTextContent('Rust Developer');
  expect(screen.getByLabelText('Desired title')).toHaveValue('Rust Developer');
  fireEvent.click(screen.getByText('Show relevant jobs first'));
  expect(paper.querySelector('.sheet-role').textContent).toBe(role);
});

test('overlapping sources add one line per distinct match unless pinned', () => {
  const support = { 'evirma.site0': ['Go'], 'evirma.hh1': ['Go'] };
  const draft = { scores: { 'evirma.site0': 3, 'evirma.hh1': 3 }, support, matchOnly: true };
  const bullets = (doc) =>
    flatten(doc)
      .filter((n) => n.kind === 'bullet')
      .map((n) => n.id);
  expect(bullets(tree(draft))).toEqual(['evirma.site0']);
  expect(bullets(tree({ ...draft, choices: { 'evirma.hh1': true } }))).toEqual(['evirma.site0', 'evirma.hh1']);
  expect(flatten(tree({ matchOnly: true })).filter((n) => n.kind === 'job')).not.toHaveLength(0);
});

test('deleting local evidence drops only the terms it alone supported and reset forgets the vacancy', async () => {
  localStorage.clear();
  render(<CvPage />);
  fireEvent.click(await screen.findByText('Facts'));
  fireEvent.change(screen.getByLabelText('What I did'), { target: { value: 'Used Svelte and Rust' } });
  fireEvent.click(screen.getByText('Add to CV'));
  fireEvent.click(screen.getByText('Vacancy'));
  const input = screen.getByPlaceholderText('Paste requirements here');
  fireEvent.change(input, { target: { value: 'Rust, Svelte, COBOL' } });
  fireEvent.click(screen.getByText('Tailor CV'));
  await screen.findByText(/Found in sources/);
  const paper = document.querySelector('.studio-paper');
  expect(paper).toHaveTextContent('Rust, Svelte');
  fireEvent.click(screen.getByText('Facts'));
  fireEvent.click(screen.getByText('Delete'));
  expect(paper.textContent.includes('Svelte')).toBe(false);
  expect(paper).toHaveTextContent('Relevant technologies: Rust');
  fireEvent.click(screen.getByText('Copies'));
  fireEvent.click(screen.getByText('Reset editor'));
  expect(screen.getByPlaceholderText('Paste requirements here')).toHaveValue('');
  localStorage.clear();
});
