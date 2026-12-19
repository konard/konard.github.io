import { chooseSelect } from '../test/select';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Layout from '../components/Layout';
import { readStored } from '../settings/notation';
import { DEFAULTS, FIELDS } from '../settings/schema';
import { getSettings, setSettings, STORAGE_KEY } from '../settings/store';
import SettingsPage, { formatValue } from './SettingsPage';

const root = document.documentElement;
const stored = () => readStored(window.localStorage.getItem(STORAGE_KEY));
const field = (key) => FIELDS.find((f) => f.key === key);

describe('settings page (issue #13)', () => {
  it('is linked from the footer of every page', () => {
    render(
      <Layout page="art">
        <p>content</p>
      </Layout>,
    );
    const link = within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Settings' });
    expect(link).toHaveAttribute('href', '/settings/');
  });

  it('applies a change to the page at once and remembers it in this browser', () => {
    render(<SettingsPage />);
    const step = screen.getByLabelText('Step');
    fireEvent.change(step, { target: { value: '150' } });
    expect(root.style.getPropertyValue('--rain-step')).toBe('150ms');
    expect(stored()).toEqual({ 'rain.step': 150 });
    expect(screen.getByText('150 ms')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Only real references (no references to 0)'));
    expect(getSettings()['rain.real']).toBe(true);
    expect(root.dataset.rainReal).toBe('true');
  });

  it('finds every applicable corner level once and omits unavailable levels', () => {
    render(<SettingsPage />);
    const search = within(document.querySelector('.editor-find'));
    fireEvent.change(search.getByRole('searchbox'), { target: { value: 'corner.controlScale' } });
    const results = search.getAllByRole('button').map((button) => button.textContent);
    expect(results).toHaveLength(6);
    for (const id of ['button', 'field', 'tab', 'chip', 'menu', 'nav']) {
      const label = document.getElementById('level-' + id).textContent;
      expect(results.filter((text) => text.includes(' · ' + label + ' · '))).toHaveLength(1);
    }
  });

  it('shows the options of the chosen skin only', () => {
    setSettings({ 'skin.name': 'glass' });
    render(<SettingsPage />);
    expect(document.getElementById('glass')).toBeInTheDocument();
    expect(document.getElementById('liquid')).toBeNull();
    chooseSelect(screen.getByRole('combobox', { name: 'Skin' }), 'futuristic');
    expect(root.dataset.skinName).toBe('futuristic');
    expect(document.getElementById('glass')).toBeNull();
    expect(document.getElementById('futuristic')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ares' }));
    expect(root.dataset.futurePalette).toBe('ares');
    expect(screen.getByRole('button', { name: 'Ares' })).toHaveAttribute('aria-pressed', 'true');
    chooseSelect(screen.getByRole('combobox', { name: 'Skin' }), 'liquid');
    expect(document.getElementById('liquid')).toBeInTheDocument();
  });

  it('resets one setting, a section or everything', () => {
    setSettings({ 'rain.step': 150, 'rain.glow': 20, 'grid.size': 96 });
    render(<SettingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Back to the default: Step' }));
    expect(stored()).toEqual({ 'rain.glow': 20, 'grid.size': 96 });
    const rain = document.getElementById('rain');
    fireEvent.click(within(rain).getByRole('button', { name: 'Reset' }));
    expect(stored()).toEqual({ 'grid.size': 96 });
    fireEvent.click(screen.getByRole('button', { name: 'Reset everything' }));
    expect(getSettings()).toEqual(DEFAULTS);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('button', { name: 'Reset everything' })).toBeDisabled();
  });

  it('shows the changes in Links Notation and loads pasted settings (issue #47)', () => {
    setSettings({ 'skin.name': 'liquid' });
    render(<SettingsPage />);
    expect(screen.getByLabelText('Changed settings').textContent).toBe('settings:\n  skin.name liquid');

    const paste = screen.getByLabelText('Paste settings or saved looks to load them');
    fireEvent.change(paste, { target: { value: 'settings:\n  grid.size 96\n  nebula.fps 1000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Load' }));
    // Loading replaces the settings: what is not pasted goes back to the default.
    expect(stored()).toEqual({ 'grid.size': 96, 'nebula.fps': 60 });
    expect(document.querySelector('#share .settings__status')).toHaveTextContent('Settings loaded.');

    // Settings copied as JSON before still load.
    fireEvent.change(paste, { target: { value: '{"grid.size": 64}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Load' }));
    expect(stored()).toEqual({ 'grid.size': 64 });

    for (const value of ['[1, 2]', 'colors:\n  red 1', '(\n  1\n  2\n)', '{broken']) {
      fireEvent.change(paste, { target: { value } });
      fireEvent.click(screen.getByRole('button', { name: 'Load' }));
      expect(document.querySelector('#share .settings__status')).toHaveTextContent(
        'These are not settings in Links Notation or JSON.',
      );
      expect(stored()).toEqual({ 'grid.size': 64 });
    }
  });

  it('hides everything but one button to look at the background', () => {
    const { container } = render(<SettingsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Look at the background' }));
    expect(container.querySelector('.settings--peek')).toBeInTheDocument();
    const back = screen.getAllByRole('button', { name: 'Show the settings' });
    fireEvent.click(back[back.length - 1]);
    expect(container.querySelector('.settings--peek')).toBeNull();
  });

  it('formats values as people read them', () => {
    expect(formatValue(field('rain.step'), 75)).toBe('75 ms');
    expect(formatValue(field('nebula.resolution'), 0.6)).toBe('60%');
    expect(formatValue(field('grid.size'), 64)).toBe('64 px');
  });
});

describe('settings page layout (issue #15)', () => {
  const columns = () =>
    [...document.querySelectorAll('.settings__column')].map((column) =>
      [...column.querySelectorAll(':scope > .settings__group')].map((group) => group.id),
    );

  it('keeps the skin and every section before it in its column whatever the skin', () => {
    setSettings({ 'skin.name': 'glass', 'future.frame': 'corners' });
    render(<SettingsPage />);
    // Issue #49: the sections fill the shorter column in order (./settingsColumns.js), so a section
    // is placed by the sections before it only and the skin section never jumps (issue #15).
    const first = columns();
    const columnOf = (cols, id) => cols.findIndex((column) => column.includes(id));
    const before = ['motion', 'nebula', 'stars', 'grid', 'beams', 'rain', 'sound', 'skin'];
    for (const [skin, options] of [
      ['liquid', 'liquid'],
      ['futuristic', 'futuristic'],
      ['glass', 'glass'],
    ]) {
      chooseSelect(screen.getByRole('combobox', { name: 'Skin' }), skin);
      const now = columns();
      expect(now).toHaveLength(2);
      for (const id of before) expect([id, columnOf(now, id)]).toEqual([id, columnOf(first, id)]);
      expect(now.flat()).toContain(options);
      expect(now.every((column) => column.length > 0)).toBe(true);
    }
  });

  it('puts every row into the same four columns: label, control, value, reset', () => {
    render(<SettingsPage />);
    const row = screen.getByLabelText('Step').closest('.setting');
    expect([...row.children].map((child) => child.className)).toEqual([
      '',
      'setting__input',
      'setting__value mono',
      'setting__reset',
      'setting__hint',
    ]);
    const select = screen.getByRole('combobox', { name: 'Skin' }).closest('.setting');
    expect(select.querySelector('.setting__value')).toBeNull();
    expect(select).toHaveClass('setting--select');
  });

  it('shows one star layer at a time in tabs, marking the layers that are on (issue #15)', () => {
    setSettings(DEFAULTS, { save: false });
    render(<SettingsPage />);
    const stars = document.getElementById('stars');
    const tabs = within(stars).getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Layer 1', 'Layer 2', 'Layer 3', 'Layer 4']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(within(stars).getAllByLabelText('Show this layer')).toHaveLength(1);

    fireEvent.click(tabs[2]);
    expect(tabs[2]).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(within(stars).getByLabelText('Show this layer'));
    expect(getSettings()['stars3.on']).toBe(true);
    expect(getSettings()['stars1.on']).toBe(false);
    expect(tabs[2]).toHaveClass('is-on');
    expect(tabs[0]).not.toHaveClass('is-on');
    // The scripts read the layers; they do not become attributes of <html>.
    expect(root.hasAttribute('data-stars3-on')).toBe(false);
  });

  it('shows a setting only where it applies (issue #15)', () => {
    setSettings(DEFAULTS, { save: false });
    render(<SettingsPage />);
    const stars = document.getElementById('stars');
    // Layer 1 drifts, so it has a direction; a still layer has neither a direction nor a speed.
    expect(within(stars).getByLabelText('Direction')).toBeInTheDocument();
    chooseSelect(within(stars).getByRole('combobox', { name: 'Motion' }), 'still');
    expect(within(stars).queryByLabelText('Direction')).toBeNull();
    expect(within(stars).queryByLabelText('Speed')).toBeNull();

    const grid = document.getElementById('grid');
    expect(within(grid).queryByLabelText('My colour')).toBeNull();
    chooseSelect(within(grid).getByRole('combobox', { name: 'Colour' }), 'custom');
    expect(within(grid).getByLabelText('My colour')).toBeInTheDocument();
    expect(root.style.getPropertyValue('--grid-color')).toBe('#7efcf6');
    // The page is still mounted and follows the settings (issue #51).
    act(() => setSettings(DEFAULTS, { save: false }));
  });
});
