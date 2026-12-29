// Cristal: buscador ⌘K de juegos, colecciones y atajos. Todo sale de tu biblioteca; no envía nada fuera.
const S = window.opener?.appStore ? window.opener : window;
const es = (S.document?.documentElement.lang || navigator.language || 'en').startsWith('es');
const t = (a, b) => (es ? a : b);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const ir = (u) => S.SteamClient?.URL?.ExecuteSteamURL(u);
const plano = (x) => x.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[®™©]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const abs = (u) => { try { return u ? new URL(u, S.location.href).href : ''; } catch { return ''; } };
const aviso = (n) => () => dispatchEvent(new Event(n));

const tamano = (f) => window.SteamClient?.Window?.ResizeTo?.(Math.round(Math.min(screen.availWidth, Math.max(1010, innerWidth * f))), Math.round(Math.min(screen.availHeight, Math.max(600, innerHeight * f))), false);
const ATAJOS = [
  [t('Descargas', 'Downloads'), 'descargas downloads bajar', 'steam://open/downloads'],
  [t('Ajustes de Steam', 'Steam settings'), 'ajustes settings parametros opciones', 'steam://open/settings'],
  [t('Amigos', 'Friends'), 'amigos friends chat', 'steam://open/friends'],
  [t('Capturas', 'Screenshots'), 'capturas screenshots fotos', 'steam://open/screenshots'],
  [t('Tienda', 'Store'), 'tienda store ofertas', 'steam://store'],
  [t('Comunidad', 'Community'), 'comunidad community', 'steam://url/CommunityHome'],
  [t('Mi perfil', 'My profile'), 'mi perfil profile', 'steam://url/SteamIDMyProfile'],
  [t('Inventario', 'Inventory'), 'inventario inventory cromos', 'steam://open/inventory'],
  [t('Consola de Steam', 'Steam console'), 'consola console comandos commands terminal', 'steam://open/console'],
  ['Big Picture', 'big picture mando tele', 'steam://open/bigpicture'],
  [t('Añadir un juego que no es de Steam', 'Add a non-Steam game'), 'anadir juego add non steam', 'steam://open/addnonsteamgame'],
  [t('Plugins de Millennium', 'Millennium plugins'), 'plugins millennium', 'steam://millennium/settings/plugins'],
  [t('Personalizar Cristal', 'Customise Cristal'), 'personalizar cristal color tema customise', aviso('cristal-panel')],
  [t('¿A qué juego hoy?', 'What should I play today?'), 'a que juego hoy elegir recomendar what play today pick', aviso('cristal-hoy')],
  [t('Cazador de logros', 'Achievement hunter'), 'cazador logros cazar faltan achievements hunt', aviso('cristal-logros')],
  [t('Juegos gratis', 'Free games'), 'juegos gratis regalo descuento 100 epic free games giveaway', aviso('cristal-gratis')],
  [t('Cambios en tus juegos', 'Changes in your games'), 'cambios detector versiones beta novedades changes updates', aviso('cristal-cambios')],
  [t('Juegos de tu familia', 'Family games'), 'familia familiar compartidos prestados family shared', aviso('cristal-familia')],
  [t('Máquina del tiempo del juego abierto', 'Time machine for the open game'), 'maquina del tiempo version antigua vieja old version time machine downgrade depot', aviso('cristal-maquina')],
  [t('Rayos X del juego abierto', 'X-ray the open game'), 'rayos x datos secretos partidas steamdb xray info', aviso('cristal-rayos')],
  [t('Concentración: solo tus juegos', 'Focus: only your games'), 'concentracion calma esconder novedades focus calm hide news', aviso('cristal-calma')],
  [t('Vista rápida del juego abierto', 'Quick look at the open game'), 'vista rapida espacio quick look space preview', aviso('cristal-vista')],
  [t('Sorpréndeme con un juego', 'Surprise me with a game'), 'sorprendeme sorpresa azar surprise random', aviso('cristal-sorpresa')],
  [t('Ventana más grande', 'Bigger window'), 'ventana tamano grande estirar window size bigger', () => tamano(1.15)],
  [t('Ventana más pequeña', 'Smaller window'), 'ventana tamano pequena encoger window size smaller', () => tamano(1 / 1.15)],
].map(([nombre, claves, va]) => ({ tipo: 'atajo', nombre, claves, va }));

