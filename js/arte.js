// Cristal: arte de fondo, inicio, juego abierto, pestañas de la ficha, Novedades y colección de compras.
// Los ajustes se guardan solo en este equipo. Las consultas fuera de la ventana solo llevan números de juego o nada (gratis.js y rayos.js explican las suyas):
// a Steam (IStoreBrowseService), para saber si un juego recién añadido es de pago, y a Augmented Steam, para su duración.
const S = window.opener?.appStore ? window.opener : window;
const raiz = document.documentElement;
const idioma = (S.document?.documentElement.lang || navigator.language || 'en').slice(0, 2);
const ES = {
  seguir: 'Sigue donde lo dejaste', jugar: 'Jugar', instalar: 'Instalar', ver: 'Ver ficha', horas: 'horas jugadas', nunca: 'Sin estrenar',
  todo: 'Todo', novedades: 'Novedades', comunidad: 'Comunidad', amigos: 'Amigos', logros: 'Logros', extras: 'DLC y Workshop', mio: 'Capturas y notas',
  ahora: 'Abierto ahora', estrenar: 'Comprados sin estrenar', sorpresa: '¿A qué juego hoy?', cazar: 'Cazar logros', gratis: 'Juegos gratis', cambios: 'Cambios', familia: 'Familia', rayos: 'Rayos X', ligero: 'Steam ligero', ligeroSi: 'Quitar transparencias, fondos y animaciones', ligeroTxt: 'Para cuando Steam vaya lento o quieras gastar menos batería. También deja de mirar qué amigos juegan.', radar: 'Amigos', radarSi: 'Mostrar en el inicio qué amigos están jugando', ajustes: 'Personalizar', listo: 'Listo',
  modo: 'Apariencia', auto: 'Automática', claro: 'Clara', oscuro: 'Oscura', color: 'Color', juego: 'Del juego', dia: 'Según la hora', guardado: 'Guardado', liso: 'Liso', normal: 'Normal', alto: 'Alto', negro: 'Negro puro',
  fondo: 'Fondo de la ventana', fondoTxt: '«Según la hora» cambia al amanecer, de día, al atardecer y de noche.', fondoGuarda: (n) => `Guardar el de ${n}`, fondoTiene: (n) => `Guardado: ${n}`, fondoNada: 'Aún no has guardado ninguno.', colorTxt: '«Del juego» usa el color que más se ve en el último juego que abras.', contraste: 'Contraste', contrasteTxt: '«Alto» marca más los bordes y los textos. «Negro puro» deja el fondo negro en modo oscuro.',
  calma: 'Concentración', calmaSi: 'Esconder novedades, comunidad y amigos', calmaTxt: 'Quedan solo tus juegos. También se activa desde el buscador: pulsa ⌘K o Ctrl+K y escribe «concentración».', calmaFin: 'Salir de concentración', vistaTxt: 'Vista rápida: pon el ratón sobre un juego y pulsa la barra espaciadora.',
  azul: 'Azul', morado: 'Morado', rosa: 'Rosa', rojo: 'Rojo', naranja: 'Naranja', verde: 'Verde', grafito: 'Grafito',
  noti: 'Novedades', deJuegos: 'Mostrar noticias de', todos: 'Todos los juegos', instalados: 'Juegos instalados', col: 'Colección:',
  quita: 'Ocultar', g_parches: 'Parches y versiones', g_torneos: 'Campeonatos y torneos', g_ofertas: 'Ofertas y rebajas',
  palabras: 'Ocultar también si el título contiene (separa con comas)', siempre: 'Mostrar siempre si contiene',
  ejemplo: 'por ejemplo: skins, temporada', ocultas: (n) => (n === 1 ? '1 noticia oculta' : `${n} noticias ocultas`),
  compras: 'Compras', compraSi: 'Añadir los juegos que compre a «Comprados sin estrenar»',
  compraTxt: 'Entran los juegos de pago nuevos con menos de media hora jugada. Salen de esa colección al pasar de media hora. No cambia ninguna otra colección.',
  sinCol: 'Para usarlo, crea en Steam una colección llamada «Comprados sin estrenar».',
  dur: 'Duración', durHistoria: 'Historia', durExtras: 'Con extras', durTodo: 'Al 100 %', durVer: 'Ver en HowLongToBeat', durSi: 'Mostrar cuánto dura cada juego',
  durTxt: 'La barra compara esas horas con las que has jugado. Los datos son de HowLongToBeat, a través de Augmented Steam, que solo recibe el número del juego.',
  plug: 'Plugins', plugTxt: 'Los plugins se ven y se activan en Millennium.', plugVer: 'Ver plugins',
  parches: 'Parches', anuncios: 'Anuncios', vacio: 'No hay nada de este tipo entre lo que Steam ha cargado. Prueba a mostrar más actividad abajo.',
};
const EN = {
  seguir: 'Pick up where you left off', jugar: 'Play', instalar: 'Install', ver: 'View game', horas: 'hours played', nunca: 'Not played yet',
  todo: 'Everything', novedades: 'News', comunidad: 'Community', amigos: 'Friends', logros: 'Achievements', extras: 'DLC and Workshop', mio: 'Captures and notes',
  ahora: 'Open now', estrenar: 'Bought, not played', sorpresa: 'What should I play?', cazar: 'Hunt achievements', gratis: 'Free games', cambios: 'Changes', familia: 'Family', rayos: 'X-ray', ligero: 'Light Steam', ligeroSi: 'Turn off transparency, backgrounds and animations', ligeroTxt: 'For when Steam feels slow or you want to save battery. It also stops checking which friends are playing.', radar: 'Friends', radarSi: 'Show friends who are playing on the home page', ajustes: 'Customise', listo: 'Done',
  modo: 'Appearance', auto: 'Automatic', claro: 'Light', oscuro: 'Dark', color: 'Colour', juego: 'From the game', dia: 'By time of day', guardado: 'Saved', liso: 'Plain', normal: 'Normal', alto: 'High', negro: 'True black',
  fondo: 'Window background', fondoTxt: '“By time of day” changes at dawn, day, sunset and night.', fondoGuarda: (n) => `Save the one from ${n}`, fondoTiene: (n) => `Saved: ${n}`, fondoNada: 'You have not saved one yet.', colorTxt: '“From the game” uses the main colour of the last game you open.', contraste: 'Contrast', contrasteTxt: '“High” makes borders and text stand out. “True black” makes the dark background black.',
  calma: 'Focus', calmaSi: 'Hide news, community and friends', calmaTxt: 'Only your games stay. You can also turn it on from search: press ⌘K or Ctrl+K and type “focus”.', calmaFin: 'Leave focus', vistaTxt: 'Quick look: point at a game and press the space bar.',
  azul: 'Blue', morado: 'Purple', rosa: 'Pink', rojo: 'Red', naranja: 'Orange', verde: 'Green', grafito: 'Graphite',
  noti: "What's new", deJuegos: 'Show news from', todos: 'All games', instalados: 'Installed games', col: 'Collection:',
  quita: 'Hide', g_parches: 'Patches and versions', g_torneos: 'Championships and tournaments', g_ofertas: 'Sales and offers',
  palabras: 'Also hide if the title contains (separate with commas)', siempre: 'Always show if it contains',
  ejemplo: 'for example: skins, season', ocultas: (n) => (n === 1 ? '1 item hidden' : `${n} items hidden`),
  compras: 'Purchases', compraSi: 'Add games I buy to “Bought, not played”',
  compraTxt: 'New paid games with under half an hour played are added. They leave that collection after half an hour. No other collection is changed.',
  sinCol: 'To use this, create a Steam collection called “Bought, not played”.',
  dur: 'Game length', durHistoria: 'Main story', durExtras: 'With extras', durTodo: 'Completionist', durVer: 'View on HowLongToBeat', durSi: 'Show how long each game takes',
  durTxt: 'The bar compares those hours with your playtime. Data is from HowLongToBeat via Augmented Steam, which only receives the game number.',
  plug: 'Plugins', plugTxt: 'Plugins are listed and enabled in Millennium.', plugVer: 'View plugins',
  parches: 'Patches', anuncios: 'Announcements', vacio: 'Nothing of this type in what Steam has loaded. Try showing more activity below.',
};
const T = idioma === 'es' ? ES : EN;
const abs = (u) => { try { return u ? new URL(u, S.location.href).href : ''; } catch { return ''; } };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const boton = (cls, txt, fn) => { const b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; };
const ir = (url) => S.SteamClient?.URL?.ExecuteSteamURL(url);
const fibra = (n) => { const k = Object.keys(n).find((x) => x.startsWith('__reactFiber$')); return k ? n[k] : null; };

