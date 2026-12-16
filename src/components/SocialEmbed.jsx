import { createEmbed } from '@link-foundation/ui-components/embed';
import { useEffect, useRef } from 'react';
import { localized } from '../i18n/localizer.js';
import { useLang } from '../i18n/prefs';
import './socialWidgets';

export default function SocialEmbed({ embed, theme, onError }) {
  const host = useRef(null);
  const { t, lang } = useLang();
  const title = t(localized('m9935953a3c78'));
  useEffect(() => {
    const root = host.current;
    root.addEventListener('ui-embed-error', onError);
    const widget = createEmbed(root, {
      provider: embed.type,
      id: embed.id,
      hash: embed.hash,
      theme,
      locale: lang,
      labels: { title },
      widgetOptions: { x: { width: 550, align: 'center' }, vk: { width: '100%' } },
      // Story owns the visible archive, its data source badge and retry button.
      // Suppress the controller's additional disclosure inside the live widget.
      archive: document.createElement('div'),
      debug: new URLSearchParams(location.search).get('debugEmbeds') === '1',
    });
    return () => {
      root.removeEventListener('ui-embed-error', onError);
      widget.destroy();
    };
  }, [embed.id, embed.type, embed.hash, theme, lang, title, onError]);
  return (
    <div
      ref={host}
      className={`post__widget post__widget--${embed.type}`}
      data-social-embed={embed.type}
      aria-label={title}
    />
  );
}
