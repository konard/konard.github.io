"""One-off public census for issue 62 on a hosted four-core runner.

Keep temporary identity tables on that machine. Merge each repository in
catalog order, exactly as the serial collector does, before reporting totals.
"""

import importlib.util
import json
import multiprocessing
from pathlib import Path
import re
import resource
import sqlite3
import subprocess
import sys
import tempfile
import time

spec = importlib.util.spec_from_file_location('collector', 'experiments/collect-source-lines.py')
c = importlib.util.module_from_spec(spec)
spec.loader.exec_module(c)
heads = c.read('author-heads.json')['repositories']
health = c.read('repository-health.json')['repositories']
owned = {r['fullName'] for r in c.read('repositories.json')}
noise = {r['fullName'] for r in c.read('public-inventory.json')['repositories'] if r['generatedNoise']}
names = owned | set(heads) | set(c.read('contributed-repositories.json')['repositories'])
names = sorted(
    (n for n in names - noise if not re.search(r'log-tmp-|solution-draft-log|^konard/test$', n, re.I)),
    key=lambda n: (n not in owned, n),
)
cache = Path(tempfile.gettempdir()) / 'issue33-source-cache'
cache.mkdir(exist_ok=True)
identities = {}
original_metadata = c.public_metadata


def metadata(name):
    # The catalog and health scan were both restricted to public repositories.
    # Anonymous Git additionally requires that they still be public at checkout.
    if name in health:
        return {'size': health[name]['diskUsage'] or 0}
    return original_metadata(name)


c.public_metadata = metadata


def measure(pair):
    i, name = pair
    resource.setrlimit(resource.RLIMIT_AS, (3 * 1024**3, 3 * 1024**3))
    resource.setrlimit(resource.RLIMIT_STACK, (64 * 1024**2, 64 * 1024**2))
    path = cache / f'{i}.sqlite3'
    local = sqlite3.connect(path)
    local.execute('CREATE TABLE IF NOT EXISTS lines (identity TEXT PRIMARY KEY, language TEXT NOT NULL) WITHOUT ROWID')
    for attempt in range(3):
        try:
            row = c.collect(
                name, sys.argv[1], local, identities, whole_repository=name in owned, author_head=heads.get(name)
            )
            local.commit()
            local.close()
            return name, row, str(path)
        except (ValueError, RuntimeError, subprocess.SubprocessError, OSError) as exc:
            local.rollback()
            print('Retrying', name, type(exc).__name__, getattr(exc, 'returncode', ''), flush=True)
            time.sleep(2**attempt)
    local.close()
    return name, None, str(path)


def main():
    db = sqlite3.connect(cache / 'lines.sqlite3')
    db.execute('CREATE TABLE lines (identity TEXT PRIMARY KEY, language TEXT NOT NULL) WITHOUT ROWID')
    db.execute('CREATE TABLE measurements (name TEXT PRIMARY KEY, payload TEXT NOT NULL)')
    db.execute('PRAGMA cache_size = -300000')
    # Restrict the spool of out-of-order results to at most one batch.
    with multiprocessing.get_context('spawn').Pool(4) as pool:
        for start in range(0, len(names), 60):
            batch = list(enumerate(names[start : start + 60], start))
            for i, (name, row, path) in enumerate(pool.imap(measure, batch), start):
                if row is not None:
                    db.execute('ATTACH DATABASE ? AS fresh', (path,))
                    db.execute('INSERT OR IGNORE INTO lines SELECT * FROM fresh.lines')
                    # Count precisely which original lines first appeared in this
                    # repository, including any overlapping histories.
                    count = db.execute('SELECT changes()').fetchone()[0]
                    if count != sum(row['authoredLines'].values()):
                        db.rollback()
                        row['authoredLines'] = dict(
                            db.execute(
                                'SELECT language,COUNT(*) FROM fresh.lines WHERE identity NOT IN (SELECT identity FROM main.lines) GROUP BY language'
                            )
                        )
                        db.execute('INSERT OR IGNORE INTO lines SELECT * FROM fresh.lines')
                    db.execute('INSERT INTO measurements VALUES (?,?)', (name, json.dumps(row)))
                    db.commit()
                    db.execute('DETACH DATABASE fresh')
                print(f'{i + 1}/{len(names)} {name}', 'ok' if row else 'pending', flush=True)
                Path(path).unlink()
    db.close()
    # Have the serial collector verify the checkpoint, retry any failed work,
    # and derive the standard JSON summary.
    sys.argv.insert(1, '--cloc')
    c.main()


if __name__ == '__main__':
    main()
