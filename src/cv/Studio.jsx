import { useState } from 'react';
import { Undo2, Redo2, Printer, SlidersHorizontal, BookOpen, BriefcaseBusiness, Copy } from 'lucide-react';
import { localized } from '../i18n/localizer';
import { documentTree } from './document';
import { factsFor } from './facts';
import Outline from './Outline';
import Inspector from './Inspector';
import Evidence from './Evidence';
import Offer from './Offer';
import Sheet from './Sheet';
import './studio.css';

const flatten = (node) => [node, ...(node.children || []).flatMap(flatten)];
const tabs = { design: SlidersHorizontal, offer: BriefcaseBusiness, facts: BookOpen, versions: Copy };

export default function Studio({ cv, config, update, showStandard }) {
  const { lang } = cv;
  const t = (key) => localized('editor_' + key)[lang];
  const { versions = [] } = config;
  const studio = config.studio ?? {};
  const [selected, setSelected] = useState('document');
  const [tab, setTab] = useState('design');
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(true);
  const [session, setSession] = useState(0);
  const facts = factsFor(lang, studio.added);
  const tree = documentTree(cv, studio, facts);
  const nodes = flatten(tree);
  const node = nodes.find((item) => item.id === selected) || tree;
  function change(patch, replace = false) {
    if (replace) setSession(session + 1);
    setPast([...past.slice(-39), studio]);
    setFuture([]);
    update({ studio: replace ? patch : { ...studio, ...patch } });
  }
  function select(id) {
    setSelected(id);
    setTab('design');
  }
  function write(id, patch, target = 'blocks') {
    const updates = { [target]: { ...studio[target], [id]: { ...studio[target]?.[id], ...patch } } };
    // Both text editors operate on the rendered string, including any template.
    if (target === 'blocks' && patch.text != null && nodes.find((item) => item.id === id)?.style.pattern != null) {
      updates.blocks[id].pattern = '{text}';
    }
    // An explicit edit to all blocks replaces just that property on existing
    // instances. Subsequent local changes still take precedence.
    if (target === 'templates') {
      updates.blocks = { ...studio.blocks };
      for (const item of nodes.filter((n) => n.kind === id)) {
        const local = updates.blocks[item.id];
        if (!local) continue;
        const next = { ...local };
        for (const property of Object.keys(patch)) {
          delete next[property];
          if (property === 'slots') delete next.order;
        }
        updates.blocks[item.id] = next;
      }
    }
    change(updates);
  }
  const editor = { editing, select, write, t, selected: node.id };
  const common = { studio, t, lang, change, facts, nodes };
  return (
    <div className={'cv-studio' + (editing ? '' : ' cv-studio--preview')}>
      <div className="studio-bar studio-actions">
        <strong>{editing ? t('designTitle') : t('preview')}</strong>
        <button
          disabled={!past.length}
          aria-label={t('undo')}
          onClick={() => {
            update({ studio: past.at(-1) });
            setPast(past.slice(0, -1));
            setFuture([...future, studio]);
          }}
        >
          <Undo2 size={17} />
        </button>
        <button
          disabled={!future.length}
          aria-label={t('redo')}
          onClick={() => {
            update({ studio: future.at(-1) });
            setFuture(future.slice(0, -1));
            setPast([...past, studio]);
          }}
        >
          <Redo2 size={17} />
        </button>
        <button onClick={() => setEditing(!editing)}>{editing ? t('preview') : localized('cvBack')[lang]}</button>
        <button className="studio-primary" onClick={() => window.print()}>
          <Printer size={16} /> {t('print')}
        </button>
      </div>
      <aside className="studio-panel" hidden={!editing}>
        <div className="studio-tabs">
          {Object.entries(tabs).map(([id, Icon]) => (
            <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
              <Icon size={18} />
              {t(id)}
            </button>
          ))}
        </div>
        <div className="studio-fields" hidden={tab !== 'design'}>
          <Outline root={tree} node={node} select={select} t={t} />
          <Inspector key={node.id} {...common} node={node} select={select} write={write} />
        </div>
        <div className="studio-fields" hidden={tab !== 'offer'}>
          <Offer key={session} {...common} entries={config.entries} />
        </div>
        <div className="studio-fields" hidden={tab !== 'facts'}>
          <Evidence key={session} {...common} />
        </div>
        <div className="studio-fields" hidden={tab !== 'versions'}>
          <p>{t('versionsHelp')}</p>
          <input
            aria-label={t('versionName')}
            placeholder={t('versionName')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button
            disabled={!name.trim() || versions.some((version) => version.name === name.trim())}
            onClick={() => {
              update({
                versions: [
                  ...versions,
                  {
                    name: name.trim(),
                    studio,
                    targets: config.targets,
                    entries: config.entries,
                    promptDesign: !!config.promptDesign,
                  },
                ],
              });
              setName('');
            }}
          >
            {t('saveCopy')}
          </button>
          {versions.map((version, i) => (
            <div className="studio-actions" key={version.name}>
              <button
                onClick={() => {
                  update({
                    studio: version.studio,
                    targets: version.targets,
                    entries: version.entries,
                    promptDesign: version.promptDesign,
                  });
                  setPast([]);
                  setFuture([]);
                  setSession(session + 1);
                  select('document');
                }}
              >
                {version.name}
              </button>
              <button onClick={() => update({ versions: versions.filter((_, index) => index !== i) })}>
                {t('delete')}
              </button>
            </div>
          ))}
          <button onClick={() => change({}, true)}>{t('reset')}</button>
          <button
            onClick={() => {
              update({ studio: null });
              setPast([]);
              setFuture([]);
              setSession(session + 1);
              showStandard();
            }}
          >
            {t('standard')}
          </button>
        </div>
      </aside>
      <Sheet tree={tree} editor={editor} lang={lang} />
    </div>
  );
}
