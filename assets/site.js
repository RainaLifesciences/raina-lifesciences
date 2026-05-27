/* =========================================================
   Raina Lifesciences — site behaviors
   - nav scroll state
   - scroll reveal
   - number count-up
   - product filter
   ========================================================= */

(function () {

  // ---------- INTERNAL NAV FLAG ----------
  // Any click on an internal page link (or button that navigates internally)
  // sets a one-shot sessionStorage flag so intro.js knows to skip the intro
  // animation on the next page. Reading the flag clears it.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!href) return;
    // Internal page links only: same-origin .html, no protocol
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) return;
    if (!/\.html(\?|#|$)/i.test(href)) return;
    sessionStorage.setItem('internalNav', '1');
  }, true);

  // ---------- MOBILE NAV BURGER ----------
  const burger = document.querySelector('.nav-burger');
  const navLinks = document.querySelector('.nav-links');
  if (burger && navLinks) {
    const setOpen = (open) => {
      burger.classList.toggle('open', open);
      navLinks.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setOpen(!burger.classList.contains('open')));
    navLinks.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') setOpen(false);
    });
  }

  // ---------- NAV SCROLL ----------
  const nav = document.querySelector('.nav');
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add('scrolled');
    else                     nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- HERO READY (kicks off staggered hero animations) ----------
  // Wait one paint so initial styles apply, then add .ready
  const heroEl = document.querySelector('.hero');
  if (heroEl) {
    // If the cinematic intro is playing, defer hero animation until it ends
    const introEl = document.querySelector('.intro');
    const ready = () => requestAnimationFrame(() => heroEl.classList.add('ready'));
    if (introEl) {
      const waitTimer = setInterval(() => {
        if (!document.body.contains(introEl) || introEl.classList.contains('iris-out')) {
          clearInterval(waitTimer);
          ready();
        }
      }, 120);
      setTimeout(ready, 9000);
    } else {
      ready();
    }
  }

  // ---------- SCROLL REVEAL ----------
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        if (e.target.dataset.count) startCount(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  document.querySelectorAll('[data-count]').forEach((el) => io.observe(el));

  // ---------- COUNT UP ----------
  function startCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const dur = parseInt(el.dataset.dur || '1800', 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = prefix + val.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + target.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
    }
    requestAnimationFrame(tick);
  }

  // ---------- PRODUCT FILTER ----------
  const chips = document.querySelectorAll('[data-chip]');
  const cards = document.querySelectorAll('[data-cat]');
  const countEl = document.querySelector('[data-prod-count]');
  if (chips.length && cards.length) {
    chips.forEach((c) => {
      c.addEventListener('click', () => {
        chips.forEach((x) => x.classList.remove('active'));
        c.classList.add('active');
        const cat = c.dataset.chip;
        let visible = 0;
        cards.forEach((card) => {
          const match = cat === 'all' || card.dataset.cat.split(',').includes(cat);
          card.style.display = match ? '' : 'none';
          if (match) visible++;
        });
        if (countEl) countEl.textContent = visible;
      });
    });
  }

  // ---------- CONTACT FORM ----------
  const form = document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type=submit]');
      const orig = btn.innerHTML;
      btn.innerHTML = 'SENDING <span class="arrow">→</span>';
      btn.disabled = true;

      const body = {
        name:     document.getElementById('f-name')?.value?.trim()    || '',
        phone:    document.getElementById('f-phone')?.value?.trim()   || '',
        email:    document.getElementById('f-email')?.value?.trim()   || '',
        company:  document.getElementById('f-org')?.value?.trim()     || '',
        country:  document.getElementById('f-country')?.value?.trim() || '',
        role:     document.getElementById('f-role')?.value            || '',
        product:  document.getElementById('f-product')?.value         || '',
        quantity: document.getElementById('f-qty')?.value?.trim()     || '',
        message:  document.getElementById('f-msg')?.value?.trim()     || '',
      };

      try {
        const res = await fetch('/api/contact', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(body),
        });
        const data = await res.json();

        if (res.ok && data.success) {
          btn.innerHTML = '✓ INQUIRY RECEIVED';
          btn.style.background = '#1DB887';
          if (window.posthog) posthog.capture('inquiry_submitted', { role: body.role, product: body.product });
          setTimeout(() => {
            btn.innerHTML = orig;
            btn.disabled = false;
            btn.style.background = '';
            form.reset();
          }, 3000);
        } else {
          btn.innerHTML = '✗ ' + (data.error || 'Please try again');
          btn.style.background = '#e53935';
          setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; btn.style.background = ''; }, 3000);
        }
      } catch (err) {
        console.error('Form submit error:', err);
        if (window.Sentry) Sentry.captureException(err);
        btn.innerHTML = '✗ Network error — try again';
        btn.style.background = '#e53935';
        setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; btn.style.background = ''; }, 3000);
      }
    });
  }
})();
