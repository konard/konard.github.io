import { fireEvent, render, screen, within } from '@testing-library/react';
import { chooseSelect } from '../test/select';
import CvPage from '../pages/CvPage';
import { catalog, harvest, additions, suggestedPositions } from './targets';
import { buildCv } from './buildCv';
import CvDocument from './CvDocument';

test('each dictionary rule has a reciprocal translation, seed provenance and an opt-in list', () => {
  expect(catalog.length).toBeGreaterThanOrEqual(240);
  for (const rule of catalog) {
    expect(
      catalog.find((other) => other.language !== rule.language && other.position === rule.synonyms[0])?.synonyms[0],
    ).toBe(rule.position);
    expect(rule.source).toBe('konard/konard.github.io#' + (rule.version === 1 ? 56 : 58));
    expect(rule.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
  expect(() => harvest("title 'Example'\nposition Wrong")).toThrow();
  expect(
    additions('DevOps Engineer', [], [' devops  engineer ', 'SRE', 'sre', 'Промпт-дизайн'], 'hh.ru', '2026-12-16'),
  ).toEqual([
    { position: 'DevOps Engineer', name: 'SRE', source: 'hh.ru', date: '2026-12-16', verified: false, included: false },
  ]);
});

test('vacancy suggestions use complete titles and reviewed local aliases', () => {
  const entries = [
    { position: 'Custom role', name: 'New Specialist', verified: true },
    { position: 'Draft', name: 'New Specialist', verified: false },
  ];
  const result = suggestedPositions('New Specialist, Rust Engineer. JavaScript Developer', 'en', entries);
  expect(result).toContain('Custom role');
  expect(result).toContain('Rust Developer');
  expect(result).not.toContain('Draft');
  expect(result).not.toContain('Java Developer');
});

test.each([
  ['en', 'DevOps Engineer', 'Also known as', 'same position', 'Prompt design'],
  ['ru', 'DevOps-инженер', 'Также известна как', 'одной и той же должности', 'Промпт-дизайн'],
])('disclosure, skills and multiple targets in %s', (lang, title, label, disclosure, skill) => {
  const targets = [title, 'CTO'];
  const entries = targets.map((position) => ({ position, name: 'SRE', verified: true, included: true }));
  const cv = buildCv({ lang, config: { targets, entries, promptDesign: true } });
  expect(cv.jobs).toEqual(buildCv({ lang }).jobs);
  const { container } = render(<CvDocument cv={cv} />);
  expect(container.querySelector('.cv__title')).toHaveTextContent(title);
  expect(container.querySelector('.cv__header')).toHaveTextContent('CTO');
  for (const section of ['profile', 'strengths']) {
    const node = container.querySelector('.cv__section--' + section);
    expect(node.textContent.match(/SRE/g)).toHaveLength(1);
    if (section === 'profile') {
      expect(node).toHaveTextContent(label);
      expect(node).toHaveTextContent(disclosure);
    } else expect(node).toHaveTextContent(skill);
  }
});

test('review, verify and include separately, persist locally and isolate variants', async () => {
  const view = render(<CvPage />);
  await screen.findByText('Vacancy');
  chooseSelect(screen.getByLabelText('Target position'), 'DevOps Engineer');
  fireEvent.change(screen.getByLabelText('New synonym'), { target: { value: 'DevOps Specialist' } });
  fireEvent.click(screen.getByText('Add'));
  expect(screen.getByText('DevOps Specialist')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'hh.ru' } });
  fireEvent.change(screen.getByLabelText('position-titles.lino'), {
    target: { value: "title 'Platform Engineer'\ntitle SRE" },
  });
  fireEvent.click(screen.getByText('Review'));
  expect(screen.getAllByText(/Accept suggestion/)).toHaveLength(1);
  expect(localStorage.getItem('cv.targets.v1.all.classic.en')).not.toContain('Platform Engineer');
  fireEvent.click(screen.getByText(/Accept suggestion/));
  const row = () =>
    within(within(document.querySelector('.cv-aliases')).getByText('Platform Engineer').closest('.cv-alias'));
  const profile = () => document.querySelector('[data-piece="profile"]');
  expect(row().getByText(/hh.ru/)).toBeInTheDocument();
  expect(row().getByLabelText('Include')).toBeDisabled();
  fireEvent.click(row().getByLabelText('Suggested'));
  expect(profile()).not.toHaveTextContent('Platform Engineer');
  fireEvent.click(row().getByLabelText('Include'));
  expect(profile()).toHaveTextContent('Platform Engineer');
  chooseSelect(screen.getByLabelText('Style'), 'compact');
  expect(profile()).not.toHaveTextContent('Platform Engineer');
  chooseSelect(screen.getByLabelText('Style'), 'classic');
  view.unmount();
  render(<CvPage />);
  expect(profile()).toHaveTextContent('Platform Engineer');
  fireEvent.click(row().getByLabelText('Verified by me'));
  expect(profile()).not.toHaveTextContent('Platform Engineer');
  localStorage.removeItem('cv.targets.v1.all.classic.en');
});

test('custom roles outside the catalog persist and retain review controls', async () => {
  const view = render(<CvPage />);
  await screen.findByText('Vacancy');
  const title = 'Distributed Storage Specialist';
  const field = screen.getByLabelText('Search or type any job title');
  fireEvent.change(field, { target: { value: title } });
  fireEvent.submit(field.closest('form'));
  view.unmount();
  render(<CvPage />);
  expect(document.querySelector('.sheet-title')).toHaveTextContent(title);
  expect(screen.getByLabelText('New synonym')).toBeInTheDocument();
  localStorage.removeItem('cv.targets.v1.all.classic.en');
});
