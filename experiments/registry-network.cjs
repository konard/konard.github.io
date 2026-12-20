// Shared networking for the registry snapshot collector.
'use strict';
const { execFile } = require('node:child_process');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { promisify } = require('node:util');
const exec = promisify(execFile);
const UA = 'konard.github.io data collector (https://github.com/konard/konard.github.io)';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hostGap = {
  'crates.io': 1100,
  'pypistats.org': 1500,
  'api.npmjs.org': 150,
  'hub.docker.com': 300,
  'github.com': 700,
  'swiftpackageindex.com': 500,
};
const hostQueue = new Map();
async function throttle(host) {
  const gap = hostGap[host];
  if (!gap) return;
  const previous = hostQueue.get(host) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => (release = resolve));
  hostQueue.set(
    host,
    previous.then(() => current),
  );
  await previous;
  setTimeout(release, gap);
}

async function request(url, { method = 'GET', headers = {}, body, as = 'json', tries = 5, timeout = 60000 } = {}) {
  const host = new URL(url).host;
  for (let attempt = 1; ; attempt++) {
    await throttle(host);
    try {
      const res = await fetch(url, {
        method,
        body,
        headers: { 'User-Agent': UA, Accept: as === 'json' ? 'application/json' : '*/*', ...headers },
        signal: AbortSignal.timeout(timeout),
        redirect: 'follow',
      });
      if ((res.status === 429 || res.status >= 500) && attempt < tries) {
        const retryAfter = Number(res.headers.get('retry-after')) || 0;
        await res.arrayBuffer().catch(() => {});
        await sleep(Math.min(60000, Math.max(retryAfter * 1000, 2000 * 2 ** (attempt - 1))));
        continue;
      }
      const text = await res.text();
      let data = text;
      if (as === 'json') {
        try {
          data = JSON.parse(text);
        } catch {
          data = null;
        }
        // An HTTP 200 response may still be a gateway page or JSON null.
        if (res.ok && data === null) {
          if (process.argv.includes('--verbose')) console.error('Invalid JSON response', url, attempt);
          if (attempt < tries) {
            await sleep(2000 * attempt);
            continue;
          }
          return { status: res.status, ok: false, data: null, error: 'Invalid registry JSON' };
        }
      }
      return { status: res.status, ok: res.ok, data };
    } catch (error) {
      if (attempt >= tries) return { status: 0, ok: false, data: null, error: String(error.message || error) };
      await sleep(2000 * attempt);
    }
  }
}

async function pool(items, size, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i], i);
      }
    }),
  );
  return results;
}

function gh(args) {
  return new Promise((resolve) => {
    execFile('gh', args, { encoding: 'utf8', maxBuffer: 1 << 28 }, (error, stdout, stderr) => {
      if (error) return resolve({ ok: false, error: (stderr || error.message || '').trim().split('\n')[0] });
      try {
        resolve({ ok: true, data: JSON.parse(stdout) });
      } catch {
        resolve({ ok: true, data: stdout });
      }
    });
  });
}
async function ghRetry(args, tries = 3) {
  for (let attempt = 1; ; attempt++) {
    const result = await gh(args);
    if (result.ok || attempt >= tries || /404|409|Not Found|empty/i.test(result.error)) return result;
    await sleep(3000 * attempt);
  }
}

// Recursive Trees API responses can be truncated. GitHub also returns 404
// for a valid commit whose root tree is empty. Fetch just the tree in either
// case, without checking out files, downloading blobs or following submodules.
async function manifestTree(name, api = ghRetry, run = exec) {
  if (!/^[a-zA-Z0-9-]+\/[a-zA-Z0-9_.-]+$/.test(name)) throw new Error('Invalid public repository name');
  const response = await api(['api', `repos/${name}/git/trees/HEAD?recursive=1`]);
  if (!response.data?.truncated && !/404|Not Found/i.test(response.error || '')) return response;
  const dir = await mkdtemp(join(tmpdir(), 'manifest-tree-'));
  try {
    await run(
      'git',
      [
        '-c',
        'credential.helper=',
        'clone',
        '--bare',
        '--depth=1',
        '--filter=blob:none',
        '--no-tags',
        `https://github.com/${name}.git`,
        dir,
      ],
      { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } },
    );
    const { stdout } = await run('git', ['-C', dir, 'ls-tree', '-rz', 'HEAD'], { maxBuffer: 64 * 1024 ** 2 });
    const tree = stdout
      .split('\0')
      .filter((s) => /^\d+ blob /.test(s))
      .map((s) => ({
        type: 'blob',
        path: s.slice(s.indexOf('\t') + 1),
      }));
    return { ok: true, data: { tree, truncated: false } };
  } catch {
    // Preserve partial coverage and its truncation flag on a transport failure.
    return response;
  } finally {
    await rm(dir, { recursive: true });
  }
}

function npmMetadataUrl(name) {
  return `https://registry.npmjs.org/${encodeURIComponent(name)}/latest`;
}

module.exports = { manifestTree, request, pool, gh, ghRetry, sleep, npmMetadataUrl };
