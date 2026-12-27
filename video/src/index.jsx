import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, Composition, Easing, continueRender, delayRender, interpolate, registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { createCity } from './ciudad.gen.js';
import { moves } from '../kit/camera';
import { obra, BEAT, FIN, FPS, TOTAL } from './tiempos.mjs';

const INK = '#1b2590', FONT = "'Anek Latin'";
const inicio = (p) => p.beat * BEAT - 5; // arranca antes para que el rebote caiga en el pulso
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const suave = { ...clamp, easing: Easing.inOut(Easing.cubic) };

// Un solo viaje: empieza cerca de los tres primeros, se abre en septiembre y desde ahí rodea la ciudad despacio.
const viaje = moves([{ at: 0, fx: -13, fy: 14, s: 74 }, { at: 9 * BEAT, fx: 4, fy: 4, s: 166 }], 62);
const lee = (f, k) => interpolate(f, viaje.f, viaje[k], suave);
const giro = (f) => interpolate(f, [0, FIN * BEAT, TOTAL], [0.98, 0.42, 0.3], clamp);
const camara = (f) => { const d = lee(f, 's'), k = (d - 74) / 92; return { x: lee(f, 'fx'), z: lee(f, 'fy'), y: 0, d, az: giro(f), pol: 1.08 - 0.06 * k, fov: 40, sy: -10 - 45 * k }; };
// El año es también un día: amanece en enero, atardece en noviembre y anochece en diciembre.
const luzEn = (f) => (f < 20 * BEAT ? ['dia', 'tarde', interpolate(f, [13 * BEAT, 16.6 * BEAT], [0, 1], suave)] : ['tarde', 'noche', interpolate(f, [22.5 * BEAT, 26 * BEAT], [0, 1], suave)]);

const espera = delayRender('fuente'); let lista = false;
new FontFace('Anek Latin', `url(${staticFile('fonts/anek-latin.woff2')})`, { weight: '100 800', stretch: '75% 125%' }).load()
  .then((f) => { document.fonts.add(f); return document.fonts.load("800 60px 'Anek Latin'"); }).then(() => { lista = true; continueRender(espera); });

