import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronRight, ChevronDown, FileText } from 'lucide-react';

function description(node, t) {
  const first =
    node.children?.find((child) => ['heading', 'company', 'degree', 'projectName', 'name'].includes(child.kind)) ??
    node.children?.[0];
  const text = node.style.text ?? node.text ?? first?.style.text ?? first?.text;
  return [node.style.hidden && t('hidden'), t(node.kind), node.parent && text?.slice(0, 60)]
    .filter(Boolean)
    .join(' · ');
}

export default function Outline({ root, node, select, t }) {
  const [expanded, setExpanded] = useState(['document']);
  const tree = useRef(null);
  const ancestors = [];
  for (let parent = node.parent; parent; parent = parent.parent) ancestors.push(parent.id);
  const visible = [];
  const open = (id) => expanded.includes(id) || ancestors.includes(id);
  function toggle(item) {
    if (open(item.id)) {
      if (ancestors.includes(item.id)) select(item.id);
      setExpanded(expanded.filter((id) => id !== item.id));
    } else setExpanded([...expanded, item.id]);
  }
  useLayoutEffect(() => {
    const box = tree.current;
    const current = box.querySelector('[aria-selected=true]');
    if (!current) return;
    const top = current.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (top < 0 || top + current.offsetHeight > box.clientHeight) box.scrollTop += top - box.clientHeight / 2;
  }, [node.id]);

  function jump(item) {
    select(item.id);
    // Keep focus in the outline for keyboard navigation.
    const paper = tree.current.closest('.cv-studio').querySelector('.studio-paper');
    const target = [...paper.querySelectorAll('[data-piece]')].find((el) => el.dataset.piece === item.id);
    target?.scrollIntoView?.({ block: 'start' });
  }
  function keydown(event, item) {
    event.stopPropagation();
    const index = visible.indexOf(item);
    const targets = {
      Home: visible[0],
      End: visible.at(-1),
      ArrowDown: visible[index + 1],
      ArrowUp: visible[index - 1],
      ArrowLeft: item.parent,
      ArrowRight: item.children?.[0],
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    if (item.children?.length && event.key === (open(item.id) ? 'ArrowLeft' : 'ArrowRight')) {
      toggle(item);
      return;
    }
    const next = targets[event.key];
    if (next) {
      tree.current.querySelectorAll('[role=treeitem]')[visible.indexOf(next)].focus();
      jump(next);
    }
  }
  function row(item) {
    visible.push(item);
    const branch = !!item.children?.length;
    const label = description(item, t);
    const Icon = !branch ? FileText : open(item.id) ? ChevronDown : ChevronRight;
    return (
      <li key={item.id} role="none">
        <button
          type="button"
          role="treeitem"
          aria-label={label}
          title={label}
          aria-selected={node === item}
          tabIndex={node === item ? 0 : -1}
          aria-expanded={branch ? open(item.id) : undefined}
          aria-owns={branch && open(item.id) ? 'group-' + item.id : undefined}
          onKeyDown={(e) => keydown(e, item)}
          onClick={() => {
            if (branch) toggle(item);
            jump(item);
          }}
        >
          <Icon size={15} aria-hidden="true" />
          <span>{label}</span>
        </button>
        {branch && open(item.id) && (
          <ul id={'group-' + item.id} role="group">
            {item.children.map(row)}
          </ul>
        )}
      </li>
    );
  }
  return (
    <ul className="studio-outline" ref={tree} role="tree" aria-label={t('outline')}>
      {row(root)}
    </ul>
  );
}