/* ---------- Ajustes ---------- */
const BASE = { modo: 'auto', color: 'azul', juegos: 'todos', grupos: [], ocultar: '', siempre: '', compras: true, duracion: true, radar: true, ligero: false, fondo: 'juego', contraste: 'normal', calma: false };
const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let A = { ...BASE, ...leer('cristal', {}) };
function cambiar(k, v) { A = { ...A, [k]: v }; guardar('cristal', A); dispatchEvent(new Event('cristal-ajustes')); repasar(); }

/* ---------- Arte de fondo ---------- */
const FICHA = 'img.oAbYPcN6xMk-:not(.ArI6ZTmOyrU-):not(.EqH7klwhYE0-)';
let arte = ''; let amb = null;
function ponerArte(u) {
  u = abs(u);
  if (!u || u === arte) return;
  arte = u;
  if (amb) amb.pon(u); else if (A.fondo === 'juego') raiz.style.setProperty('--cr-arte', `url(${JSON.stringify(u)})`);
}

/* ---------- Ancho de la lista lateral, para colocar las flechas ---------- */
let lista = null;
const medir = () => raiz.style.setProperty('--cr-lado', `${Math.max(108, lista?.offsetWidth ? lista.offsetWidth : 0)}px`);
const medidor = new ResizeObserver(medir);
function vigilarLista() {
  const n = document.querySelector('.uht8-6ZJUF0-');
  if (n === lista) return;
  medidor.disconnect();
  lista = n;
  if (n) medidor.observe(n);
  medir();
}

