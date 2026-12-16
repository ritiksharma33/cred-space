// CredSphere Solutions – plain JavaScript, no libraries
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu
  const nav = $('.nav'), menu = $('.menu'), burger = $('.burger'), has = $('.has');
  const closeMenu = () => { if (!menu) return; menu.classList.remove('open'); nav.classList.remove('full'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('lock'); };
  const drop = open => { has.classList.toggle('open', open); $('button', has).setAttribute('aria-expanded', has.classList.contains('open')); };
  if (menu) {
    burger.onclick = () => { const open = menu.classList.toggle('open'); nav.classList.toggle('full', open); burger.setAttribute('aria-expanded', open); document.body.classList.toggle('lock', open); };
    $('button', has).onclick = () => drop();
    document.addEventListener('click', e => { if (!has.contains(e.target)) drop(false); if (e.target.closest('.menu a')) { closeMenu(); drop(false); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { drop(false); closeMenu(); } });
    matchMedia('(min-width:961px)').addEventListener('change', closeMenu);
  }

  // Links that have no page on the current website yet: stay in place
  $$('a[href="#"]:not(.top)').forEach(a => a.addEventListener('click', e => e.preventDefault()));

  // Number count-up
  const count = el => {
    const end = +el.dataset.count, t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1300); el.textContent = Math.round(end * (1 - (1 - p) ** 4)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  // Reveal on scroll
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); e.target.classList.add('in');
    if (!calm) $$('[data-count]', e.target).forEach(count);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  // Highlight the current section in the menu
  const links = $$('.menu a[href*="#"]').filter(a => $('#' + a.hash.slice(1) || 'x'));
  if ($('#home')) {
    const owner = { home: 'home', 'our-partners': 'home', about: 'about', stats: 'about', contact: 'contact', jobs: 'jobs' };
    const spy = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + (owner[e.target.id] || 'services'))); }), { rootMargin: '-45% 0px -54% 0px' });
    $$('main > section').forEach(s => spy.observe(s));
  }

  // Scroll effects: positions are measured once, then one update per frame
  const shot = $('.shot'), top = $('.top');
  if (top) top.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  });
  let shotTop = 0, vh = innerHeight, busy = false;
  const offset = el => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const measure = () => { vh = innerHeight; if (shot) shotTop = offset(shot); draw(); };
  const draw = () => {
    busy = false; const y = scrollY;
    if (top) top.classList.toggle('show', y > 700);
    if (shot && !calm && y < shotTop + vh) { const p = Math.max(0, Math.min(1, (y + vh - shotTop) / vh)); shot.style.transform = `scale(${(.94 + .06 * p).toFixed(4)})`; }
  };
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', measure); addEventListener('load', measure); measure();

  // Pop-ups
  $$('[data-open]').forEach(b => b.onclick = () => { $('#' + b.dataset.open).showModal(); document.body.classList.add('lock'); });
  $$('dialog').forEach(d => {
    const shut = () => { d.classList.add('out'); setTimeout(() => { d.classList.remove('out'); d.close(); }, calm ? 0 : 180); };
    $('.x', d).onclick = shut;
    d.addEventListener('click', e => { if (e.target === d) shut(); });
    d.addEventListener('cancel', e => { e.preventDefault(); shut(); });
    d.addEventListener('close', () => document.body.classList.remove('lock'));
  });

  // Product list depends on the chosen service type (same data as the current website)
  const products = { 1: [['1', 'Personal Loan'], ['2', 'Hdfc Bnak Ltd']] };
  const cat = $('#contact [name=product_category]');
  if (cat) cat.onchange = () => {
    const p = $('#contact [name=product]'), list = products[cat.value];
    p.disabled = !list; p.innerHTML = '';
    (list ? [['', 'Select...'], ...list] : [['', 'Select Interest In']]).forEach(([v, t]) => p.add(new Option(t, v)));
  };

  // Job form: 10-digit mobile number, resume file name
  const mob = $('[name=mobile_number]'); if (mob) mob.oninput = () => mob.value = mob.value.replace(/\D/g, '').slice(0, 10);
  const cv = $('[name=resume]'); if (cv) cv.onchange = () => $('.file i').textContent = cv.files[0] ? cv.files[0].name : '';

  // Password eye
  const eye = $('.eye'); if (eye) eye.onclick = () => { const i = $('[name=password]'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; eye.setAttribute('aria-pressed', show); };

  // Forms: checked here only. Django will do the real sending later.
  $$('form').forEach(f => {
    f.noValidate = true;
    const check = el => { const box = el.closest('.f'); if (!box) return true; const ok = el.checkValidity(); box.classList.toggle('bad', !ok); el.setAttribute('aria-invalid', !ok); const em = $('em', box); if (em) em.textContent = el.validationMessage; return ok; };
    f.addEventListener('input', e => { if (e.target.closest('.bad')) check(e.target); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [...f.elements].filter(el => el.name && !check(el));
      if (bad.length) return bad[0].focus();
      const s = $('.sent', f); if (s) { s.classList.add('show'); f.reset(); if (cat && f.contains(cat)) cat.onchange(); if (cv && f.contains(cv)) cv.onchange(); }
    });
  });
})();
