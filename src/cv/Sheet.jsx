import { useEffect, useRef } from 'react';
import portrait from './portrait.jpg';

const elements = {
  document: 'article',
  section: 'section',
  header: 'header',
  name: 'h1',
  heading: 'h2',
  company: 'h3',
  job: 'article',
};

function display(style) {
  const {
    fontFamily,
    fontSize,
    lineHeight,
    color,
    backgroundColor,
    textAlign,
    fontWeight,
    fontStyle,
    textTransform,
    gap,
    padding,
    divider,
    breakBefore,
    layout,
    marker,
  } = style;
  return {
    fontFamily,
    fontSize: fontSize && fontSize + 'pt',
    lineHeight,
    color,
    backgroundColor,
    textAlign,
    fontWeight,
    fontStyle,
    textTransform,
    marginTop: gap != null ? gap + 'pt' : undefined,
    padding: padding != null ? padding + 'pt' : undefined,
    borderBottom: divider === 'none' ? 'none' : divider ? '1pt ' + divider + ' currentColor' : undefined,
    breakBefore: breakBefore ? 'page' : undefined,
    display: layout,
    listStyleType: marker,
  };
}

// A saved copy may have been modified outside the editor. Only display
// bounded local image data, never a URL supplied by storage.
function Portrait({ photo, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const image = ref.current;
    image.src = portrait;
    if (typeof photo !== 'string' || photo.length > 280000) return;
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+=*)$/.exec(photo);
    if (!match) return;
    let bytes;
    try {
      bytes = Uint8Array.from(atob(match[2]), (ch) => ch.charCodeAt(0));
    } catch {
      return;
    }
    if (bytes.length > 200 * 1024) return;
    const url = URL.createObjectURL(new Blob([bytes], { type: match[1] }));
    image.onerror = () => {
      image.onerror = null;
      image.src = portrait;
    };
    image.src = url;
    return () => {
      image.onerror = null;
      URL.revokeObjectURL(url);
    };
  }, [photo]);
  return <img ref={ref} {...props} />;
}

function Piece({ node, editor }) {
  const { id, kind, style, children } = node;
  if (style.hidden) return null;
  const { editing, selected, select, write } = editor;
  const tag = node.url ? 'a' : elements[kind] || 'div';
  const Tag = tag;
  const original = style.text ?? node.text;
  const value = style.pattern == null ? original : style.pattern.replaceAll('{text}', () => original);
  const link = style.url ?? node.url;
  const editable = editing && !children && kind !== 'portrait';
  if (kind === 'portrait') {
    return (
      <Portrait
        className="sheet-portrait"
        data-piece={id}
        style={display(style)}
        alt={value}
        photo={style.photo}
        data-selected={(editing && id === selected) || undefined}
        onClick={
          editing
            ? (event) => {
                event.stopPropagation();
                select(id);
              }
            : undefined
        }
      />
    );
  }
  return (
    <Tag
      className={'sheet-' + kind}
      data-piece={id}
      data-selected={(editing && id === selected) || undefined}
      style={display(style)}
      href={link && /^https:\/\//i.test(link) ? link : undefined}
      {...(editable
        ? {
            contentEditable: 'plaintext-only',
            suppressContentEditableWarning: true,
            spellCheck: true,
            role: 'textbox',
            'aria-label': editor.t(kind),
            onFocus: () => select(id),
            onBlur: (event) => {
              const text = event.currentTarget.innerText ?? event.currentTarget.textContent;
              if (text !== value) write(id, style.pattern == null ? { text } : { text, pattern: '{text}' });
            },
          }
        : {})}
      onClick={
        editing
          ? (event) => {
              event.stopPropagation();
              event.preventDefault();
              select(id);
            }
          : undefined
      }
    >
      {children ? children.map((child) => <Piece key={child.id} node={child} editor={editor} />) : value}
    </Tag>
  );
}

export default function Sheet({ tree, editor, lang }) {
  const { paper, margin, accent, gap } = tree.style;
  const width = paper === 'Letter' ? '215.9mm' : '210mm';
  return (
    <div
      className="studio-paper"
      data-market={tree.market}
      lang={lang}
      style={{
        '--sheet-width': width,
        '--sheet-column': tree.style.column + 'mm',
        '--sheet-margin': margin + 'mm',
        '--sheet-accent': accent,
        '--sheet-gap': gap + 'pt',
      }}
    >
      <style>{'@page {size: ' + (paper === 'Letter' ? 'Letter' : 'A4') + '; margin: ' + Number(margin) + 'mm}'}</style>
      <Piece node={tree} editor={editor} />
    </div>
  );
}