/* ---------- Inicio ---------- */
const recientes = () => S.appStore.allApps
  .filter((a) => a.app_type === 1 && a.visible_in_game_list && a.rt_last_time_played > 0)
  .sort((a, b) => b.rt_last_time_played - a.rt_last_time_played).slice(0, 4);
function detalle(a) {
  const h = Math.round((a.minutes_playtime_forever || 0) / 60);
  const d = a.rt_last_time_played ? new Date(a.rt_last_time_played * 1000).toLocaleDateString(idioma, { day: 'numeric', month: 'long' }) : '';
  return [h ? `${h.toLocaleString(idioma)} ${T.horas}` : '', d].filter(Boolean).join(', ') || T.nunca;
}
const portada = (a) => abs(S.appStore.GetVerticalCapsuleURLForApp?.(a));
const apaisada = (a) => abs(S.appDetailsStore?.GetHeaderImages?.(a)?.[0]) || portada(a);
let firmaInicio = '';
function inicio() {
  const zona = document.querySelector('.td8i5i5b0Hw-');
  if (!zona || !S.appStore) return;
  const apps = recientes();
  if (!apps.length) return;
  const cols = (S.collectionStore?.userCollections ?? []).filter((c) => c.id !== 'hidden' && c.allApps?.length);
  const nuevos = sinEstrenar();
  const firma = nuevos.map((x) => x.appid).join() + '|' + apps.map((a) => [a.appid, a.rt_last_time_played, a.installed]).join() + cols.map((c) => c.id + c.allApps.length).join();
  const previo = zona.querySelector(':scope>.cr-inicio');
  if (previo && firma === firmaInicio) return;
  firmaInicio = firma;
  zona.querySelectorAll(':scope>.cr-inicio,:scope>.cr-cols,:scope>.cr-estante').forEach((n) => n.remove());

  const [a, ...resto] = apps;
  const caja = el('section', 'cr-inicio');
  const fondo = el('div', 'cr-inicio-arte cr-borrosa');
  fondo.style.backgroundImage = `url(${JSON.stringify(portada(a))})`;
  const txt = el('div', 'cr-inicio-txt');
  const titulo = el('h1', '', a.display_name);
  const fila = el('div', 'cr-fila');
  fila.append(boton('cr-boton cr-principal', a.installed ? T.jugar : T.instalar, () => ir(a.installed ? `steam://rungameid/${a.appid}` : `steam://install/${a.appid}`)),
    boton('cr-boton', T.ver, () => ir(`steam://nav/games/details/${a.appid}`)));
  txt.append(el('p', '', T.seguir), titulo, el('p', '', detalle(a)), fila);
  const sig = el('div', 'cr-sig');
  for (const r of resto) {
    const b = boton('', null, () => ir(`steam://nav/games/details/${r.appid}`)); b.dataset.crApp = r.appid;
    b.title = r.display_name;
    const im = el('img'); im.alt = ''; im.src = apaisada(r);
    const s = el('span'); s.append(el('b', '', r.display_name), el('small', '', detalle(r)));
    b.append(im, s); sig.append(b);
  }
  caja.append(fondo, txt, sig);
  const barra = el('nav', 'cr-cols');
  for (const c of cols) {
    const b = boton('', null, () => ir(`steam://open/library/collection/${c.id}`)); b.title = c.displayName;
    b.append(el('span', '', c.displayName), el('i', '', c.allApps.length)); barra.append(b);
  }
  const estante = el('section', 'cr-estante');
  const cab = el('header'); const h = el('h2', '', T.estrenar); h.append(el('i', '', nuevos.length));
  const acciones = el('div', 'cr-fila');
  acciones.append(boton('cr-suelto', T.sorpresa, () => (extra ? extra.abrir() : sorpresa())), boton('cr-suelto', T.cazar, () => dispatchEvent(new Event('cristal-logros'))), boton('cr-suelto cr-gratis-b', T.gratis, () => dispatchEvent(new Event('cristal-gratis'))), boton('cr-suelto cr-cambios-b', T.cambios, () => dispatchEvent(new Event('cristal-cambios'))), boton('cr-suelto', T.familia, () => dispatchEvent(new Event('cristal-familia'))), boton('cr-suelto cr-calma-b', T.calmaFin, () => cambiar('calma', false)), boton('cr-suelto', T.ajustes, panel));
  cab.append(nuevos.length ? h : el('span'), acciones); estante.append(cab);
  if (nuevos.length) {
    const tira = el('div', 'cr-tira');
    for (const n of nuevos.slice(0, 16)) {
      const b = boton('', null, () => ir(`steam://nav/games/details/${n.appid}`)); b.title = n.display_name; b.dataset.crApp = n.appid;
      const im = el('img'); im.alt = n.display_name; im.loading = 'lazy'; im.src = portada(n); b.append(im); tira.append(b);
    }
    estante.append(tira);
  }
  zona.prepend(caja, barra, estante); regalos?.pintaNumero(); vigia?.pintaNumero();

  Promise.resolve(S.appDetailsStore?.RequestAppDetails?.(a.appid)).then(() => {
    const hero = abs(S.appDetailsStore?.GetHeroImage?.(a)?.strHeroURL);
    if (hero) { fondo.classList.remove('cr-borrosa'); fondo.style.backgroundImage = `url(${JSON.stringify(hero)})`; }
    if (!document.querySelector(FICHA)) ponerArte(hero || portada(a));
    const logo = abs(S.appDetailsStore?.GetLogoImages?.(a)?.rgLogoImages?.[0]);
    if (logo) { const im = el('img'); im.alt = a.display_name; im.onload = () => titulo.replaceWith(im); im.src = logo; }
  }).catch((e) => console.warn('[Cristal] arte del inicio', e));
}

