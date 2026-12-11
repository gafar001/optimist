(() => {
  // ✏️ Edit your real details here (updates the whole site)
  const CONFIG = { email: 'hello@optimistcreation.com', phone: '+234 705 647 6628' };

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  /* Contact details */
  $$('[data-c=email]').forEach(e => { e.textContent = CONFIG.email; if (e.tagName === 'A') e.href = 'mailto:' + CONFIG.email; });
  $$('[data-c=phone]').forEach(e => { e.textContent = CONFIG.phone; if (e.tagName === 'A') e.href = 'tel:' + CONFIG.phone.replace(/\s/g, ''); });
  $('#yr').textContent = new Date().getFullYear();

  /* Theme */
  const tBtn = $('#themeToggle'), tc = $('#tc');
  const applyTheme = (t, save) => {
    root.dataset.theme = t;
    tBtn.textContent = t === 'dark' ? '☀' : '☾';
    tBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    tc.content = t === 'dark' ? '#16110e' : '#fcf8f2';
    if (save) try { localStorage.setItem('optimist-theme', t); } catch (e) {}
  };
  applyTheme(root.dataset.theme || 'light');
  tBtn.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

  /* Router (hash based, works on any static host) */
  const views = $$('[data-view]'), titles = { home: 'Painting • Graphic Design • Fine Printing', about: 'About', services: 'Services', portfolio: 'Portfolio', contact: 'Contact' };
  let io;
  const reveal = () => {
    io && io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('[data-view]:not([hidden]) .reveal').forEach(el => io.observe(el));
  };
  const route = (focus) => {
    const name = location.hash.slice(1);
    const key = titles[name] ? name : 'home';
    views.forEach(v => v.hidden = v.dataset.view !== key);
    $$('[data-nav]').forEach(a => a.dataset.nav === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = (key === 'home' ? '' : titles[key] + ' | ') + 'Optimist Creation' + (key === 'home' ? ' | ' + titles.home : '');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (focus) $('#main').focus({ preventScroll: true });
    reveal();
  };
  window.addEventListener('hashchange', () => route(true));
  route(false);

  /* Portfolio filter */
  $$('.chip').forEach(btn => btn.addEventListener('click', () => {
    $$('.chip').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
    const f = btn.dataset.filter;
    $$('.gallery .card').forEach(c => c.classList.toggle('out', f !== 'all' && c.dataset.category !== f));
  }));

  /* Preselect service from "Get a quote" */
  $$('[data-service]').forEach(a => a.addEventListener('click', () => { $('select[name=service]').value = a.dataset.service; }));

  /* Contact form: validate, then open the visitor's email app with the message filled in */
  const form = $('#quoteForm'), note = $('#formNote');
  const check = el => {
    let msg = '';
    if (el.required && !el.value.trim()) msg = 'This field is required.';
    else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) msg = 'Enter a valid email address.';
    else if (el.name === 'message' && el.value.trim().length < 10) msg = 'Please add a few more details.';
    el.classList.toggle('invalid', !!msg);
    const err = el.parentElement.querySelector('.err'); if (err) err.textContent = msg;
    return !msg;
  };
  $$('input,textarea', form).forEach(el => el.addEventListener('blur', () => el.required && check(el)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = $$('[required]', form).map(check).every(Boolean);
    if (!ok) { note.textContent = 'Please fix the highlighted fields.'; $('.invalid', form)?.focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || '-'}\nService: ${d.service}\n\n${d.message}`;
    note.textContent = 'Opening your email app…';
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Quote request: ' + d.service)}&body=${encodeURIComponent(body)}`;
    form.reset();
  });

  /* Image fallback if a photo fails to load */
  $$('img').forEach(i => i.addEventListener('error', () => { i.style.visibility = 'hidden'; }));

  /* PWA: install button + offline support */
  let deferred; const ib = $('#installBtn');
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; ib.hidden = false; });
  ib.addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; ib.hidden = true; });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
