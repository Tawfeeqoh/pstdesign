const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
const easeInOut = 'cubic-bezier(0.77, 0, 0.175, 1)';
const clamp = (value, minimum, maximum) => Math.min(Math.max(value, minimum), maximum);

// A damped spring settles each print without discarding its release velocity.
// Mass 1, stiffness 100, damping 10.
function springFrames(start, end, velocity, rotation) {
  const frequency = Math.sqrt(100 - 25);
  return Array.from({ length: 61 }, (_, frame) => {
    const time = frame / 60;
    const decay = Math.exp(-5 * time);
    const value = (from, to, speed) => to + decay * (
      (from - to) * Math.cos(frequency * time) +
      (speed + 5 * (from - to)) / frequency * Math.sin(frequency * time)
    );
    const x = frame === 60 ? end.x : value(start.x, end.x, velocity.x);
    const y = frame === 60 ? end.y : value(start.y, end.y, velocity.y);
    const angle = frame === 60 ? rotation : value(0, rotation, 0);
    return { transform: `translate(${x}px, ${y}px) rotate(${angle}deg)` };
  });
}

const hero = document.querySelector('.hero');
const prints = [...document.querySelectorAll('.hero-card')];
const printStates = [];
let topPrint = 5;

prints.forEach((print, index) => {
  const rotation = [-12, 8, 13][index];
  const state = { x: 0, y: 0, animation: null };
  printStates.push(state);
  let gesture = null;
  let suppressClick = false;

  function position(x, y, angle = rotation) {
    print.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;
  }

  function bounds() {
    return {
      left: -print.offsetLeft + 12,
      right: hero.clientWidth - print.offsetLeft - print.offsetWidth - 12,
      top: 90 - print.offsetTop,
      bottom: hero.clientHeight - print.offsetTop - print.offsetHeight - 115
    };
  }

  const resist = (value, low, high) => {
    const bounded = clamp(value, low, high);
    return bounded + (value - bounded) * 0.2;
  };

  print.addEventListener('dragstart', event => event.preventDefault());
  print.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || gesture) return;
    const matrix = new DOMMatrix(getComputedStyle(print).transform);
    state.animation?.cancel();
    state.x = matrix.m41;
    state.y = matrix.m42;
    position(state.x, state.y);
    suppressClick = false;
    gesture = {
      id: event.pointerId,
      touch: event.pointerType === 'touch',
      startX: event.clientX,
      startY: event.clientY,
      originX: state.x,
      originY: state.y,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocityX: 0,
      velocityY: 0,
      moved: false
    };
  });

  print.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;
    if (!gesture.moved) {
      if (gesture.touch && Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 8) {
        gesture = null;
        return;
      }
      if (Math.hypot(deltaX, deltaY) < 8) return;
      gesture.moved = true;
      print.setPointerCapture(event.pointerId);
      print.classList.add('dragging');
      print.style.zIndex = ++topPrint;
    }
    const limits = bounds();
    state.x = resist(gesture.originX + deltaX, limits.left, limits.right);
    state.y = gesture.touch ? gesture.originY : resist(gesture.originY + deltaY, limits.top, limits.bottom);
    const now = performance.now();
    const elapsed = Math.max(1, now - gesture.lastTime);
    gesture.velocityX = clamp((event.clientX - gesture.lastX) / elapsed, -1, 1) * 1000;
    gesture.velocityY = gesture.touch ? 0 : clamp((event.clientY - gesture.lastY) / elapsed, -1, 1) * 1000;
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
    gesture.lastTime = now;
    position(state.x, state.y, 0);
  });

  function endGesture(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const finished = gesture;
    gesture = null;
    print.classList.remove('dragging');
    if (!finished.moved) return;
    suppressClick = true;
    const limits = bounds();
    const destination = {
      x: clamp(state.x, limits.left, limits.right),
      y: clamp(state.y, limits.top, limits.bottom)
    };
    const recent = performance.now() - finished.lastTime < 80 && event.type !== 'pointercancel';
    if (!reducedMotion.matches) {
      state.animation = print.animate(
        springFrames(state, destination, {
          x: recent ? finished.velocityX * 0.15 : 0,
          y: recent ? finished.velocityY * 0.15 : 0
        }, rotation),
        { duration: 1000 }
      );
    }
    state.x = destination.x;
    state.y = destination.y;
    position(state.x, state.y);
  }

  window.addEventListener('pointerup', endGesture);
  window.addEventListener('pointercancel', endGesture);
  print.addEventListener('lostpointercapture', endGesture);
  print.addEventListener('click', event => {
    if (suppressClick) {
      event.preventDefault();
      suppressClick = false;
    }
  });

  if (!reducedMotion.matches) {
    state.animation = print.animate([
      { opacity: 0, transform: `translateY(110px) rotate(${rotation * 2.4}deg) scale(0.9)` },
      { opacity: 1, transform: `translateY(-14px) rotate(${rotation * 0.7}deg) scale(1.02)`, offset: 0.72 },
      { opacity: 1, transform: `translateY(0) rotate(${rotation}deg) scale(1)` }
    ], { duration: 1150, delay: 350 + index * 220, easing: easeOut, fill: 'backwards' });
  }
});

