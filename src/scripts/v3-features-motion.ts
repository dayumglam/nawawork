/**
 * NawaWork Features Motion Controller (Figma 6235:7254 + 6228:8239 specification)
 * Only repeating animation: slow 1.2s white sheen sweep across top blue layer every 6s.
 */

const EASE_MASUK = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const EASE_ALIR = 'cubic-bezier(0.65, 0, 0.35, 1)';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_HOVER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isMobile = () => window.innerWidth < 768;

let docVisible = !document.hidden;
const loopRegistry: Array<{ setRunning: (run: boolean) => void; isVisible: () => boolean }> = [];
document.addEventListener('visibilitychange', () => {
  docVisible = !document.hidden;
  for (const item of loopRegistry) item.setRunning(docVisible && item.isVisible());
});

function registerLoop(el: Element, setRunning: (run: boolean) => void) {
  let visible = false;
  loopRegistry.push({ setRunning, isVisible: () => visible });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        visible = e.isIntersecting;
        setRunning(docVisible && visible);
      }
    },
    { threshold: 0.02 }
  );
  io.observe(el);
}

function anim(
  el: Element | null | undefined,
  keyframes: Keyframe[] | PropertyIndexedKeyframes,
  duration: number,
  delay = 0,
  easing = EASE_MASUK,
  fill: FillMode = 'both'
) {
  if (!el || REDUCED) return null;
  return el.animate(keyframes, { duration, delay, easing, fill });
}

function hide(el: Element | null | undefined, styles: Partial<CSSStyleDeclaration>) {
  if (!el || REDUCED) return;
  Object.assign((el as HTMLElement).style, styles);
}

function countUp(el: Element | null | undefined, target: number, duration: number, delay = 0) {
  if (!el) return;
  if (REDUCED) {
    el.textContent = String(target);
    return;
  }
  el.textContent = '0';
  setTimeout(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    };
    requestAnimationFrame(tick);
  }, delay);
}

function onEnterOnce(el: Element, threshold: number, cb: () => void) {
  if (REDUCED) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(el);
        cb();
      }
    },
    { threshold }
  );
  io.observe(el);
}

/* ======================== 1. HERO COPY & HALFTONE ======================== */
function initHeroCopy() {
  if (REDUCED) return;
  document.querySelectorAll('[data-nw-sub-hero]').forEach((el, i) => {
    anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 80, EASE_MASUK);
  });
  anim(document.querySelector('[data-nw-sub-hero-bg]'), [{ opacity: 0 }, { opacity: 1 }], 800, 0, EASE_MASUK);
}

