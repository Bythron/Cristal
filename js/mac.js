// ¿Va en mi Mac / PC / Linux? Aviso en la ficha de cada juego de la Tienda.
// No envía nada: los datos van dentro del tema, y lo de Linux lo trae la propia página de Steam.
import { IDS, NOMBRES, TRAMPAS, LINUX_NO, FECHA } from './mac-datos.js';
const es = (document.documentElement.lang || '').startsWith('es'); const t = (a, b) => es ? a : b;
const id = location.pathname.match(/^\/app\/(\d+)/)?.[1];
const nom = (s) => s.toLowerCase().replaceAll('&', 'and').replace(/[^a-z0-9]+/g, '');
const UA = navigator.userAgent; const SO = /Mac/.test(UA) ? 'mac' : /Windows/.test(UA) ? 'win' : 'linux';
const NOMBRE = { mac: 'Mac', win: 'Windows', linux: 'Linux' }; const TINTA = { si: 'verde', ojo: 'ambar', no: 'rojo', duda: 'gris' };
const VA = { p: ['si', t('va perfecto', 'runs perfectly')], j: ['ojo', t('se puede jugar, con algún fallo', 'playable, with some issues')], m: ['ojo', t('arranca, pero va mal', 'starts, but runs badly')], x: ['no', t('no funciona', 'does not work')] };
const mejorDe = (l) => l.filter((e) => VA[e]).sort((a, b) => 'pjmx'.indexOf(a) - 'pjmx'.indexOf(b))[0];
const vende = (so) => !!document.querySelector(`.game_area_purchase_platform .platform_img.${so}, .sysreq_tab[data-os="${so}"], .game_area_sys_req[data-os="${so}"]`);

