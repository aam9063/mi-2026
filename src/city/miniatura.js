// Solo lo usa scripts/miniaturas.mjs: dibuja un edificio suelto con fondo transparente.
import * as THREE from 'three';
import { C, Kit } from './kit.js';
import { buildings } from './buildings.js';

await document.fonts.load('800 60px "Anek Latin"');
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.setSize(1250, 1250); r.shadowMap.enabled = true;
window.draw = (id) => {
  const scene = new THREE.Scene(), k = new Kit();
  k.box(10, 0.3, 10, C.pale); buildings[id](k); k.finish(); scene.add(k.group);
  for (const f of k.ticks) f(2.2, 0);
  scene.add(new THREE.HemisphereLight('#ffffff', '#a9b8f0', 2.1));
  const sun = new THREE.DirectionalLight('#fff3d6', 2.3); sun.position.set(12, 31, 23); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 16, bottom: -14 }); scene.add(sun);
  const cam = new THREE.OrthographicCamera(-15, 15, 15, -15, 1, 200);
  cam.position.set(50, 55 + 6.5, 50); cam.lookAt(0, 6.5, 0);
  r.render(scene, cam);
  return r.domElement.toDataURL('image/png');
};
window.ids = Object.keys(buildings);
