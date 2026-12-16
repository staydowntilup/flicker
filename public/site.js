/* Shared by every page: header, footer, account links, and small helpers */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const api = async (u, o) => {
    try {
      const r = await fetch(u, o && o.body ? { ...o, headers: { 'Content-Type': 'application/json', ...(o.headers || {}) } } : o);
      return await r.json();
    } catch {
      return { error: 'Could not reach the server. Check your connection and try again.' };
    }
  };

  /* A cover made from the title: same title always gets the same colours */
  const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const cover = (title, type, size = '', img = '') =>
    `<div class="cover t-${esc(type)} ${size}" style="--h:${hue(title)}" aria-hidden="true">
       <span class="cover-type">${esc(type)}</span><span class="cover-title">${esc(title)}</span>
       ${img ? `<img class="cover-img" src="${esc(img)}.jpg" data-base="${esc(img)}" data-i="0" alt="" loading="lazy" onerror="MG.nextImg(this)">` : ''}
       ${['movie','show','book'].includes(type) ? `<span class="cover-badge">${esc(type[0].toUpperCase() + type.slice(1))}</span>` : ''}</div>`;

  /* Real pictures are optional. Try jpg, png, webp, jpeg; if none exist, the generated cover shows. */
  const EXT = ['jpg', 'png', 'webp', 'jpeg'];
  const nextImg = el => {
    const i = Number(el.dataset.i) + 1;
    if (i >= EXT.length) { el.remove(); return; }
    el.dataset.i = i;
    el.src = el.dataset.base + '.' + EXT[i];
  };
  const seriesImg = id => '/images/series/' + id;
  const mediaImg = id => '/images/media/' + id;

  /* Rating badge: green 7 and up, orange 5 to 6.9, red below 5 */
  const score = (v, big) => {
    const n = Number(v);
    const size = big ? ' big' : '';
    if (v == null || !isFinite(n) || n <= 0) return '';
    const c = n >= 7 ? 's-high' : n >= 5 ? 's-mid' : 's-low';
    return `<span class="score ${c}${size}" title="${n.toFixed(1)} out of 10">${n.toFixed(1)}</span>`;
  };
  const meter = v => {
    const n = Number(v);
    if (!isFinite(n) || n <= 0) return '';
    const c = n >= 7 ? '' : n >= 5 ? ' s-mid' : ' s-low';
    return `<div class="bar-meter${c}" role="img" aria-label="${n.toFixed(1)} out of 10"><span style="width:${n * 10}%"></span></div>`;
  };
  const plural = (n, w) => `${n} ${w}${n == 1 ? '' : 's'}`;

  const tile = r => `
    <a class="tile t-${esc(r.media_type)}" href="/media.html?id=${r.media_id}">
      <span class="tile-art">${cover(r.title, r.media_type, '', mediaImg(r.media_id))}<span>${score(r.avg_rating)}</span></span>
      <span class="tile-title">${esc(r.title)}</span>
      <span class="mute">${esc(r.media_type)}${r.year ? ', ' + esc(r.year) : ''}</span>
    </a>`;

  /* Watch orders with tabs. Call after the markup is in place. */
  function mountOrders(el, orders, hereId, heading) {
    if (!orders.length) { el.innerHTML = ''; return; }
    let tab = 0;
    const draw = () => {
      const o = orders[tab];
      el.innerHTML = `<h2>${esc(heading)}</h2>
        ${orders.length > 1 ? `<div class="tabs">${orders.map((x, i) =>
          `<button type="button" data-t="${i}" aria-pressed="${i === tab}">${esc(x.order_name)}</button>`).join('')}</div>` : ''}
        <ol class="order-row">${o.entries.map(e => `
          <li class="${e.skip ? 'skip' : ''} ${e.media_id === hereId ? 'here' : ''}">
            <span class="n">${e.position}</span>
            <a href="/media.html?id=${e.media_id}">
              <span class="tile-art">${cover(e.title, e.media_type || 'movie', '', mediaImg(e.media_id))}</span>
              <span class="tile-title">${esc(e.title)}${e.media_id === hereId ? ' (this title)' : ''}</span>
              ${e.skip ? `<span class="opt-note">Optional: ${esc(e.note || 'can be skipped')}</span>` : ''}
            </a>
          </li>`).join('')}</ol>`;
    };
    el.onclick = e => { const b = e.target.closest('button[data-t]'); if (b) { tab = +b.dataset.t; draw(); } };
    draw();
  }

  const state = { me: null, avatar: null };
  const AV_ICONS = {film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4"/>', rocket:'<path d="M12 2c3 2 5 6 5 10l-5 4-5-4c0-4 2-8 5-10z"/><circle cx="12" cy="9" r="2"/>', star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', bolt:'<polygon points="13 2 4 14 11 14 9 22 20 9 13 9 13 2"/>', moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>', wave:'<path d="M2 12c3-4 6-4 10 0s7 4 10 0M2 17c3-4 6-4 10 0s7 4 10 0"/>', flame:'<path d="M12 2s6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 2 3-3z"/>'};
  function avatarFace(av, name) {
    if (av && av.startsWith('data:image/')) return `<span class="avatar-face av-img"><img src="${av}" alt=""></span>`;
    const [color, icon] = (av || 'amber:initial').split(':');
    const inner = icon && icon !== 'initial' && AV_ICONS[icon]
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AV_ICONS[icon]}</svg>`
      : esc((name || '?').charAt(0).toUpperCase());
    return `<span class="avatar-face av-${color}">${inner}</span>`;
  }

  function renderChrome() {
    const here = location.pathname.replace(/\/$/, '') || '/';
    const links = [['/', 'Home'], ['/browse.html', 'Browse'], ['/series.html', 'Series'], ['/mcu.html', 'Doomsday'], ['/about.html', 'About']];
    const nav = links.map(([h, t]) => `<a href="${h}"${here === h || (h === '/' && here === '/index.html') ? ' aria-current="page"' : ''}>${t}</a>`).join('');
    const hdr = $('#site-header');
    if (hdr) hdr.outerHTML = `
      <a class="skip-link" href="#app">Skip to content</a>
      <header class="site-header"><div class="bar wrap">
        <a class="brand" href="/" aria-label="Flicker home"><svg class="wordmark" viewBox="0 0 220 52" aria-hidden="true"><defs><path id="arch" d="M4 42 Q110 6 216 42"/></defs><text><textPath href="#arch" startOffset="50%" text-anchor="middle">FLICKER</textPath></text></svg></a>
        <button type="button" class="menu-btn avatar-btn" aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><span class="avatar-face">?</span></button>
        <nav class="nav" id="site-nav" aria-label="Main">
          <span class="acct" id="acct"></span>
          ${nav}
        </nav>
      </div></header><div class="menu-scrim" id="menu-scrim"></div>`;
    const ftr = $('#site-footer');
    if (ftr) ftr.outerHTML = `
      <footer class="site-footer"><div class="wrap foot">
        <div><a class="brand" href="/" aria-label="Flicker home"><svg class="wordmark" viewBox="0 0 220 52" aria-hidden="true"><defs><path id="arch-f" d="M4 42 Q110 6 216 42"/></defs><text><textPath href="#arch-f" startOffset="50%" text-anchor="middle">FLICKER</textPath></text></svg></a></div>
        <nav aria-label="Footer">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a href="/legal.html">Terms &amp; privacy</a><a id="foot-acct" href="/login.html">Log in</a></nav>
      </div></footer>`;
    const btn = $('.menu-btn');
    const scrim = $('#menu-scrim');
    const setMenu = open => {
      $('#site-nav').classList.toggle('open', open);
      if (scrim) scrim.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    };
    if (btn) btn.onclick = () => setMenu(!$('#site-nav').classList.contains('open'));
    if (scrim) scrim.onclick = () => setMenu(false);
    document.querySelectorAll('#site-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }

  function renderAcct() {
    const el = $('#acct');
    if (!el) return;
    el.innerHTML = state.me
      ? `<button type="button" class="acct-btn avatar-btn" aria-expanded="false" aria-label="Account menu">${avatarFace(state.avatar, state.me)}</button>
         <div class="acct-menu"><div class="who">Signed in as ${esc(state.me)}</div>
         <a href="/profile.html">Profile</a><a href="/legal.html">Terms &amp; privacy</a>
         <form method="POST" action="/logout"><button type="submit">Sign out</button></form></div>`
      : `<a href="/login.html">Log in</a><a class="text-act" href="/register.html">Register</a>`;
    const mb = document.querySelector('.menu-btn');
    if (mb) mb.innerHTML = avatarFace(state.avatar, state.me);
    const ab = el.querySelector('.acct-btn');
    if (ab) ab.onclick = (e) => { e.stopPropagation(); const o = el.classList.toggle('open'); ab.setAttribute('aria-expanded', o); };
    document.addEventListener('click', () => el.classList.remove('open'));
    const f = $('#foot-acct');
    if (f) { f.textContent = state.me ? 'Profile' : 'Log in'; f.href = state.me ? '/profile.html' : '/login.html'; }
  }

  /* Messages after login, logout and sign up, then tidy the address bar */
  const NOTICES = {
    loggedin: 'You are logged in.',
    loggedout: 'You have been logged out.',
    welcome: 'Welcome to Flicker. Your account is ready.'
  };
  function showNotice() {
    const p = new URLSearchParams(location.search);
    const msg = NOTICES[p.get('notice')];
    if (!msg) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.innerHTML = `<span>${esc(msg)}</span><button type="button" class="quiet" aria-label="Dismiss">Close</button>`;
    document.body.append(t);
    t.querySelector('button').onclick = () => t.remove();
    setTimeout(() => t.remove(), 6000);
    p.delete('notice');
    const q = p.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }

  renderChrome();
  const ready = api('/api/me').then(d => {
    state.me = d.username || null; state.avatar = d.avatar || null;
    renderAcct();
    showNotice();
    return state;
  });

  window.MG = { $, esc, api, avatarFace, AV_ICONS, cover, nextImg, seriesImg, mediaImg, score, meter, plural, tile, mountOrders, ready, state };
})();

/* Back to top + skeleton loading */
document.addEventListener('DOMContentLoaded', () => {
  const b = document.createElement('button');
  b.id = 'back-top'; b.type = 'button'; b.textContent = '\u2191'; b.setAttribute('aria-label', 'Back to top');
  b.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  document.body.append(b);
  addEventListener('scroll', () => b.classList.toggle('show', scrollY > 600), { passive: true });
  document.querySelectorAll('main .mute').forEach(el => {
    if (/^Loading/.test(el.textContent)) el.outerHTML = '<div class="skel" aria-label="Loading"><div></div><div></div><div></div><div></div><div></div><div></div></div>';
  });
});

/* hide-on-scroll header */
(function(){let last=0;addEventListener('scroll',()=>{const h=document.querySelector('.site-header');if(!h)return;const y=scrollY;h.classList.toggle('hide',y>420&&y>last);last=y;},{passive:true});})();

/* press ripple + reveal on scroll */
document.addEventListener('click', e => {
  const b = e.target.closest('.play-disc,.avatar-btn,.auth button[type=submit]');
  if (!b) return;
  const r = b.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'ripple';
  const d = Math.max(r.width, r.height);
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.append(s); setTimeout(() => s.remove(), 1500);
});
document.addEventListener('DOMContentLoaded', () => {
  const io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && x.target.classList.add('in')), { threshold: .12 });
  const watch = () => document.querySelectorAll('main h2').forEach(el => {
    if (!el.classList.contains('reveal')) { el.classList.add('reveal'); io.observe(el); }
  });
  watch();
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
});
