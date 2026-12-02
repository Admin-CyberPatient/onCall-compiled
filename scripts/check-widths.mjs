// Text never wraps early (Samyak, 30 Nov): width comes from the space it sits in, not a
// character or pixel count. This fails the build on any max-width in ch, em or rem, the
// usual way text gets capped ("max-width: 60ch") and leaves empty space on the right, and on
// text-wrap: balance or pretty, which break lines early on purpose (01 §17, 17 Nov rule).
// Page containers, controls and images may use px. A rule that truly needs a ch cap
// (a typing animation, for example) carries the comment /* width-ok */ on the same line.
import fs from 'fs';
import path from 'path';

const bad = [];
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.css')) check(p);
  }
}
function check(file) {
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (line.includes('width-ok')) return;
    if (/@media|@container/.test(line) && !line.includes('{', line.indexOf(')'))) return;
    const stripped = line.replace(/@(media|container)[^{]*\{/g, '');
    if (/max-width\s*:\s*[0-9.]+\s*(ch|em|rem)\b/.test(stripped)) bad.push(`${file}:${i + 1}  max-width in ch/em/rem`);
    if (/text-wrap\s*:\s*(balance|pretty)/.test(stripped)) bad.push(`${file}:${i + 1}  text-wrap balance/pretty breaks lines early`);
  });
}
walk('src');
if (bad.length) {
  console.error('Text width capped by a character count (use the container width instead):');
  for (const b of bad) console.error('  ' + b);
  process.exit(1);
}
console.log('check-widths: no capped text widths');
