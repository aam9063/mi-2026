// node scripts/render.mjs fotos 0,60,...  |  node scripts/render.mjs video
import { bundle } from '@remotion/bundler';
import { ensureBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), [modo, arg] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: raiz + 'src/index.jsx', publicDir: raiz + 'public', webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...c.resolve?.alias, three$: raiz + 'node_modules/three/build/three.module.js' } } }) });
const nav = { browserExecutable: process.env.NAVEGADOR || null, chromiumOptions: { gl: process.env.GL || 'angle' }, timeoutInMilliseconds: 90000 };
const composition = await selectComposition({ serveUrl, id: 'ciudad', ...nav });
const t0 = Date.now();
if (modo === 'fotos') await Promise.all([0, 1, 2].map(async (k) => { for (const f of arg.split(',').filter((_, i) => i % 3 === k)) await renderStill({ serveUrl, composition, frame: Number(f), output: `${raiz}out/f${String(f).padStart(4, '0')}.png`, ...nav }); }));
else await renderMedia({ serveUrl, composition, codec: 'h264', colorSpace: 'bt709', crf: 16, x264Preset: 'medium', pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 96, audioBitrate: '256k', concurrency: 4, outputLocation: raiz + 'out/mi-2026.mp4', ...nav, onProgress: ({ renderedFrames }) => { if (renderedFrames % 300 === 0) console.log(renderedFrames, Math.round((Date.now() - t0) / 1000) + 's'); } });
console.log('listo', Math.round((Date.now() - t0) / 1000) + 's'); process.exit(0);
