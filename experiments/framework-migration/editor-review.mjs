// Run through Playwright MCP with an installed Chromium binary, without browser permissions.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';
const args = ['--headless', '--isolated'];
if (process.env.MCP_NO_SANDBOX) args.push('--no-sandbox');
if (process.env.BROWSER_PATH) args.push('--executable-path', process.env.BROWSER_PATH);
const proc = spawn('playwright-mcp', args, { stdio: ['pipe', 'pipe', 'inherit'] });
const lines = createInterface({ input: proc.stdout })[Symbol.asyncIterator]();
let id = 0;
async function request(method, params) {
  proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }) + '\n');
  for (;;) {
    const { value, done } = await lines.next();
    if (done) throw Error('MCP ended');
    const data = JSON.parse(value);
    if (data.id !== id) continue;
    if (data.error || data.result.isError) throw Error(JSON.stringify(data));
    return data.result;
  }
}
try {
  await request('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'editor-check', version: '1' },
  });
  proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const tools = await request('tools/list', {});
  const run = tools.tools.find((t) => t.name.startsWith('browser_run_code')).name;
  const base = process.env.BASE || 'http://127.0.0.1:4173';
  const phase = process.env.PHASE || 'after';
  const out = resolve('docs/case-studies/issue-54/screenshots');
  const code = `async page=>{
    await page.context().clearPermissions();
    await page.route('**/*',route=>new URL(route.request().url()).origin==='${base}'?route.continue():route.abort());
    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});
    await page.goto('${base}/network/?code=112212&lang=en');
    await page.locator('#style-strokeWidth').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('#style-strokeWidth').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await page.waitForTimeout(300);
    await page.screenshot({path:'${out}/editor-${phase}.png'});
    const result = await page.evaluate(()=>({preview:document.querySelector('.network__preview').getBoundingClientRect().bottom,width:document.documentElement.scrollWidth}));
    if ('${phase}' === 'after') {
      await page.goto('${base}/settings/?lang=en');
      await page.locator('.editor-find input').fill('stars3');
      await page.evaluate(()=>document.fonts.ready);
      await page.locator('.editor-find input').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await page.screenshot({path:'${out}/settings-search.png'});
    }
    return result;
  }`;
  console.log((await request('tools/call', { name: run, arguments: { code } })).content[0].text);
  await request('tools/call', { name: 'browser_close', arguments: {} });
} finally {
  proc.stdin.end();
}
