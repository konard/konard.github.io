import { useId, useRef } from 'react';
import { ListTree } from 'lucide-react';
import { useLang } from '../i18n/prefs';
import { localized } from '../i18n/localizer';

export default function PageOutline({ sections, page }) {
  const { t } = useLang();
  const id = useId();
  const panel = useRef(null);
  const title = t(localized('navOutline'));
  return (
    <>
      <button className="page-outline-toggle" type="button" popoverTarget={id} title={title} aria-label={title}>
        <ListTree size={18} aria-hidden="true" />
      </button>
      <div popover="auto" ref={panel} id={id} className="page-outline ui-select__list">
        <strong>{page}</strong>
        {sections.map(([key, label]) => (
          <a key={key} href={'#' + key} onClick={() => panel.current.hidePopover()}>
            {t(label)}
          </a>
        ))}
      </div>
    </>
  );
}