const resetPrints = () => {
  prints.forEach((print, index) => {
    const state = printStates[index];
    state.animation?.cancel();
    if (!reducedMotion.matches) {
      state.animation = print.animate([
        { transform: getComputedStyle(print).transform },
        { transform: `rotate(${[-12, 8, 13][index]}deg)` }
      ], { duration: 500, easing: easeOut });
    }
    state.x = 0;
    state.y = 0;
    print.style.transform = '';
    print.style.zIndex = '';
  });
};
document.querySelector('.reset-prints')?.addEventListener('click', resetPrints);
let layoutWidth = innerWidth;
window.addEventListener('resize', () => {
  if (layoutWidth === innerWidth) return;
  layoutWidth = innerWidth;
  resetPrints();
});

// Touch keeps native vertical scrolling. Horizontal gestures rearrange the prints.
const dragHelp = document.getElementById('drag-help');
if (dragHelp && !finePointer.matches) dragHelp.textContent = 'Swipe the prints';

// Hero copy settles in around the prints, slowly enough to actually see:
// the giant lettering rises first, then the labels, then the project link.
if (hero && !reducedMotion.matches) {
  [
    ['.hero-name', 0],
    ['.hero-top', 500],
    ['.hero-bottom', 950]
  ].forEach(([selector, delay]) => {
    hero.querySelector(selector)?.animate([
      { opacity: 0, translate: '0 90px' },
      { opacity: 1, translate: '0 0' }
    ], { duration: 1100, delay, easing: easeOut, fill: 'backwards' });
  });
}

const revealTargets = document.querySelectorAll([
  '.work-image', '.section-title h2', '.section-title > a', '.about-strip p',
  '.project-body button', '.studio-collage', '.services-list p', '.spread-artboard',
  '.spread-intro h2', '.spread-intro > a', '.spread-title', '.spread-foot',
  '.spread-main', '.spread-detail', '.pst-stat', '.poster-preview .section-title h2',
  '.designer-name', '.designer-description', '.bio h2', '.bio > p',
  '.contact-info a', '.enquiry label', '.enquiry input', '.enquiry textarea',
  '.enquiry button', '.project-intro > div', '.next-project .eyebrow',
  '.next-project strong', '.poster-gallery-opening h1',
  '.poster-gallery-opening p', '.gallery-fan', '.footer-rule'
].join(', '));
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const image = element.matches('.work-image, .project-body button');
      element.animate(image ? [
        { clipPath: 'inset(18% 0 82% 0)', translate: '0 60px', scale: '0.97' },
        { clipPath: 'inset(0 0 0 0)', translate: '0 0', scale: '1' }
      ] : [
        { opacity: 0, translate: '0 75px', scale: '0.97' },
        { opacity: 1, translate: '0 0', scale: '1' }
      ], {
        duration: image ? 1150 : 1000,
        delay: Math.min([...element.parentElement.children].indexOf(element), 5) * 130,
        easing: image ? easeInOut : easeOut,
        fill: 'backwards'
      });
      observer.unobserve(element);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -16% 0px' });
  revealTargets.forEach(element => observer.observe(element));
}