// Cada función devuelve { e: si|ojo|no|duda, frase, filas: [icono, nombre, estado, texto] }
function mac() {
  const titulo = document.querySelector('#appHubAppName')?.textContent ?? '';
  const d = IDS[id] ?? NOMBRES[nom(titulo)]; const [n, r, c, w] = d ?? '----'; const nativo = n !== '-' ? n : r;
  const hay = vende('mac'); const viejo = nativo === 'x' || [...document.querySelectorAll('.notice_box_content')].some((x) => /10\.15|Catalina/.test(x.textContent));
  const filas = []; let e; let frase;
  if (hay) filas.push(['directo', t('Directo', 'Native'), ...(viejo ? ['no', t('versión antigua, no arranca en tu macOS', 'old version, will not start on your macOS')] : VA[nativo] ?? ['duda', t('hay versión para Mac, sin confirmar en Macs nuevos', 'there is a Mac version, unconfirmed on new Macs')])]);
  if (VA[c]) filas.push(['capa', 'CrossOver', ...VA[c]]);
  if (VA[w]) filas.push(['capa', 'Wine', ...VA[w]]);
  const trampa = !hay && TRAMPAS[id];
  if (!hay || viejo) filas.push(['capa', 'Sikarugir', 'duda', t('sin probar todavía', 'not tested yet')]);
  if (trampa) filas.push(['red', 'Online', 'no', t(`usa ${trampa}: suele fallar en Mac`, `uses ${trampa}: it usually fails on Mac`)]);
  if (hay && !viejo) {
    e = VA[nativo]?.[0] ?? 'ojo'; if (nativo === 'j') e = 'si';
    frase = nativo === 'm' ? t('Tiene versión para Mac, pero va mal', 'Has a Mac version, but it runs badly') : VA[nativo] ? t('Sí, va directo', 'Yes, it runs natively') : t('Tiene versión para Mac, sin confirmar', 'Has a Mac version, unconfirmed');
  } else {
    const m = mejorDe([c, w]); const con = [c === m && 'CrossOver', w === m && 'Wine'].filter(Boolean).join(t(' o ', ' or '));
    e = m ? VA[m][0] : 'duda';
    frase = { p: t(`Sí, con ${con}`, `Yes, with ${con}`), j: t(`Se puede jugar con ${con}`, `Playable with ${con}`), m: t(`Arranca con ${con}, pero va mal`, `Starts with ${con}, but runs badly`), x: t('No, nadie ha conseguido jugarlo bien', 'No, nobody got it running well') }[m] ?? t('Sin probar: no hay datos', 'Untested: no data');
    if (trampa && (m === 'p' || m === 'j')) { e = 'ojo'; frase += t('. Online, casi seguro que no', '. Online, most likely not'); }
  }
  return { e, frase, filas, pagina: d?.slice(4), hay: hay && !viejo };
}
function win() {
  return vende('win') ? { e: 'si', frase: t('Sí, va directo', 'Yes, it runs natively'), filas: [['directo', t('Directo', 'Native'), 'si', t('mira abajo los requisitos de tu PC', 'check the PC requirements below')]] }
    : { e: 'no', frase: t('No hay versión para Windows', 'There is no Windows version'), filas: [] };
}
function linux() {
  let h = {}; try { h = JSON.parse(document.querySelector('[data-hardwarecompatibility]')?.dataset.hardwarecompatibility ?? '{}') ?? {}; } catch { /* sin datos de Valve */ }
  const filas = []; const hay = vende('linux'); if (hay) filas.push(['directo', t('Directo', 'Native'), 'si', t('tiene versión para Linux', 'has a Linux version')]);
  const s = h.steamos_resolved_category; const k = h.resolved_category;
  const proton = s === 2 || k === 3 ? 'si' : k === 2 ? 'ojo' : s === 1 || k === 1 ? 'no' : 'duda';
  if (!hay || proton !== 'duda') filas.push(['capa', hay ? 'SteamOS' : 'Proton', proton, { si: t('compatible, según Valve', 'compatible, says Valve'), ojo: t('se puede jugar, según Valve', 'playable, says Valve'), no: t('no compatible, según Valve', 'unsupported, says Valve'), duda: t('Valve no lo ha probado', 'not tested by Valve') }[proton]]);
  if (k) filas.push(['consola', 'Steam Deck', ['duda', 'no', 'ojo', 'si'][k] ?? 'duda', [ '', t('no compatible', 'unsupported'), t('se puede jugar', 'playable'), t('verificado', 'verified')][k] ?? '']);
  const online = LINUX_NO.includes(Number(id)); if (online) filas.push(['red', 'Online', 'no', t('el antitrampas no funciona en Linux', 'the anti-cheat does not work on Linux')]);
  let e = hay ? 'si' : proton; let frase = hay ? t('Sí, va directo', 'Yes, it runs natively') : { si: t('Sí, con Proton', 'Yes, with Proton'), ojo: t('Se puede jugar con Proton', 'Playable with Proton'), no: t('No, según Valve', 'No, says Valve'), duda: t('Sin probar: no hay datos', 'Untested: no data') }[proton];
  if (online && e !== 'no') { e = 'ojo'; frase += t('. Online, no', '. Online, no'); }
  return { e, frase, filas };
}
const MIRA = { mac, win, linux };

const NS = 'http://www.w3.org/2000/svg';
const TRAZO = {
  mac: 'M5 5h14v10H5zM2 18.5h20', win: 'M3 4h18v12H3zM12 16v4M8 20h8', linux: 'M3 4h18v16H3zM7 9l3 3-3 3M12.5 15H17',
  directo: 'M13 3L5 13.5h6L10 21l9-11h-6z', capa: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5', red: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', consola: 'M7 7h10a5 5 0 015 5 5 5 0 01-5 5H7a5 5 0 01-5-5 5 5 0 015-5zM6 12h4M8 10v4M16 12h.01',
  si: 'M5 12.5l4.5 4.5L19 7', ojo: 'M12 5v9M12 18.5v.01', no: 'M6 6l12 12M18 6L6 18', duda: 'M9 9a3 3 0 116 0c0 2-3 2.5-3 5M12 18.5v.01',
};
const icono = (k, clase = '') => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', `cr-ico ${clase}`); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', TRAZO[k]); s.append(p); return s; };
const crea = (tag, clase, texto) => { const n = document.createElement(tag); if (clase) n.className = clase; if (texto) n.textContent = texto; return n; };
const sello = (e) => { const n = crea('span', 'cr-sello'); n.dataset.e = e; n.append(icono(e)); return n; };

