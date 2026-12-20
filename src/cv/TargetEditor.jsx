import { localized } from '../i18n/localizer.js';
import { useState } from 'react';
import Select from '../components/Select';
import { additions, aliases, catalog, clean, harvest } from './targets';

function Synonyms({ rule, entries, update, lang }) {
  const [name, setName] = useState('');
  const [source, setSource] = useState('');
  const [text, setText] = useState('');
  const [pending, setPending] = useState([]);
  const [message, setMessage] = useState('');
  const list = aliases(rule, entries);
  const add = (names, origin) => additions(rule.position, list, names, origin, new Date().toISOString().slice(0, 10));
  function review() {
    try {
      const next = add(harvest(text), clean(source));
      setPending(next);
      setMessage(next.length ? '' : localized('cvNoNewNames')[lang]);
    } catch {
      setMessage(localized('cvCheckTitles')[lang]);
    }
  }
  function edit(item, patch) {
    update({
      entries: [
        ...entries.map((entry) => (entry === item ? { ...item, ...patch } : entry)),
        ...(entries.includes(item) ? [] : [{ ...item, ...patch }]),
      ],
    });
  }
  return (
    <fieldset className="cv-aliases">
      <legend>{rule.position}</legend>
      {list.map((item) => (
        <div key={item.name} className="cv-alias">
          <span>
            {item.name}{' '}
            <small>
              {item.source} · {item.date}
            </small>
          </span>
          <label>
            <input
              type="checkbox"
              checked={item.verified}
              onChange={() => edit(item, { verified: !item.verified, included: false })}
            />
            {item.verified ? localized('cvVerified')[lang] : localized('cvSuggested')[lang]}
          </label>
          <label>
            <input
              type="checkbox"
              disabled={!item.verified}
              checked={item.included}
              onChange={() => edit(item, { included: !item.included })}
            />
            {localized('cvInclude')[lang]}
          </label>
        </div>
      ))}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const next = add([name], 'local');
          if (next.length) {
            update({ entries: [...entries, ...next] });
            setName('');
            setMessage('');
          } else setMessage(localized('cvNewNameRequired')[lang]);
        }}
      >
        <label>
          {localized('cvNewSynonym')[lang]}{' '}
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <button className="button">{localized('cvAdd')[lang]}</button>
      </form>
      <details>
        <summary>{localized('cvImport')[lang]}</summary>
        <label>
          {localized('cvSource')[lang]}{' '}
          <input
            value={source}
            placeholder="hh.ru"
            onChange={(event) => {
              setSource(event.target.value);
              setPending([]);
            }}
          />
        </label>
        <textarea
          aria-label="position-titles.lino"
          placeholder="title 'Site Reliability Engineer'"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setPending([]);
          }}
        />
        <button className="button" disabled={!clean(source) || !text.trim()} onClick={review}>
          {localized('cvReview')[lang]}
        </button>
        {pending.map((item) => (
          <div key={item.name}>
            <button
              className="button"
              onClick={() => {
                const next = add([item.name], item.source);
                if (next.length) update({ entries: [...entries, ...next] });
                setPending(pending.filter((value) => value !== item));
              }}
            >
              {localized('cvAccept')[lang]} · {item.name}
            </button>
          </div>
        ))}
      </details>
      {message && <p role="status">{message}</p>}
    </fieldset>
  );
}

export default function TargetEditor({ lang, config, update }) {
  const { targets, entries } = config;
  const [custom, setCustom] = useState('');
  const rules = catalog.filter((rule) => rule.language === lang);
  return (
    <div className="cv-targets">
      <label>
        {localized('cvPosition')[lang]}
        <Select value="" onChange={(event) => update({ targets: [...targets, event.target.value] })}>
          <option value="" disabled>
            {localized('cvAddPosition')[lang]}
          </option>
          {rules
            .filter((rule) => !targets.includes(rule.position))
            .map(({ position }) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
        </Select>
      </label>
      <form
        className="cv-custom"
        onSubmit={(event) => {
          event.preventDefault();
          const value = clean(custom);
          if (!value || targets.some((t) => t.toLowerCase() === value.toLowerCase())) return;
          update({ targets: [...targets, value] });
          setCustom('');
        }}
      >
        <label>
          {localized('cvCustom')[lang]}{' '}
          <input value={custom} autoComplete="off" onChange={(event) => setCustom(event.target.value)} />
        </label>
        {clean(custom) && <Suggestions rules={rules} custom={custom} lang={lang} choose={setCustom} />}
        <button className="button" disabled={!clean(custom)}>
          {localized('cvAddPosition')[lang]}
        </button>
      </form>
      {targets.length > 0 && (
        <>
          <p>{localized('cvInstructions')[lang]}</p>
          {targets.map((position) => (
            <div key={position}>
              <button
                className="button"
                onClick={() => update({ targets: targets.filter((name) => name !== position) })}
              >
                {localized('cvRemove')[lang]} · {position}
              </button>
              <Synonyms
                rule={rules.find((rule) => rule.position === position) ?? { position, synonyms: [] }}
                entries={entries}
                update={update}
                lang={lang}
              />
            </div>
          ))}
          <label>
            <input
              type="checkbox"
              checked={!!config.promptDesign}
              onChange={() => update({ promptDesign: !config.promptDesign })}
            />
            {localized('cvPromptDesign')[lang]}
          </label>
        </>
      )}
    </div>
  );
}

function Suggestions({ rules, custom, lang, choose }) {
  const query = clean(custom).toLowerCase();
  const names = [...new Set(rules.flatMap((rule) => [rule.position, ...rule.synonyms]))].filter(
    (name) => name.toLowerCase().includes(query) && name !== custom,
  );
  if (!names.length) return null;
  return (
    <Select aria-label={localized('cvSuggested')[lang]} value="" onChange={(event) => choose(event.target.value)}>
      <option value="" disabled>
        {localized('cvSuggested')[lang]} ({names.length})
      </option>
      {names.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </Select>
  );
}
