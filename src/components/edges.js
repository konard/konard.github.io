import { attachScrollNavigation } from '@link-foundation/ui-components/layout';

/** Keep the page and section bars centered and fade only their overflowing edges. */
export function watchEdges([pages, sections]) {
  const pageBar = attachScrollNavigation(pages);
  const sectionBar = sections && attachScrollNavigation(sections, { kind: 'section' });
  return () => {
    pageBar.disconnect();
    sectionBar?.disconnect();
  };
}
