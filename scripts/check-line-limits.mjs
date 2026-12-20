import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 200;
const EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.css', '.sql', '.prisma', '.yml', '.yaml',
]);
const IGNORE_DIRS = new Set([
  'node_modules', '.next', 'dist', 'build', 'coverage', '.git', 'playwright-report', 'test-results',
]);
const IGNORE_FILES = new Set(['package-lock.json']);

function walk(dir, violations = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, violations);
    } else if (EXTENSIONS.has(path.extname(entry.name)) && !IGNORE_FILES.has(entry.name)) {
      const lines = fs.readFileSync(fullPath, 'utf8').split('\n').length;
      if (lines > MAX_LINES) {
        violations.push({ file: path.relative(process.cwd(), fullPath), lines });
      }
    }
  }
  return violations;
}

const violations = walk(process.cwd());
if (violations.length > 0) {
  console.error(`Line limit (> ${MAX_LINES}) exceeded:`);
  for (const v of violations) {
    console.error(`  ${v.file}: ${v.lines} lines`);
  }
  process.exit(1);
}
console.log(`All source/config files are within ${MAX_LINES} lines.`);