/* ======================== 1B. FOUR LAYERS BOARD (6235:7254) ======================== */
function initLayersBoard() {
  const board = document.querySelector<HTMLElement>('[data-nw-feat-board]');
  if (!board) return;

  const layers = [0, 1, 2, 3].map((i) => board.querySelector<SVGGElement>(`[data-nw-layer="${i}"]`));
  const dashes = Array.from(board.querySelectorAll<SVGElement>('[data-nw-dash]'));
  const shieldIcon = board.querySelector('[data-nw-el="shield-icon"]');
  const sheen = board.querySelector<SVGRectElement>('[data-nw-el="sheen"]');
  const conns = [0, 1, 2, 3].map((i) => board.querySelector(`[data-nw-el="conn-${i}"]`));
  const cdots = [0, 1, 2, 3].map((i) => board.querySelector(`[data-nw-el="cdot-${i}"]`));
  const connGroups = [0, 1, 2, 3].map((i) => board.querySelector(`[data-nw-conn-group="${i}"]`));
  const labels = [0, 1, 2, 3].map((i) => board.querySelector<HTMLElement>(`[data-nw-layer-btn="${i}"]`));

  let ready = REDUCED;

  if (!REDUCED) {
    layers.forEach((ly, i) => hide(ly, { opacity: '0', transform: `translateY(${i === 3 ? -100 : -80}px)` }));
    dashes.forEach((d) => hide(d, { opacity: '0' }));
    hide(shieldIcon, { clipPath: 'inset(0 0 100% 0)', opacity: '0' });
    conns.forEach((c) => hide(c, { strokeDashoffset: '1' }));
    cdots.forEach((d) => hide(d, { transform: 'scale(0)', opacity: '0' }));
    labels.forEach((l) => hide(l, { opacity: '0', transform: 'translateY(14px)' }));
  }

  // Slow white sheen across blue top layer: 1.2s sweep every 6s
  const startSheenLoop = () => {
    if (REDUCED || !sheen) return;
    let timer: number | undefined;
    let running = false;

    const sweep = () => {
      if (!running || isMobile()) return;
      sheen.animate(
        [
          { opacity: 0, transform: 'skewX(-24deg) translateX(-180px)' },
          { opacity: 0.9, offset: 0.45 },
          { opacity: 0, transform: 'skewX(-24deg) translateX(760px)' },
        ],
        { duration: 1200, easing: EASE_ALIR, fill: 'none' }
      );
    };

    registerLoop(board, (run) => {
      running = run;
      if (timer) clearInterval(timer);
      timer = undefined;
      if (run && !isMobile()) {
        sweep();
        timer = window.setInterval(sweep, 6000);
      }
    });
  };

  onEnterOnce(board, 0.3, () => {
    // 4 layers drop bottom -> top
    anim(layers[0], [{ opacity: 0, transform: 'translateY(-80px)' }, { opacity: 1, transform: 'translateY(0px)' }], 500, 0, EASE_MASUK);
    anim(layers[1], [{ opacity: 0, transform: 'translateY(-80px)' }, { opacity: 1, transform: 'translateY(0px)' }], 500, 200, EASE_MASUK);
    anim(layers[2], [{ opacity: 0, transform: 'translateY(-80px)' }, { opacity: 1, transform: 'translateY(0px)' }], 500, 400, EASE_MASUK);
    anim(layers[3], [{ opacity: 0, transform: 'translateY(-100px)' }, { opacity: 1, transform: 'translateY(0px)' }], 600, 650, EASE_POP);

    // Remix Icon shield-check-line reveal
    anim(shieldIcon, [{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }, { clipPath: 'inset(0 0 0% 0)', opacity: 1 }], 500, 900, EASE_ALIR);

    // Short gray dashes fade in
    dashes.forEach((d, i) => anim(d, [{ opacity: 0 }, { opacity: 1 }], 500, 1000 + i * 30, EASE_MASUK));

    // Connector lines draw bottom -> top (100ms stagger)
    [0, 1, 2, 3].forEach((idx, order) => {
      anim(conns[idx], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 400, 1100 + order * 100, EASE_ALIR);
      anim(cdots[idx], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 320, 1260 + order * 100, EASE_POP);
    });

    // Labels rise + counts roll up
    labels.forEach((l) => {
      anim(l, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 600, 1250, EASE_MASUK);
      const cnt = l?.querySelector('[data-nw-feat-count]');
      if (cnt) countUp(cnt, parseInt(cnt.getAttribute('data-nw-feat-count') || '0', 10), 600, 1250);
    });

    setTimeout(() => {
      layers.forEach((ly) => {
        if (!ly) return;
        ly.getAnimations().forEach((a) => a.cancel());
        ly.style.opacity = '1';
        ly.style.transform = 'translateY(0px)';
      });
      ready = true;
      startSheenLoop();
    }, 1880);
  });

  // Hover layer `idx`: all layers ABOVE it lift -28px so its surface opens up!
  const apply = (idx: number | null) => {
    layers.forEach((ly, i) => {
      if (!ly) return;
      const shouldLift = idx !== null && i > idx;
      ly.style.transform = shouldLift ? 'translateY(-28px)' : 'translateY(0px)';
    });
    labels.forEach((l, i) => l?.classList.toggle('is-dim-40', idx !== null && idx !== i));
    connGroups.forEach((g, i) => {
      g?.classList.toggle('is-conn-active', idx === i);
      g?.classList.toggle('is-dim-40', idx !== null && idx !== i);
    });
  };

  const flashTargetHeading = (targetId: string) => {
    const heading = document.querySelector<HTMLElement>(`#${targetId} [data-nw-feat-heading]`);
    if (!heading) return;
    heading.classList.add('is-flash-blue');
    setTimeout(() => heading.classList.remove('is-flash-blue'), 600);
  };

  board.querySelectorAll<HTMLElement>('[data-nw-layer-btn], [data-nw-layer-hit]').forEach((el) => {
    const raw = el.getAttribute('data-nw-layer-btn') ?? el.getAttribute('data-nw-layer-hit');
    const idx = parseInt(raw || '0', 10);
    const targetId = el.getAttribute('data-nw-layer-target') || '';
    if (FINE_HOVER) {
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && ready) apply(idx);
      });
      el.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && ready) apply(null);
      });
    }
    el.addEventListener('focus', () => {
      if (ready && el.matches(':focus-visible')) apply(idx);
    });
    el.addEventListener('blur', () => {
      if (ready) apply(null);
    });
    el.addEventListener('click', () => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
        setTimeout(() => flashTargetHeading(targetId), 300);
      }
    });
  });
}

