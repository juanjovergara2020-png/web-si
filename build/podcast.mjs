// Generador de la página del podcast «Pirómanos de la educación»
// Lee los episodios de contenido/podcast.json y escribe podcast/index.html, la página del podcast.
// El audio está en Spotify: al pulsar ▶ se abre ahí mismo su reproductor. En la web no se guarda ningún audio.
// Para añadir un episodio, se añade su ficha al principio de contenido/podcast.json.
// Netlify lo ejecuta solo en cada publicación (ver netlify.toml), después del blog. No necesita instalar nada.
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CARPETA = path.join(RAIZ, 'podcast');
const DATOS = path.join(RAIZ, 'contenido/podcast.json');
const WEB = 'https://juanjovergara.com';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/* ---------- datos del podcast (se cambian aquí) ---------- */
const NOMBRE = 'Pirómanos de la educación';
const DESCRIPCION = 'Conversaciones breves para encender preguntas sobre educación. Marcos y Esther, cada episodio un tema.';
// Nota bajo la presentación; la palabra «escríbeme» lleva al formulario de contacto
const NOTA = 'Sus voces no son reales, lo que dicen sí. La IA me ayuda, el podcast es mío. Escucha y <a href="/#contacto">escríbeme</a>.';
const PORTADA = '/podcast/piromanos-portada-700.jpg';
const PORTADA_ALT = 'Pirómanos de la educación: una cerilla encendida sobre un pupitre';
// Plataformas para suscribirse: solo aparecen las que tienen enlace.
const PLATAFORMAS = [
  { nombre: 'Spotify', enlace: 'https://open.spotify.com/show/1kmZgWtiVO2jNUEQEwO5iu' },
  { nombre: 'Substack', enlace: 'https://abpproyectosparaeducar.substack.com' },
];

