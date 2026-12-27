// Actualiza src/data/github.json con los datos públicos de GitHub de los repos que tienen ficha.
import { writeFile } from 'node:fs/promises';
import { projects } from '../src/data/projects.mjs';

const url = 'https://api.github.com/search/repositories?per_page=100&q=' +
  encodeURIComponent('user:aam9063 created:2026-01-01..2026-12-31');
const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
if (!res.ok) throw new Error(`GitHub respondió ${res.status}. No se ha cambiado nada.`);
const { items } = await res.json();
const out = {};
for (const { repo } of projects) {
  const r = items.find((i) => i.name === repo);
  if (!r) throw new Error(`No encuentro ${repo} entre los repos públicos. No se ha cambiado nada.`);
  out[repo] = { created: r.created_at, language: r.language, url: r.html_url, web: r.homepage || null };
}
await writeFile(new URL('../src/data/github.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(`${projects.length} proyectos actualizados.`);
