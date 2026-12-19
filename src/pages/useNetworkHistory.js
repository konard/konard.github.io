import { useLayoutEffect, useRef } from 'react';
import { syncNetworkUrl } from '@link-foundation/ui-components/links-view';

/** Opt-in tracing: localStorage.setItem('network.debug', 'true'). */
export function networkDebug(event, detail) {
  try {
    if (localStorage.getItem('network.debug') === 'true') console.debug(`[network] ${event}`, detail);
  } catch {
    // Storage can be unavailable in a private browser.
  }
}

// Subscribe before paint so a first touch can suspend the initial history write.
export function useNetworkHistory(query) {
  const notify = useRef(null);
  useLayoutEffect(() => {
    const history = syncNetworkUrl(
      {
        subscribe(listener) {
          notify.current = listener;
          return () => {
            notify.current = null;
          };
        },
      },
      {
        urlFor: ({ query }) => window.location.pathname + query + window.location.hash,
        debug: networkDebug,
      },
    );
    return () => history.dispose();
  }, []);
  useLayoutEffect(() => {
    notify.current({ query });
  }, [query]);
}
