import { useState } from 'react';
import Select from '../components/Select';
import { additions, aliases, catalog, clean, harvest } from './targets';

function Synonyms({ rule, entries, update, ru }) {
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
      setMessage(next.length ? '' : ru ? 'Нет новых названий' : 'No new names');
    } catch {
      setMessage(ru ? 'Проверьте формат title в .lino' : 'Check the .lino title format');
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
            {item.verified ? (ru ? 'Проверено мной' : 'Verified by me') : ru ? 'Предложено' : 'Suggested'}
          </label>
          <label>
            <input
              type="checkbox"
              disabled={!item.verified}
              checked={item.included}
              onChange={() => edit(item, { included: !item.included })}
            />
            {ru ? 'Включить' : 'Include'}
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
          } else setMessage(ru ? 'Укажите новый синоним должности' : 'Enter a new position synonym');
        }}
      >
        <label>
          {ru ? 'Новый синоним' : 'New synonym'}{' '}
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <button className="button">{ru ? 'Добавить' : 'Add'}</button>
      </form>
      <details>
        <summary>{ru ? 'Импорт из position-titles.lino' : 'Import from position-titles.lino'}</summary>
        <label>
          {ru ? 'Источник' : 'Source'}{' '}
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
          {ru ? 'Проверить' : 'Review'}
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
              {ru ? 'Принять предложение' : 'Accept suggestion'} · {item.name}
            </button>
          </div>
        ))}
      </details>
      {message && <p role="status">{message}</p>}
    </fieldset>
  );
}

export default function TargetEditor({ lang, config, update }) {
  const ru = lang === 'ru';
  const { targets, entries } = config;
  const rules = catalog.filter((rule) => rule.language === lang);
  return (
    <div className="cv-targets">
      <label>
        {ru ? 'Целевая должность' : 'Target position'}
        <Select value="" onChange={(event) => update({ targets: [...targets, event.target.value] })}>
          <option value="" disabled>
            {ru ? 'Добавить должность' : 'Add a target'}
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
      {targets.length > 0 && (
        <>
          <p>
            {ru
              ? 'Первая должность станет заголовком. Отметьте только точные синонимы вашей работы. Сохраните результат через печать.'
              : 'The first target becomes the headline. Verify only names that describe the same work. Use Print to save this version.'}
          </p>
          {targets.map((position) => (
            <div key={position}>
              <button
                className="button"
                onClick={() => update({ targets: targets.filter((name) => name !== position) })}
              >
                {ru ? 'Убрать' : 'Remove'} · {position}
              </button>
              <Synonyms
                rule={rules.find((rule) => rule.position === position)}
                entries={entries}
                update={update}
                ru={ru}
              />
            </div>
          ))}
          <label>
            <input
              type="checkbox"
              checked={!!config.promptDesign}
              onChange={() => update({ promptDesign: !config.promptDesign })}
            />
            {ru ? 'Навык «Промпт-дизайн»' : 'Prompt design skill'}
          </label>
        </>
      )}
    </div>
  );
}
