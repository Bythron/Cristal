// ¿A qué juego hoy? y radar de amigos. Todo sale de lo que Steam ya tiene cargado: no se envía quién juega ni a qué.
import { IDS, TRAMPAS } from './mac-datos.js';
export default function hoy({ S, el, boton, ir, abs, portada, apaisada, jugado, idioma, ajustes, duracion }) {
  const es = idioma === 'es'; const t = (a, b) => (es ? a : b);
  const DIA = 86400; const ahora = () => Date.now() / 1000;
  const VARIOS = [1, 9, 20, 24, 27, 36, 37, 38, 39, 49];
  const cats = (a) => a.store_category ?? [];
  const enMac = /Mac/.test(navigator.userAgent);

  /* ---------- Amigos ---------- */
  function amigos() {
    try {
      return (S.friendStore?.allFriends ?? []).filter((f) => f?.persona?.is_online).map((f) => ({
        id: f.accountid, nombre: f.display_name || f.persona.m_strPlayerName, foto: f.persona.avatar_url_medium,
        jugando: !!f.persona.is_ingame, appid: f.persona.m_unGamePlayedAppID || 0, juego: f.persona.is_ingame ? f.persona.GetCurrentGameName?.() || '' : '',
      }));
    } catch (e) { console.warn('[Cristal] amigos', String(e)); return []; }
  }
  const tiene = (id, appid) => { try { return !!S.friendStore?.GetOwnedGames?.(id)?.has?.(appid); } catch { return false; } };
  const lista = (n) => new Intl.ListFormat(idioma, { type: 'conjunction' }).format(n.length > 3 ? [...n.slice(0, 2), t(`${n.length - 2} más`, `${n.length - 2} more`)] : n);

  let firma = '';
  function radar() {
    const zona = document.querySelector('.td8i5i5b0Hw-'); const tras = zona?.querySelector(':scope>.cr-cols');
    const previo = zona?.querySelector(':scope>.cr-radar');
    if (!tras || !S.friendStore || ajustes().radar === false) { previo?.remove(); return; }
    const todos = amigos(); const juegan = todos.filter((f) => f.jugando).sort((a, b) => a.juego.localeCompare(b.juego) || a.nombre.localeCompare(b.nombre));
    const nueva = todos.length + '|' + juegan.map((f) => [f.id, f.nombre, f.appid, f.juego, f.foto].join()).join('|');
    if (previo && nueva === firma) { if (previo.previousElementSibling !== tras) tras.after(previo); return; }
    firma = nueva; previo?.remove();
    const caja = el('section', 'cr-radar'); caja.setAttribute('aria-label', t('Amigos jugando ahora', 'Friends playing now'));
    const cab = el('header'); const h = el('h2', '', t('Amigos jugando ahora', 'Friends playing now')); if (juegan.length) h.append(el('i', '', juegan.length));
    cab.append(h, el('small', '', t(`${todos.length} en línea`, `${todos.length} online`))); caja.append(cab);
    if (!juegan.length) { caja.append(el('p', '', t('Ahora mismo no juega nadie. Aquí saldrán en cuanto abran algo.', 'Nobody is playing right now. They will show up here as soon as they start a game.'))); tras.after(caja); return; }
    const tira = el('div', 'cr-radar-tira');
    for (const f of juegan.slice(0, 12)) {
      const mio = f.appid && S.appStore?.GetAppOverviewByAppID?.(f.appid);
      const b = boton('', null, () => { if (f.appid) ir(mio ? `steam://nav/games/details/${f.appid}` : `steam://store/${f.appid}`); });
      if (!f.appid) b.disabled = true;
      const im = el('img'); im.alt = ''; im.src = abs(f.foto);
      const s = el('span'); s.append(el('b', '', f.nombre), el('small', '', f.juego || t('Jugando', 'Playing')));
      if (f.appid) s.append(el('small', 'cr-radar-mio', mio ? t('Lo tienes', 'You have it') : t('Ver en la Tienda', 'View in Store')));
      b.append(im, s); tira.append(b);
    }
    caja.append(tira); if (juegan.length > 12) caja.append(el('p', '', t(`y ${juegan.length - 12} más`, `and ${juegan.length - 12} more`)));
    tras.after(caja);
  }

  /* ---------- ¿Va aquí? ---------- */
  function va(a) {
    const l = a.local_per_client_data; const [n, r, c, w] = (enMac && IDS[a.appid]) || '----';
    const vieja = n === 'x' || (n === '-' && r === 'x'); // versión de Mac que ya no arranca
    if (a.installed || (l?.is_available_on_current_platform && !l.is_invalid_os_type && !vieja)) return 'directo';
    return 'pj'.includes(c) ? 'CrossOver' : 'pj'.includes(w) ? 'Wine' : '';
  }

  /* ---------- Elegir ---------- */
  const BASE = { gana: 'igual', con: 'igual', inst: false, aqui: true };
  const leer = () => { try { return { ...BASE, ...JSON.parse(localStorage.getItem('cristal-hoy')) }; } catch { return { ...BASE }; } };
  const GANA = {
    igual: () => true,
    nuevo: (a) => jugado(a) < 30,
    seguir: (a) => jugado(a) >= 30 && ahora() - a.rt_last_time_played < 60 * DIA,
    volver: (a) => jugado(a) >= 60 && ahora() - a.rt_last_time_played > 90 * DIA,
  };
  const CON = { igual: () => true, solo: (a) => cats(a).includes(2), amigos: (a) => cats(a).some((c) => VARIOS.includes(c)) };
  function hace(s) {
    const d = Math.floor((ahora() - s) / DIA); const f = new Intl.RelativeTimeFormat(idioma, { numeric: 'auto' });
    return d < 31 ? f.format(-d, 'day') : d < 365 ? f.format(-Math.round(d / 30.4), 'month') : f.format(-Math.max(1, Math.round(d / 365)), 'year');
  }
  let vistos = new Set();
  function elegir(q) {
    const ocultos = new Set((S.collectionStore?.userCollections ?? []).find((c) => c.id === 'hidden')?.allApps?.map((a) => a.appid) ?? []);
    const am = amigos();
    const valen = S.appStore.allApps.filter((a) => a.app_type === 1 && a.visible_in_game_list && !ocultos.has(a.appid)
      && GANA[q.gana](a) && CON[q.con](a) && (!q.inst || a.installed) && (!q.aqui || (va(a) && !(q.con === 'amigos' && va(a) !== 'directo' && TRAMPAS[a.appid]))));
    let quedan = valen.filter((a) => !vistos.has(a.appid));
    if (!quedan.length && valen.length) { vistos = new Set(); quedan = valen; }
    const tres = quedan.map((a) => {
      const juegan = am.filter((f) => f.appid === a.appid).map((f) => f.nombre);
      const lotienen = q.con === 'amigos' ? am.filter((f) => f.appid !== a.appid && tiene(f.id, a.appid)).map((f) => f.nombre) : [];
      const nota = a.review_percentage || 0;
      return { a, juegan, lotienen, nota, p: nota / 100 + (a.installed ? 0.35 : 0) + (juegan.length ? 0.7 : 0) + Math.min(3, lotienen.length) * 0.15 + (va(a) === 'directo' ? 0.2 : 0) + Math.random() };
    }).sort((x, y) => y.p - x.p).slice(0, 3);
    tres.forEach((x) => vistos.add(x.a.appid));
    return { tres, total: valen.length };
  }
  function motivos({ a, juegan, lotienen, nota }) {
    const m = []; const min = jugado(a); const h = Math.round(min / 60);
    if (juegan.length) m.push(t(`${lista(juegan)} ${juegan.length > 1 ? 'están' : 'está'} jugando ahora`, `${lista(juegan)} ${juegan.length > 1 ? 'are' : 'is'} playing now`));
    if (min < 30) m.push(t('Sin estrenar', 'Not played yet'));
    else m.push((h ? t(`${h.toLocaleString(idioma)} h jugadas`, `${h.toLocaleString(idioma)} h played`) : t('Menos de una hora jugada', 'Under an hour played')) + (a.rt_last_time_played ? t(`, la última ${hace(a.rt_last_time_played)}`, `, last ${hace(a.rt_last_time_played)}`) : ''));
    if (lotienen.length) m.push(t(`También lo ${lotienen.length > 1 ? 'tienen' : 'tiene'} ${lista(lotienen)}`, `${lista(lotienen)} also ${lotienen.length > 1 ? 'have' : 'has'} it`));
    if (nota >= 80) m.push(t(`Gusta al ${nota} % de la gente`, `${nota}% of players like it`));
    const v = va(a); if (!v) m.push(t('Sin saber si va en este equipo', 'Not known to run on this computer')); else if (v !== 'directo') m.push(t(`En Mac, con ${v}`, `On Mac, with ${v}`));
    return m;
  }
  function abrir() {
    document.querySelector('.cr-hoy')?.remove(); vistos = new Set();
    let q = leer(); const d = el('dialog', 'cr-panel cr-hoy'); d.setAttribute('aria-label', t('¿A qué juego hoy?', 'What should I play today?'));
    const sale = el('div', 'cr-hoy-tres'); sale.setAttribute('aria-live', 'polite'); const cuenta = el('small');
    const cierra = (u) => { d.close(); ir(u); };
    const pinta = () => {
      const { tres, total } = elegir(q); sale.replaceChildren(); otros.disabled = total <= 3;
      cuenta.textContent = total ? t(`${total.toLocaleString(idioma)} ${total === 1 ? 'juego tuyo encaja' : 'juegos tuyos encajan'}`, `${total.toLocaleString(idioma)} of your games ${total === 1 ? 'fits' : 'fit'}`) : '';
      if (!total) { sale.append(el('p', 'cr-hoy-nada', t('Ningún juego cumple todo eso. Quita algún filtro.', 'No game matches all of that. Remove a filter.'))); return; }
      for (const x of tres) {
        const { a } = x; const c = el('article'); const im = el('img'); im.alt = ''; im.src = apaisada(a); im.onerror = () => { im.onerror = null; im.src = portada(a); };
        const directo = a.installed || va(a) === 'directo';
        const u = el('ul'); for (const m of motivos(x)) u.append(el('li', '', m));
        const fila = el('div', 'cr-fila');
        if (directo) fila.append(boton('cr-suelto cr-lleno', a.installed ? t('Jugar', 'Play') : t('Instalar', 'Install'), () => cierra(a.installed ? `steam://rungameid/${a.appid}` : `steam://install/${a.appid}`)));
        fila.append(boton('cr-suelto', t('Ver ficha', 'View game'), () => cierra(`steam://nav/games/details/${a.appid}`)));
        c.append(im, el('h3', '', a.display_name), u, fila); sale.append(c);
        duracion(a.appid).then((h) => { if (h && c.isConnected) u.append(el('li', '', t(`La historia dura unas ${h} h`, `The story takes about ${h} h`))); });
      }
    };
    const cambia = (k, v) => { q = { ...q, [k]: v }; localStorage.setItem('cristal-hoy', JSON.stringify(q)); vistos = new Set(); pinta(); };
    const grupo = (titulo, k, ops) => {
      const g = el('div', 'cr-hoy-grupo'); const c = el('div', 'cr-tabs'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', titulo);
      for (const [v, txt] of ops) { const b = boton('', txt, () => { cambia(k, v); for (const o of c.children) o.setAttribute('aria-pressed', String(o === b)); }); b.setAttribute('aria-pressed', String(q[k] === v)); c.append(b); }
      g.append(el('span', '', titulo), c); return g;
    };
    const casilla = (txt, k) => { const l = el('label', 'cr-si'); const i = el('input'); i.type = 'checkbox'; i.checked = q[k]; i.addEventListener('change', () => cambia(k, i.checked)); l.append(i, el('span', '', txt)); return l; };
    const otros = boton('cr-boton cr-principal', t('Otros tres', 'Another three'), () => pinta());
    const si = el('div', 'cr-hoy-si'); si.append(casilla(t('Solo instalados', 'Installed only'), 'inst'), casilla(enMac ? t('Solo los que van en Mac', 'Only games that run on Mac') : t('Solo los que van en este equipo', 'Only games that run on this computer'), 'aqui'));
    const pie = el('div', 'cr-hoy-pie'); pie.append(cuenta, boton('cr-boton', t('Cerrar', 'Close'), () => d.close()), otros);
    d.append(el('h2', '', t('¿A qué juego hoy?', 'What should I play today?')),
      grupo(t('Me apetece', 'I feel like'), 'gana', [['igual', t('Lo que sea', 'Anything')], ['nuevo', t('Estrenar', 'Something new')], ['seguir', t('Seguir uno', 'Carrying on')], ['volver', t('Volver a uno', 'Going back')]]),
      grupo(t('Juego', 'Playing'), 'con', [['igual', t('Da igual', 'Either way')], ['solo', t('Por mi cuenta', 'On my own')], ['amigos', t('Con amigos', 'With friends')]]), si, sale, pie);
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal(); pinta();
  }
  addEventListener('cristal-hoy', abrir);
  return { radar, abrir };
}