/* ---------- Pestañas de la ficha ---------- */
const GRUPOS = {
  novedades: ['activity', 'activityrollup'], comunidad: ['community'], amigos: ['friends'], logros: ['achievements', 'cards'],
  extras: ['dlc', 'additionalcontent', 'workshop'], mio: ['screenshots', 'notes', 'review'],
};
let pestana = 'todo';
let filtro = 'todo';
function seccion(n) {
  for (let f = fibra(n)?.return, i = 0; f && i < 4; f = f.return, i++) if (typeof f.memoizedProps?.name === 'string') return f.memoizedProps.name;
  return '';
}
function tipoEvento(n) {
  for (let f = fibra(n), i = 0; f && i < 9; f = f.return, i++) {
    for (const v of Object.values(f.memoizedProps ?? {})) {
      const e = v?.event ?? v;
      if (e && typeof e === 'object' && typeof e.type === 'number' && (e.clanSteamID || e.GID)) return e.type >= 12 && e.type <= 14 ? 'parche' : 'anuncio';
    }
  }
  return 'amigo';
}
function ficha() {
  const cuerpo = document.querySelector('.e7kJUePEtDg- .HXrEg6CEJKI-');
  if (!cuerpo) return;
  const hay = new Set();
  for (const n of cuerpo.querySelectorAll('.r-tPXWVPjIQ-')) {
    const s = n.dataset.crSec || seccion(n);
    if (!s) continue;
    n.dataset.crSec = s;
    if (n.childElementCount) for (const [g, l] of Object.entries(GRUPOS)) if (l.includes(s)) hay.add(g);
  }
  if (!hay.size) return;
  const lista = ['todo', ...Object.keys(GRUPOS).filter((g) => hay.has(g) && !(A.calma && ['novedades', 'comunidad', 'amigos'].includes(g)))];
  const activa = lista.includes(pestana) ? pestana : 'todo';
  let barra = cuerpo.querySelector(':scope>.cr-tabs');
  if (barra?.dataset.lista !== lista.join()) {
    cuerpo.querySelectorAll(':scope>.cr-tabs,:scope>.cr-chips,:scope>.cr-vacio').forEach((n) => n.remove());
    barra = el('div', 'cr-tabs'); barra.dataset.lista = lista.join();
    for (const g of lista) { const b = boton('', T[g], () => { pestana = g; filtro = 'todo'; ficha(); }); b.dataset.v = g; barra.append(b); }
    barra.append(boton('', T.rayos, () => dispatchEvent(new Event('cristal-rayos'))));
    const chips = el('div', 'cr-chips');
    for (const c of ['todo', 'parches', 'anuncios', 'amigos']) { const b = boton('', T[c], () => { filtro = c; ficha(); }); b.dataset.v = c; chips.append(b); }
    cuerpo.prepend(barra, chips, el('p', 'cr-vacio', T.vacio));
  }
  const pon = (n, k, v) => { if (n.getAttribute(k) !== v) n.setAttribute(k, v); };
  pon(cuerpo, 'data-cr-tab', activa);
  pon(cuerpo, 'data-cr-filtro', activa === 'novedades' ? filtro : 'todo');
  for (const b of barra.children) pon(b, 'aria-pressed', String(b.dataset.v === activa));
  for (const b of cuerpo.querySelector(':scope>.cr-chips').children) pon(b, 'aria-pressed', String(b.dataset.v === filtro));
  for (const n of cuerpo.querySelectorAll('[data-cr-sec]')) n.toggleAttribute('data-cr-on', !!GRUPOS[activa]?.includes(n.dataset.crSec));
  let visibles = 0;
  const quiere = { parches: 'parche', anuncios: 'anuncio', amigos: 'amigo' }[filtro];
  for (const n of cuerpo.querySelectorAll('.BGEtRLmyj4E- .gD19oc1L2Rg-')) {
    if (n.parentElement.closest('.gD19oc1L2Rg-')) continue;
    if (!n.dataset.crEv) n.dataset.crEv = tipoEvento(n);
    if (n.dataset.crEv === quiere) visibles++;
  }
  cuerpo.toggleAttribute('data-cr-hueco', activa === 'novedades' && !!quiere && !visibles);
}

