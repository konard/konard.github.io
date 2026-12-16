import { useState } from 'react';
import { readNotation, toNested } from '../lino';
import { catalog } from './targets';

function load(key, lang) {
  try {
    const saved = readNotation(localStorage.getItem(key)).value;
    const targets = saved.targets.filter((position) =>
      catalog.some((rule) => rule.language === lang && rule.position === position),
    );
    if (Array.isArray(saved.entries)) return { ...saved, targets };
  } catch {
    // No saved variant or storage unavailable.
  }
  return { targets: [], entries: [] };
}

export function useTargets(role, style, lang) {
  const key = `cv.targets.v1.${role}.${style}.${lang}`;
  const [variants, setVariants] = useState({});
  const [failed, setFailed] = useState(false);
  const config = variants[key] ?? load(key, lang);
  function update(patch) {
    const next = { ...config, ...patch };
    setVariants({ ...variants, [key]: next });
    try {
      localStorage.setItem(key, toNested(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return { config, update, failed };
}
