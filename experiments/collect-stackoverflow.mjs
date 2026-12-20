// Public Stack Exchange API snapshot; retain provenance and collection time.
import fs from 'node:fs/promises';
const base = 'https://api.stackexchange.com/2.3/users/710069';
async function get(suffix = '') {
  const response = await fetch(`${base}${suffix}?site=stackoverflow&pagesize=100`, {
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Stack Exchange returned ${response.status}`);
  const body = await response.json();
  if (body.has_more) throw new Error('Pagination required');
  return body.items;
}
// The public site exposes the same reputation, badges, membership date and
// non-wiki tag counts when the API's shared unauthenticated quota is exhausted.
async function publicSite() {
  const { JSDOM } = await import('jsdom');
  const link = 'https://stackoverflow.com/users/710069/konard';
  async function page(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Public profile returned ' + res.status);
    return new JSDOM(await res.text()).window.document;
  }
  const doc = await page(link);
  const number = (text) => Number(text?.replaceAll(',', ''));
  const reputation = number(doc.querySelector('#stats')?.textContent.match(/([\d,]+)\s+reputation/i)?.[1]);
  const date = [...doc.querySelectorAll('span[title]')].find((el) =>
    el.parentElement.textContent.trim().startsWith('Member for'),
  );
  const creation_date = Date.parse(date.title.replace(' ', 'T')) / 1000;
  const badge_counts = {};
  for (const kind of ['bronze', 'silver', 'gold']) {
    const text = doc.body.textContent;
    badge_counts[kind] = text.includes('have any ' + kind + ' badges yet')
      ? 0
      : number(text.match(new RegExp('([0-9,]+)\\s+' + kind + ' badges', 'i'))?.[1]);
  }
  if (![reputation, creation_date, ...Object.values(badge_counts)].every(Number.isSafeInteger))
    throw new Error('Incomplete profile');
  const top_tags = [];
  let expected;
  for (let i = 1; i <= 20; i++) {
    const tags = await page(link + '?tab=tags&sort=votes&page=' + i);
    expected = number(tags.body.textContent.match(/([\d,]+)\s+Tags\b/)?.[1]);
    for (const row of tags.querySelectorAll('[title*="non-wiki questions"]')) {
      const [, question_count, question_score, answer_count, answer_score] = row.title.match(
        /(\d+) non-wiki questions \((-?\d+) score\). (\d+) non-wiki answers \((-?\d+) score\)/,
      );
      top_tags.push({
        user_id: 710069,
        answer_count: +answer_count,
        answer_score: +answer_score,
        question_count: +question_count,
        question_score: +question_score,
        tag_name: row.querySelector('.post-tag').textContent.trim(),
      });
    }
    if (!tags.querySelector('.s-pagination a[rel=next]')) break;
  }
  if (top_tags.length !== expected || new Set(top_tags.map((t) => t.tag_name)).size !== expected)
    throw new Error('Incomplete tag list ' + top_tags.length + '/' + expected);
  return {
    source: link + '?tab=tags',
    user: { badge_counts, reputation, creation_date, link },
    top_tags: top_tags.filter((t) => t.answer_count).sort((a, b) => b.answer_score - a.answer_score),
  };
}

const { source, user, top_tags } = process.argv.includes('--public')
  ? await publicSite()
  : {
      source: `${base}?site=stackoverflow`,
      user: (await get())[0],
      top_tags: await get('/top-tags'),
    };
if (!user || !top_tags.length) throw new Error('Incomplete Stack Overflow snapshot');
await fs.writeFile(
  'docs/case-studies/issue-33/data/stackoverflow-user.json',
  JSON.stringify(
    {
      source,
      fetched: new Date().toISOString(),
      user,
      top_tags,
    },
    null,
    2,
  ) + '\n',
);
console.log('Saved Stack Overflow user and top tags.');