// Reading progress and the oversized hero lettering follow the scroll position.
const title = document.querySelector('.hero-name');
let scrollFrame = null;
const progress = document.createElement('div');
progress.className = 'reading-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.append(progress);
function updateScroll() {
  scrollFrame = null;
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${maxScroll > 0 ? scrollY / maxScroll : 0})`;
  if (title && reducedMotion.matches) title.style.transform = '';
  if (title && !reducedMotion.matches && scrollY < hero.offsetHeight + 100) {
    title.style.transform = `translateY(${scrollY * 0.16}px) rotate(${-scrollY * 0.004}deg)`;
  }
}
window.addEventListener('scroll', () => {
  if (scrollFrame === null) scrollFrame = requestAnimationFrame(updateScroll);
}, { passive: true });
updateScroll();

// The header stays with the reader once they leave the top of the page,
// carrying the Start a project call to action with it.
const siteHeader = document.querySelector('header');
function updateHeader() {
  siteHeader?.classList.toggle('is-scrolled', scrollY > 40);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

// Count up only the real numbers already on the page (brand identities and
// posters). The final values are in the markup, so no-JS still reads correctly.
const counters = document.querySelectorAll('[data-count]');
if (counters.length && !reducedMotion.matches && 'IntersectionObserver' in window) {
  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.count);
      countObserver.unobserve(element);
      const started = performance.now();
      const tick = now => {
        const progress = Math.min((now - started) / 2200, 1);
        element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });
  counters.forEach(element => countObserver.observe(element));
}

// A mouse drag moves the poster strip. Touch devices retain native swipe scrolling.
const track = document.querySelector('.poster-track');
if (track) {
  let drag = null;
  let suppressClick = false;
  track.addEventListener('dragstart', event => event.preventDefault());
  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || drag) return;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, scroll: track.scrollLeft, moved: false };
  });
  track.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (Math.abs(distance) > 8 && !drag.moved) {
      drag.moved = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('dragging');
    }
    if (drag.moved) track.scrollLeft = drag.scroll - distance;
  });
  function stopDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    suppressClick = drag.moved;
    drag = null;
    track.classList.remove('dragging');
  }
  track.addEventListener('pointerup', stopDrag);
  track.addEventListener('pointercancel', stopDrag);
  track.addEventListener('lostpointercapture', stopDrag);
  track.addEventListener('click', event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClick = false;
  }, true);
}

function animatePosters() {
  if (reducedMotion.matches) return;
  document.querySelectorAll('.gallery-tile:not([hidden])').forEach((poster, index) => {
    poster.getAnimations().forEach(animation => animation.cancel());
    const resting = getComputedStyle(poster).transform;
    poster.animate([
      { opacity: 0, transform: `translate(${index % 2 ? 14 : -14}px,28px) rotate(${index % 2 ? 4 : -4}deg) scale(.96)` },
      { opacity: 1, transform: resting }
    ], { duration: 420, delay: Math.min(index,7) * 35, easing: easeOut, fill: 'backwards' });
  });
}
document.addEventListener('posters-filtered', animatePosters);
animatePosters();

// Swipe the open artwork to browse the same filtered selection.
const viewerImage = document.querySelector('.lightbox img');
let swipeStart = null;
viewerImage.addEventListener('touchstart', event => {
  if (event.touches.length !== 1) return;
  swipeStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
}, { passive: true });
viewerImage.addEventListener('touchend', event => {
  if (!swipeStart || !event.changedTouches.length) return;
  const dx = event.changedTouches[0].clientX - swipeStart.x;
  const dy = event.changedTouches[0].clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
}, { passive: true });
viewerImage.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });

document.querySelector('.lightbox').addEventListener('close', () => {
  viewerImage.getAnimations().forEach(animation => animation.cancel());
});

// Browse applications within a project spread.
document.querySelectorAll('.project-spread').forEach(spread => {
  const images = JSON.parse(spread.dataset.views);
  const main = spread.querySelector('.spread-main');
  const image = main.querySelector('img');
  let currentView = 0;
  let transition = null;
  spread.querySelector('.change-view').addEventListener('click', event => {
    currentView = (currentView + 1) % images.length;
    transition?.cancel();
    image.src = asset(images[currentView]);
    main.dataset.lightbox = images[currentView];
    spread.querySelector('.view-count').textContent = `${currentView + 1} / ${images.length}`;
    if (reducedMotion.matches || event.detail === 0) return;
    transition = image.animate([
      { opacity: 0, transform: 'translateX(35px) rotate(3deg)' },
      { opacity: 1, transform: 'translateX(0) rotate(0)' }
    ], { duration: 250, easing: easeOut });
  });
});

const contactFolio = document.querySelector('.contact-folio');
if (contactFolio) {
  const front = contactFolio.querySelector('.contact-card-front');
  const back = contactFolio.querySelector('.contact-card-back');
  const turn = contactFolio.querySelector('.turn-card');
  const close = contactFolio.querySelector('.close-card');
  let turning = false;
  async function flipCard(showDetails, event) {
    if (turning) return;
    turning = true;
    const resting = getComputedStyle(contactFolio).transform;
    const animate = !reducedMotion.matches && event.detail !== 0;
    try {
      if (animate) {
        await contactFolio.animate([
          { transform: resting, opacity: 1 },
          { transform: `${resting} rotateY(90deg)`, opacity: 0.3 }
        ], { duration: 160, easing: easeInOut }).finished;
      }
      front.hidden = showDetails;
      back.hidden = !showDetails;
      turn.setAttribute('aria-expanded', String(showDetails));
      if (animate) {
        await contactFolio.animate([
          { transform: `${resting} rotateY(-90deg)`, opacity: 0.3 },
          { transform: resting, opacity: 1 }
        ], { duration: 220, easing: easeOut }).finished;
      }
      (showDetails ? close : turn).focus({ preventScroll: true });
    } finally {
      turning = false;
    }
  }
  turn.addEventListener('click', event => flipCard(true, event));
  close.addEventListener('click', event => flipCard(false, event));
}

/* Lime curtain page transition, sitewide for internal navigation.
   External, WhatsApp, new-tab, modified and hash links are left alone;
   reduced motion navigates instantly; back/forward never traps. */
(() => {
  if (reducedMotion.matches) return;
  const style = document.createElement('style');
  style.textContent = '.pst-curtain{position:fixed;inset:0;z-index:999;background:#bbff5a;color:#160b2e;display:flex;align-items:center;justify-content:center;font:clamp(70px,14vw,180px)/1 Display,Arial,sans-serif;letter-spacing:-.04em;pointer-events:none;transform:translateY(101%)}.pst-curtain.is-covering{transform:translateY(0);transition:transform 460ms cubic-bezier(.77,0,.175,1)}.pst-curtain.is-leaving{transform:translateY(-101%);transition:transform 560ms cubic-bezier(.77,0,.175,1)}';
  document.head.append(style);
  const curtain = document.createElement('div');
  curtain.className = 'pst-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.textContent = 'pst';
  document.body.append(curtain);

  // Arriving through the curtain: start covered, then wipe away.
  let arrived = false;
  try {
    arrived = sessionStorage.getItem('pst-curtain') === '1';
    sessionStorage.removeItem('pst-curtain');
  } catch { /* storage unavailable: plain arrival */ }
  if (arrived) {
    curtain.style.transform = 'translateY(0)';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      curtain.classList.add('is-leaving');
      curtain.style.transform = '';
      setTimeout(() => curtain.remove(), 650);
    }));
  }

  // Back/forward cache restore must never show a stuck curtain.
  addEventListener('pageshow', event => {
    if (event.persisted) {
      curtain.classList.remove('is-covering', 'is-leaving');
      curtain.style.transform = 'translateY(101%)';
    }
  });

  let leaving = false;
  document.addEventListener('click', event => {
    if (leaving || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return; // WhatsApp, Instagram, Drive…
    if (!/\.html$/.test(url.pathname) && url.pathname !== '/') return;
    if (url.pathname === location.pathname && url.search === location.search) return; // hash/same page
    event.preventDefault();
    leaving = true;
    try { sessionStorage.setItem('pst-curtain', '1'); } catch { /* ignore */ }
    curtain.classList.remove('is-leaving');
    curtain.style.transform = '';
    requestAnimationFrame(() => curtain.classList.add('is-covering'));
    setTimeout(() => { location.href = url.href; }, 500);
  });
})();
