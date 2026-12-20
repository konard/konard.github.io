import { createRequire } from 'node:module';

const { manifestTree, request } = createRequire(import.meta.url)('../../experiments/registry-network.cjs');

test.each([
  [{ ok: false, error: 'HTTP 404' }, '', []],
  [
    { ok: true, data: { truncated: true, tree: [] } },
    '100644 blob abcd\tlib tools/Cargo.toml\0' + '160000 commit 0123\tmodule\0',
    [{ type: 'blob', path: 'lib tools/Cargo.toml' }],
  ],
])('recovers complete manifest paths from Git for %j', async (response, stdout, tree) => {
  const commands = [];
  const run = async (command, args) => {
    commands.push([command, ...args]);
    return { stdout };
  };
  expect(await manifestTree('org/repo', async () => response, run)).toEqual({
    ok: true,
    data: { tree, truncated: false },
  });
  expect(commands[0]).toEqual(expect.arrayContaining(['--bare', '--filter=blob:none', '--depth=1']));
  expect(commands[1]).toEqual(expect.arrayContaining(['ls-tree', '-rz', 'HEAD']));
});

test('preserves partial evidence when a tree fetch fails', async () => {
  const response = { ok: true, data: { truncated: true, tree: [{ type: 'blob', path: 'setup.py' }] } };
  expect(
    await manifestTree(
      'org/repo',
      async () => response,
      async () => {
        throw new Error('network');
      },
    ),
  ).toBe(response);
});

test.each(['null', '<html>gateway error</html>'])(
  'an invalid registry JSON response cannot be a successful lookup (%s)',
  async (text) => {
    const fetchImpl = async () => ({ status: 200, ok: true, text: async () => text });
    vi.stubGlobal('fetch', fetchImpl);
    const reply = await request('https://registry.example.invalid/module/@latest', { tries: 1 });
    vi.unstubAllGlobals();
    expect(reply).toMatchObject({ ok: false, data: null, status: 200 });
  },
);
