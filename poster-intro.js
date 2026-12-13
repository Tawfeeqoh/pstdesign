(() => {
  const wall = document.querySelector('.poster-wall');
  if (!wall) return;
  let posters = [];
  const state = document.documentElement.dataset;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) {
    state.posterIntro = 'reduced';
    return;
  }

  const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const easeInOut = 'cubic-bezier(0.77, 0, 0.175, 1)';
  const listeners = new AbortController();
  const animations = new Set();
  const originalTransforms = new Map();
  let stopped = false;
  let stage;
  let started = false;
  let timer;
  let observer;
  state.posterIntro = 'waiting';

  function stop() {
    stopped = true;
    state.posterIntro = 'interrupted';
    animations.forEach(animation => animation.cancel());
    stage?.remove();
    clearTimeout(timer);
    observer?.disconnect();
    listeners.abort();
  }
  // Scrolling reveals the posters. Only an active performance is interrupted.
  document.addEventListener('pointerdown', event => {
    if (started || event.target.closest('.gallery-tile')) stop();
  }, { capture: true, passive: true, signal: listeners.signal });
  document.addEventListener('keydown', event => {
    if (started || event.key === 'Enter' && event.target.closest('.gallery-tile')) stop();
  }, { capture: true, signal: listeners.signal });
  for (const event of ['wheel', 'touchstart']) {
    document.addEventListener(event, () => {
      if (started) stop();
      else schedule();
    }, { capture: true, passive: true, signal: listeners.signal });
  }
  for (const event of ['scroll', 'resize']) {
    window.addEventListener(event, () => {
      if (started) stop();
      else schedule();
    }, { passive: true, signal: listeners.signal });
  }
  document.addEventListener('posters-filtered', schedule, { signal: listeners.signal });
  document.addEventListener('load', event => {
    if (event.target.matches?.('.gallery-tile img')) schedule();
  }, { capture: true, signal: listeners.signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && started) stop();
    else schedule();
  }, { signal: listeners.signal });

  function schedule() {
    if (stopped || started) return;
    clearTimeout(timer);
    timer = setTimeout(tryStart, 240);
  }

  function tryStart() {
    if (stopped || started || document.hidden) return;
    const toolbar = document.querySelector('.gallery-toolbar').getBoundingClientRect();
    const safeTop = Math.max(30, Math.min(toolbar.bottom + 25, innerHeight * 0.35));
    const visible = [...wall.querySelectorAll('.gallery-tile:not([hidden])')].filter(poster => {
      const box = poster.getBoundingClientRect();
      const image = poster.querySelector('img');
      const center = box.top + box.height / 2;
      const visibleHeight = Math.min(box.bottom,innerHeight - 20) - Math.max(box.top,safeTop);
      return center > safeTop && center < innerHeight - 30 &&
        visibleHeight > box.height * 0.45 && image.complete && image.naturalWidth > 0;
    });
    if (visible.length < 3) return;
    if (visible.some(poster => poster.getAnimations().length)) {
      schedule();
      return;
    }
    const first = Math.floor(Math.random() * (visible.length - 2));
    posters = visible.slice(first,first + 3);
    started = true;
    observer.disconnect();
    perform().catch(() => {
      if (!stopped) state.posterIntro = 'unavailable';
    }).finally(() => {
      animations.forEach(animation => animation.cancel());
      posters.forEach(poster => { poster.style.zIndex = ''; });
      stage?.remove();
      listeners.abort();
    });
  }

  async function play(element, keyframes, options) {
    if (stopped) throw new Error('Introduction interrupted');
    const animation = element.animate(keyframes, options);
    animations.add(animation);
    try {
      await animation.finished;
    } catch {
      // Cancelling returns the poster to its original CSS position.
    } finally {
      animations.delete(animation);
    }
    if (stopped) throw new Error('Introduction interrupted');
  }

  function point(poster, x = 0.6, y = 0.5) {
    const box = poster.getBoundingClientRect();
    return { x: box.left + box.width * x, y: box.top + box.height * y };
  }

  async function react(poster, final = false) {
    const base = originalTransforms.get(poster);
    poster.style.zIndex = '5';
    await play(poster, [
      { transform: base, offset: 0 },
      { transform: `${base} translateY(8px) scale(1.02,.96)`, offset: 0.15 },
      { transform: `${base} translateY(-34px) rotate(-9deg) scale(1.08)`, offset: 0.38 },
      { transform: `${base} translateY(-24px) rotate(10deg) scale(1.06)`, offset: 0.58 },
      { transform: `${base} translateY(-8px) rotate(-5deg)`, offset: 0.78 },
      { transform: base, offset: 1 }
    ], { duration: final ? 850 : 700, easing: easeOut });
    poster.style.zIndex = '';
  }

  function puff(location) {
    const cloud = document.createElement('div');
    cloud.className = 'poster-puff';
    cloud.style.left = `${location.x - 45}px`;
    cloud.style.top = `${location.y - 45}px`;
    cloud.innerHTML = '<svg viewBox="0 0 90 90" fill="none" aria-hidden="true"><path d="M21 44C9 28 25 17 36 25C43 7 63 18 59 31C81 23 85 46 69 50C81 68 61 80 51 65C39 84 20 72 27 58C8 63 6 44 21 44Z" fill="#eee7d8" stroke="#261733" stroke-width="2"/><path d="M10 15 4 8M74 12 81 5M79 69 87 74M10 72 3 79M42 5V0" stroke="#261733" stroke-width="2" stroke-linecap="round"/></svg>';
    stage.append(cloud);
    return play(cloud, [
      { opacity: 0, transform: 'scale(.55) rotate(-12deg)' },
      { opacity: 1, transform: 'scale(1.1) rotate(5deg)', offset: 0.35 },
      { opacity: 0, transform: 'scale(1.35) rotate(12deg)' }
    ], { duration: 500, easing: easeOut }).finally(() => cloud.remove());
  }

  async function throwBomb(sender, receiver) {
    const start = point(sender, 0.8, 0.6);
    const end = point(receiver, 0.45, 0.45);
    const arc = Math.min(110, Math.max(60, Math.abs(end.x - start.x) * 0.4));
    const bomb = document.createElement('div');
    bomb.className = 'poster-bomb';
    bomb.innerHTML = '<svg viewBox="0 0 36 40" aria-hidden="true"><path d="M22 12c4-8 8-3 6-9" fill="none" stroke="#261733" stroke-width="2" stroke-linecap="round"/><path d="m19 11 7 2-2 6-7-2z" fill="#261733"/><path d="M18 16C5 15 2 25 6 32s18 8 24-1c5-8-2-15-12-15Z" fill="#261733" stroke="#eee7d8" stroke-width="1.3"/><path d="M10 24c1-4 4-5 7-5" fill="none" stroke="#eee7d8" stroke-width="1.8" stroke-linecap="round"/><path d="m30 2 2-2m0 5 4-1m-9-3-1-3" stroke="#e88a36" stroke-width="2" stroke-linecap="round"/></svg>';
    stage.append(bomb);
    const frames = Array.from({ length: 31 }, (_, index) => {
      const progress = index / 30;
      const x = start.x + (end.x - start.x) * progress;
      const y = start.y + (end.y - start.y) * progress - 4 * arc * progress * (1 - progress);
      return { transform: `translate(${x - 17}px, ${y - 19}px) rotate(${progress * 420}deg)` };
    });
    try {
      await play(bomb, frames, { duration: 650, easing: 'linear' });
    } finally {
      bomb.remove();
    }
    return end;
  }

  async function scraps(poster) {
    const origin = point(poster, 0.5, 0.7);
    await Promise.all([-1, 0, 1].map(direction => {
      const scrap = document.createElement('div');
      scrap.className = 'poster-confetti';
      scrap.style.left = `${origin.x}px`;
      scrap.style.top = `${origin.y}px`;
      stage.append(scrap);
      return play(scrap, [
        { opacity: 1, transform: 'translate(0,-10px) rotate(0)' },
        { opacity: 1, transform: `translate(${direction * 18}px,25px) rotate(${direction * 90 + 45}deg)`, offset: 0.4 },
        { opacity: 0, transform: `translate(${direction * 35}px,100px) rotate(${direction * 200 + 120}deg)` }
      ], { duration: 750, easing: easeInOut }).finally(() => scrap.remove());
    }));
  }

  async function perform() {
    await Promise.all(posters.map(poster => poster.querySelector('img').decode().catch(() => {})));
    await document.fonts.ready;
    if (stopped) return;
    const start = Math.floor(Math.random() * posters.length);
    const direction = Math.random() > 0.5 ? 1 : -1;
    const order = [0, 1, 2].map(index => posters[(start + index * direction + 3) % 3]);
    if (order.some(poster => {
      const box = poster.getBoundingClientRect();
      return box.bottom <= 0 || box.top >= innerHeight;
    })) {
      stop();
      return;
    }
    posters.forEach(poster => originalTransforms.set(poster, getComputedStyle(poster).transform));
    stage = document.createElement('div');
    stage.className = 'poster-intro-stage';
    stage.setAttribute('aria-hidden', 'true');
    document.body.append(stage);
    state.posterIntro = 'running';
    await react(order[0]);
    const impactOne = await throwBomb(order[0], order[1]);
    await Promise.all([puff(impactOne), react(order[1])]);
    const impactTwo = await throwBomb(order[1], order[2]);
    await Promise.all([puff(impactTwo), react(order[2], true)]);
    await scraps(order[2]);
    state.posterIntro = 'complete';
  }

  observer = new IntersectionObserver(schedule, { threshold: [0,0.2,0.45,0.7,1] });
  wall.querySelectorAll('.gallery-tile').forEach(poster => observer.observe(poster));
  schedule();
})();