/* ---------- lectura de los episodios ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fechaLarga = d => d.getTime() ? `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}` : '';

const episodios = JSON.parse(fs.readFileSync(DATOS, 'utf8'))
  .map(e => ({ ...e, fecha: new Date(e.fecha + 'T12:00:00'), id: String(e.spotify || '').split('/').pop().split('?')[0] }))
  .filter(e => e.titulo && e.id)
  .sort((a, b) => b.fecha - a.fecha);

/* ---------- página ---------- */
const plataformas = PLATAFORMAS.filter(p => p.enlace);
const filaSuscribir = plataformas.length ? `<div class="suscribir"><small>Síguelo en</small>${plataformas.map(p => `<a class="plat" href="${esc(p.enlace)}" target="_blank" rel="noopener">${esc(p.nombre)}</a>`).join('')}</div>` : '';
const tarjetas = episodios.map(e => `
      <article class="episodio">
        <button class="play" type="button" data-id="${esc(e.id)}" aria-label="Escuchar ${esc(e.titulo)}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></button>
        <div class="ep-cuerpo">
          <h3 class="ep-titulo">${esc(e.titulo)}</h3>
          <p class="ep-meta">${fechaLarga(e.fecha)}${e.duracion ? ' · ' + esc(e.duracion) : ''}</p>
          <p class="ep-res">${esc(e.resumen)}</p>
          <p class="ep-enlaces"><a href="${esc(e.spotify)}" target="_blank" rel="noopener">Abrir en Spotify</a>${e.substack ? `<a href="${esc(e.substack)}" target="_blank" rel="noopener">Abrir en Substack</a>` : ''}</p>
          <div class="reproductor" hidden></div>
        </div>
      </article>`).join('');

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Podcast «${esc(NOMBRE)}» | Juanjo Vergara</title>
<meta name="description" content="${esc(DESCRIPCION)}">
<meta property="og:type" content="website">
<meta property="og:title" content="Podcast «${esc(NOMBRE)}» | Juanjo Vergara">
<meta property="og:description" content="${esc(DESCRIPCION)}">
<meta property="og:url" content="${WEB}/podcast/">
<meta property="og:image" content="${WEB}${PORTADA}">
<link rel="canonical" href="${WEB}/podcast/">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/blog/blog.css">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/comun/menu.css">
<style>
  .pod-top { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 40px; align-items: start; }
  .pod-top img { width: 100%; height: auto; border-radius: 12px; box-shadow: 0 6px 20px rgba(0,0,0,.10); display: block; }
  .pod-nombre { font-weight: 300; font-size: 30px; margin: 0 0 8px; color: #222; line-height: 1.25; }
  .pod-top .intro:has(+ .pod-nota) { margin-bottom: 6px; }
  .pod-nota a { color: #b3402e; font-weight: 500; }
  .suscribir { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0 0 30px; }
  .suscribir small { font-size: 13px; color: #666; margin-right: 4px; }
  .plat { border: 1px solid #ddd; border-radius: 999px; padding: 6px 13px; font-size: 13px; color: #555; text-decoration: none; transition: border-color .2s, color .2s; }
  .plat:hover { border-color: var(--color-rojo-claro); color: var(--color-rojo-claro); }
  .episodio { background: #fff; border-radius: 12px; padding: 18px 20px; box-shadow: 0 4px 14px rgba(0,0,0,.08); display: flex; gap: 16px; margin-bottom: 22px; }
  .ep-cuerpo { flex: 1; min-width: 0; }
  .play { flex: 0 0 52px; height: 52px; border-radius: 50%; border: 0; background: var(--color-accent); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform .2s; }
  .play:hover { transform: scale(1.08); }
  .ep-titulo { font-size: 19px; font-weight: 500; margin: 0; line-height: 1.3; }
  .ep-meta { font-size: 12px; color: #b3402e; text-transform: uppercase; letter-spacing: 1px; margin: 3px 0 8px; }
  .ep-res { font-size: 15px; color: #666; margin: 0; }
  .ep-enlaces { display: flex; flex-wrap: wrap; gap: 4px 18px; margin: 10px 0 0; font-size: 14px; }
  .ep-enlaces a { color: #b3402e; font-weight: 500; text-decoration: none; padding: 4px 0; }
  .ep-enlaces a:hover { text-decoration: underline; }
  .reproductor { margin-top: 14px; }
  .reproductor iframe { display: block; width: 100%; height: 152px; border: 0; border-radius: 12px; }
  @media (max-width: 900px) { .pod-top { grid-template-columns: minmax(0, 1fr); gap: 24px; } .pod-top img { max-width: 260px; } }
  @media (prefers-reduced-motion: reduce) { .play { transition: none; } }
</style>
</head>
<body>
<script src="/comun/menu.js"></script>
<main class="listado">
  <h1 class="titulo-seccion">Podcast</h1>
  <div class="pod-top">
    <img src="${PORTADA}" alt="${esc(PORTADA_ALT)}" width="700" height="700">
    <div>
      <h2 class="pod-nombre">${esc(NOMBRE)}</h2>
      <p class="intro">${esc(DESCRIPCION)}</p>
      <p class="intro pod-nota">${NOTA}</p>
      ${filaSuscribir}
      ${tarjetas}
    </div>
  </div>
</main>
<script>
  // al pulsar ▶ se carga el reproductor de Spotify de ese episodio (y se cierra el que estuviera abierto)
  document.querySelectorAll('.play').forEach(boton => boton.addEventListener('click', () => {
    const caja = boton.parentElement.querySelector('.reproductor');
    const abierto = !caja.hidden;
    document.querySelectorAll('.reproductor').forEach(c => { c.innerHTML = ''; c.hidden = true; });
    if (abierto) return;
    caja.innerHTML = \`<iframe src="https://open.spotify.com/embed/episode/\${boton.dataset.id}" title="Reproductor de Spotify" allow="autoplay; encrypted-media; clipboard-write; fullscreen"></iframe>\`;
    caja.hidden = false;
  }));
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(CARPETA, 'index.html'), html);
console.log(`Podcast generado: ${episodios.length} episodio(s).`);
