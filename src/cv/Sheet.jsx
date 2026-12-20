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

function Piece({ node, editor }) {
  const { id, kind, style, children } = node;
  if (style.hidden) return null;
  const { editing, selected, select, write } = editor;
  const tag = elements[kind] || (node.url ? 'a' : 'div');
  const Tag = tag;
  const value = style.text ?? node.text;
  const link = style.url ?? node.url;
  const editable = editing && !children;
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
              if (text !== value) write(id, { text });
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
      lang={lang}
      style={{
        '--sheet-width': width,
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
