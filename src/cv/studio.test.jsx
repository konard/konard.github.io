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
      expect(doc.style.paper).toBe(['us', 'ca'].includes(market) ? 'Letter' : 'A4');
      const nodes = flatten(doc);
      expect(new Set(nodes.map((n) => n.id)).size).toBe(nodes.length);
      expect(nodes.filter((n) => n.url).length).toBeGreaterThan(3);
      expect(nodes.filter((n) => !n.children).every((n) => !!n.text)).toBe(true);
      expect(doc.children[2].id).toBe(markets[market].order[2]);
    }
  }
});

test('vacancy and pinned facts select from the complete history and never invent missing skills', async () => {
  const { scores, skills } = await matchRequirements('TradingView, Rust, Postgres, COBOL', factsFor('en'));
  const added = [{ id: 'local-1', job: 'artbridge', direct: 'Edited the catalogue', business: 'Kept pricing current' }];
  const studio = { scores, focus: skills, added, choices: { 'local-1': true }, tone: 'business', relevant: true };
  const nodes = flatten(tree(readNotation(toNested(studio)).value));
  expect(nodes.find((n) => n.kind === 'job').id).toBe('capico');
  expect(nodes.find((n) => n.id === 'local-1').text).toBe('Kept pricing current');
  expect(nodes.find((n) => n.id === 'focus').text).toContain('PostgreSQL');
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
  fireEvent.click(screen.getByText('Edit CV'));
  const paper = () => document.querySelector('.studio-paper');
  await screen.findByText('CV editor');
  expect(screen.queryByText('Download PDF')).toBeNull();
  const heading = paper().querySelector('h2');
  fireEvent.focus(heading);
  heading.textContent = 'Expertise';
  fireEvent.blur(heading);
  expect(paper().querySelector('h2')).toHaveTextContent('Expertise');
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
});

test('a live Russian variant exposes business wording and academic content', () => {
  const cv = buildCv({ lang: 'ru' });
  const config = { studio: { tone: 'business', market: 'academic' } };
  const { container } = render(<Studio cv={cv} config={config} update={() => {}} />);
  const paper = within(container.querySelector('.studio-paper'));
  expect(paper.getByText('Исследования и публикации')).toBeInTheDocument();
  expect(paper.getByText(/Внедрил разработку сервисов/)).toBeInTheDocument();
});
