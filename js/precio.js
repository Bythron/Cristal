// ¿Buen precio? En la ficha de la Tienda: compara el precio de hoy con el más bajo que se ha visto, en tu moneda.
// Envía a Augmented Steam (datos de IsThereAnyDeal) el número del juego y tu país, para la moneda. Ni tu cuenta ni tu lista de deseos.
const es = (document.documentElement.lang || '').startsWith('es'); const t = (a, b) => (es ? a : b); const idioma = es ? 'es' : 'en';
const id = Number(location.pathname.match(/^\/app\/(\d+)/)?.[1]);
const K = 'cristal-precios'; const DURA = 3 * 3600e3;
const lee = () => { try { return JSON.parse(localStorage.getItem(K)) ?? {}; } catch { return {}; } };
const crea = (tag, clase, texto) => { const n = document.createElement(tag); if (clase) n.className = clase; if (texto) n.textContent = texto; return n; };
const segura = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(itad\.link|isthereanydeal\.com)$/.test(x.hostname) ? x.href : ''; } catch { return ''; } };
const pais = () => { try { const c = JSON.parse(document.querySelector('#application_config').dataset.config).COUNTRY; return /^[A-Z]{2}$/.test(c) ? c : ''; } catch { return ''; } };
const corta = (x) => (x && x.price?.amount >= 0 ? { s: String(x.shop?.name ?? ''), p: x.price.amount, n: x.regular?.amount ?? 0, m: x.price.currency, d: Date.parse(x.timestamp) || 0, u: segura(x.url) } : null);

async function pide(c, shops) {
  const r = await fetch('https://api.augmentedsteam.com/prices/v2', { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000), headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ country: c, apps: [id], subs: [], bundles: [], voucher: true, shops }) });
  if (!r.ok) throw new Error(`respondió ${r.status}`);
  const x = (await r.json())?.prices?.[`app/${id}`]; return { hoy: corta(x?.current), min: corta(x?.lowest), info: segura(x?.urls?.info) };
}
async function datos() {
  const c = pais(); if (!c) throw new Error('sin país');
  const g = lee()[id]; if (g?.steam && g.c === c && Date.now() - g.t < DURA) return g;
  const [steam, todas] = await Promise.all([pide(c, [61]), pide(c, [])]); const d = { t: Date.now(), c, steam, todas };
  const m = lee(); m[id] = d; localStorage.setItem(K, JSON.stringify(Object.fromEntries(Object.entries(m).sort((a, b) => b[1].t - a[1].t).slice(0, 60))));
  return d;
}
function pinta({ steam, todas }) {
  const sitio = document.querySelector('#game_area_purchase, .game_area_purchase'); const hoy = steam.hoy;
  if (!sitio || document.querySelector('.cr-precio') || !hoy || !(hoy.n > 0)) return;
  const din = (n) => n.toLocaleString(idioma, { style: 'currency', currency: hoy.m });
  const dia = (d) => (d ? `, ${new Date(d).toLocaleDateString(idioma, { day: 'numeric', month: 'long', year: 'numeric' })}` : '');
  const igual = (x) => x && x.m === hoy.m; const casi = (p, min) => p - min <= Math.max(0.5, min * 0.1);
  const min = igual(steam.min) ? Math.min(steam.min.p, hoy.p) : hoy.p; const otra = igual(todas.hoy) && todas.hoy.s !== 'Steam' && hoy.p - todas.hoy.p > 0.01 ? todas.hoy : null;
  const [e, frase] = hoy.p - min <= 0.01 && hoy.p < hoy.n ? ['si', t('Sí, nunca ha estado más barato en Steam', 'Yes, it has never been cheaper on Steam')]
    : hoy.p < hoy.n && casi(hoy.p, min) ? ['si', t('Sí, está casi al mínimo', 'Yes, almost at its lowest')]
      : hoy.p < hoy.n ? ['ojo', t('Está rebajado, pero ha estado más barato', 'On sale, but it has been cheaper')]
        : hoy.p - min <= 0.01 ? ['ojo', t('Está a precio normal, y no se le han visto rebajas', 'Full price, and no sale has been seen yet')]
          : ['no', t('Mejor espera: ahora está a precio normal', 'Better wait: it is full price now')];
  const caja = crea('section', 'cr-mac cr-precio');
  const si = crea('div', 'cr-mac-si'); const s = crea('span', 'cr-sello', { si: '✓', ojo: '!', no: '✕' }[e]); s.dataset.e = e; si.append(s, crea('span', '', frase));
  const l = crea('dl'); const pon = (k, v) => l.append(crea('dt', '', k), crea('dd', '', v));
  pon(t('Hoy en Steam', 'Steam today'), din(hoy.p) + (hoy.p < hoy.n ? t(` (normal ${din(hoy.n)})`, ` (usually ${din(hoy.n)})`) : ''));
  if (igual(steam.min)) pon(t('Mínimo en Steam', 'Steam lowest'), din(min) + (steam.min.p <= hoy.p ? dia(steam.min.d) : ''));
  if (otra) pon(t('Más barato hoy', 'Cheapest today'), t(`${din(otra.p)} en ${otra.s}`, `${din(otra.p)} at ${otra.s}`));
  if (igual(todas.min) && min - todas.min.p > 0.01) pon(t('Mínimo de todas', 'Lowest anywhere'), t(`${din(todas.min.p)} en ${todas.min.s}`, `${din(todas.min.p)} at ${todas.min.s}`) + dia(todas.min.d));
  const pie = crea('div', 'cr-mac-pie'); pie.append(crea('span', '', otra ? t('En otras tiendas, mira que la clave sirva en tu país.', 'In other shops, check the key works in your country.') : t('Datos de IsThereAnyDeal.', 'Data from IsThereAnyDeal.')));
  const u = todas.info || steam.info; if (u) { const a = crea('a', '', t('Ver en IsThereAnyDeal', 'See on IsThereAnyDeal')); a.href = u; pie.append(a); }
  caja.append(crea('div', 'cr-mac-pre', t('¿Es buen precio?', 'Is it a good price?')), si, l, pie); sitio.before(caja);
  console.log('[Cristal] precio', id, frase);
}
if (id) datos().then(pinta).catch((e) => console.warn('[Cristal] precio', String(e)));
