// Turns scifi-dnd/CLASSES.md into classes.js, so every class has a page in the app.
// Run from axis-app after CLASSES.md changes: node tools/build-classes.mjs
import { readFileSync, writeFileSync } from 'fs';
const md = readFileSync(new URL('../../scifi-dnd/CLASSES.md', import.meta.url), 'utf8');
const out = [];
for (const [, kind, body] of md.matchAll(/^## (Physical|Social|Mental)\n([\s\S]*?)(?=^## |\n---|$(?![\s\S]))/gm)) {
  for (const [, name, role, text] of body.matchAll(/^### (.+?) \((.+?)\)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)) {
    const quote = (text.match(/^- \*(?!\*)(.+?)\*$/m) || [])[1];
    out.push({
      id: 'class-' + name.replace(/^The /, '').toLowerCase(), name, alias: [], group: 'Classes', cs: 1,
      short: `${kind}. ${role[0].toUpperCase() + role.slice(1)}.`,
      text: [quote, ...text.trim().split('\n').filter(l => !/^- \*(?!\*)/.test(l)).map(l => l.replace(/^\s+/, ''))].filter(Boolean).join('\n'),
    });
  }
}
if (out.length !== 9) throw new Error('expected 9 classes, found ' + out.length);
writeFileSync(new URL('../classes.js', import.meta.url), '// Made by tools/build-classes.mjs from scifi-dnd/CLASSES.md. Do not edit by hand.\nwindow.AXIS_CLASSES = ' + JSON.stringify(out, null, 1) + ';\n');
console.log(out.map(c => c.name + ' ' + c.text.split('\n').length).join(', '));
