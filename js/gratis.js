// Juegos gratis: lo que hoy está al 100 % de descuento en Steam y lo que regala Epic (lista de GamerPower).
// Pide dos listas públicas, sin tu cuenta ni tus juegos. No reclama nada por ti: solo te lleva a la página.
export default function gratis({ S, el, boton, ir, idioma }) {
  const es = idioma === 'es'; const t = (a, b) => (es ? a : b);
  const CADA = 3 * 3600e3; const K = 'cristal-gratis'; const KV = 'cristal-gratis-vistos';
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  let datos = lee(K, null); if (!Array.isArray(datos?.l)) datos = null;
  const pide = async (u) => { const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(`respondió ${r.status}`); return r.json(); };
  const segura = (u, casa) => { try { const x = new URL(u); return x.protocol === 'https:' && (x.hostname === casa || x.hostname.endsWith(`.${casa}`)) ? x.href : ''; } catch { return ''; } };

  async function steam(tipo, cat) {
    const j = await pide(`https://store.steampowered.com/search/results/?query&start=0&count=50&maxprice=free&specials=1&infinite=1&category1=${cat}`);
    if (typeof j.results_html !== 'string') throw new Error('lista rara');
    const doc = new DOMParser().parseFromString(j.results_html, 'text/html');
    return [...doc.querySelectorAll('a[data-ds-appid]')].flatMap((a) => {
      const id = Number(a.dataset.dsAppid); const p = a.querySelector('[data-price-final]');
      if (!Number.isInteger(id) || p?.dataset.priceFinal !== '0' || !a.querySelector('[data-discount="100"]')) return [];
      return [{ k: `s${id}`, id, tipo, nombre: a.querySelector('.title')?.textContent.trim() || String(id), antes: a.querySelector('.discount_original_price')?.textContent.trim() || '', img: segura(a.querySelector('img')?.getAttribute('src'), 'steamstatic.com') }];
    });
  }
  async function epic() {
    const j = await pide('https://www.gamerpower.com/api/giveaways?platform=epic-games-store&type=game');
    return (Array.isArray(j) ? j : []).flatMap((x) => {
      const url = segura(x.open_giveaway_url, 'gamerpower.com'); const fin = Date.parse(`${String(x.end_date).replace(' ', 'T')}Z`) || 0;
      if (!url || !/\bPC\b/.test(x.platforms) || /\(mobile\)/i.test(x.title) || (fin && fin < Date.now())) return [];
      return [{ k: `e${x.id}`, tipo: 'epic', nombre: String(x.title).replace(/\s*\(Epic Games\)|\s*Giveaway$/gi, '').trim(), antes: /\d/.test(x.worth) ? x.worth : '', img: segura(x.thumbnail, 'gamerpower.com'), url, fin }];
    });
  }
  let encamino = null;
  function buscar(forzar) {
    if (!forzar && datos && Date.now() - datos.t < CADA) return Promise.resolve(datos);
    return encamino ??= Promise.allSettled([steam('juego', 998), steam('extra', 21), epic()]).then((r) => {
      const mal = []; r.forEach((x, i) => { if (x.status === 'rejected') { mal.push(i < 2 ? 'Steam' : 'Epic'); console.warn('[Cristal] gratis', i, String(x.reason)); } });
      const l = r.flatMap((x) => x.value ?? []);
      if (mal.length < 3) { datos = { t: Date.now(), l, mal: [...new Set(mal)] }; localStorage.setItem(K, JSON.stringify(datos)); }
      else throw new Error('sin respuesta');
      return datos;
    }).finally(() => { encamino = null; pintaNumero(); });
  }
  const mio = (x) => !!x.id && !!S.appStore?.GetAppOverviewByAppID?.(x.id);
  const vivos = () => (datos?.l ?? []).filter((x) => !x.fin || x.fin > Date.now());
  const nuevos = () => { const v = new Set(lee(KV, [])); return vivos().filter((x) => x.tipo !== 'extra' && !mio(x) && !v.has(x.k)).length; };
  function pintaNumero() {
    const n = nuevos();
    for (const b of document.querySelectorAll('.cr-gratis-b')) { let i = b.querySelector('i'); if (!n) { i?.remove(); continue; } if (!i) { i = el('i'); b.append(i); } if (i.textContent !== String(n)) i.textContent = n; }
  }

  function tarjeta(x, cierra) {
    const a = el('article'); const im = el('img'); im.alt = ''; im.loading = 'lazy'; if (x.img) im.src = x.img; im.onerror = () => { im.style.visibility = 'hidden'; };
    const u = el('ul'); const dato = [];
    if (x.antes) dato.push(t(`Antes ${x.antes}, hoy gratis`, `Was ${x.antes}, free today`)); else dato.push(t('Hoy gratis', 'Free today'));
    if (x.fin) dato.push(t('Hasta el ', 'Until ') + new Date(x.fin).toLocaleDateString(idioma, { day: 'numeric', month: 'long', timeZone: 'UTC' }));
    if (x.tipo === 'extra') dato.push(t('Contenido extra: hace falta tener el juego', 'Extra content: you need the base game'));
    for (const d of dato) u.append(el('li', '', d));
    const f = el('div', 'cr-fila'); const ya = mio(x);
    f.append(boton(`cr-suelto${ya ? '' : ' cr-lleno'}`, ya ? t('Ya lo tienes', 'You have it') : x.tipo === 'epic' ? t('Reclamar en Epic', 'Claim on Epic') : t('Reclamar en Steam', 'Claim on Steam'), () => cierra(x.tipo === 'epic' ? `steam://openurl_external/${x.url}` : `steam://store/${x.id}`)));
    a.append(im, el('h3', '', x.nombre), u, f); return a;
  }
  function abrir() {
    document.querySelector('.cr-gratis')?.remove();
    const d = el('dialog', 'cr-panel cr-hoy cr-gratis'); d.setAttribute('aria-label', t('Juegos gratis', 'Free games'));
    const cuerpo = el('div', 'cr-gratis-lista'); const nota = el('small');
    const cierra = (u) => { d.close(); ir(u); };
    const pinta = () => {
      const l = vivos(); cuerpo.replaceChildren();
      for (const [tipo, titulo, nada] of [
        ['juego', t('En Steam, para siempre', 'On Steam, yours to keep'), t('Hoy no hay ningún juego de pago gratis en Steam.', 'No paid game is free on Steam today.')],
        ['epic', t('En Epic, para siempre', 'On Epic, yours to keep'), t('Ahora mismo Epic no regala nada.', 'Epic is not giving anything away right now.')],
        ['extra', t('Contenido extra de Steam', 'Steam extra content'), '']]) {
        const g = l.filter((x) => x.tipo === tipo); const falla = datos.mal?.includes(tipo === 'epic' ? 'Epic' : 'Steam');
        if (!g.length && !nada) continue;
        cuerpo.append(el('h3', '', titulo));
        if (!g.length) { cuerpo.append(el('p', 'cr-hoy-nada', falla ? t('No ha contestado. Prueba en un rato.', 'It did not answer. Try again in a while.') : nada)); continue; }
        const r = el('div', 'cr-hoy-tres'); r.append(...g.map((x) => tarjeta(x, cierra))); cuerpo.append(r);
      }
      nota.textContent = t('Mirado a las ', 'Checked at ') + new Date(datos.t).toLocaleTimeString(idioma, { hour: '2-digit', minute: '2-digit' }) + t('. La lista de Epic es de GamerPower.', '. Epic list by GamerPower.');
      localStorage.setItem(KV, JSON.stringify([...new Set([...lee(KV, []), ...l.map((x) => x.k)])].slice(-300))); pintaNumero();
    };
    const mira = (forzar) => { otra.disabled = true; if (!datos) cuerpo.replaceChildren(el('p', 'cr-hoy-nada', t('Buscando juegos gratis…', 'Looking for free games…')));
      buscar(forzar).then(() => { if (d.isConnected) pinta(); }).catch(() => { if (d.isConnected && !datos) cuerpo.replaceChildren(el('p', 'cr-hoy-nada', t('Nadie ha contestado. Mira si tienes internet y prueba otra vez.', 'No answer. Check your connection and try again.'))); }).finally(() => { otra.disabled = false; }); };
    const otra = boton('cr-boton', t('Mirar otra vez', 'Check again'), () => mira(true));
    const pie = el('div', 'cr-hoy-pie'); pie.append(nota, otra, boton('cr-boton cr-principal', t('Cerrar', 'Close'), () => d.close()));
    d.append(el('h2', '', t('Juegos gratis', 'Free games')), cuerpo, pie);
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal(); mira(false);
  }
  addEventListener('cristal-gratis', abrir);
  const callado = () => buscar(false).catch(() => {});
  setTimeout(callado, 8000); setInterval(callado, CADA / 6);
  return { abrir, pintaNumero };
}