/* ======================== 2. FEATURE GROUPS (21 ITEMS) ======================== */
function initFeatureGroups() {
  document.querySelectorAll<HTMLElement>('[data-nw-feat-group]').forEach((group) => {
    const aside = group.querySelector('[data-nw-feat-aside]');
    const lines = Array.from(group.querySelectorAll('[data-nw-feat-line]'));
    const items = Array.from(group.querySelectorAll<HTMLElement>('[data-nw-feat-item]'));

    if (!REDUCED) {
      hide(aside, { opacity: '0', transform: 'translateY(14px)' });
      lines.forEach((l) => hide(l, { transform: 'scaleX(0)' }));
      items.forEach((it) => hide(it, { opacity: '0', transform: 'translateY(14px)' }));

      onEnterOnce(group, 0.2, () => {
        anim(aside, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
        lines.forEach((l) => {
          const r = parseInt(l.getAttribute('data-nw-feat-line') || '0', 10);
          anim(l, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 600, 100 + r * 80, EASE_ALIR);
        });
        items.forEach((it, i) => {
          anim(it, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 150 + i * 60, EASE_MASUK);
        });
      });
    }

    // Hover dims sibling items in the SAME group to 0.45
    const dimOthers = (activeIdx: number | null) => {
      items.forEach((it, i) => it.classList.toggle('is-feat-dim', activeIdx !== null && activeIdx !== i));
    };
    items.forEach((it, i) => {
      if (FINE_HOVER) {
        it.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && dimOthers(i));
        it.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && dimOthers(null));
      }
      it.addEventListener('focus', () => it.matches(':focus-visible') && dimOthers(i));
      it.addEventListener('blur', () => dimOthers(null));
    });
  });
}

/* ======================== SHARED CTA, WATERMARK & PARALLAX ======================== */
function initSharedClosingAndParallax() {
  const cta = document.querySelector<HTMLElement>('[data-nw-cta]');
  if (cta && !REDUCED) {
    const items = Array.from(cta.querySelectorAll<HTMLElement>('[data-nw-cta-item]'));
    items.forEach((el) => hide(el, { opacity: '0', transform: 'translateY(14px)' }));
    onEnterOnce(cta, 0.4, () => {
      items.forEach((el, i) =>
        anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 100, EASE_MASUK)
      );
    });
  }

  const wm = document.querySelector<SVGElement>('[data-nw-wm]');
  const wmWrap = wm?.closest('.v3-footer-watermark') || wm;
  if (wm && wmWrap && !REDUCED) {
    hide(wm, { clipPath: 'inset(0 100% 0 0)' });
    onEnterOnce(wmWrap, 0.3, () => {
      const a = anim(wm, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 1600, 0, EASE_ALIR);
      if (a) a.finished.then(() => (wm.style.clipPath = 'inset(0 0% 0 0)'), () => {});
    });
  }

  if (REDUCED) return;
  const bgs = Array.from(document.querySelectorAll<HTMLElement>('[data-nw-parallax-bg]'));
  if (!bgs.length) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    if (isMobile()) {
      bgs.forEach((bg) => bg.style.setProperty('--nw-px-y', '0px'));
      return;
    }
    const vh = window.innerHeight || 900;
    for (const bg of bgs) {
      const p = bg.parentElement;
      if (!p) continue;
      const r = p.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;
      const prog = (r.top + r.height * 0.5 - vh * 0.5) / (vh * 0.5 + r.height * 0.5);
      const y = Math.max(-24, Math.min(24, prog * 24));
      bg.style.setProperty('--nw-px-y', `${y.toFixed(1)}px`);
    }
  };
  window.addEventListener('scroll', () => !raf && (raf = requestAnimationFrame(update)), { passive: true });
  window.addEventListener('resize', () => !raf && (raf = requestAnimationFrame(update)), { passive: true });
  update();
}

function boot() {
  initHeroCopy();
  initLayersBoard();
  initFeatureGroups();
  initSharedClosingAndParallax();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
