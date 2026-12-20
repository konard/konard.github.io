import { findPanelTargets } from '@link-foundation/ui-components/settings';
import { useState } from 'react';
import { useLang } from '../i18n/prefs';
import { localized } from '../i18n/localizer';
import { Search } from 'lucide-react';
import { iconProps } from '../components/icons';

// Search the controls that actually apply to the current editor. Jumping to
// a field leaves every section, live sample and reset action in place.
export function FindControl({ sections, values, available, prefix }) {
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = term ? destinations(sections, values, available, t, term) : [];
  function jump({ key, tab, level }) {
    if (level) document.getElementById('level-' + level)?.click();
    // A level can reveal an additional row of tabs.
    requestAnimationFrame(() => {
      if (tab) document.getElementById('tab-' + tab)?.click();
      requestAnimationFrame(() => {
        const id = prefix === 'style' ? 'style-' + key : 'setting-' + key.replaceAll('.', '-');
        const target =
          document.getElementById(id) ?? document.getElementById(id + '-label')?.parentElement.querySelector('button');
        target?.focus({ preventScroll: true });
        target?.closest('.setting')?.scrollIntoView({ block: 'center' });
      });
    });
  }
  return (
    <div className="editor-find" role="search">
      <label>
        <Search {...iconProps} />
        <input
          type="search"
          aria-label={t(localized('findControl'))}
          placeholder={t(localized('findControl'))}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing && matches.length) {
              event.preventDefault();
              jump(matches[0]);
            }
          }}
        />
      </label>
      {term && (
        <>
          <span role="status">
            {t(localized('matchCount'))} {matches.length}
          </span>
          {matches.length > 0 && (
            <ul>
              {matches.map((match) => (
                <li key={match.key + ':' + (match.level ?? '')}>
                  <button type="button" onClick={() => jump(match)}>
                    {match.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

// Both editors already have validated values and bilingual field descriptors.
// Project the currently visible sections into the shared search model.
function destinations(sections, values, available, t, query) {
  const fields = new Map();
  const labels = new Map();
  const groups = sections.map(({ id, title, levels, tabs, fields: controls }) => {
    for (const item of [...(levels ?? []), ...(tabs ?? [])]) labels.set(item.id, t(item.label));
    for (const field of controls) {
      if (available && !available(field)) continue;
      fields.set(field.key, {
        key: field.key,
        label: t(field.label),
        section: id,
        default: values[field.key],
        props: { tab: field.tab, level: field.level ?? levels?.[0].id, when: field.when },
      });
    }
    return { id, label: t(title), levels: levels?.map((item) => item.id) };
  });
  return findPanelTargets(
    { sections: groups, fields },
    {},
    {
      query,
      translate: (text, kind) => (kind === 'level' || kind === 'tab' ? labels.get(text) : text),
      available: ({ field, level }) => !field.props.when || field.props.when(values, level),
    },
  );
}