/* ---------- Cuánto dura el juego ---------- */
const DIA = 864e5;
const duraciones = new Map(Object.entries(leer('cristal-duracion', {})));
const pidiendo = new Set();
const minutos = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
async function pedirDuracion(id) {
  if (pidiendo.has(id)) return;
  pidiendo.add(id);
  try {
    const r = await fetch(`https://api.augmentedsteam.com/app/${id}/v2`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`respondió ${r.status}`);
    const h = (await r.json())?.hltb;
    const m = [minutos(h?.story), minutos(h?.extras), minutos(h?.complete)];
    const url = /^https:\/\/howlongtobeat\.com\/game\/\d+$/.test(h?.url) ? h.url : '';
    duraciones.delete(id);
    duraciones.set(id, { t: Date.now(), m, url });
    guardar('cristal-duracion', Object.fromEntries([...duraciones].slice(-400)));
    pidiendo.delete(id);
    repasar();
  } catch (e) {
    console.warn('[Cristal] duración', String(e));
    setTimeout(() => pidiendo.delete(id), 10 * 60000);
  }
}
function duracion() {
  const cuerpo = document.querySelector('.e7kJUePEtDg- .HXrEg6CEJKI-');
  if (!cuerpo) return;
  const previo = cuerpo.querySelector(':scope>.cr-dur');
  const a = A.duracion ? juegoAbierto() : null;
  if (!a || a.app_type !== 1 || a.appid >= 2 ** 31) { previo?.remove(); return; }
  const id = String(a.appid);
  const d = duraciones.get(id);
  if (!d || Date.now() - d.t > (d.m.some(Boolean) ? 30 : 2) * DIA) pedirDuracion(id);
  if (!d?.m.some(Boolean)) { previo?.remove(); return; }
  const firma = [id, d.t, jugado(a)].join();
  if (previo?.dataset.firma === firma) { if (cuerpo.firstElementChild !== previo) cuerpo.prepend(previo); return; }
  const caja = el(d.url ? 'button' : 'div', 'cr-dur');
  caja.dataset.firma = firma;
  if (d.url) { caja.type = 'button'; caja.title = T.durVer; caja.addEventListener('click', () => ir(`steam://openurl_external/${d.url}`)); }
  let antes = 0;
  [T.durHistoria, T.durExtras, T.durTodo].forEach((nombre, i) => {
    const m = d.m[i];
    if (!m) return;
    const parte = el('span');
    const barra = el('i');
    const lleno = m > antes ? (jugado(a) - antes) / (m - antes) : Number(jugado(a) >= m);
    barra.style.setProperty('--cr-lleno', `${Math.round(Math.min(1, Math.max(0, lleno)) * 100)}%`);
    const h = m / 60;
    parte.append(el('small', '', nombre), el('b', '', `${(h < 10 ? Math.round(h * 2) / 2 : Math.round(h)).toLocaleString(idioma)} h`), barra);
    caja.append(parte);
    antes = Math.max(antes, m);
  });
  previo?.remove();
  cuerpo.prepend(caja);
}

/* ---------- Colección «Comprados sin estrenar» ---------- */
const MEDIA_HORA = 30;
const jugado = (a) => a.minutes_playtime_forever || 0;
const coleccion = () => (S.collectionStore?.userCollections ?? []).find((c) => [ES.estrenar, EN.estrenar].includes(c.displayName));
const sinEstrenar = () => (coleccion()?.allApps ?? []).filter((a) => jugado(a) < MEDIA_HORA)
  .sort((a, b) => (b.rt_purchased_time || 0) - (a.rt_purchased_time || 0));
function sorpresa() {
  const juegos = S.appStore.allApps.filter((a) => a.app_type === 1 && a.visible_in_game_list && jugado(a) < MEDIA_HORA);
  const a = juegos[Math.floor(Math.random() * juegos.length)];
  if (a) ir(`steam://nav/games/details/${a.appid}`);
}
async function sonDePago(ids) {
  const u = new URL('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/');
  u.searchParams.set('input_json', JSON.stringify({ ids: ids.map((appid) => ({ appid })), context: { language: 'english', country_code: 'US' }, data_request: { include_basic_info: true } }));
  const r = await fetch(u, { credentials: 'omit' });
  if (!r.ok) throw new Error(`Steam respondió ${r.status}`);
  return new Map(((await r.json()).response?.store_items ?? []).filter((i) => i.success === 1).map((i) => [i.appid, !i.is_free]));
}
let ocupado = false;
async function compras() {
  const col = coleccion();
  if (!A.compras || !col || ocupado || !S.appStore?.allApps?.length) return;
  ocupado = true;
  try {
    const e = leer('cristal-compras', null) ?? { desde: Math.floor(Date.now() / 1000), vistos: [], frescos: [] };
    const dentro = new Set(col.allApps.map((a) => a.appid));
    const nuevos = S.appStore.allApps.filter((a) => a.app_type === 1 && a.rt_purchased_time > e.desde && !e.vistos.includes(a.appid)).slice(0, 40);
    if (nuevos.length) {
      const pago = await sonDePago(nuevos.map((a) => a.appid));
      const meter = nuevos.filter((a) => pago.get(a.appid) && jugado(a) < MEDIA_HORA && !dentro.has(a.appid));
      if (meter.length) { col.AsDragDropCollection().AddApps(meter); meter.forEach((a) => dentro.add(a.appid)); }
      e.vistos.push(...nuevos.filter((a) => pago.has(a.appid)).map((a) => a.appid));
    }
    // Solo salen los que esta función vio antes sin estrenar: lo que añadas a mano ya jugado se queda.
    const estrenados = col.allApps.filter((a) => e.frescos.includes(a.appid) && jugado(a) >= MEDIA_HORA);
    if (estrenados.length) col.AsDragDropCollection().RemoveApps(estrenados);
    e.frescos = S.appStore.allApps.filter((a) => dentro.has(a.appid) && jugado(a) < MEDIA_HORA).map((a) => a.appid);
    guardar('cristal-compras', e);
  } catch (err) { console.warn('[Cristal] compras', String(err?.stack ?? err)); } finally { ocupado = false; }
}

