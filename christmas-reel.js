(() => {
  const video = document.getElementById('christmas-reel-video');
  const sound = document.getElementById('christmas-reel-sound');
  if (!video || !sound) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let userPaused = false;
  let pagePaused = false;
  video.muted = true;
  sound.hidden = false;

  function syncSound() {
    sound.setAttribute('aria-pressed', String(!video.muted && video.volume > 0));
  }
  function pauseForPage() {
    if (!video.paused) {
      pagePaused = true;
      video.pause();
    }
  }
  function playWhenVisible() {
    if (visible && !document.hidden && !reducedMotion.matches &&
        !navigator.connection?.saveData && !userPaused) {
      video.play().catch(() => {}); // Native controls remain usable if autoplay is restricted.
    }
  }
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted) {
      if (video.volume === 0) video.volume = 1;
      userPaused = false;
      video.play().catch(() => {});
    }
    syncSound();
  });
  video.addEventListener('volumechange', syncSound);
  video.addEventListener('play', () => { userPaused = false; });
  video.addEventListener('pause', () => {
    if (pagePaused) pagePaused = false;
    else userPaused = true;
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      if (visible) playWhenVisible();
      else pauseForPage();
    }, { threshold: [0, 0.25] });
    observer.observe(video);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseForPage();
      else playWhenVisible();
    });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) pauseForPage();
      else playWhenVisible();
    });
  }
  syncSound();
})();
