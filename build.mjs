import fs from 'node:fs/promises';
const read = (name) => fs.readFile(new URL(`./${name}`, import.meta.url), 'utf8');
const strip = (code) => code.replace(/^import [\s\S]*? from '\.\/[a-z-]+\.mjs';\r?\n/gm, '').replace(/^export \{[^}]*\};\r?\n/gm, '').replace(/^export /gm, '');
const parts = await Promise.all(['cards-data.mjs', 'engine.mjs', 'ai.mjs', 'art.mjs', 'card-face.mjs', 'stats.mjs', 'app.mjs'].map(read));
await fs.writeFile(new URL('./app.js', import.meta.url), `// Generato da build.mjs: non modificare a mano.\n${parts.map(strip).join('\n')}`);
console.log('Built standalone browser script');
