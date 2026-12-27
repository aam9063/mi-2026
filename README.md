# Mi 2026

Los proyectos públicos que Albert Alarcón ha creado en 2026, convertidos en una ciudad en 3D que se construye mes a mes y que puedes girar, acercar y ver de día, al atardecer o de noche. Hecha con Astro y three.js.

- `npm install` y `npm run dev` para verla en local.
- `npm run build` genera la web en `dist/`.
- `npm run sync` actualiza fechas, lenguajes y enlaces desde la API pública de GitHub.

Los textos y la selección están en `src/data/projects.mjs`. Solo se publica lo que aparece en esa lista: para añadir un proyecto, crea su ficha, dibuja su edificio en `src/city/buildings.js`, dale una parcela en `plots` y ejecuta `npm run sync` y `node scripts/miniaturas.mjs` (este último necesita Playwright).

La tipografía es Anek Latin (licencia OFL, en `public/fonts`).
