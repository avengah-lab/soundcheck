// Validates all bundled content (schemas + cross-references). Exit 1 on any issue.
import { validateContent, cards, consoleGuides } from '../src/data';

const issues = validateContent();
if (issues.length) {
  console.error(`Content check failed with ${issues.length} issue(s):`);
  for (const i of issues) console.error(' -', i);
  process.exit(1);
}
console.log(`Content OK: ${cards.length} cards, ${consoleGuides.length} console guides.`);
