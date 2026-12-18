import { useEffect, useState } from 'react';
import { useLang } from '../i18n/prefs';
import { localized } from '../i18n/localizer';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { iconProps } from '../components/icons';

// Search the controls that actually apply to the current editor. Jumping to
// a field leaves every section, live sample and reset action in place.
export function FindControl({ sections, values, available, prefix }) {
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = [];
  if (term)
    for (const section of sections) {
      for (const field of section.fields) {
        const level =
          section.levels &&
          [].concat(field.level ?? section.levels[0].id).find((id) => !field.when || field.when(values, id));
        if (section.levels ? !level : field.when && !field.when(values)) continue;
        if (available && !available(field)) continue;
        const tab = section.tabs?.find((item) => item.id === field.tab);
        const group = section.levels?.find((item) => item.id === level);
        const label = [section.title, group?.label, tab?.label, field.label].filter(Boolean).map(t).join(' · ');
        if ((label + ' ' + field.key).toLowerCase().includes(term)) matches.push({ field, level, label });
      }
    }
  function jump({ field, level }) {
    if (level) document.getElementById('level-' + level)?.click();
    // A level can reveal an additional row of tabs.
    requestAnimationFrame(() => {
      if (field.tab) document.getElementById('tab-' + field.tab)?.click();
      requestAnimationFrame(() => {
        const id = prefix === 'style' ? 'style-' + field.key : 'setting-' + field.key.replaceAll('.', '-');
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
            if (event.key === 'Enter' && matches.length) {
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
                <li key={match.field.key}>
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

// Use an image rather than inserting the same SVG filter and gradient IDs twice.
export function MobilePreview({ svg, figure }) {
  const { t } = useLang();
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const mobile = window.matchMedia('(max-width: 900px)');
    // Include the area below the viewport so a direct jump to a control
    // also crosses the intersection boundary.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.boundingClientRect.bottom <= 0), {
      rootMargin: '0px 0px 200% 0px',
    });
    function watch() {
      observer.disconnect();
      if (mobile.matches) observer.observe(figure.current);
      else setVisible(false);
    }
    watch();
    mobile.addEventListener('change', watch);
    return () => {
      mobile.removeEventListener('change', watch);
      observer.disconnect();
    };
  }, [figure]);
  return (
    <div className="network__dock">
      {visible && (
        <div className="network__live">
          {open && (
            <img
              src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)}
              alt={t(localized('livePreview'))}
            />
          )}
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {t(localized('livePreview'))} {open ? <ChevronUp {...iconProps} /> : <ChevronDown {...iconProps} />}
          </button>
        </div>
      )}
    </div>
  );
}