/* ---------- Juego abierto, encima de las categorías ---------- */
function juegoAbierto() {
  const n = document.querySelector('.e7kJUePEtDg-');
  for (let f = n && fibra(n), i = 0; f && i < 12; f = f.return, i++) if (f.memoizedProps?.overview?.appid) return f.memoizedProps.overview;
  return null;
}
let firmaAhora = '';
function ahora() {
  const donde = document.querySelector('.jsz9DAW75D8- .lg6-cwV02aQ-');
  if (!donde) return;
  const a = juegoAbierto();
  const cols = a ? (S.collectionStore?.userCollections ?? []).filter((c) => c.id !== 'hidden' && c.allApps?.some((x) => x.appid === a.appid)) : [];
  const firma = a ? [a.appid, jugado(a), ...cols.map((c) => c.id)].join() : '';
  const previo = document.querySelector('.cr-ahora');
  if (firma === firmaAhora && !!previo === !!a) return;
  firmaAhora = firma;
  previo?.remove();
  if (!a) return;
  const caja = el('section', 'cr-ahora'); caja.setAttribute('aria-label', T.ahora);
  const b = boton('cr-ahora-juego', null, () => ir(`steam://nav/games/details/${a.appid}`));
  const icono = abs(S.appStore.GetIconURLForApp?.(a));
  const im = el('img'); im.alt = ''; im.src = icono || portada(a);
  const t = el('span'); t.append(el('small', '', T.ahora), el('b', '', a.display_name)); b.append(im, t);
  const en = el('div', 'cr-ahora-en');
  for (const c of cols.slice(0, 4)) en.append(boton('', c.displayName, () => ir(`steam://open/library/collection/${c.id}`)));
  caja.append(b, en);
  donde.before(caja);
}

