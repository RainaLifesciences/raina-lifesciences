/* =========================================================
   Raina Lifesciences — Video Intro
   Plays the supplied brand video, then transitions into the
   homepage with a smooth iris-up reveal.

   Behavior:
     - Plays on every load (no caching gate)
     - Listens for 'ended' event → triggers reveal
     - Safety timeout (15s) in case the video stalls
     - "Skip intro" button always works
     - First user interaction unblocks audio if the browser
       blocked autoplay-with-sound; muted autoplay is fine.
   ========================================================= */

(function () {
  const intro = document.querySelector('.intro');
  if (!intro) return;

  if (document.documentElement.dataset.skipIntro === '1') {
    sessionStorage.removeItem('internalNav');
    delete document.documentElement.dataset.skipIntro;
    intro.remove();
    document.body.classList.add('intro-done');
    return;
  }

  intro.style.display = 'block';

  const video   = intro.querySelector('.intro-video');
  const skipBtn = intro.querySelector('.intro-skip');

  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;

    // 1. Kick the hero animations off IMMEDIATELY — they need a head start
    //    so the page is essentially settled by the time the intro vanishes.
    document.querySelector('.hero')?.classList.add('ready');

    // 2. Brief beat (lets the hero start moving behind the still-visible
    //    intro), then fade + slight zoom-past on the intro itself.
    setTimeout(() => {
      intro.classList.add('iris-out');
      try { video?.pause(); } catch (e) {}
    }, 280);

    // 3. Remove the intro element once the cross-dissolve completes.
    //    Budget ~2.6s so the white-bridge overlay has fully faded over the
    //    video AND the slower hero elements (meta row settles at ~t=2.3s)
    //    are visibly resolved before the chrome disappears.
    setTimeout(() => {
      document.body.classList.add('intro-done');
      intro.remove();
    }, 2600);
  }

  // Primary trigger: video ends
  video?.addEventListener('ended', finish);

  // Safety net: if video errors or stalls, finish after 15s
  const safety = setTimeout(finish, 15000);
  video?.addEventListener('ended', () => clearTimeout(safety));
  video?.addEventListener('error', finish);

  // Manual skip
  skipBtn?.addEventListener('click', finish);

  // Some browsers block autoplay unless interaction occurred — try to
  // restart on any tap if it didn't kick off on its own.
  const tryPlay = () => {
    const p = video?.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };
  tryPlay();
  document.addEventListener('click', tryPlay, { once: true });
  document.addEventListener('touchstart', tryPlay, { once: true });
})();
