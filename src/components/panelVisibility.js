import { observeMaterialVisibility } from '@link-foundation/ui-themes/classic/materials';

export const PANEL_SELECTOR = '.symbols__grid > li, .repo, .post';

export function watchPanelVisibility(root) {
  if (!root || typeof IntersectionObserver === 'undefined') return () => {};
  let debug = false;
  try {
    debug = localStorage.getItem('ui.debug') === '1';
  } catch {
    // Storage can be disabled.
  }
  root.dataset.panelVisibility = 'on';
  const observer = observeMaterialVisibility(root, PANEL_SELECTOR, {
    onVisibility(panel, visible) {
      if (visible) panel.dataset.inViewport = 'true';
      else delete panel.dataset.inViewport;
      if (debug) {
        const panels = [...root.querySelectorAll(PANEL_SELECTOR)];
        console.debug('[ui.panels]', {
          total: panels.length,
          active: panels.filter((p) => p.dataset.inViewport).length,
        });
      }
    },
  });
  return () => {
    observer.dispose();
    delete root.dataset.panelVisibility;
    for (const panel of root.querySelectorAll(PANEL_SELECTOR)) delete panel.dataset.inViewport;
  };
}