// Un nombre se retira cuando va a salir otro que lo taparía; si no, aguanta algo más de dos pulsos.
const centro = (p, x) => { const m = (p.name.length * 23 + 44) / 2 + 28; return Math.max(m, Math.min(1080 - m, x)); };
const caja = (p, [x0, y]) => { const x = centro(p, x0), a = p.name.length * 23 + 44, b = Math.max(y - 10, 250); return [x - a / 2, b - 70, x + a / 2, b]; };
const vidas = {};
// Con la cámara en marcha, el choque se mira en el momento en que sale el segundo nombre. Se calcula una sola vez.
function calculaVidas(c, w, h) {
  for (const p of obra) {
    const q = obra.find((o) => {
      if (o.beat <= p.beat || o.beat >= p.beat + 3) return false; const cam = camara(o.beat * BEAT + 6), a = caja(p, c.punto(p.id, cam, w, h)), b = caja(o, c.punto(o.id, cam, w, h));
      return a[0] < b[2] + 14 && b[0] < a[2] + 14 && a[1] < b[3] + 14 && b[1] < a[3] + 14;
    });
    vidas[p.id] = Math.min(BEAT * 2.2, q ? (q.beat - p.beat) * BEAT - 3 : 1e9);
  }
}
function Etiqueta({ p, todos, f }) {
  const xy = todos[p.id]; if (!xy) return null;
  const d = f - inicio(p), vida = vidas[p.id];
  if (d < 3 || d > (p.beat === obra.at(-1).beat ? 99 : vida + 6)) return null;
  const entra = spring({ frame: d - 3, fps: FPS, config: { damping: 14, stiffness: 190, mass: 0.6 } }), sale = p.beat === obra.at(-1).beat ? interpolate(f, [FIN * BEAT - 8, FIN * BEAT], [1, 0], clamp) : interpolate(d, [vida, vida + 6], [1, 0], clamp);
  return <div data-etiqueta={p.name} style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${centro(p, xy[0])}px, ${Math.max(xy[1] - 10, 250)}px) translate(-50%, -100%) scale(${0.6 + 0.4 * entra})`, transformOrigin: '50% 100%', opacity: Math.min(1, entra * 1.5) * sale, background: INK, color: '#fff', font: `700 44px/1 ${FONT}`, padding: '16px 22px 9px', borderRadius: 8, whiteSpace: 'nowrap' }}>{p.name}</div>;
}

function Video() {
  const f = useCurrentFrame() / 2, { // la línea de tiempo se escribe a 30 fps y se dibuja a 60
    width: w, height: h } = useVideoConfig();
  const ref = useRef(null), city = useRef(null), [xy, setXy] = useState({}), [ok, setOk] = useState(lista);
  useLayoutEffect(() => { if (ok) return; const t = setInterval(() => { if (lista) { clearInterval(t); setOk(true); } }, 5); return () => clearInterval(t); }, [ok]);
  useLayoutEffect(() => {
    if (!ok) { const s = delayRender('ciudad'); return () => continueRender(s); }
    if (!city.current) { city.current = createCity(ref.current, obra.map((p) => ({ ...p, repo: p.id })), {}); city.current.size(w, h); calculaVidas(city.current, w, h); }
    const c = city.current, porId = Object.fromEntries(obra.map((p) => [p.id, p]));
    const crece = (id) => Math.max(0, Math.min(1, (f - inicio(porId[id])) / 17));
    // Al cerrar, una ola recorre la ciudad de delante a atrás
    const salto = (i) => { const u = (f - (FIN * BEAT - 4) - (70 - (i.x + i.z + 56) * 0.62) * 0.45) / 15; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * 2.6 : 0; };
    const cam = camara(f); c.draw(w, h, 3 + f / FPS, cam, crece, salto, luzEn(f));
    setXy(Object.fromEntries(obra.map((p) => [p.id, c.punto(p.id, cam, w, h)])));
  }, [f, ok, w, h]);

  const hechos = obra.filter((p) => f >= inicio(p)), mes = (hechos.at(-1) ?? obra[0]).mes, desde = hechos.find((p) => p.mes === mes), dm = desde && desde !== obra[0] ? f - inicio(desde) : 99;
  const fin = spring({ frame: f - FIN * BEAT, fps: FPS, config: { damping: 18, stiffness: 120 } }), acaba = f >= FIN * BEAT - 4;
  const tinta = f < 16 * BEAT - 5 ? INK : '#fff'; // cambia a la vez que entra «Noviembre»
  const titulo = { position: 'absolute', left: 60, top: 60, color: tinta, fontFamily: FONT, fontWeight: 800, fontStretch: '80%', letterSpacing: '-0.015em', lineHeight: 0.95 };
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#8ec6ff, #cbe5ff 78%)' }}>
      <canvas ref={ref} width={w} height={h} style={{ position: 'absolute', inset: 0, width: w, height: h }} />
      {!acaba && <div style={{ ...titulo, fontSize: 92, transform: `translateY(${interpolate(dm, [0, 9], [22, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px)`, opacity: interpolate(dm, [0, 7], [0, 1], clamp) }}>{mes}</div>}
      {acaba && <div style={{ ...titulo, fontSize: 116, opacity: Math.min(1, fin * 1.4), transform: `translateY(${(1 - fin) * 30}px)` }}>Mi 2026<div style={{ fontSize: 54, marginTop: 10, letterSpacing: 0 }}>{obra.length} proyectos</div></div>}
      {acaba && <div style={{ position: 'absolute', left: 60, bottom: 50, color: tinta, font: `700 38px/1 ${FONT}`, opacity: interpolate(f, [FIN * BEAT + 14, FIN * BEAT + 26], [0, 1], clamp) }}>mi-2026-neon.vercel.app</div>}
      {ok && obra.map((p) => <Etiqueta key={p.id} p={p} todos={xy} f={f} />)}
      <Audio src={staticFile('musica.wav')} />
    </AbsoluteFill>
  );
}
registerRoot(() => <Composition id="ciudad" component={Video} width={1080} height={1080} fps={FPS * 2} durationInFrames={TOTAL * 2} />);
