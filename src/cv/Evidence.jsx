import Select from '../components/Select';
import { useState } from 'react';
import { experience } from '../data/experience';
import { resumes } from './facts';

export default function Evidence({ studio, change, lang, facts, t, nodes }) {
  const [job, setJob] = useState('evirma');
  const [filter, setFilter] = useState('');
  const [direct, setDirect] = useState('');
  const [business, setBusiness] = useState('');
  const { choices = {}, tones = {}, added = [], scores = {} } = studio;
  const records = facts.filter((fact) =>
    filter
      ? Object.values(fact.direct).some((text) => text.toLowerCase().includes(filter.toLowerCase()))
      : fact.job === job,
  );
  const resume = resumes[lang];
  const saved = resume.jobs.find((entry) => entry.id === job);
  function remove(id) {
    const without = (map) => {
      const copy = { ...map };
      delete copy[id];
      return copy;
    };
    const support = without(studio.support);
    const remaining = new Set(Object.values(support).flat());
    change({
      added: added.filter((item) => item.id !== id),
      blocks: without(studio.blocks),
      choices: without(choices),
      tones: without(tones),
      scores: without(scores),
      support,
      matched: (studio.matched || []).filter((term) => remaining.has(term)),
      focus: (studio.focus || []).filter((term) => remaining.has(term)),
    });
  }
  function add() {
    const id = 'local-' + crypto.randomUUID();
    change({
      added: [...added, { id, job, direct: direct.trim(), business: business.trim() }],
      choices: { ...choices, [id]: true },
    });
    setDirect('');
    setBusiness('');
    setFilter('');
  }
  return (
    <>
      <label>
        {t('voice')}
        <Select value={studio.tone || 'direct'} onChange={(e) => change({ tone: e.target.value })}>
          <option value="direct">{t('direct')}</option>
          <option value="business">{t('business')}</option>
        </Select>
      </label>
      <details>
        <summary>{t('sourceOptions')}</summary>
        <p>HH · {resume.title}</p>
        {['full', 'tools', 'skills', 'about', 'research'].map((option) => (
          <label key={option}>
            <input
              type="checkbox"
              checked={studio[option] ?? (studio.market === 'ru' && ['tools', 'skills', 'about'].includes(option))}
              onChange={(e) => change({ [option]: e.target.checked })}
            />
            {t(option)}
          </label>
        ))}
      </details>
      <label>
        {t('job')}
        <Select
          value={job}
          onChange={(e) => {
            setJob(e.target.value);
            setFilter('');
          }}
        >
          {[...experience].reverse().map((item) => (
            <option key={item.id} value={item.id}>
              {item.title[lang]}
            </option>
          ))}
        </Select>
      </label>
      {saved && (
        <details>
          <summary>HH · {saved.position}</summary>
          <p>
            {saved.company} · {saved.start} – {saved.end} · {saved.area} · {saved.website}
          </p>
          <p>{saved.industries.map((item) => item.name).join(' · ')}</p>
          <p>{saved.tools}</p>
        </details>
      )}
      <details>
        <summary>+ {t('newFact')}</summary>
        <label>
          {t('direct')}
          <textarea value={direct} onChange={(e) => setDirect(e.target.value)} />
        </label>
        <label>
          {t('business')}
          <textarea value={business} onChange={(e) => setBusiness(e.target.value)} />
        </label>
        <button disabled={!direct.trim()} onClick={add}>
          {t('saveFact')}
        </button>
      </details>
      <input
        type="search"
        value={filter}
        placeholder={t('findFact')}
        aria-label={t('findFact')}
        onChange={(e) => setFilter(e.target.value)}
      />
      <p>{t('factHelp')}</p>
      {records
        .sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0))
        .map((fact) => {
          const active = nodes.some((node) => node.id === fact.id && !node.style.hidden);
          return (
            <div key={fact.id} className="studio-fact">
              <small>
                {experience.find((item) => item.id === fact.job).title[lang]} ·{' '}
                {fact.source === 'hh' ? 'HH' : t(fact.source)}{' '}
                {scores[fact.id] ? ' · ' + t('match') + ' · ' + studio.support[fact.id].join(', ') : ''}
              </small>
              <label>
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) =>
                    change({
                      choices: { ...choices, [fact.id]: e.target.checked },
                      blocks: { ...studio.blocks, [fact.id]: { ...studio.blocks?.[fact.id], hidden: false } },
                    })
                  }
                />
                {fact.render(lang, tones[fact.id] || studio.tone)}
              </label>
              <Select
                aria-label={t('voice') + ' · ' + fact.id}
                value={tones[fact.id] || ''}
                onChange={(e) => change({ tones: { ...tones, [fact.id]: e.target.value } })}
              >
                <option value="">{t('default')}</option>
                <option value="direct">{t('direct')}</option>
                <option value="business">{t('business')}</option>
              </Select>
              {fact.source === 'local' && <button onClick={() => remove(fact.id)}>{t('delete')}</button>}
            </div>
          );
        })}
    </>
  );
}
