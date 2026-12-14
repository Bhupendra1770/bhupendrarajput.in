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
  const btnHTML = btn.innerHTML;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const showError = () => {
    status.innerHTML = 'Sorry, your message didn’t go through. Please try again, or email me directly at <a href="mailto:bhupendra360i@gmail.com">bhupendra360i@gmail.com</a>.';
    status.dataset.state = 'err';
  };
  const showSent = (name, email) => {
    const panel = document.createElement('div');
    panel.className = 'sent-panel';
    panel.setAttribute('role', 'status');
    panel.innerHTML =
      '<div class="sent-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h3>Message sent</h3>' +
      `<p>Thanks${name ? ', ' + esc(name) : ''}. Your message is in my inbox${email ? ' and I’ll reply to <b>' + esc(email) + '</b>' : ''}, usually within a day.</p>` +
      '<button type="button" class="btn btn-ghost">Send another message</button>';
    f.hidden = true;
    f.after(panel);
    panel.querySelector('button').addEventListener('click', () => { panel.remove(); f.hidden = false; f.reset(); f.querySelector('input[name="name"]').focus(); });
  };

  // Fallback (no-JS) post returns here with ?sent=1
  if (new URLSearchParams(location.search).get('sent') === '1') showSent('', '');

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (d._honey) return; // bot
    const payload = {
      name: d.name, email: d.email, subject: d.subject || '(no subject)', message: d.message,
      _subject: `Website: ${d.subject || 'New message'} from ${d.name}`,
      _template: 'table', _captcha: 'false'
    };
    btn.disabled = true;
    btn.textContent = 'Sending…';
    status.textContent = ''; status.dataset.state = '';
    try {
      const r = await fetch('https://formsubmit.co/ajax/bhupendra360i@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === 'false') throw new Error(j.message || 'Failed');
      showSent(d.name, d.email);
    } catch (err) {
      showError();
    } finally {
      btn.disabled = false;
      btn.innerHTML = btnHTML;
    }
  });
})();

document.querySelectorAll('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));