/* ---------- Filtro de Novedades ---------- */
const GRUPO = {
  parches: ['parche', 'parches', 'patch', 'hotfix', 'fix', 'fixes', 'versión', 'version', 'changelog', 'patch notes', 'notas del parche', 'corrección', 'correcciones', 'bugfix'],
  torneos: ['campeonato', 'campeonatos', 'championship', 'torneo', 'torneos', 'tournament', 'major', 'esports', 'clasificatorio', 'qualifier'],
  ofertas: ['oferta', 'ofertas', 'rebaja', 'rebajas', 'descuento', 'sale', 'discount', '% off', '% dto'],
};
const plano = (t) => t.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const lista2 = (t) => t.split(',').map((x) => plano(x.trim())).filter(Boolean);
function contiene(texto, palabras) {
  return palabras.some((p) => {
    const q = plano(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![\\p{L}\\p{N}])${q}(?![\\p{L}\\p{N}])`, 'u').test(texto) || (p.startsWith('%') && texto.includes(plano(p)));
  });
}
function evento(n) {
  for (let f = fibra(n), i = 0; f && i < 8; f = f.return, i++) { const e = f.memoizedProps?.event; if (e?.GID) return e; }
  return null;
}
function sobra(titulo, e) {
  if (contiene(titulo, lista2(A.siempre))) return false;
  if (e?.appid && A.juegos === 'instalados' && !S.appStore.GetAppOverviewByAppID?.(e.appid)?.installed) return true;
  if (e?.appid && A.juegos.startsWith('col:')) {
    const c = (S.collectionStore?.userCollections ?? []).find((x) => x.id === A.juegos.slice(4));
    if (c && !c.allApps.some((x) => x.appid === e.appid)) return true;
  }
  if (A.grupos.includes('parches') && e?.type >= 12 && e?.type <= 14) return true;
  return contiene(titulo, [...A.grupos.flatMap((g) => GRUPO[g] ?? []), ...lista2(A.ocultar)]);
}
function novedades() {
  const caja = document.querySelector('.txLryFC2Jig-');
  if (!caja) return;
  let n = 0;
  for (const c of caja.querySelectorAll('.u7u0gP63s2w-')) {
    const t = c.querySelector('.Ib1aAtF3hU0-')?.textContent ?? '';
    const fuera = !!t && sobra(plano(t), evento(c));
    if (fuera) n++;
    if (c.hasAttribute('data-cr-fuera') !== fuera) c.toggleAttribute('data-cr-fuera', fuera);
  }
  let f = document.querySelector('.cr-filtro');
  if (!f || f.nextElementSibling !== caja) {
    f?.remove();
    f = el('div', 'cr-filtro');
    const chips = el('div', 'cr-chips');
    for (const g of Object.keys(GRUPO)) {
      const b = boton('', T[`g_${g}`], () => cambiar('grupos', A.grupos.includes(g) ? A.grupos.filter((x) => x !== g) : [...A.grupos, g]));
      b.dataset.v = g; chips.append(b);
    }
    f.append(el('small', '', `${T.quita}:`), chips, boton('cr-suelto', T.ajustes, panel), el('small', 'cr-cuenta'));
    caja.before(f);
  }
  for (const b of f.querySelectorAll('.cr-chips button')) { const v = String(A.grupos.includes(b.dataset.v)); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }
  const cuenta = f.querySelector('.cr-cuenta'); const txt = n ? T.ocultas(n) : '';
  if (cuenta.textContent !== txt) cuenta.textContent = txt;
}

/* ---------- Panel ---------- */
function panel() {
  document.querySelector('.cr-panel')?.remove();
  const d = el('dialog', 'cr-panel'); d.setAttribute('aria-label', 'Cristal');
  const grupo = (cls, k, opciones, pinta) => {
    const c = el('div', cls);
    const marca = () => { for (const b of c.children) b.setAttribute('aria-pressed', String(b.dataset.v === A[k])); };
    for (const o of opciones) { const b = boton('', pinta ? '' : T[o], () => { cambiar(k, o); marca(); }); b.dataset.v = o; b.title = T[o]; b.setAttribute('aria-label', T[o]); if (pinta) b.style.background = pinta[o]; c.append(b); }
    marca(); return c;
  };
  const casilla = (txt, puesto, fn) => { const l = el('label', 'cr-si'); const i = el('input'); i.type = 'checkbox'; i.checked = puesto; i.addEventListener('change', () => fn(i.checked)); l.append(i, el('span', '', txt)); return l; };
  const campo = (txt, k) => { const l = el('label', '', txt); const i = el('input'); i.type = 'text'; i.value = A[k]; i.placeholder = T.ejemplo; i.addEventListener('change', () => cambiar(k, i.value)); l.append(i); return l; };
  const sel = el('select');
  const op = (v, t) => { const o = el('option', '', t); o.value = v; sel.append(o); };
  op('todos', T.todos); op('instalados', T.instalados);
  for (const c of S.collectionStore?.userCollections ?? []) if (c.id !== 'hidden') op(`col:${c.id}`, `${T.col} ${c.displayName}`);
  sel.value = A.juegos; if (sel.selectedIndex < 0) sel.value = 'todos';
  sel.addEventListener('change', () => cambiar('juegos', sel.value));
  const deJuegos = el('label', '', T.deJuegos); deJuegos.append(sel);
  const guardaFondo = () => {
    const c = el('div', 'cr-pieza'); const n = el('small'); const di = () => { const g = amb?.guardado(); n.textContent = g ? T.fondoTiene(g.nombre) : T.fondoNada; }; di(); c.append(n);
    const j = juegoAbierto() ?? recientes()[0];
    if (j && amb?.arte()) c.append(boton('cr-suelto', T.fondoGuarda(j.display_name), () => { amb.guarda(amb.arte(), j.display_name, j.appid); di(); }));
    return c;
  };
  const pie = el('div', 'cr-fila'); pie.style.marginTop = '24px'; pie.append(boton('cr-boton cr-principal', T.listo, () => d.close()));
  d.append(el('h2', '', 'Cristal'),
    el('h3', '', T.modo), grupo('cr-tabs', 'modo', ['auto', 'claro', 'oscuro']),
    el('h3', '', T.color), grupo('cr-colores', 'color', ['azul', 'morado', 'rosa', 'rojo', 'naranja', 'verde', 'grafito', 'juego'],
      { juego: 'conic-gradient(#c92f2a,#ad5400,#247a3a,#0a6fe0,#7d3bb0,#c42e63,#c92f2a)', azul: '#0a6fe0', morado: '#7d3bb0', rosa: '#c42e63', rojo: '#c92f2a', naranja: '#ad5400', verde: '#247a3a', grafito: '#5f5f66' }), el('p', '', T.colorTxt),
    el('h3', '', T.fondo), grupo('cr-tabs', 'fondo', ['juego', 'dia', 'guardado', 'liso']), el('p', '', T.fondoTxt), guardaFondo(),
    el('h3', '', T.contraste), grupo('cr-tabs', 'contraste', ['normal', 'alto', 'negro']), el('p', '', T.contrasteTxt),
    el('h3', '', T.calma), casilla(T.calmaSi, A.calma, (v) => cambiar('calma', v)), el('p', '', T.calmaTxt), el('p', '', T.vistaTxt),
    el('h3', '', T.noti), deJuegos,
    ...Object.keys(GRUPO).map((g) => casilla(`${T.quita}: ${T[`g_${g}`]}`, A.grupos.includes(g), (v) => cambiar('grupos', v ? [...A.grupos, g] : A.grupos.filter((x) => x !== g)))),
    campo(T.palabras, 'ocultar'), campo(T.siempre, 'siempre'),
    el('h3', '', T.compras), casilla(T.compraSi, A.compras, (v) => cambiar('compras', v)), el('p', '', coleccion() ? T.compraTxt : T.sinCol),
    el('h3', '', T.dur), casilla(T.durSi, A.duracion, (v) => cambiar('duracion', v)), el('p', '', T.durTxt),
    el('h3', '', T.radar), casilla(T.radarSi, A.radar, (v) => cambiar('radar', v)),
    el('h3', '', T.ligero), casilla(T.ligeroSi, A.ligero, (v) => cambiar('ligero', v)), el('p', '', T.ligeroTxt),
    el('h3', '', T.plug), el('p', '', T.plugTxt), boton('cr-suelto', T.plugVer, () => { d.close(); ir('steam://millennium/settings/plugins'); }), pie);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal();
}

/* ---------- Un solo vigilante para todo ---------- */
let extra = null; let regalos = null; let vigia = null;
const enCamino = new Map();
async function historia(appid) {
  if (!A.duracion || appid >= 2 ** 31) return 0;
  const id = String(appid); if (!duraciones.has(id)) { if (!enCamino.has(id)) enCamino.set(id, pedirDuracion(id).finally(() => enCamino.delete(id))); await enCamino.get(id); }
  const m = duraciones.get(id)?.m[0]; return m ? Math.max(1, Math.round(m / 60)) : 0;
}
import('./hoy.js').then((m) => { extra = m.default({ S, el, boton, ir, abs, portada, apaisada, jugado, idioma, ajustes: () => (A.ligero ? { ...A, radar: false } : A), duracion: historia }); repasar(); setInterval(() => { if (!document.hidden) extra.radar(); }, 15000); })
  .catch((e) => console.warn('[Cristal] hoy', String(e?.stack ?? e)));
import('./ambiente.js').then((m) => { amb = m.default({ S, ajustes: () => A, leer, guardar, abs }); if (arte) amb.pon(arte); }).catch((e) => console.warn('[Cristal] ambiente', String(e?.stack ?? e)));
import('./vista.js').then((m) => { const v = m.default({ S, el, boton, ir, abs, portada, apaisada, jugado, idioma, fibra, ajustes: () => A, duracion: historia, fondo: (u, a) => { amb?.guarda(u, a.display_name, a.appid); cambiar('fondo', 'guardado'); } }); addEventListener('cristal-vista', () => { const a = juegoAbierto() ?? recientes()[0]; if (a) v.abrir(a); }); })
  .catch((e) => console.warn('[Cristal] vista rápida', String(e?.stack ?? e)));
addEventListener('cristal-calma', () => cambiar('calma', !A.calma));
import('./gratis.js').then((m) => { regalos = m.default({ S, el, boton, ir, idioma }); regalos.pintaNumero(); }).catch((e) => console.warn('[Cristal] gratis', String(e?.stack ?? e)));
import('./cambios.js').then((m) => { vigia = m.default({ S, el, boton, ir, portada: apaisada, idioma, juegoAbierto }); vigia.pintaNumero(); }).catch((e) => console.warn('[Cristal] cambios', String(e?.stack ?? e)));
import('./familia.js').then((m) => m.default({ S, el, boton, ir, portada: apaisada, jugado, idioma })).catch((e) => console.warn('[Cristal] familia', String(e?.stack ?? e)));
import('./rayos.js').then((m) => m.default({ S, el, boton, ir, jugado, idioma, juegoAbierto })).catch((e) => console.warn('[Cristal] rayos X', String(e?.stack ?? e)));
import('./logros.js').then((m) => m.default({ S, el, boton, ir, abs, apaisada, portada, jugado, idioma })).catch((e) => console.warn('[Cristal] logros', String(e?.stack ?? e)));
function ligero() {
  raiz.classList.toggle('cr-ligero', !!A.ligero); const l = document.getElementById('cristal-ligero');
  if (!A.ligero) { l?.remove(); return; }
  if (l) return;
  const n = el('link'); n.id = 'cristal-ligero'; n.rel = 'stylesheet'; n.href = new URL('../opciones/sin-transparencia.css', import.meta.url).href; document.head.append(n);
}
let pendiente = 0;
function repasar() {
  pendiente = 0;
  const partes = { ligero, ambiente: () => amb?.repasa(), vigilarLista, inicio, ficha, duracion, ahora, novedades, radar: () => extra?.radar(), arte: () => ponerArte(document.querySelector(FICHA)?.src) };
  for (const [n, f] of Object.entries(partes)) try { f(); } catch (e) { console.warn('[Cristal]', n, String(e?.stack ?? e)); }
}
// Con Steam tapado u oculto (por ejemplo, jugando) no se trabaja: se repasa una vez al volver.
let debe = false;
document.addEventListener('visibilitychange', () => { if (!document.hidden && debe) { debe = false; repasar(); } });
new MutationObserver(() => { if (document.hidden) debe = true; else if (!pendiente) pendiente = setTimeout(repasar, 200); })
  .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
repasar();
// Enseña arriba la pestaña Console que Steam ya trae escondida.
try { S.SteamUIStore?.SetConsoleEnabled?.(); console.log('[Cristal] consola', !!S.SteamUIStore?.IsConsoleEnabled?.()); } catch (e) { console.warn('[Cristal] consola', String(e)); }
addEventListener('cristal-panel', panel);
addEventListener('cristal-sorpresa', sorpresa);
setTimeout(compras, 15000);
setInterval(compras, 5 * 60000);
console.log('[Cristal] 0.20.0 listo', S === window ? 'sin ventana principal' : 'con datos de Steam');
