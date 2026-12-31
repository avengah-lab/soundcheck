// Prints a Markdown source × processor coverage matrix.
import { buildCoverage } from '../src/lib/coverage';
import { processorLabels } from '../src/data';

const cov = buildCoverage();
const procs = Object.keys(Object.values(cov)[0] ?? {}) as (keyof typeof processorLabels)[];
const mark = { card: '●', rare: '○', gap: '·' } as const;
console.log(`| Source | ${procs.map((p) => processorLabels[p] ?? p).join(' | ')} |`);
console.log(`|---|${procs.map(() => '---').join('|')}|`);
for (const [src, row] of Object.entries(cov)) {
  console.log(`| ${src} | ${procs.map((p) => mark[row[p].status]).join(' | ')} |`);
}
console.log('\n● card · ○ rarely needed (explained) · gap');