function puntos(texto, q) {
  if (texto === q) return 100;
  if (texto.startsWith(q)) return 80;
  if (` ${texto}`.includes(` ${q}`)) return 65;
  const palabras = texto.split(' ');
  if (q.length > 1 && palabras.map((p) => (/^\d+$/.test(p) ? p : p[0])).join('').startsWith(q.replaceAll(' ', ''))) return 60;
  if (texto.includes(q)) return 45;
  if (q.includes(' ') && q.split(' ').every((x) => ` ${texto}`.includes(` ${x}`))) return 40;
  return 0;
}
function juegos() {
  return (S.appStore?.allApps ?? []).filter((a) => a.app_type === 1 && a.visible_in_game_list && a.display_name);
}
function buscar(txt) {
  const q = plano(txt);
  if (!q) {
    const rec = juegos().filter((a) => a.rt_last_time_played).sort((a, b) => b.rt_last_time_played - a.rt_last_time_played).slice(0, 5);
    return [...rec.map((a) => ({ tipo: 'juego', nombre: a.display_name, a })), ...ATAJOS.slice(0, 4)];
  }
  const r = [];
  for (const a of juegos()) {
    const p = puntos(plano(a.display_name), q);
    if (p) r.push({ tipo: 'juego', nombre: a.display_name, a, p: p + (a.installed ? 6 : 0) + Math.min(5, (a.minutes_playtime_forever || 0) / 600) });
  }
  for (const c of S.collectionStore?.userCollections ?? []) {
    const p = c.id !== 'hidden' && puntos(plano(c.displayName), q);
    if (p) r.push({ tipo: 'coleccion', nombre: c.displayName, n: c.allApps?.length ?? 0, va: `steam://open/library/collection/${c.id}`, p });
  }
  for (const x of ATAJOS) { const p = Math.max(puntos(plano(x.nombre), q), ...x.claves.split(' ').map((k) => (q.length > 1 && k.startsWith(q) ? 62 : 0))); if (p) r.push({ ...x, p }); }
  r.sort((x, y) => y.p - x.p || x.nombre.localeCompare(y.nombre));
  return [...r.slice(0, 8), { tipo: 'tienda', nombre: t(`Buscar «${txt.trim()}» en la Tienda`, `Search the Store for “${txt.trim()}”`), va: `steam://openurl/https://store.steampowered.com/search/?term=${encodeURIComponent(txt.trim())}` }];
}
const TIPO = { coleccion: t('Colección', 'Collection'), atajo: t('Atajo', 'Shortcut'), tienda: t('Tienda', 'Store') };
// La Tienda y la Comunidad son una página encajada que tapa la ventana: se aparta mientras el buscador está abierto.
const enBiblioteca = () => !!document.querySelector('.XE0-5ReyAJc->.Bxv-rzq11qA-:not([style*="none"])');
const pagina = (ver) => { try { S.MainWindowBrowserManager?.m_browser?.SetVisible(ver); } catch (e) { console.warn('[Cristal] página', String(e)); } };
// Si el buscador ha abierto otro panel de Cristal (Personalizar, Vista rápida…), la página vuelve cuando se cierre ese.
function devolver() {
  const otro = document.querySelector('dialog[open]');
  if (otro) otro.addEventListener('close', () => setTimeout(devolver, 150), { once: true }); else if (!enBiblioteca()) pagina(true);
}
function abrir() {
  const previo = document.querySelector('.cr-k');
  if (previo) { previo.close(); previo.remove(); return; }
  const d = el('dialog', 'cr-k'); d.setAttribute('aria-label', t('Buscador', 'Search'));
  const caja = el('input'); caja.type = 'text'; caja.placeholder = t('Busca un juego, una colección o un ajuste', 'Search games, collections or settings');
  caja.setAttribute('role', 'combobox'); caja.setAttribute('aria-expanded', 'true'); caja.setAttribute('aria-controls', 'cr-k-lista'); caja.spellcheck = false; caja.autocomplete = 'off';
  const lista = el('div', 'cr-k-lista'); lista.id = 'cr-k-lista'; lista.setAttribute('role', 'listbox');
  const pie = el('footer');
  let res = []; let i = 0;
  const web = !enBiblioteca(); if (web) pagina(false);
  const cerrar = () => { d.close(); d.remove(); };
  const lanzar = (r, directo) => {
    cerrar();
    if (r.tipo === 'juego') ir(directo ? (r.a.installed ? `steam://rungameid/${r.a.appid}` : `steam://install/${r.a.appid}`) : `steam://nav/games/details/${r.a.appid}`);
    else if (typeof r.va === 'function') r.va(); else ir(r.va);
  };
  const marcar = () => {
    [...lista.children].forEach((n, k) => n.setAttribute('aria-selected', String(k === i)));
    const n = lista.children[i]; n?.scrollIntoView({ block: 'nearest' }); if (n) caja.setAttribute('aria-activedescendant', n.id);
    const r = res[i];
    pie.replaceChildren(el('span', '', t('↩ Abrir', '↩ Open')), ...(r?.tipo === 'juego' ? [el('span', '', `${/Mac/.test(navigator.userAgent) ? '⌘' : 'Ctrl+'}↩ ${r.a.installed ? t('Jugar', 'Play') : t('Instalar', 'Install')}`)] : []), el('span', '', t('esc Cerrar', 'esc Close')));
  };
  const pintar = () => {
    res = buscar(caja.value); i = 0;
    lista.replaceChildren(...res.map((r, k) => {
      const f = el('div', 'cr-k-fila'); f.id = `cr-k-${k}`; f.setAttribute('role', 'option');
      const ic = el(r.tipo === 'juego' ? 'img' : 'i', 'cr-k-icono');
      if (r.tipo === 'juego') { ic.alt = ''; ic.onerror = () => { ic.style.visibility = 'hidden'; }; ic.src = abs(S.appStore.GetIconURLForApp?.(r.a)) || abs(S.appStore.GetVerticalCapsuleURLForApp?.(r.a)); } else ic.textContent = { coleccion: '▤', atajo: '⌘', tienda: '⌕' }[r.tipo];
      const h = r.tipo === 'juego' ? Math.round((r.a.minutes_playtime_forever || 0) / 60) : 0;
      const nota = r.tipo === 'juego' ? [r.a.installed ? t('Instalado', 'Installed') : '', h ? `${h.toLocaleString(es ? 'es' : 'en')} h` : ''].filter(Boolean).join(', ') : r.tipo === 'coleccion' ? `${TIPO.coleccion}, ${r.n}` : TIPO[r.tipo];
      f.append(ic, el('b', '', r.nombre), el('small', '', nota));
      f.addEventListener('mousemove', () => { if (i !== k) { i = k; marcar(); } });
      f.addEventListener('click', (e) => lanzar(r, e.metaKey || e.ctrlKey));
      return f;
    }));
    marcar();
  };
  caja.addEventListener('input', pintar);
  d.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { i = (i + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % res.length; marcar(); e.preventDefault(); }
    else if (e.key === 'Enter' && res[i]) { lanzar(res[i], e.metaKey || e.ctrlKey); e.preventDefault(); }
    else if (e.key === 'Escape') { cerrar(); e.preventDefault(); }
  });
  d.addEventListener('close', () => { d.remove(); if (web) setTimeout(devolver, 150); });
  d.addEventListener('click', (e) => { if (e.target === d) cerrar(); });
  d.append(caja, lista, pie); document.body.append(d); d.showModal(); pintar(); window.SteamClient?.Window?.SetKeyFocus?.(true); caja.focus();
}
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.repeat) return;
  e.preventDefault(); e.stopPropagation(); abrir();
}, true);

/* Aviso de ⌘K que llega desde la Tienda o la Comunidad */
let visto = 0;
function escuchar() {
  const m = S.MainWindowBrowserManager;
  if (!m?.OnHistoryChanged || m.crK) return;
  const previo = m.OnHistoryChanged; m.crK = true;
  m.OnHistoryChanged = function (h) {
    const e = h?.entries?.[h.index] ?? h?.entries?.at?.(-1);
    if (String(e?.url ?? '').endsWith('#cristal-k')) { if (Date.now() - visto > 700) { visto = Date.now(); if (!document.querySelector('.cr-k')) abrir(); } return undefined; }
    return previo.call(this, h);
  };
}
const oir = () => { try { escuchar(); } catch (e) { clearInterval(reloj); console.warn('[Cristal] ⌘K en la Tienda', String(e)); } };
const reloj = setInterval(oir, 3000); oir();
console.log('[Cristal] buscador listo');
