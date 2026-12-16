// Builds docs/status.md: what is developed, tested, live and accepted, from evidence.
// Evidence: reports/test-results.json (Vitest JSON), SIGNOFFS.md, DEPLOYMENT_LOG.md, section 3 of test-cases.md.
// Usage: node scripts/status.mjs [--root <folder>] [--print]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const root = args.includes('--root')
  ? path.resolve(args[args.indexOf('--root') + 1])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (f) => path.join(root, f);
const read = (f) => (fs.existsSync(at(f)) ? fs.readFileSync(at(f), 'utf8').replace(/\r\n/g, '\n') : '');
const fail = (msg) => { console.error(`ERROR: ${msg}`); process.exit(1); };
const tableRows = (text) => text.split('\n')
  .filter((l) => /^\| \d{4}-\d\d-\d\d/.test(l))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const codes = (text) => text.match(/M\d\d/g) ?? [];

// 1. Test results. An ID passes only if every test that carries it passed.
const results = new Map();
const add = (id, ok) => results.set(id, (results.get(id) ?? true) && ok);
const resultsFile = 'reports/test-results.json';
let resultsFrom = 'No automated results found';
if (fs.existsSync(at(resultsFile))) {
  const json = JSON.parse(read(resultsFile));
  resultsFrom = `Automated results from ${new Date(json.startTime ?? fs.statSync(at(resultsFile)).mtimeMs).toISOString()}`;
  for (const file of json.testResults ?? []) {
    for (const t of file.assertionResults ?? []) {
      for (const id of (t.fullName ?? t.title ?? '').match(/M\d\d-T\d\d/g) ?? []) add(id, t.status === 'passed');
    }
  }
}

// 2. Sign-offs and manual tests.
const [gateText, manualText = ''] = read('SIGNOFFS.md').split('## Manual test results');
const GATES = ['Spec', 'Built', 'Staging', 'Live', 'Client'];
const gates = new Map();
for (const [date, modules, gate, decision, by, evidence] of tableRows(gateText)) {
  if (!GATES.includes(gate)) fail(`SIGNOFFS.md ${date}: unknown gate "${gate}"`);
  if (!['Approved', 'Rejected'].includes(decision)) fail(`SIGNOFFS.md ${date}: decision must be Approved or Rejected`);
  if (!by || !evidence) fail(`SIGNOFFS.md ${date}: name and evidence are required`);
  for (const m of codes(modules)) gates.set(`${m}:${gate}`, decision); // later rows win
}
const manual = new Map();
for (const [date, id, result, by, evidence] of tableRows(manualText)) {
  if (!['Pass', 'Fail'].includes(result)) fail(`SIGNOFFS.md ${date}: manual result must be Pass or Fail`);
  if (!by || !evidence) fail(`SIGNOFFS.md ${date}: manual test needs a name and evidence`);
  manual.set(id, result === 'Pass');
}
for (const [id, ok] of manual) add(id, ok);

// 3. Deployments, newest first: the first row per module and environment is its latest.
const deploys = new Map();
for (const [date, env, version, modules, , , result] of tableRows(read('DEPLOYMENT_LOG.md'))) {
  if (!['Staging', 'Production'].includes(env)) fail(`DEPLOYMENT_LOG.md ${date}: environment must be Staging or Production`);
  if (!['Success', 'Failed', 'Rolled back'].includes(result)) fail(`DEPLOYMENT_LOG.md ${date}: result must be Success, Failed or Rolled back`);
  for (const m of codes(modules)) {
    const key = `${m}:${env}`;
    if (!deploys.has(key)) deploys.set(key, result === 'Success' ? `Yes (${version})` : `CHECK: ${result.toLowerCase()} (${version})`);
  }
}

// 4. Modules and requirements.
const expandTests = (text) => [...text.matchAll(/T(\d\d)(?: to T(\d\d))?/g)].flatMap((m) =>
  Array.from({ length: +(m[2] ?? m[1]) - +m[1] + 1 }, (_, i) => 'T' + String(+m[1] + i).padStart(2, '0')));
const tested = (ids) => {
  if (!ids.length) return 'No tests written';
  const failed = ids.filter((i) => results.get(i) === false);
  const passed = ids.filter((i) => results.get(i) === true).length;
  return `${passed}/${ids.length}${failed.length ? ` FAILED: ${failed.join(', ')}` : ''}`;
};
const moduleRows = [];
const reqMap = new Map();
for (const dir of fs.readdirSync(at('modules')).filter((d) => /^M\d\d-/.test(d)).sort()) {
  const m = dir.slice(0, 3);
  const text = read(`modules/${dir}/test-cases.md`);
  const ids = [...text.matchAll(/^\| (M\d\d-T\d\d) \|/gm)].map((x) => x[1]);
  const rows = text.split('## 3. ')[1].split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Requirement'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const developed = rows.filter((r) => r[3].startsWith('Done')).length;
  const deploy = (env) => deploys.get(`${m}:${env}`) ?? 'No';
  const warn = [];
  const allPass = ids.every((i) => results.get(i));
  if (gates.get(`${m}:Built`) === 'Approved' && !allPass) warn.push('signed as built, but not all tests pass');
  if (developed && !results.size) warn.push('marked developed without test results');
  if (deploy('Production') !== 'No' && gates.get(`${m}:Staging`) !== 'Approved') warn.push('in production without staging sign-off');
  moduleRows.push([dir, gates.get(`${m}:Spec`) ?? 'No', `${developed}/${rows.length}`, tested(ids), gates.get(`${m}:Built`) ?? 'No',
    deploy('Staging'), gates.get(`${m}:Staging`) ?? 'No', deploy('Production'), gates.get(`${m}:Live`) ?? 'No', gates.get(`${m}:Client`) ?? 'No', warn.join('; ') || 'None']);
  for (const r of rows) for (const id of r[0].match(/\b[CKRO]\d+\b/g) ?? []) {
    if (!reqMap.has(id)) reqMap.set(id, []);
    reqMap.get(id).push({ m, done: r[3].startsWith('Done'), ids: expandTests(r[2]).map((t) => `${m}-${t}`), live: deploy('Production') });
  }
}
const reqRows = [...read('Dabba_Requirements.md').matchAll(/^\| ([CKRO]\d+) \| (.+?) \|/gm)].map(([, id, text]) => {
  const parts = reqMap.get(id) ?? [];
  const live = parts.filter((p) => p.live.startsWith('Yes')).length;
  return [id, text, parts.map((p) => p.m).join(', '), `${parts.filter((p) => p.done).length}/${parts.length}`,
    tested([...new Set(parts.flatMap((p) => p.ids))]), live && live === parts.length ? 'Yes' : live ? `Partly (${live}/${parts.length})` : 'No'];
});

const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const out = `# Project status

Generated by \`node scripts/status.mjs\`. Do not edit by hand. ${resultsFrom}.

**How to read it:** Developed = requirement rows marked Done. Tested = test cases passed / planned. A test that was not run does not count as passed.

## Modules

${table(['Module', 'Spec approved', 'Developed', 'Tested', 'Built sign-off', 'On staging', 'Staging sign-off', 'Live', 'Live sign-off', 'Client accepted', 'Warnings'], moduleRows)}

## Requirements

${table(['ID', 'Requirement', 'Modules', 'Developed', 'Tested', 'Live'], reqRows)}
`;
if (args.includes('--print')) process.stdout.write(out);
else { fs.writeFileSync(at('docs/status.md'), out); console.log('Wrote docs/status.md'); }
