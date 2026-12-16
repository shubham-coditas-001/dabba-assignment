// Checks that the module documents are complete and consistent.
// Usage: node scripts/check-docs.mjs            check only
//        node scripts/check-docs.mjs --write    also rebuild docs/traceability.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const errors = [];

const headings = {
  'design.md': ['1. Purpose', '2. Requirements covered', '3. Dependencies', '4. Data owned', '5. Key decisions', '6. Flow', '7. Failure handling', '8. Open questions'],
  'specs.md': ['1. API', '2. Service interface and events', '3. Rules', '4. Jobs and config', '5. Build tasks', '6. Done when'],
  'test-cases.md': ['1. Flow and integration tests', '2. Unit tests per API', '3. Required, developed, changed'],
};

const conventions = read('docs/conventions.md');
const knownEvents = new Set([...conventions.matchAll(/^\| `([A-Z][a-z]\w+)` \| M\d\d/gm)].map((m) => m[1]));
const knownCodes = new Set(
  conventions.split('\n').filter((l) => /^\| [45]\d\d/.test(l)).flatMap((l) => [...l.matchAll(/`([A-Z_]+)`/g)].map((m) => m[1])),
);

// Requirement IDs from the requirements tables.
const reqs = [...read('Dabba_Requirements.md').matchAll(/^\| ([CKRO]\d+) \| (.+?) \|/gm)].map((m) => ({ id: m[1], text: m[2] }));
const coverage = new Map(reqs.map((r) => [r.id, []]));

// "K1 to K9, O2" -> K1..K9, O2
const expandIds = (text) => {
  const ids = new Set();
  for (const m of text.matchAll(/\b([CKROG])(\d+)(?: to \1(\d+))?/g)) {
    for (let i = +m[2]; i <= +(m[3] ?? m[2]); i++) ids.add(m[1] + i);
  }
  return ids;
};
const expandTests = (text) => {
  const out = [];
  for (const m of text.matchAll(/T(\d\d)(?: to T(\d\d))?/g)) {
    for (let i = +m[1]; i <= +(m[2] ?? m[1]); i++) out.push('T' + String(i).padStart(2, '0'));
  }
  return out;
};

const modules = fs.readdirSync(path.join(root, 'modules')).filter((d) => /^M\d\d-/.test(d)).sort();
const allTests = new Set();
const claimedGaps = new Set();

for (const mod of modules) {
  const code = mod.slice(0, 3);
  const dir = `modules/${mod}`;
  const missing = [...Object.keys(headings), 'conversation.txt'].filter((f) => !fs.existsSync(path.join(root, dir, f)));
  if (missing.length) {
    errors.push(`${mod}: missing ${missing.join(', ')}`);
    continue;
  }

  for (const [file, wanted] of Object.entries(headings)) {
    const found = [...read(`${dir}/${file}`).matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    if (found.join('|') !== wanted.join('|')) errors.push(`${mod}/${file}: section headings differ from the template`);
  }

  const design = read(`${dir}/design.md`);
  const specs = read(`${dir}/specs.md`);
  const tests = read(`${dir}/test-cases.md`);

  // Test IDs: unique, and each one used in section 3 must exist.
  const defined = [...tests.matchAll(/^\| (M\d\d)-(T\d\d) \|/gm)];
  const ids = new Set();
  for (const [, m, t] of defined) {
    if (m !== code) errors.push(`${mod}: test ${m}-${t} has the wrong module code`);
    if (ids.has(t)) errors.push(`${mod}: duplicate test ${t}`);
    ids.add(t);
    allTests.add(`${m}-${t}`);
  }
  const rows = tests.split('## 3. ')[1].split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Requirement'));
  for (const row of rows) {
    const cells = row.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length !== 5) errors.push(`${mod}: bad row in section 3: ${row}`);
    const list = expandTests(cells[2] ?? '');
    for (const t of list) if (!ids.has(t)) errors.push(`${mod}: section 3 uses unknown test ${t}`);
    for (const id of expandIds(cells[0])) {
      if (id.startsWith('G')) continue;
      if (!coverage.has(id)) errors.push(`${mod}: unknown requirement ${id}`);
      else coverage.get(id).push({ mod, tests: list, status: cells[3] });
    }
  }

  // Requirements claimed in design must appear in section 3.
  const claimed = expandIds(design.split('## 2. Requirements covered')[1].split('## 3.')[0]);
  const tested = new Set(rows.flatMap((r) => [...expandIds(r.split('|')[1])]));
  for (const id of claimed) {
    if (id.startsWith('G')) claimedGaps.add(id);
    else if (!tested.has(id)) errors.push(`${mod}: ${id} is in design.md but has no row in test-cases.md section 3`);
  }

  // Events and error codes must exist in conventions.
  for (const m of specs.matchAll(/`([A-Z][a-z]+(?:[A-Z][a-z]+)+)`/g)) {
    if (!knownEvents.has(m[1]) && !['RiderEvent'].includes(m[1])) errors.push(`${mod}/specs.md: unknown event ${m[1]}`);
  }
  for (const line of specs.split('## 2.')[0].split('\n').filter((l) => /^\| (GET|POST|PUT|PATCH|DELETE)/.test(l))) {
    const cells = line.split('|').slice(1, -1);
    if (cells.length !== 5) errors.push(`${mod}/specs.md: API row needs 5 cells: ${line.slice(0, 60)}`);
    for (const m of (cells[4] ?? '').matchAll(/`([A-Z_]+)`/g)) {
      if (!knownCodes.has(m[1])) errors.push(`${mod}/specs.md: unknown error code ${m[1]}`);
    }
  }
}

// Test IDs mentioned in the shared documents must exist.
for (const m of read('docs/security-privacy.md').matchAll(/M\d\d-T\d\d/g)) {
  if (!allTests.has(m[0])) errors.push(`security-privacy.md: unknown test ${m[0]}`);
}
// Every software gap must be claimed by a module (G22 to G25 are not software).
const gaps = new Set([...read('docs/gaps-and-decisions.md').matchAll(/^\| (G\d+) \|/gm)].map((m) => m[1]));
for (const g of gaps) if (!claimedGaps.has(g) && !['G22', 'G23', 'G24', 'G25'].includes(g)) errors.push(`gap ${g} is not claimed by any module`);
for (const g of claimedGaps) if (!gaps.has(g)) errors.push(`gap ${g} is used by a module but not listed`);

for (const r of reqs) if (!coverage.get(r.id).length) errors.push(`requirement ${r.id} is not covered: ${r.text}`);

if (process.argv.includes('--write')) {
  const lines = [
    '# Requirement traceability', '',
    'Generated by `node scripts/check-docs.mjs --write` from section 3 of each `test-cases.md`. Do not edit by hand.', '',
    '| Requirement | Description | Module and tests | Developed |', '|---|---|---|---|',
    ...reqs.map((r) => {
      const c = coverage.get(r.id);
      const where = c.map((x) => `${x.mod.slice(0, 3)}: ${x.tests.join(', ') || 'tests not written yet'}`).join('<br>');
      return `| ${r.id} | ${r.text} | ${where} | ${c.map((x) => `${x.mod.slice(0, 3)}: ${x.status}`).join('<br>')} |`;
    }),
  ];
  fs.writeFileSync(path.join(root, 'docs/traceability.md'), lines.join('\n') + '\n');
}

console.log(`${modules.length} modules, ${reqs.length} requirements, ${allTests.size} test cases, ${knownEvents.size} events`);
if (errors.length) {
  console.log(`\n${errors.length} problem(s):\n- ` + errors.join('\n- '));
  process.exit(1);
}
console.log('All checks passed');
