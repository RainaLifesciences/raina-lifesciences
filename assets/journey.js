/* =========================================================
   Raina Lifesciences — Procurement Journey  (hero showcase)
   Auto-advances scenes; scene duration syncs to a video
   element on the page if `data-sync-video="<selector>"` is
   set, otherwise falls back to a fixed interval.
   ========================================================= */

(function () {
  const journey = document.querySelector('.journey');
  if (!journey) return;

  const SCENE_KEYS = ['1', '2', '3', '4'];
  const FALLBACK_DUR = 6200;
  let sceneDuration = FALLBACK_DUR;

  const steps  = journey.querySelectorAll('.j-indicator button');
  const captionEl = journey.querySelector('.j-caption');
  if (!captionEl) return;
  const capNum   = captionEl.querySelector('.j-cap-num');
  const capTitle = captionEl.querySelector('.j-cap-title');
  const capDesc  = captionEl.querySelector('.j-cap-desc');

  const CAPTIONS = {
    '1': { num: '01', title: 'Order Placement',
           desc: 'Verified distributors place compliant procurement requests through a unified ordering channel.' },
    '2': { num: '02', title: 'Compliance Validation',
           desc: 'Every request passes CDSCO licence, batch, cold-chain, and quality assurance verification.' },
    '3': { num: '03', title: 'Pan-India Dispatch',
           desc: 'Optimised cold-chain logistics route diagnostics across 28 states and seven union territories.' },
    '4': { num: '04', title: 'Trusted Delivery',
           desc: 'Hospitals, diagnostic labs, clinics, and distribution partners receive verified product.' }
  };

  let idx = 0;
  let timer;

  function show(i) {
    idx = (i + SCENE_KEYS.length) % SCENE_KEYS.length;
    const key = SCENE_KEYS[idx];
    journey.dataset.scene = key;

    journey.querySelectorAll('.j-scene').forEach((s) => s.classList.remove('playing'));
    void journey.offsetWidth;
    const active = journey.querySelector(`.j-scene[data-scene="${key}"]`);
    if (active) active.classList.add('playing');

    steps.forEach((b, n) => b.classList.toggle('active', n === idx));

    const c = CAPTIONS[key];
    capNum.textContent   = c.num;
    capTitle.textContent = c.title;
    capDesc.textContent  = c.desc;
  }

  function startAutoplay() {
    clearInterval(timer);
    timer = setInterval(() => show(idx + 1), sceneDuration);
  }

  steps.forEach((b, n) => {
    b.addEventListener('click', () => { show(n); startAutoplay(); });
  });

  show(0);
  startAutoplay();

  // Sync scene length to a video duration if requested
  const syncSel = journey.getAttribute('data-sync-video');
  if (syncSel) {
    const v = document.querySelector(syncSel);
    if (v) {
      const apply = () => {
        if (v.duration && isFinite(v.duration) && v.duration > 0) {
          sceneDuration = Math.max(2500, (v.duration * 1000) / SCENE_KEYS.length);
          startAutoplay();
        }
      };
      if (v.readyState >= 1) apply();
      v.addEventListener('loadedmetadata', apply);
    }
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) startAutoplay();
      else clearInterval(timer);
    });
  }, { threshold: 0.1 });
  io.observe(journey);
})();

/* =========================================================
   Video aspect-ratio detection — sets the .pv-stage's CSS
   aspect-ratio to match the actual video so nothing is
   stretched. Uses object-fit:contain + a cinematic dark
   letterbox so portrait/square videos look intentional.
   ========================================================= */
(function () {
  const pv = document.querySelector('.pv-video');
  const stage = document.querySelector('.pv-stage');
  if (!pv || !stage) return;
  const apply = () => {
    if (pv.videoWidth && pv.videoHeight) {
      stage.style.aspectRatio = pv.videoWidth + '/' + pv.videoHeight;
    }
  };
  if (pv.readyState >= 1) apply();
  pv.addEventListener('loadedmetadata', apply);
})();
