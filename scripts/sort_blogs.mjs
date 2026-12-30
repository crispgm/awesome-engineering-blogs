#!/usr/bin/env node
// Sort README.md blog links in each category by their displayed titles.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const readme = resolve(dirname(fileURLToPath(import.meta.url)), '../README.md');
const entry = /^-\s+\[([^\]]+)\]\(/;
const original = readFileSync(readme, 'utf8');
const lines = original.match(/[^\n]*\n|[^\n]+$/g) ?? [];
for (const section of ['Company Blogs', 'Engineering Article Sites', 'Personal Blogs']) {
  const start = lines.findIndex((line) => line.trim() === `## ${section}`) + 1;
  const end = lines.findIndex((line, index) => index >= start && line.startsWith('## '));
  if (start === 0 || end === -1) {
    console.error(`README.md must contain a ${section} section followed by another section.`);
    process.exit(1);
  }

  const positions = [];
  for (let index = start; index < end; index += 1) {
    if (entry.test(lines[index])) positions.push(index);
  }

  const ordered = positions.map((index) => lines[index]).sort((left, right) => {
    const a = entry.exec(left)[1].toLowerCase();
    const b = entry.exec(right)[1].toLowerCase();
    return a < b ? -1 : a > b ? 1 : 0;
  });
  positions.forEach((position, index) => { lines[position] = ordered[index]; });
}

const result = lines.join('');
if (result === original) {
  console.log('Blog entries are alphabetized.');
} else if (process.argv.includes('--check')) {
  console.error('Blog entries are out of order. Run: node scripts/sort_blogs.mjs');
  process.exitCode = 1;
} else {
  writeFileSync(readme, result, 'utf8');
  console.log('Sorted blog entries in README.md.');
}
