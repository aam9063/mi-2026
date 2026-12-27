// Genera src/ciudad.gen.js a partir de la web: misma ciudad, pero dibujada fotograma a fotograma en vez de en tiempo real.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../../src/city/city.js', import.meta.url), 'utf8');
const corte = src.indexOf('  // Cámara\n'); if (corte < 0) throw new Error('city.js ha cambiado: no encuentro la sección de cámara');
let s = src.slice(0, corte).replaceAll("'./kit.js'", "'../../src/city/kit.js'").replaceAll("'./buildings.js'", "'../../src/city/buildings.js'")
.replace('antialias: true }', 'antialias: true, preserveDrawingBuffer: true }').replace('mapSize.set(2048, 2048)', 'mapSize.set(4096, 4096)');
s += `  const v3 = new THREE.Vector3();
  // c: {x, y, z, d, az, pol, fov, sy}
  function mira(c, w, h) {
    cam.fov = c.fov; cam.aspect = w / h; cam.position.setFromSphericalCoords(c.d, c.pol, c.az).add(v3.set(c.x, c.y, c.z)); cam.lookAt(c.x, c.y, c.z);
    cam.setViewOffset(w, h, 0, c.sy, w, h); cam.updateMatrixWorld();
  }
  return {
    size(w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); },
    // t: segundos; crece(id): 0..1; salto(item): altura extra; luz: [desde, hasta, 0..1]
    draw(w, h, t, c, crece, salto, luz) {
      wave.value = t; for (const l of loops) l(t);
      for (const i of items) {
        const u = crece(i.id), g = i.k.group; g.visible = u > 0; if (!g.visible) continue;
        const e = u < 1 ? Math.max(0.001, back(u)) : 1, a = Math.min(1, u * 2.4);
        g.scale.set(a, e, a); g.position.y = salto(i); for (const f of i.k.ticks) f(t, 1 / 30);
      }
      goal = LIGHT[luz[0]]; shine(1); goal = LIGHT[luz[1]]; shine(luz[2]);
      scene.fog.near = 230; scene.fog.far = 560; mira(c, w, h); renderer.render(scene, cam);
    },
    punto(id, c, w, h) { mira(c, w, h); const i = items.find((x) => x.id === id); v3.set(i.x, i.top + 1, i.z).project(cam); return [((v3.x + 1) / 2) * w, ((1 - v3.y) / 2) * h]; },
  };
}
`;
writeFileSync(new URL('../src/ciudad.gen.js', import.meta.url), s);
cpSync(new URL('../../public/fonts/anek-latin.woff2', import.meta.url), new URL('../public/fonts/anek-latin.woff2', import.meta.url));
console.log('ciudad.gen.js listo');
