// Theme: system default, manual override stored locally
(function () {
  const root = document.documentElement;
  const btn = document.querySelector('.theme-toggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const sync = () => { if (meta) meta.content = isDark() ? '#0c0e11' : '#f8f7f4'; };
  sync();
  if (btn) btn.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    sync();
  });
})();

// Header border on scroll
(function () {
  const h = document.querySelector('.site-header');
  if (!h) return;
  const on = () => h.classList.toggle('scrolled', scrollY > 8);
  on(); addEventListener('scroll', on, { passive: true });
})();

// Mobile menu
(function () {
  const btn = document.querySelector('.menu-btn');
  const links = document.querySelector('.nav-links');
  if (!btn || !links) return;
  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
})();

// Reveal on scroll
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
})();

// Contact form → delivered to the inbox via FormSubmit (formsubmit.co)
(function () {
  const f = document.getElementById('contactForm');
  if (!f) return;
  const status = document.getElementById('formStatus');
  const btn = f.querySelector('button[type="submit"]');
  const say = (msg, ok) => { if (status) { status.textContent = msg; status.dataset.state = ok ? 'ok' : 'err'; } };

  if (new URLSearchParams(location.search).get('sent') === '1') say('Thanks, your message has been sent. I will get back to you soon.', true);

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (d._honey) return; // bot
    const payload = {
      name: d.name, email: d.email, subject: d.subject || '(no subject)', message: d.message,
      _subject: `Website: ${d.subject || 'New message'} from ${d.name}`,
      _template: 'table', _captcha: 'false'
    };
    btn.disabled = true; say('Sending…', true);
    try {
      const r = await fetch('https://formsubmit.co/ajax/bhupendra360i@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === 'false') throw new Error(j.message || 'Failed');
      f.reset();
      say('Thanks, your message has been sent. I will get back to you soon.', true);
    } catch (err) {
      say('Sorry, that did not go through. Please email me directly at bhupendra360i@gmail.com.', false);
    } finally {
      btn.disabled = false;
    }
  });
})();

document.querySelectorAll('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));
