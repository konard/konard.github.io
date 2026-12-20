import Select from '../components/Select';
import ColorInput from '../components/ColorInput';
import { useState } from 'react';
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react';
import { markets } from './markets';

function Choice({ label, value, options, change }) {
  return (
    <label>
      {label}
      <Select value={value ?? ''} onChange={(event) => change(event.target.value)}>
        {Object.entries(options).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Select>
    </label>
  );
}

function Formatting({ style, set, root, node, t }) {
  const field = (key, options) => (
    <Choice
      label={t(key)}
      value={style[key]}
      options={{ '': t('default'), ...options }}
      change={(val) => set({ [key]: val })}
    />
  );
  const range = (key, min, max, step, initial) => (
    <label>
      {t(key)} · {style[key] ?? t('default')}
      <input
        type="range"
        aria-valuetext={style[key] == null ? t('default') : undefined}
        min={min}
        max={max}
        step={step}
        value={style[key] ?? initial}
        onChange={(e) => set({ [key]: Number(e.target.value) })}
      />
    </label>
  );
  const color = (key, fallback) => (
    <label>
      {t(key)}
      <ColorInput aria-label={t(key)} value={style[key] || fallback} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );
  return (
    <div className="studio-grid">
      {root && (
        <Choice
          label={t('paper')}
          value={style.paper}
          options={{ A4: 'A4', Letter: 'Letter' }}
          change={(paper) => set({ paper })}
        />
      )}
      {root && style.column != null && range('column', 20, 52, 1, 30)}
      {root && range('margin', 6, 32, 1, 14)}
      {field(
        'fontFamily',
        Object.fromEntries(
          ['Arial', 'Georgia', 'Times New Roman', 'Verdana', 'Trebuchet MS', 'Courier New', 'system-ui'].map((f) => [
            f,
            f,
          ]),
        ),
      )}
      {field('textAlign', { left: t('left'), center: t('center'), right: t('right'), justify: t('justify') })}
      {range('fontSize', 7, 36, 0.5, 10)}
      {range('lineHeight', 1, 2, 0.05, 1.35)}
      {range('gap', 0, 30, 1, 0)}
      {!root && range('padding', 0, 30, 1, 0)}
      {root && color('accent', '#1f4e79')}
      {color('color', '#172337')}
      {color('backgroundColor', '#ffffff')}
      {field('fontWeight', { normal: t('normal'), bold: t('bold') })}
      {field('fontStyle', { normal: t('normal'), italic: t('italic') })}
      {field('textTransform', { none: t('normal'), uppercase: t('uppercase'), lowercase: t('lowercase') })}
      {field('divider', { none: t('none'), solid: t('solid'), dashed: t('dashed'), double: t('double') })}
      {!root && field('layout', { block: t('block'), inline: t('inline'), 'list-item': t('listItem') })}
      {node.kind === 'bullet' &&
        field('marker', { disc: t('disc'), circle: t('circle'), square: t('square'), none: t('none') })}
    </div>
  );
}

export default function Inspector({ nodes, node, studio, change, select, write, t, lang }) {
  const [imageError, setImageError] = useState(false);
  const [scope, setScope] = useState('block');
  const root = node.id === 'document';
  const shared = !root && scope === 'template';
  const target = shared ? 'templates' : 'blocks';
  const key = shared ? node.kind : node.id;
  const apply = (patch) => write(key, patch, target);
  const local = studio[target]?.[key] || {};
  const siblings = node.parent?.children || [];
  const byKind = shared && node.parent?.kind !== 'document';
  const order = [...new Set(siblings.map((item) => (byKind ? item.kind : item.id)))];
  const index = order.indexOf(byKind ? node.kind : node.id);
  function move(delta) {
    const next = [...order];
    next.splice(index + delta, 0, next.splice(index, 1)[0]);
    if (byKind) write(node.parent.kind, { slots: next }, 'templates');
    else write(node.parent.id, { order: next });
  }
  function add(section) {
    const id = 'extra-' + crypto.randomUUID();
    const item = section
      ? { id, kind: 'section', children: [{ id: id + '.heading', kind: 'heading', text: t('newSection') }] }
      : { id, kind: 'paragraph', text: t('newText') };
    change({
      extra: [
        ...(studio.extra || []),
        { ...item, parent: section ? 'document' : node.children ? node.id : node.parent.id },
      ],
    });
    setScope('block');
    select(id);
  }
  return (
    <>
      {root ? (
        <Choice
          label={t('market')}
          value={studio.market || 'international'}
          options={Object.fromEntries(Object.entries(markets).map(([id, preset]) => [id, preset[lang]]))}
          change={(market) => change({ market, blocks: { ...studio.blocks, document: {} } })}
        />
      ) : (
        <>
          <div className="studio-actions">
            <button onClick={() => select(node.parent.id)}>
              <ArrowUp size={16} aria-hidden="true" /> {t(node.parent.kind)}
            </button>
            <button onClick={() => select('document')}>{t('document')}</button>
          </div>
          <div className="studio-actions">
            <button aria-pressed={!shared} onClick={() => setScope('block')}>
              {t('one')}
            </button>
            <button aria-pressed={shared} onClick={() => setScope('template')}>
              {t('template')} · {t(node.kind)} ({nodes.filter((n) => n.kind === node.kind).length})
            </button>
          </div>
          <div className="studio-actions">
            <button disabled={index <= 0} onClick={() => move(-1)} aria-label={t('up')}>
              <ArrowUp size={16} />
            </button>
            <button disabled={index >= order.length - 1} onClick={() => move(1)} aria-label={t('down')}>
              <ArrowDown size={16} />
            </button>
            <button onClick={() => apply({ hidden: !(shared ? local : node.style).hidden })}>
              {(shared ? local : node.style).hidden ? t('show') : t('hide')}
            </button>
            <label>
              <input
                type="checkbox"
                checked={!!(shared ? local : node.style).breakBefore}
                onChange={(e) => apply({ breakBefore: e.target.checked })}
              />
              {t('newPage')}
            </label>
          </div>
          {node.kind === 'portrait' && (
            <label className="studio-upload">
              {t('photo')}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const invalid =
                    file.size > 200 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
                  setImageError(invalid);
                  if (invalid) return;
                  const reader = new FileReader();
                  reader.onload = () => apply({ photo: reader.result });
                  reader.onerror = () => setImageError(true);
                  reader.readAsDataURL(file);
                }}
              />
              {imageError && <strong role="alert">{t('photoError')}</strong>}
            </label>
          )}
          {!node.children &&
            (shared ? (
              <label>
                {t('pattern')}
                <input
                  aria-label={t('pattern')}
                  value={local.pattern ?? '{text}'}
                  onChange={(event) => apply({ pattern: event.target.value })}
                />
                <small>{t('patternHelp')}</small>
              </label>
            ) : (
              <label>
                {t('content')}
                <textarea value={local.text ?? node.text} onChange={(event) => apply({ text: event.target.value })} />
              </label>
            ))}
          {!shared && node.url && (
            <label>
              HTTPS
              <input type="url" value={node.style.url ?? node.url} onChange={(e) => apply({ url: e.target.value })} />
            </label>
          )}
        </>
      )}
      {root && <p>{t('directEdit')}</p>}
      <Formatting
        root={root}
        style={shared ? { ...node.defaults, ...local } : node.style}
        node={node}
        set={apply}
        t={t}
      />
      <div className="studio-actions">
        <button onClick={() => change({ [target]: { ...studio[target], [key]: {} } })}>
          <RotateCcw size={14} /> {t('resetStyle')}
        </button>
        {!root && <button onClick={() => add(false)}>+ {t('paragraph')}</button>}
        <button onClick={() => add(true)}>+ {t('section')}</button>
      </div>
    </>
  );
}