const CLAVE = `cristal-${SO}`; const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) ?? {}; } catch { return {}; } };
const FRASE = { va: ['si', t('Sí, a ti te va', 'Yes, it works for you')], sik: ['si', t('Sí, a ti te va con Sikarugir', 'Yes, it works for you with Sikarugir')], cx: ['si', t('Sí, a ti te va con CrossOver', 'Yes, it works for you with CrossOver')], mal: ['ojo', t('A ti te va mal', 'Runs badly for you')], no: ['no', t('No, a ti no te va', "No, it doesn't work for you")] };

function pinta() {
  const sitio = document.querySelector('#game_area_purchase, .game_area_purchase'); if (!id || !sitio || document.querySelector('.cr-mac:not(.cr-precio)')) return;
  const v = MIRA[SO](); const mio = lee()[id]; const [e, frase] = FRASE[mio] ?? [v.e, v.frase];
  const caja = crea('section', 'cr-mac'); caja.dataset.color = TINTA[e];
  const pre = crea('div', 'cr-mac-pre'); pre.append(icono(SO), crea('span', '', SO === 'linux' ? t('¿Va en Linux?', 'Does it run on Linux?') : t(`¿Va en mi ${SO === 'win' ? 'PC' : 'Mac'}?`, `Does it run on my ${SO === 'win' ? 'PC' : 'Mac'}?`)));
  const si = crea('div', 'cr-mac-si'); si.append(sello(e), crea('span', '', frase)); caja.append(pre, si);
  const l = crea('ul'); for (const [ico, nombre, estado, texto] of v.filas) { if (nombre === 'Sikarugir' && mio) continue; const f = crea('li'); f.append(icono(ico), crea('b', '', nombre), sello(estado), crea('span', '', texto)); l.append(f); } if (l.children.length) caja.append(l);
  const otros = crea('div', 'cr-mac-otros'); for (const so of Object.keys(MIRA)) if (so !== SO) { const o = MIRA[so](); const n = crea('span'); n.append(icono(so), crea('b', '', NOMBRE[so]), sello(o.e), crea('span', '', o.frase)); otros.append(n); } caja.append(otros);
  const pie = crea('div', 'cr-mac-pie'); pie.append(crea('span', '', t('¿Lo has probado?', 'Tried it?')));
  const op = SO === 'mac' && !v.hay ? [['sik', t('Va con Sikarugir', 'Works with Sikarugir')], ['cx', t('Va con CrossOver', 'Works with CrossOver')]] : [['va', t('Me va bien', 'Works for me')]];
  if (mio === 'va' && op[0][0] !== 'va') op.unshift(['va', t('Me va bien', 'Works for me')]);
  for (const [k, texto] of [...op, ['mal', t('Va mal', 'Runs badly')], ['no', t('No me va', "Doesn't work")]]) {
    const b = crea('button', '', texto); b.type = 'button'; b.setAttribute('aria-pressed', String(mio === k));
    b.onclick = () => { const m = lee(); if (m[id] === k) delete m[id]; else m[id] = k; localStorage.setItem(CLAVE, JSON.stringify(m)); caja.remove(); pinta(); };
    pie.append(b);
  }
  if (v.pagina) { const a = crea('a', '', `AppleGamingWiki, ${FECHA}`); a.href = 'https://www.applegamingwiki.com/wiki/' + encodeURIComponent(v.pagina.replaceAll(' ', '_')); a.title = t('Probado por otras personas en otros Mac', 'Tested by other people on other Macs'); pie.append(a); }
  caja.append(pie); sitio.before(caja);
}
pinta();
console.log('[Cristal] ¿va en mi Mac?', SO, id, document.querySelector('.cr-mac-si')?.textContent ?? 'sin sitio');
