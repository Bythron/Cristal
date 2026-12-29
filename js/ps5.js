// Cristal: inicio de Big Picture al estilo PS5. Marca el juego elegido, desliza la fila, escribe su nombre, logo y horas,
// y al bajar enseña tres tarjetas: jugar, logros y amigos. Todo sale de Steam; solo mira, no cambia nada.
const INICIO = '.l3JGrIrMK00-', FILA = '.ReactVirtualized__Grid__innerScrollContainer';
const fibra = (n) => { const k = Object.keys(n).find((x) => x.startsWith('__reactFiber$')); return k ? n[k] : null; };
const almacen = (n) => { for (const w of [window, window.opener]) { try { if (w?.[n]) return w[n]; } catch { /* otra ventana */ } } return null; };
const abs = (u) => { try { return u ? new URL(u, (window.opener ?? window).location.href).href : ''; } catch { return ''; } };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
let visto = null; let actual = null; let foco = 0;
const S = window.opener?.appStore ? window.opener : window;
const ES = /^es/.test(document.documentElement.lang || ''); const t = (a, b) => (ES ? a : b);
const ir = (u) => { try { S.SteamClient.URL.ExecuteSteamURL(u); } catch { S.location.href = u; } };
const navega = (como, id) => {
  try {
    const n = S.SteamUIStore?.WindowStore?.GamepadUIMainWindowInstance?.Navigator ?? S.SteamUIStore?.ActiveWindowInstance?.Navigator;
    if (typeof n?.[como] === 'function') { n[como](id); return; }
  } catch (e) { console.warn('[Cristal] PS5', String(e)); }
  ir(`steam://nav/games/details/${id}`);
};
/* ---------- Tarjetas ---------- */
const memo = new Map();
const tarde = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tarda demasiado')), 12000))]);
async function logros(id) {
  const m = memo.get(id); if (m && Date.now() - m.t < 300000) return m.l;
  const r = await tarde(S.SteamClient.Apps.GetMyAchievementsForApp(String(id)));
  if (r?.result !== 1) throw new Error(`resultado ${r?.result}`);
  const l = r.data?.rgAchievements ?? []; memo.set(id, { t: Date.now(), l }); return l;
}
// Los amigos conectados van primero; como mucho 60, para no saturar a Steam.
const amigos = () => [...(S.friendStore?.allFriends ?? [])].filter((f) => f?.persona && !f.is_blocked).sort((a, b) => !!b.persona.is_online - !!a.persona.is_online).slice(0, 60);
const nombre = (f) => f.display_name || f.persona.m_strPlayerName;
const foto = (u) => { const i = el('img'); i.alt = ''; i.onerror = () => i.remove(); i.src = abs(u); return i; };
function tarjeta(titulo, haz) { const b = el('button'); b.type = 'button'; b.tabIndex = -1; b.haz = haz; b.addEventListener('click', () => b.haz()); b.append(el('small', '', titulo)); return b; }
function deJugar(a) {
  const b = tarjeta(a.installed ? t('Instalado', 'Installed') : t('Sin instalar', 'Not installed'), () => ir(a.installed ? `steam://rungameid/${a.gameid || a.appid}` : `steam://install/${a.appid}`));
  const pie = el('div', 'pie'); pie.append(el('i', a.installed ? 'play' : 'baja'));
  const u = a.rt_last_time_played; const cuando = u ? new Date(u * 1000).toLocaleDateString(ES ? 'es' : 'en', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  b.append(el('b', '', a.installed ? t('Jugar', 'Play') : t('Instalar', 'Install')), el('small', '', u ? t(`Última vez: ${cuando}`, `Last played ${cuando}`) : (a.minutes_playtime_forever ? '' : t('Aún sin estrenar', 'Never played'))), pie); return b;
}
function deLogros(a) {
  const b = tarjeta(t('Logros', 'Achievements'), () => navega('MyAchievements', a.appid)); const n = el('b', '', '…'); b.append(n);
  logros(a.appid).then((l) => {
    if (!l.length) { n.textContent = t('No tiene logros', 'None in this game'); b.haz = () => navega('App', a.appid); return; }
    const si = l.filter((x) => x.bAchieved).sort((x, y) => (y.rtUnlocked || 0) - (x.rtUnlocked || 0)); const barra = el('span', 'barra'); const pie = el('div', 'pie');
    n.textContent = t(`${si.length} de ${l.length}`, `${si.length} of ${l.length}`); barra.style.setProperty('--p', `${100 * si.length / l.length}%`);
    pie.append(...si.slice(0, 5).map((x) => foto(x.strImage))); if (!si.length) pie.append(el('small', '', t('Ninguno todavía', 'None yet'))); b.append(barra, pie);
  }).catch((e) => { n.textContent = t('Ver logros', 'See achievements'); console.warn('[Cristal] PS5 logros', a.appid, String(e)); });
  return b;
}
function deAmigos(a) {
  const b = tarjeta(t('Amigos que lo tienen', 'Friends who have it'), () => ir(`steam://openurl/https://steamcommunity.com/my/friendsthatplay/${a.appid}`));
  const n = el('b', '', '…'); const sub = el('small'); const pie = el('div', 'pie gente'); b.append(n, sub, pie); let vueltas = 0; let firma = '';
  const mira = () => {
    try {
      const todos = amigos(); const juegan = todos.filter((f) => f.persona.m_unGamePlayedAppID === a.appid);
      const l = [...new Set([...juegan, ...todos.filter((f) => S.friendStore.GetOwnedGames(f.accountid).has(a.appid))])]; const f2 = l.map((f) => f.accountid).join();
      if (f2 !== firma || (!l.length && vueltas > 3)) {
        firma = f2; n.textContent = l.length ? (l.length === 1 ? nombre(l[0]) : t(`${l.length} amigos`, `${l.length} friends`)) : t('Nadie, que se vea', 'None that we can see');
        sub.textContent = juegan.length ? t(`${nombre(juegan[0])} está jugando ahora`, `${nombre(juegan[0])} is playing now`) : (l.length > 1 ? l.slice(0, 2).map(nombre).join(', ') + (l.length > 2 ? '…' : '') : '');
        pie.replaceChildren(...l.slice(0, 6).map((f) => foto(f.persona.avatar_url_medium)));
      }
    } catch (e) { n.textContent = t('Ver amigos', 'See friends'); console.warn('[Cristal] PS5 amigos', String(e)); return; }
    if (++vueltas < 12 && b.isConnected) setTimeout(mira, 700); // Steam va trayendo las listas poco a poco
  };
  setTimeout(mira, 0); return b;
}
function marcar(caja, i) { const l = [...caja.querySelectorAll('.t>button')]; foco = Math.max(0, Math.min(l.length - 1, i)); l.forEach((b, j) => b.classList.toggle('aqui', j === foco)); return l[foco]; }
function abrir(inicio) {
  const caja = inicio?.querySelector('#cr-ps5'); if (!caja || !actual) return false;
  if (!caja.querySelector('.t')) { const c = el('div', 't'); c.append(deJugar(actual), deLogros(actual), deAmigos(actual)); caja.append(c); c.getBoundingClientRect(); }
  inicio.classList.add('cr-abajo'); marcar(caja, 0); return true;
}
const cerrar = () => document.querySelector('.cr-abajo')?.classList.remove('cr-abajo');
// Flechas y mando llegan a la página como el mismo aviso de Steam. Números: 1 aceptar, 2 atrás, 9 arriba, 10 abajo, 11 izquierda, 12 derecha.
let tragado = 0;
function boton(e) {
  const d = e.detail ?? {}; const r = celdaDe(e.target); if (!r) return;
  const inicio = r[0].closest(INICIO); const abierto = inicio.classList.contains('cr-abajo'); let mio = true;
  if (!abierto) mio = d.button === 10 && !d.is_repeat && abrir(inicio);
  else if (d.button === 11 || d.button === 12) marcar(inicio, foco + (d.button === 12 ? 1 : -1));
  else if (d.button === 9 || d.button === 2) cerrar();
  else if (d.button === 1) { if (!d.is_repeat) inicio.querySelector('.t>.aqui')?.haz(); }
  else if (d.button === 10) { if (!d.is_repeat) { cerrar(); mio = false; } } // otra vez abajo: sigue a las novedades
  else mio = false;
  if (mio) { tragado = d.button; e.stopImmediatePropagation(); e.preventDefault(); }
}
window.addEventListener('vgp_onbuttondown', boton, true);
window.addEventListener('vgp_onbuttonup', (e) => { if (tragado && e.detail?.button === tragado) { tragado = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
function juego(celda) {
  const pieza = celda.querySelector('._8yMpZzQWXLQ-');
  for (let f = pieza && fibra(pieza), i = 0; f && i < 25; f = f.return, i++) if (f.memoizedProps?.app?.appid) return f.memoizedProps.app;
  return null;
}
function horas(a) {
  const m = a.minutes_playtime_forever || 0, es = ES;
  if (!m) return es ? 'Sin jugar todavía' : 'Not played yet';
  const h = m < 60 ? `${m} min` : `${(m / 60).toFixed(m < 600 ? 1 : 0)} h`;
  return es ? `${h} jugadas` : `${h} played`;
}
function pintar(inicio, celda) {
  const a = juego(celda), clave = a ? a.appid : 'biblioteca';
  let caja = inicio.querySelector('#cr-ps5');
  if (caja && visto === clave) return;
  visto = clave; actual = a; cerrar();
  if (!caja) { caja = el('div'); caja.id = 'cr-ps5'; caja.setAttribute('aria-hidden', 'true'); inicio.append(caja); }
  caja.replaceChildren();
  caja.append(el('div', 'n', a ? a.display_name : celda.textContent.trim()));
  if (!a) return;
  const b = el('div', 'b entra'), titulo = el('strong', '', a.display_name);
  const mas = el('button', 'mas', t('Opciones', 'Options')); mas.type = 'button'; mas.tabIndex = -1; mas.addEventListener('click', () => abrir(inicio));
  b.append(titulo, el('span', '', horas(a)), mas); caja.append(b);
  const logo = abs(almacen('appDetailsStore')?.GetLogoImages?.(a)?.rgLogoImages?.[0]);
  if (logo) { const im = el('img'); im.alt = ''; im.onload = () => titulo.replaceWith(im); im.src = logo; }
}
function elegir(fila, celda) {
  const celdas = [...fila.children].filter((c) => c.querySelector('.fM-KufRuWbQ-'))
    .sort((x, y) => (parseFloat(x.style.left) || 0) - (parseFloat(y.style.left) || 0));
  const i = Math.max(0, celdas.indexOf(celda));
  celdas.forEach((c, j) => { c.style.order = j; c.classList.toggle('cr-elegido', j === i); c.classList.toggle('cr-pasado', j < i); });
  // el elegido se queda en segundo lugar, con los anteriores asomando a su izquierda
  fila.style.setProperty('--i', Math.max(0, i - 1)); fila.closest(INICIO).style.setProperty('--x', Math.min(1, i));
  if (celdas[i]) pintar(fila.closest(INICIO), celdas[i]);
}
function celdaDe(n) { const f = n?.closest?.(`${INICIO} ${FILA}`); if (!f) return null; let c = n; while (c.parentElement !== f) c = c.parentElement; return [f, c]; }
document.addEventListener('focusin', (e) => { const r = celdaDe(e.target); if (r) elegir(...r); else if (!e.target.closest?.('#cr-ps5')) cerrar(); });
// con ratón: la rueda sobre la fila pasa de un juego a otro
let pausa = 0;
document.addEventListener('wheel', (e) => {
  const f = e.target.closest?.(INICIO)?.querySelector(FILA);
  if (!f || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Date.now() < pausa) return;
  const c = f.querySelector('.cr-elegido'), n = [...f.children].find((x) => +x.style.order === +c?.style.order + Math.sign(e.deltaX));
  if (n) { pausa = Date.now() + 160; n.querySelector('[tabindex],.Focusable')?.focus({ preventScroll: true }); }
}, { passive: true });
function repasar() {
  const fila = document.querySelector(`${INICIO} ${FILA}`);
  if (!fila) { visto = null; return; }
  const r = celdaDe(document.activeElement);
  elegir(fila, r && r[0] === fila ? r[1] : fila.querySelector(':scope>.cr-elegido'));
}
// la hoja entra desde aquí: si este archivo falla, Big Picture se queda como estaba
const hoja = el('link'); hoja.id = 'cristal-ps5'; hoja.rel = 'stylesheet'; hoja.href = new URL('../css/ps5.css', import.meta.url).href;
document.head.append(hoja);
repasar();
setInterval(() => { if (!document.hidden) repasar(); }, 700);
console.log('[Cristal] inicio PS5 listo');
