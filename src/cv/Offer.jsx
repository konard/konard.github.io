import { useLayoutEffect, useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { catalog } from './targets';
import { maxText, readOffer } from './importOffer';
import { matchRequirements } from './match';

export default function Offer({ studio, change, facts, t, lang }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [missing, setMissing] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [label, setLabel] = useState('');
  const latest = useRef(change);
  useLayoutEffect(() => {
    latest.current = change;
    return () => {
      latest.current = null;
    };
  }, [change]);
  function headline(value) {
    change({ blocks: { ...studio.blocks, title: { ...studio.blocks?.title, text: value || null } } });
  }
  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    setLabel('');
    setText('');
    try {
      setText(await readOffer(file));
      setLabel(file.name);
    } catch {
      setError(t('badFile'));
    } finally {
      setBusy(false);
    }
  }
  async function tailor() {
    setBusy(true);
    setError('');
    try {
      const { matched, scores, support = {}, missing, skills = [] } = await matchRequirements(text, facts);
      const lower = text.toLowerCase();
      const names = catalog.filter(
        (rule) =>
          rule.language === lang &&
          [rule.position, ...rule.synonyms].some((name) => name.length >= 3 && lower.includes(name.toLowerCase())),
      );
      setSuggestions(names.map((rule) => rule.position));
      setMissing(missing);
      latest.current?.({ matched, scores, support, focus: skills, relevant: true });
    } catch {
      setError(t('matchFailed'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p>{t('offerHelp')}</p>
      <label>
        {t('employer')}
        <input
          value={studio.company || ''}
          onChange={(e) =>
            change({
              company: e.target.value,
              blocks: { ...studio.blocks, company: { ...studio.blocks?.company, text: null } },
            })
          }
        />
      </label>
      <label>
        {t('headline')}
        <input value={studio.blocks?.title?.text ?? ''} onChange={(e) => headline(e.target.value)} />
      </label>
      <label className="studio-upload">
        <FileUp size={21} />
        {label || t('upload')}
        <input type="file" disabled={busy} accept=".txt,.md,.markdown,.html,.htm,.pdf,.docx" onChange={upload} />
        <small>TXT · MD · HTML · PDF · DOCX</small>
      </label>
      <textarea
        aria-label={t('requirements')}
        placeholder={t('requirements')}
        value={text}
        disabled={busy}
        rows={6}
        maxLength={maxText}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="studio-actions">
        <button className="studio-primary" onClick={tailor} disabled={busy || !text.trim()}>
          {busy ? t('busy') : t('tailor')}
        </button>
        <button
          disabled={busy}
          onClick={() => {
            setText('');
            setError('');
            setMissing([]);
            setSuggestions([]);
            setLabel('');
            change({ matched: [], scores: {}, support: {}, focus: [], relevant: false, matchOnly: false });
          }}
        >
          {t('clear')}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!!suggestions.length && (
        <div className="studio-actions">
          {t('suggestions')}
          {suggestions.map((name) => (
            <button key={name} onClick={() => headline(name)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <div role="status">
        {!!studio.matched?.length && (
          <p>
            <b>
              {t('matches')} · {studio.matched.length}
            </b>
            <br />
            {studio.matched.join(' · ')}
          </p>
        )}
        {!!missing.length && (
          <details open>
            <summary>
              {t('missing')} · {missing.length}
            </summary>
            {missing.join(' · ')}
          </details>
        )}
      </div>
      <label>
        <input type="checkbox" checked={!!studio.relevant} onChange={(e) => change({ relevant: e.target.checked })} />
        {t('relevant')}
      </label>
      <label>
        <input type="checkbox" checked={!!studio.matchOnly} onChange={(e) => change({ matchOnly: e.target.checked })} />
        {t('matchOnly')}
      </label>
    </>
  );
}
