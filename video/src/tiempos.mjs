// Todo cae en la rejilla: 90 BPM a 30 fps son 20 fotogramas exactos por pulso.
import fichas from '../../src/data/github.json' with { type: 'json' };
import { projects } from '../../src/data/projects.mjs';
export const FPS = 30, BEAT = 20, BEATS = 38, TOTAL = BEAT * BEATS, FIN = 30;
const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
// Tres primeros con calma; desde septiembre, uno por pulso, con un pulso de respiro al entrar octubre y noviembre.
const PULSOS = [1, 3, 5, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
if (PULSOS.length !== projects.length) throw new Error('Hay ' + projects.length + ' proyectos y ' + PULSOS.length + ' pulsos');
const pulso = (i) => PULSOS[i];
export const obra = projects
  .map((p) => ({ id: p.repo.toLowerCase(), name: p.name, created: (fichas[p.repo] ?? fichas[p.repo.toLowerCase()]).created }))
  .sort((a, b) => a.created.localeCompare(b.created))
  .map((p, i) => ({ ...p, beat: pulso(i), mes: meses[Number(p.created.slice(5, 7)) - 1] }));
