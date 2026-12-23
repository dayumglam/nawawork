/**
 * NawaWork Home V3 Motion Controller (Figma 6226:7039 specification)
 * Zero-dependency WAAPI + IntersectionObserver + visibilitychange + keyboard/touch.
 */

const EASE_MASUK = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const EASE_ALIR = 'cubic-bezier(0.65, 0, 0.35, 1)';
const EASE_LINEAR = 'linear';

const bezierPoints = {
  masuk: (t: number) => 1 - Math.pow(1 - t, 3),
  alir: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  linear: (t: number) => t,
};

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_HOVER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isMobile = () => window.innerWidth < 768;

let docVisible = !document.hidden;
const loopRegistry: Array<{ setRunning: (run: boolean) => void; isVisible: () => boolean }> = [];

document.addEventListener('visibilitychange', () => {
  docVisible = !document.hidden;
  syncAllLoops();
});

function syncAllLoops() {
  for (const item of loopRegistry) {
    item.setRunning(docVisible && item.isVisible());
  }
}

function registerLoop(el: Element, setRunning: (run: boolean) => void) {
  let visible = false;
  const entry = {
    setRunning,
    isVisible: () => visible,
  };
  loopRegistry.push(entry);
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
): Animation | null {
  if (!el || REDUCED) return null;
  const a = el.animate(keyframes, { duration, delay, easing, fill });
  a.finished.then(
    () => {
      // Keep final style clean without holding dead animations where needed
    },
    () => {}
  );
  return a;
}

function tweenAttr(
  el: Element | null | undefined,
  attr: string,
  from: number,
  to: number,
  duration: number,
  delay = 0,
  ease: 'masuk' | 'alir' | 'linear' = 'alir'
) {
  if (!el) return;
  if (REDUCED) {
    el.setAttribute(attr, String(to));
    return;
  }
  el.setAttribute(attr, String(from));
  const fn = bezierPoints[ease];
  setTimeout(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const val = from + (to - from) * fn(p);
      el.setAttribute(attr, val.toFixed(2));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, delay);
}

function countUp(
  el: Element | null | undefined,
  target: number,
  decimals: number,
  duration: number,
  delay = 0
) {
  if (!el) return;
  const fmt = (v: number) => (decimals > 0 ? v.toFixed(decimals) : String(Math.round(v)));
  if (REDUCED) {
    el.textContent = fmt(target);
    return;
  }
  el.textContent = fmt(0);
  setTimeout(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = fmt(target);
    };
    requestAnimationFrame(tick);
  }, delay);
}

function hideForEntrance(el: Element | null | undefined, styles: Partial<CSSStyleDeclaration>) {
  if (!el || REDUCED) return;
  Object.assign((el as HTMLElement).style, styles);
}

function clearInlineAfter(delay: number, fn: () => void) {
  if (REDUCED) {
    fn();
    return;
  }
  setTimeout(fn, delay);
}

/** Sample SVG path point cleanly without extra libraries */
function makePathSampler(d: string): (t: number) => { x: number; y: number } {
  const ns = 'http://www.w3.org/2000/svg';
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', d);
  const len = p.getTotalLength();
  return (t: number) => {
    const pt = p.getPointAtLength(Math.max(0, Math.min(1, t)) * len);
    return { x: pt.x, y: pt.y };
  };
}

/** Observe a section or card once at the requested threshold with optional row stagger */
function onEnterOnce(el: Element, threshold: number, cb: () => void, rowStaggerMs = 0) {
  if (REDUCED) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(el);
        if (rowStaggerMs > 0) setTimeout(cb, rowStaggerMs);
        else cb();
      }
    },
    { threshold }
  );
  io.observe(el);
}

function getRowStagger(card: Element): number {
  const row = card.closest('[data-nw-row]');
  if (!row) return 0;
  const cards = Array.from(row.querySelectorAll('[data-nw-card]'));
  const idx = cards.indexOf(card);
  return idx > 0 ? idx * 120 : 0;
}

/* ======================== 1. HERO ISOMETRIC FACTORY ======================== */
function initHero() {
  const root = document.querySelector<HTMLElement>('[data-nw-hero-root]');
  if (!root) return;

  const parallax = root.querySelector<HTMLElement>('[data-nw-hero-parallax]');
  const docs = Array.from(root.querySelectorAll<SVGGElement>('[data-nw-hero-doc]'));
  const cubes = Array.from(root.querySelectorAll<SVGGElement>('[data-nw-hero-cube]'));
  const roofFlash = root.querySelector<SVGPathElement>('[data-nw-hero-el="roof-flash"]');

  const DOC_START = { x: 508, y: 708 };
  const DOC_DX = 522;
  const DOC_DY = -229;
  const CUBE_START = { x: 1170, y: 391 };
  const CUBE_DX = 462;
  const CUBE_DY = -202.5;
  const CYCLE_MS = 9000;

  // Position final resting state immediately for reduced motion (2 docs visible on belt, 1 cube out)
  const applyRestPos = () => {
    const restDocs = [0.68, 0.34, 0.02];
    docs.forEach((d, i) => {
      const t = restDocs[i] ?? 0;
      const show = i < 2 ? 1 : 0;
      d.setAttribute('transform', `translate(${(DOC_START.x + DOC_DX * t).toFixed(1)}, ${(DOC_START.y + DOC_DY * t).toFixed(1)})`);
      d.style.opacity = String(show);
    });
    const restCubes = [0.32, 0.68, 0.98];
    cubes.forEach((c, i) => {
      const t = restCubes[i] ?? 0;
      const show = i < 2 ? 1 : 0;
      c.setAttribute('transform', `translate(${(CUBE_START.x + CUBE_DX * t).toFixed(1)}, ${(CUBE_START.y + CUBE_DY * t).toFixed(1)})`);
      c.style.opacity = String(show);
    });
  };

  if (REDUCED) {
    applyRestPos();
    return;
  }

  // Copy enters immediately on load (0ms, 80ms stagger, 500ms masuk) — never waits for illustration
  root.querySelectorAll('[data-nw-hero-copy]').forEach((el, i) => {
    anim(
      el,
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      500,
      i * 80,
      EASE_MASUK
    );
  });

  // Factory parts entrance
  const belt = root.querySelector('[data-nw-hero-el="belt"]');
  const factory = root.querySelector('[data-nw-hero-el="factory"]');
  const blocks = ['code-block', 'db-stack', 'gate-0', 'gate-1', 'gate-2']
    .map((k) => root.querySelector(`[data-nw-hero-el="${k}"]`))
    .filter(Boolean) as Element[];
  const floors = ['floor-1', 'floor-2']
    .map((k) => root.querySelector(`[data-nw-hero-el="${k}"]`))
    .filter(Boolean) as Element[];
  const checks = ['check-0', 'check-1', 'check-2']
    .map((k) => root.querySelector(`[data-nw-hero-el="${k}"]`))
    .filter(Boolean) as Element[];

  anim(
    belt,
    [
      { opacity: 0, transform: 'translate(-44px, 24px)' },
      { opacity: 1, transform: 'translate(0, 0)' },
    ],
    800,
    100,
    EASE_MASUK
  );
  anim(
    factory,
    [
      { opacity: 0, transform: 'translateY(90px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    900,
    200,
    EASE_MASUK
  );
  blocks.forEach((b, i) => {
    anim(
      b,
      [
        { opacity: 0, transform: 'translateY(40px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      600,
      500 + i * 80,
      EASE_MASUK
    );
  });
  floors.forEach((f) => {
    hideForEntrance(f, { strokeDashoffset: '1' });
    anim(f, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 700, 900, EASE_ALIR);
  });
  checks.forEach((c, i) => {
    hideForEntrance(c, { transform: 'scale(0)', opacity: '0' });
    anim(
      c,
      [
        { transform: 'scale(0)', opacity: 0 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      450,
      1300 + i * 100,
      EASE_POP
    );
  });

  // Single lightweight rAF loop for conveyor docs, output cubes, and 200ms roof flash
  let running = false;
  let rafId = 0;
  let elapsed = 0;
  let lastTs = 0;
  const lastFlashCycle = [-1, -1, -1];

  const triggerRoofFlash = () => {
    if (!roofFlash) return;
    roofFlash.animate(
      [{ opacity: 0 }, { opacity: 0.35, offset: 0.45 }, { opacity: 0 }],
      { duration: 200, easing: EASE_LINEAR, fill: 'none' }
    );
  };

  const renderFrame = (ts: number) => {
    if (!running) {
      rafId = 0;
      return;
    }
    if (!lastTs) lastTs = ts;
    elapsed += Math.min(80, ts - lastTs);
    lastTs = ts;

    const mob = isMobile();
    const activeCount = mob ? 1 : 3;
    const baseSec = elapsed / CYCLE_MS;

    docs.forEach((d, i) => {
      if (i >= activeCount) {
        d.style.opacity = '0';
        return;
      }
      const raw = baseSec + i / 3 + 0.34;
      const cycle = Math.floor(raw);
      const t = raw - cycle;
      const x = DOC_START.x + DOC_DX * t;
      const y = DOC_START.y + DOC_DY * t;
      d.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      const fadeIn = t < 0.08 ? t / 0.08 : 1;
      const fadeOut = t > 0.94 ? (1 - t) / 0.06 : 1;
      d.style.opacity = (fadeIn * fadeOut).toFixed(2);
      if (t >= 0.78 && lastFlashCycle[i] !== cycle) {
        lastFlashCycle[i] = cycle;
        triggerRoofFlash();
      }
    });

    cubes.forEach((c, i) => {
      if (i >= activeCount) {
        c.style.opacity = '0';
        return;
      }
      const raw = baseSec + i / 3 + 0.05;
      const t = raw - Math.floor(raw);
      const x = CUBE_START.x + CUBE_DX * t;
      const y = CUBE_START.y + CUBE_DY * t;
      c.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      const fadeIn = t < 0.08 ? t / 0.08 : 1;
      const fadeOut = t > 0.9 ? (1 - t) / 0.1 : 1;
      c.style.opacity = (fadeIn * fadeOut).toFixed(2);
    });

    rafId = requestAnimationFrame(renderFrame);
  };

  registerLoop(root, (run) => {
    running = run;
    root.classList.toggle('nw-hero-running', run);
    root.classList.toggle('nw-paused', !run);
    if (run) {
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(renderFrame);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  });

  // Initial pose before first frame tick
  applyRestPos();

  // Gentle cursor parallax (desktop fine pointer only, max ±14px X / ±9px Y, 900ms masuk)
  if (FINE_HOVER && parallax) {
    let pRaf = 0;
    let tx = 0;
    let ty = 0;
    root.addEventListener('pointermove', (e) => {
      if (isMobile()) return;
      const r = root.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tx = nx * 28;
      ty = ny * 18;
      if (pRaf) return;
      pRaf = requestAnimationFrame(() => {
        parallax.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        pRaf = 0;
      });
    });
    root.addEventListener('pointerleave', () => {
      parallax.style.transform = 'translate3d(0px, 0px, 0px)';
    });
  }
}

/* ======================== SECTION HEADERS ======================== */
function initSectionHeads() {
  document.querySelectorAll('[data-nw-section-head], [data-nw-alur-copy]').forEach((head) => {
    if (REDUCED) return;
    hideForEntrance(head, { opacity: '0', transform: 'translateY(14px)' });
    onEnterOnce(head, 0.4, () => {
      anim(
        head,
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        500,
        0,
        EASE_MASUK
      );
    });
  });
}

/* ======================== 2.1 TESTING & CODE REVIEW ======================== */
function initTestingCard(card: HTMLElement) {
  const lines = Array.from(card.querySelectorAll('[data-nw-el^="line-"]'));
  const scanGroup = card.querySelector<SVGGElement>('[data-nw-el="scan-group"]');
  const scanLabel = card.querySelector<HTMLElement>('[data-nw-el="scan-label"]');
  const scanZone = card.querySelector<HTMLElement>('[data-nw-el="scan-zone"]');
  const frame = card.querySelector<HTMLElement>('.nw-card-art-frame');
  const link = card.querySelector('[data-nw-el="link"]');
  const icons = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="icon-${i}"]`));
  const check = card.querySelector('[data-nw-el="check"]');

  let ready = REDUCED;
  let sweeping = false;

  const setScanDy = (dySvg: number, smoothMs = 0) => {
    if (!scanGroup || !scanLabel) return;
    const h = frame ? frame.getBoundingClientRect().height : 468;
    const dyPx = dySvg * (h / 468);
    const gEl = scanGroup as unknown as SVGElement;
    gEl.style.transition = smoothMs > 0 ? `transform ${smoothMs}ms ${EASE_MASUK}` : 'none';
    scanLabel.style.transition = smoothMs > 0 ? `transform ${smoothMs}ms ${EASE_MASUK}` : 'none';
    gEl.style.transform = `translateY(${dySvg}px)`;
    scanLabel.style.transform = `translate(-50%, -50%) translate3d(0, ${dyPx.toFixed(1)}px, 0)`;
  };

  if (!REDUCED) {
    lines.forEach((l) => hideForEntrance(l, { transform: 'scaleX(0)' }));
    hideForEntrance(link, { strokeDashoffset: '1' });
    icons.forEach((ic) => hideForEntrance(ic, { transform: 'scale(0.8)', opacity: '0' }));
    hideForEntrance(check, { transform: 'scale(0)', opacity: '0' });
    setScanDy(-50);
    if (scanGroup) (scanGroup as unknown as SVGElement).style.opacity = '0';
    if (scanLabel) scanLabel.style.opacity = '0';
  }

  const runSweepOnce = () => {
    if (sweeping || REDUCED) return;
    sweeping = true;
    const h = frame ? frame.getBoundingClientRect().height : 468;
    const topPx = -50 * (h / 468);
    const botPx = 158 * (h / 468);
    anim(
      scanGroup,
      [
        { transform: 'translateY(-50px)' },
        { transform: 'translateY(158px)' },
        { transform: 'translateY(0px)' },
      ],
      1150,
      0,
      EASE_ALIR
    );
    anim(
      scanLabel,
      [
        { transform: `translate(-50%, -50%) translate3d(0, ${topPx.toFixed(1)}px, 0)` },
        { transform: `translate(-50%, -50%) translate3d(0, ${botPx.toFixed(1)}px, 0)` },
        { transform: 'translate(-50%, -50%) translate3d(0, 0px, 0)' },
      ],
      1150,
      0,
      EASE_ALIR
    );
    setTimeout(() => {
      sweeping = false;
    }, 1200);
  };

  onEnterOnce(
    card,
    0.4,
    () => {
      lines.forEach((l, i) => {
        anim(l, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 400, i * 40, EASE_MASUK);
      });
      setTimeout(() => {
        if (scanGroup) anim(scanGroup, [{ opacity: 0 }, { opacity: 1 }], 250, 0, EASE_MASUK);
        if (scanLabel) anim(scanLabel, [{ opacity: 0 }, { opacity: 1 }], 250, 0, EASE_MASUK);
      }, 200);
      setTimeout(() => {
        const h = frame ? frame.getBoundingClientRect().height : 468;
        const topPx = -50 * (h / 468);
        const botPx = 158 * (h / 468);
        anim(scanGroup, [{ transform: 'translateY(-50px)' }, { transform: 'translateY(158px)' }], 800, 0, EASE_ALIR);
        anim(
          scanLabel,
          [
            { transform: `translate(-50%, -50%) translate3d(0, ${topPx.toFixed(1)}px, 0)` },
            { transform: `translate(-50%, -50%) translate3d(0, ${botPx.toFixed(1)}px, 0)` },
          ],
          800,
          0,
          EASE_ALIR
        );
      }, 450);
      icons.forEach((ic, i) => {
        anim(
          ic,
          [
            { transform: 'scale(0.8)', opacity: 0 },
            { transform: 'scale(1)', opacity: 1 },
          ],
          500,
          500 + i * 100,
          EASE_POP
        );
      });
      setTimeout(() => {
        const h = frame ? frame.getBoundingClientRect().height : 468;
        const botPx = 158 * (h / 468);
        anim(scanGroup, [{ transform: 'translateY(158px)' }, { transform: 'translateY(0px)' }], 450, 0, EASE_ALIR);
        anim(
          scanLabel,
          [
            { transform: `translate(-50%, -50%) translate3d(0, ${botPx.toFixed(1)}px, 0)` },
            { transform: 'translate(-50%, -50%) translate3d(0, 0px, 0)' },
          ],
          450,
          0,
          EASE_ALIR
        );
      }, 1250);
      anim(link, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 250, 1600, EASE_ALIR);
      anim(
        check,
        [
          { transform: 'scale(0)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        450,
        1800,
        EASE_POP
      );
      clearInlineAfter(2280, () => {
        ready = true;
      });
    },
    getRowStagger(card)
  );

  if (FINE_HOVER && scanZone) {
    card.addEventListener('pointermove', (e) => {
      if (!ready || REDUCED || e.pointerType === 'touch') return;
      const r = scanZone.getBoundingClientRect();
      const rel = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      const dy = -50 + rel * 208;
      setScanDy(dy, 350);
    });
    card.addEventListener('pointerleave', () => {
      if (!ready || REDUCED) return;
      setScanDy(0, 350);
    });
  } else {
    card.addEventListener('click', () => {
      if (ready && !REDUCED) runSweepOnce();
    });
  }
  card.addEventListener('focus', () => {
    if (ready && !REDUCED) runSweepOnce();
  });
}

/* ======================== 2.2 HUMAN-IN-THE-LOOP ======================== */
function initHumanCard(card: HTMLElement) {
  const docs = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="doc-${i}"]`));
  const conns = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="conn-${i}"]`));
  const person = card.querySelector('[data-nw-el="person"]');
  const bubble = card.querySelector('[data-nw-el="bubble"]');
  const bubbleBg = card.querySelector<SVGPathElement>('[data-nw-el="bubble-bg"]');
  const bubbleLabel = card.querySelector<HTMLElement>('[data-nw-el="bubble-label"]');

  let ready = REDUCED;
  let runningSeq = false;

  const setPending = () => {
    if (bubbleBg) bubbleBg.setAttribute('fill', 'url(#nw-bubble-gray)');
    if (bubbleLabel) bubbleLabel.textContent = 'Menunggu review';
  };
  const setApproved = (pulse = true) => {
    if (bubbleBg) bubbleBg.setAttribute('fill', 'url(#paint22_linear_6226_8276)');
    if (bubbleLabel) bubbleLabel.textContent = 'PR disetujui';
    if (pulse && !REDUCED) {
      anim(bubble, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 200, 0, EASE_MASUK, 'none');
      anim(
        bubbleLabel,
        [
          { transform: 'translate(-50%, -50%) scale(1)' },
          { transform: 'translate(-50%, -50%) scale(1.08)' },
          { transform: 'translate(-50%, -50%) scale(1)' },
        ],
        200,
        0,
        EASE_MASUK,
        'none'
      );
    }
  };

  if (!REDUCED) {
    docs.forEach((d, i) => {
      const dx = i < 2 ? -60 : 60;
      hideForEntrance(d, { transform: `translateX(${dx}px)`, opacity: '0' });
    });
    conns.forEach((c) => hideForEntrance(c, { strokeDashoffset: '1' }));
    hideForEntrance(person, { transform: 'scale(0.6)', opacity: '0' });
    hideForEntrance(bubble, { transform: 'scale(0)', opacity: '0' });
    if (bubbleLabel) bubbleLabel.style.opacity = '0';
  }

  const replayBubble = () => {
    if (!ready || runningSeq || REDUCED) return;
    runningSeq = true;
    setPending();
    setTimeout(() => {
      setApproved(true);
      setTimeout(() => {
        runningSeq = false;
      }, 240);
    }, 750);
  };

  onEnterOnce(
    card,
    0.4,
    () => {
      docs.forEach((d, i) => {
        const dx = i < 2 ? -60 : 60;
        anim(
          d,
          [
            { transform: `translateX(${dx}px)`, opacity: 0 },
            { transform: 'translateX(0px)', opacity: 1 },
          ],
          600,
          i * 80,
          EASE_MASUK
        );
      });
      conns.forEach((c) => {
        anim(c, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 600, 450, EASE_ALIR);
      });
      anim(
        person,
        [
          { transform: 'scale(0.6)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        500,
        500,
        EASE_POP
      );
      setTimeout(() => {
        setPending();
        anim(
          bubble,
          [
            { transform: 'scale(0)', opacity: 0 },
            { transform: 'scale(1)', opacity: 1 },
          ],
          350,
          0,
          EASE_POP
        );
        if (bubbleLabel) {
          anim(bubbleLabel, [{ opacity: 0 }, { opacity: 1 }], 350, 0, EASE_POP);
        }
      }, 1000);
      setTimeout(() => {
        setApproved(true);
      }, 1750);
      clearInlineAfter(2000, () => {
        ready = true;
      });
    },
    getRowStagger(card)
  );

  if (FINE_HOVER) {
    card.addEventListener('pointerenter', replayBubble);
  }
  card.addEventListener('click', replayBubble);
  card.addEventListener('focus', replayBubble);
}

/* ======================== SHARED DIM HIGHLIGHTER ======================== */
function wireGroupHighlight(
  card: HTMLElement,
  keys: string[],
  isReady: () => boolean,
  onSync?: (active: string | null) => void
) {
  let active: string | null = null;
  const apply = (key: string | null) => {
    active = key;
    card.querySelectorAll('[data-nw-group]').forEach((el) => {
      const match = el.getAttribute('data-nw-group') === key;
      el.classList.toggle('is-dimmed', key !== null && !match);
    });
    card.querySelectorAll('[data-nw-group-btn]').forEach((el) => {
      const match = el.getAttribute('data-nw-group-btn') === key;
      el.classList.toggle('is-dimmed', key !== null && !match);
    });
    onSync?.(key);
  };

  card.querySelectorAll<HTMLElement>('[data-nw-group-btn]').forEach((btn) => {
    const k = btn.getAttribute('data-nw-group-btn');
    if (!k || !keys.includes(k)) return;
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && isReady()) apply(k);
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && isReady()) apply(null);
      });
    }
    btn.addEventListener('focus', () => {
      if (isReady() && btn.matches(':focus-visible')) apply(k);
    });
    btn.addEventListener('blur', () => {
      if (isReady() && active === k) apply(null);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isReady()) return;
      apply(active === k ? null : k);
    });
  });

  document.addEventListener('click', (e) => {
    if (active !== null && !card.contains(e.target as Node)) apply(null);
  });
}

/* ======================== SHARED PATH-DOT LOOP ======================== */
function createDotLoop(
  container: Element,
  dots: Array<{ el: SVGCircleElement; d: string }>,
  travelMs: number,
  staggerMs: number,
  pauseMs: number
) {
  if (REDUCED) return;
  const samplers = dots.map((item) => ({
    el: item.el,
    sample: makePathSampler(item.d),
  }));
  const cycleMs = travelMs + Math.max(0, dots.length - 1) * staggerMs + pauseMs;
  let running = false;
  let rafId = 0;
  let elapsed = 0;
  let lastTs = 0;

  const tick = (ts: number) => {
    if (!running || isMobile()) {
      samplers.forEach((s) => (s.el.style.opacity = '0'));
      rafId = 0;
      return;
    }
    if (!lastTs) lastTs = ts;
    elapsed += Math.min(80, ts - lastTs);
    lastTs = ts;
    const mod = elapsed % cycleMs;

    samplers.forEach((s, i) => {
      const local = mod - i * staggerMs;
      if (local < 0 || local > travelMs) {
        s.el.style.opacity = '0';
        return;
      }
      const p = local / travelMs;
      const pt = s.sample(p);
      s.el.setAttribute('cx', pt.x.toFixed(1));
      s.el.setAttribute('cy', pt.y.toFixed(1));
      const fade = p < 0.08 ? p / 0.08 : p > 0.92 ? (1 - p) / 0.08 : 1;
      s.el.style.opacity = fade.toFixed(2);
    });

    rafId = requestAnimationFrame(tick);
  };

  registerLoop(container, (run) => {
    running = run;
    if (run && !isMobile()) {
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
    } else {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      samplers.forEach((s) => (s.el.style.opacity = '0'));
    }
  });
}

/* ======================== 2.3 MULTI-AGENT ======================== */
function initMultiAgentCard(card: HTMLElement) {
  const ticket = card.querySelector('[data-nw-el="ticket"]');
  const ticketLbl = card.querySelector('[data-nw-el="ticket-lbl"]');
  const clips = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="clip-${i}"]`));
  const caps = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="cap-${i}"]`));
  const lbls = Array.from(card.querySelectorAll('button.nw-lbl-btn[data-nw-group-btn]'));
  const dots = Array.from(card.querySelectorAll<SVGCircleElement>('[data-nw-dot]')).map((el) => ({
    el,
    d: el.getAttribute('data-nw-path') || '',
  }));

  let ready = REDUCED;
  if (!REDUCED) {
    hideForEntrance(ticket, { transform: 'translateX(-160px)', opacity: '0' });
    hideForEntrance(ticketLbl, { transform: 'translateX(-160px)', opacity: '0' });
    clips.forEach((c) => c?.setAttribute('width', '0'));
    caps.forEach((c) => hideForEntrance(c, { transform: 'scaleY(0)' }));
    lbls.forEach((l) => hideForEntrance(l, { opacity: '0', transform: 'translateY(14px)' }));
  }

  onEnterOnce(
    card,
    0.4,
    () => {
      anim(ticket, [{ transform: 'translateX(-160px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
      anim(ticketLbl, [{ transform: 'translateX(-160px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
      clips.forEach((c) => tweenAttr(c, 'width', 0, 232, 900, 500, 'alir'));
      caps.forEach((c, i) => anim(c, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 300, 1050 + i * 80, EASE_MASUK));
      lbls.forEach((l, i) =>
        anim(
          l,
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          500,
          1100 + i * 80,
          EASE_MASUK
        )
      );
      clearInlineAfter(1850, () => {
        ready = true;
        createDotLoop(card, dots, 1500, 350, 1000);
      });
    },
    getRowStagger(card)
  );

  wireGroupHighlight(card, ['planner', 'architect', 'coder', 'qa'], () => ready);
}

/* ======================== 2.4 AUDIT TRAIL ======================== */
function initAuditCard(card: HTMLElement) {
  const icons = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="icon-${i}"]`));
  const linkH = card.querySelector('[data-nw-el="link-h"]');
  const timeline = card.querySelector('[data-nw-el="timeline"]');
  const checks = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="check-${i}"]`));
  const bars = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="bar-${i}"]`));
  const lbls = Array.from(card.querySelectorAll('button[data-nw-group-btn]'));

  let ready = REDUCED;
  if (!REDUCED) {
    icons.forEach((ic) => hideForEntrance(ic, { transform: 'scale(0.8)', opacity: '0' }));
    hideForEntrance(linkH, { strokeDashoffset: '1' });
    hideForEntrance(timeline, { strokeDashoffset: '1' });
    checks.forEach((c) => hideForEntrance(c, { transform: 'scale(0)', opacity: '0' }));
    bars.forEach((b) => hideForEntrance(b, { transform: 'translateX(16px)', opacity: '0' }));
    lbls.forEach((l) => hideForEntrance(l, { transform: 'translateX(16px)', opacity: '0' }));
  }

  onEnterOnce(
    card,
    0.4,
    () => {
      icons.forEach((ic, i) =>
        anim(ic, [{ transform: 'scale(0.8)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 500, i * 100, EASE_POP)
      );
      anim(linkH, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 300, 260, EASE_ALIR);
      anim(timeline, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 800, 300, EASE_ALIR);
      checks.forEach((c, i) =>
        anim(c, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 600 + i * 280, EASE_POP)
      );
      bars.forEach((b, i) =>
        anim(b, [{ transform: 'translateX(16px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 400, 650 + i * 280, EASE_MASUK)
      );
      lbls.forEach((l, i) =>
        anim(l, [{ transform: 'translateX(16px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 400, 650 + i * 280, EASE_MASUK)
      );
      clearInlineAfter(1700, () => {
        ready = true;
      });
    },
    getRowStagger(card)
  );

  wireGroupHighlight(card, ['0', '1', '2'], () => ready);
}

/* ======================== 3.1 AGENT EXECUTION FLOW + 4 COLUMNS ======================== */
function initAgentExecFlow(card: HTMLElement) {
  const ticket = card.querySelector('[data-nw-el="ticket"]');
  const ticketLbl = card.querySelector('[data-nw-el="ticket-lbl"]');
  const ribbonClip = card.querySelector('[data-nw-el="ribbon-clip"]');
  const flowDot = card.querySelector<SVGCircleElement>('[data-nw-el="flow-dot"]');
  const stages = ['planner', 'builder', 'verifier'];
  const boxes = stages.map((s) => card.querySelector(`[data-nw-el="box-${s}"]`));
  const checks = stages.map((s) => card.querySelector(`[data-nw-el="check-${s}"]`));
  const prNode = card.querySelector<SVGGElement>('[data-nw-el="pr-node"]');
  const metrics = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="metric-${i}"]`));
  const colWrap = document.querySelector<HTMLElement>('[data-nw-agent-cols]');
  const cols = colWrap ? Array.from(colWrap.querySelectorAll<HTMLElement>('[data-nw-col]')) : [];

  let ready = REDUCED;

  if (!REDUCED) {
    hideForEntrance(ticket, { transform: 'translateX(-220px)', opacity: '0' });
    hideForEntrance(ticketLbl, { transform: 'translateX(-220px)', opacity: '0' });
    ribbonClip?.setAttribute('width', '0');
    boxes.forEach((b) => hideForEntrance(b, { transform: 'scale(0.7)', opacity: '0' }));
    checks.forEach((c) => hideForEntrance(c, { transform: 'scale(0)', opacity: '0' }));
    hideForEntrance(prNode, { transform: 'scale(0)', opacity: '0' });
    metrics.forEach((m) => hideForEntrance(m, { opacity: '0', transform: 'translateY(14px)' }));
    cols.forEach((c) => hideForEntrance(c, { opacity: '0', transform: 'translateY(14px)' }));
  }

  const startFlowDotLoop = () => {
    if (REDUCED || !flowDot) return;
    const TRAVEL = 2400;
    const PAUSE = 1600;
    const TOTAL = TRAVEL + PAUSE;
    let running = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;
    let lastCycle = -1;

    const tick = (ts: number) => {
      if (!running || isMobile()) {
        flowDot.style.opacity = '0';
        rafId = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      elapsed += Math.min(80, ts - lastTs);
      lastTs = ts;
      const cycle = Math.floor(elapsed / TOTAL);
      const local = elapsed % TOTAL;

      if (local <= TRAVEL) {
        const p = local / TRAVEL;
        const x = 224 + (890 - 224) * p;
        flowDot.setAttribute('cx', x.toFixed(1));
        flowDot.setAttribute('cy', '166');
        const fade = p < 0.06 ? p / 0.06 : p > 0.94 ? (1 - p) / 0.06 : 1;
        flowDot.style.opacity = fade.toFixed(2);
      } else {
        flowDot.style.opacity = '0';
        if (lastCycle !== cycle && prNode) {
          lastCycle = cycle;
          anim(
            prNode,
            [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }],
            400,
            0,
            EASE_MASUK,
            'none'
          );
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    registerLoop(card, (run) => {
      running = run;
      if (run && !isMobile()) {
        lastTs = 0;
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        flowDot.style.opacity = '0';
      }
    });
  };

  onEnterOnce(card, 0.3, () => {
    anim(ticket, [{ transform: 'translateX(-220px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
    anim(ticketLbl, [{ transform: 'translateX(-220px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
    tweenAttr(ribbonClip, 'width', 0, 676, 1300, 500, 'alir');
    boxes.forEach((b, i) =>
      anim(b, [{ transform: 'scale(0.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 550 + i * 350, EASE_POP)
    );
    checks.forEach((c, i) =>
      anim(c, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 950 + i * 350, EASE_POP)
    );
    anim(prNode, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 500, 1750, EASE_POP);
    metrics.forEach((m, i) => {
      anim(m, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 1800 + i * 50, EASE_MASUK);
      const numEl = m?.querySelector('[data-nw-count]');
      if (numEl) {
        const target = parseFloat(numEl.getAttribute('data-nw-count') || '0');
        const dec = parseInt(numEl.getAttribute('data-nw-dec') || '0', 10);
        countUp(numEl, target, dec, 1100, 1800 + i * 50);
      }
    });
    clearInlineAfter(2960, () => {
      ready = true;
      startFlowDotLoop();
    });
  });

  if (colWrap && cols.length) {
    onEnterOnce(colWrap, 0.4, () => {
      cols.forEach((c, i) =>
        anim(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 100, EASE_MASUK)
      );
    });
  }

  // Bidirectional highlight sync between Flow card stages and 4 agent columns
  // Per spec: ribbon, Pull request circle, and metric numbers stay unchanged!
  let activeStage: string | null = null;
  const setStage = (key: string | null) => {
    activeStage = key;
    card.querySelectorAll('[data-nw-stage-group]').forEach((el) => {
      const k = el.getAttribute('data-nw-stage-group');
      if (k === 'pr') return; // Never dim Pull request circle
      const dim = key !== null && key !== 'pr' && k !== key;
      el.classList.toggle('is-dimmed', dim);
    });
    card.querySelectorAll('[data-nw-stage-btn]').forEach((btn) => {
      const k = btn.getAttribute('data-nw-stage-btn');
      if (k === 'pr') return;
      const dim = key !== null && key !== 'pr' && k !== key;
      btn.classList.toggle('is-dimmed', dim);
    });
    cols.forEach((col) => {
      const k = col.getAttribute('data-nw-col');
      col.classList.toggle('is-active', key !== null && k === key);
    });
  };

  card.querySelectorAll<HTMLElement>('[data-nw-stage-btn]').forEach((btn) => {
    const k = btn.getAttribute('data-nw-stage-btn');
    if (!k) return;
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && ready) setStage(k);
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && ready) setStage(null);
      });
    }
    btn.addEventListener('focus', () => {
      if (ready && btn.matches(':focus-visible')) setStage(k);
    });
    btn.addEventListener('blur', () => {
      if (ready && activeStage === k) setStage(null);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (ready) setStage(activeStage === k ? null : k);
    });
  });

  cols.forEach((col) => {
    const k = col.getAttribute('data-nw-col');
    if (!k) return;
    if (FINE_HOVER) {
      col.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') setStage(k);
      });
      col.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch') setStage(null);
      });
    }
    col.addEventListener('focus', () => {
      if (col.matches(':focus-visible')) setStage(k);
    });
    col.addEventListener('blur', () => {
      if (activeStage === k) setStage(null);
    });
    col.addEventListener('click', (e) => {
      e.stopPropagation();
      setStage(activeStage === k ? null : k);
    });
  });

  document.addEventListener('click', (e) => {
    if (activeStage && !card.contains(e.target as Node) && !colWrap?.contains(e.target as Node)) {
      setStage(null);
    }
  });
}

/* ======================== 4.1 AGENT TRACE ======================== */
function initAgentTraceCard(card: HTMLElement) {
  const docTop = card.querySelector('[data-nw-el="doc-top"]');
  const clips = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="clip-${i}"]`));
  const caps = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="cap-${i}"]`));
  const stagingCheck = card.querySelector('[data-nw-el="staging-check"]');
  const outNodes = Array.from(card.querySelectorAll('[data-nw-el^="num-"], [data-nw-el^="lbl-"]'));
  const dots = Array.from(card.querySelectorAll<SVGCircleElement>('[data-nw-dot]')).map((el) => ({
    el,
    d: el.getAttribute('data-nw-path') || '',
  }));

  let ready = REDUCED;
  if (!REDUCED) {
    hideForEntrance(docTop, { transform: 'translateY(-190px)', opacity: '0' });
    clips.forEach((c) => c?.setAttribute('height', '0'));
    caps.forEach((c) => hideForEntrance(c, { transform: 'scaleX(0)' }));
    hideForEntrance(stagingCheck, { transform: 'scale(0)', opacity: '0' });
    outNodes.forEach((n) => hideForEntrance(n, { opacity: '0', transform: 'translateY(14px)' }));
  }

  onEnterOnce(card, 0.4, () => {
    anim(docTop, [{ transform: 'translateY(-190px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], 600, 0, EASE_MASUK);
    clips.forEach((c) => tweenAttr(c, 'height', 0, 176, 800, 500, 'alir'));
    caps.forEach((c, i) => anim(c, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 300, 1100 + i * 100, EASE_MASUK));
    outNodes.forEach((n) => {
      anim(n, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 1150, EASE_MASUK);
      const cnt = n.querySelector('[data-nw-count]');
      if (cnt) countUp(cnt, parseFloat(cnt.getAttribute('data-nw-count') || '0'), 0, 1100, 1150);
    });
    anim(stagingCheck, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1500, EASE_POP);
    clearInlineAfter(2260, () => {
      ready = true;
      createDotLoop(card, dots, 1400, 400, 1400);
    });
  });

  wireGroupHighlight(card, ['0', '1', '2'], () => ready);
}

/* ======================== 4.2 REPO PLAN MAP ======================== */
function initPlanMapCard(card: HTMLElement) {
  const hl = card.querySelector<SVGGElement>('[data-nw-el="highlight"]');
  const shieldLine = card.querySelector('[data-nw-el="shield-line"]');
  const shield = card.querySelector('[data-nw-el="shield"]');
  const statusLine = card.querySelector('[data-nw-el="status-line"]');
  const statuses = [0, 1, 2, 3, 4].map((i) => card.querySelector(`[data-nw-el="st-${i}"]`));
  const rowOffsets = [0, 54, 92, 130];

  let ready = REDUCED;
  const moveRow = (idx: number) => {
    if (!hl) return;
    hl.style.transform = `translateY(${rowOffsets[idx] ?? 0}px)`;
  };

  if (!REDUCED) {
    hideForEntrance(hl, { opacity: '0' });
    if (hl) hl.style.transform = 'translateY(130px)';
    hideForEntrance(shieldLine, { strokeDashoffset: '1' });
    hideForEntrance(shield, { transform: 'scale(0.5)', opacity: '0' });
    hideForEntrance(statusLine, { transform: 'scaleX(0)' });
    statuses.forEach((s) => hideForEntrance(s, { transform: 'scale(0)', opacity: '0' }));
  }

  onEnterOnce(card, 0.4, () => {
    anim(hl, [{ opacity: 0 }, { opacity: 1 }], 200, 0, EASE_MASUK);
    setTimeout(() => moveRow(2), 300);
    setTimeout(() => moveRow(1), 580);
    setTimeout(() => moveRow(0), 860);
    anim(shieldLine, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 500, 1050, EASE_ALIR);
    anim(shield, [{ transform: 'scale(0.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1100, EASE_POP);
    anim(statusLine, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 1000, 1400, EASE_LINEAR);
    statuses.forEach((s, i) =>
      anim(s, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1350 + i * 200, EASE_POP)
    );
    clearInlineAfter(2620, () => {
      ready = true;
    });
  });

  let pinned: number | null = null;
  card.querySelectorAll<HTMLElement>('[data-nw-row-btn]').forEach((btn) => {
    const idx = parseInt(btn.getAttribute('data-nw-row-btn') || '0', 10);
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && ready) moveRow(idx);
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && ready) moveRow(pinned ?? 0);
      });
    }
    btn.addEventListener('focus', () => {
      if (ready) moveRow(idx);
    });
    btn.addEventListener('blur', () => {
      if (ready) moveRow(pinned ?? 0);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!ready) return;
      pinned = pinned === idx ? null : idx;
      moveRow(pinned ?? 0);
    });
  });
}

/* ======================== 4.3 GUARDRAILS ======================== */
function initGuardrailsCard(card: HTMLElement) {
  const mainClip = card.querySelector('[data-nw-el="main-clip"]');
  const mainDots = card.querySelector<SVGGElement>('[data-nw-el="main-dots"]');
  const mainCheck = card.querySelector('[data-nw-el="main-check"]');
  const shield = card.querySelector('[data-nw-el="shield"]');
  const shieldRing = card.querySelector('[data-nw-el="shield-ring"]');
  const icons = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="icon-${i}"]`));
  const lines = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="line-${i}"]`));
  const lineMain = card.querySelector('[data-nw-el="line-main"]');
  const probe = card.querySelector<SVGCircleElement>('[data-nw-el="probe"]');

  const probes = [
    { x0: 92, y0: 150, x1: 214, y1: 204 },
    { x0: 448, y0: 150, x1: 326, y1: 204 },
    { x0: 92, y0: 300, x1: 214, y1: 248 },
    { x0: 448, y0: 300, x1: 326, y1: 248 },
  ];

  let ready = REDUCED;
  let probing = false;

  if (!REDUCED) {
    mainClip?.setAttribute('width', '0');
    hideForEntrance(shield, { transform: 'scale(0.5)', opacity: '0' });
    icons.forEach((ic) => hideForEntrance(ic, { transform: 'scale(0.7)', opacity: '0' }));
    lines.forEach((l) => hideForEntrance(l, { strokeDashoffset: '1' }));
    hideForEntrance(lineMain, { strokeDashoffset: '1' });
    hideForEntrance(mainCheck, { transform: 'scale(0)', opacity: '0' });
  }

  // Continuous repeating main-branch dots (never paused by hover!)
  const startMainDotsLoop = () => {
    if (REDUCED || !mainDots) return;
    let running = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;
    const tick = (ts: number) => {
      if (!running || isMobile()) {
        rafId = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      elapsed += Math.min(80, ts - lastTs);
      lastTs = ts;
      const dx = ((elapsed % 3200) / 3200) * 70;
      mainDots.setAttribute('transform', `translate(${dx.toFixed(1)}, 0)`);
      rafId = requestAnimationFrame(tick);
    };
    registerLoop(card, (run) => {
      running = run;
      if (run && !isMobile()) {
        lastTs = 0;
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });
  };

  onEnterOnce(card, 0.4, () => {
    tweenAttr(mainClip, 'width', 0, 540, 700, 0, 'alir');
    anim(shield, [{ transform: 'scale(0.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 500, 300, EASE_POP);
    icons.forEach((ic, i) =>
      anim(ic, [{ transform: 'scale(0.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, 500 + i * 80, EASE_POP)
    );
    lines.forEach((l) => anim(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 600, 700, EASE_ALIR));
    anim(lineMain, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 600, 700, EASE_ALIR);
    anim(mainCheck, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1300, EASE_POP);
    clearInlineAfter(1760, () => {
      ready = true;
      startMainDotsLoop();
    });
  });

  const fireProbe = (idx: number) => {
    if (!ready || probing || REDUCED || !probe) return;
    const p = probes[idx];
    if (!p) return;
    probing = true;
    probe.setAttribute('cx', String(p.x0));
    probe.setAttribute('cy', String(p.y0));
    const dx = p.x1 - p.x0;
    const dy = p.y1 - p.y0;
    probe.animate(
      [
        { opacity: 1, transform: 'translate(0px, 0px)' },
        { opacity: 1, transform: `translate(${dx}px, ${dy}px)`, offset: 0.55 },
        { opacity: 0, transform: `translate(${(dx * 0.72).toFixed(1)}px, ${(dy * 0.72).toFixed(1)}px)` },
      ],
      { duration: 900, easing: EASE_ALIR, fill: 'none' }
    );
    setTimeout(() => {
      if (shieldRing) {
        shieldRing.animate(
          [
            { transform: 'scale(1)', fillOpacity: 0.12 },
            { transform: 'scale(1.25)', fillOpacity: 0.34, offset: 0.45 },
            { transform: 'scale(1)', fillOpacity: 0.12 },
          ],
          { duration: 400, easing: EASE_POP, fill: 'none' }
        );
      }
    }, 460);
    setTimeout(() => {
      probing = false;
    }, 930);
  };

  card.querySelectorAll<HTMLElement>('[data-nw-icon-btn]').forEach((btn) => {
    const idx = parseInt(btn.getAttribute('data-nw-icon-btn') || '0', 10);
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') fireProbe(idx);
      });
    }
    btn.addEventListener('focus', () => fireProbe(idx));
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      fireProbe(idx);
    });
  });
}

/* ======================== 4.4 BUDGET & DORA ======================== */
function initBudgetCard(card: HTMLElement) {
  const grays = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="gray-${i}"]`));
  const blueWrap = card.querySelector<SVGGElement>('[data-nw-el="blue-bar-wrap"]');
  const tiles = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="tile-${i}"]`));
  const valEl = card.querySelector<HTMLElement>('[data-nw-el="budget-val"]');
  const lblEl = card.querySelector<HTMLElement>('[data-nw-el="budget-label"]');
  const scrub = card.querySelector<HTMLElement>('[data-nw-el="budget-scrub"]');

  let ready = REDUCED;

  const setBudgetPct = (pct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (valEl) valEl.textContent = String(clamped);
    if (scrub) scrub.setAttribute('aria-valuenow', String(clamped));
    if (lblEl) {
      if (clamped < 90) lblEl.textContent = 'Within budget';
      else if (clamped < 100) lblEl.textContent = 'Monthly budget alert';
      else lblEl.textContent = 'Hard stop';
    }
    if (blueWrap) {
      // Scale relative to 90% Figma baseline height (186px)
      const sy = Math.max(0.08, (clamped / 90) * 1.0);
      blueWrap.style.transform = `scaleY(${Math.min(1.09, sy).toFixed(3)})`;
    }
  };

  if (!REDUCED) {
    grays.forEach((g) => hideForEntrance(g, { transform: 'scaleY(0)' }));
    if (blueWrap) blueWrap.style.transform = 'scaleY(0)';
    tiles.forEach((t) => hideForEntrance(t, { opacity: '0', transform: 'translateY(14px)' }));
  }

  onEnterOnce(card, 0.4, () => {
    grays.forEach((g, i) => anim(g, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 600, i * 80, EASE_MASUK));
    setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1200);
        const eased = 1 - Math.pow(1 - p, 3);
        setBudgetPct(90 * eased);
        if (p < 1) requestAnimationFrame(tick);
        else setBudgetPct(90);
      };
      requestAnimationFrame(tick);
    }, 200);
    tiles.forEach((t, i) =>
      anim(t, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 700 + i * 80, EASE_MASUK)
    );
    clearInlineAfter(1450, () => {
      ready = true;
    });
  });

  if (scrub) {
    const scrubAt = (clientX: number) => {
      const r = scrub.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      setBudgetPct(ratio * 100);
    };
    scrub.addEventListener('pointermove', (e) => {
      if (!ready) return;
      if (e.pointerType === 'touch' && e.buttons === 0) return;
      scrubAt(e.clientX);
    });
    scrub.addEventListener('pointerdown', (e) => {
      if (!ready) return;
      scrub.setPointerCapture(e.pointerId);
      scrubAt(e.clientX);
    });
    scrub.addEventListener('pointerleave', (e) => {
      if (ready && e.pointerType !== 'touch') setBudgetPct(90);
    });
    scrub.addEventListener('keydown', (e) => {
      if (!ready) return;
      const cur = parseInt(valEl?.textContent || '90', 10);
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        setBudgetPct(cur + 5);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        setBudgetPct(cur - 5);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setBudgetPct(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setBudgetPct(100);
      }
    });
  }
}

/* ======================== 4.5 VERIFICATION ======================== */
function initVerificationCard(card: HTMLElement) {
  const ticket = card.querySelector('[data-nw-el="ticket"]');
  const ticketLbl = card.querySelector('[data-nw-el="ticket-lbl"]');
  const clip0 = card.querySelector('[data-nw-el="clip-0"]');
  const clip1 = card.querySelector('[data-nw-el="clip-1"]');
  const caps = [0, 1].map((i) => card.querySelector(`[data-nw-el="cap-${i}"]`));
  const outs = ['st-num', 'st-lbl', 'ot-num', 'ot-lbl'].map((k) => card.querySelector(`[data-nw-el="${k}"]`));
  const bigNum = card.querySelector('[data-nw-el="verify-main"] [data-nw-count]');

  let ready = REDUCED;
  if (!REDUCED) {
    hideForEntrance(ticket, { transform: 'translateX(-200px)', opacity: '0' });
    hideForEntrance(ticketLbl, { transform: 'translateX(-200px)', opacity: '0' });
    clip0?.setAttribute('width', '0');
    clip1?.setAttribute('width', '0');
    caps.forEach((c) => hideForEntrance(c, { transform: 'scaleY(0)' }));
    outs.forEach((o) => hideForEntrance(o, { opacity: '0', transform: 'translateY(14px)' }));
  }

  onEnterOnce(card, 0.4, () => {
    anim(ticket, [{ transform: 'translateX(-200px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
    anim(ticketLbl, [{ transform: 'translateX(-200px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
    countUp(bigNum, 79, 0, 1200, 400);
    tweenAttr(clip0, 'width', 0, 190, 900, 500, 'alir');
    tweenAttr(clip1, 'width', 0, 190, 900, 500, 'alir');
    caps.forEach((c, i) => anim(c, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 300, 1100 + i * 100, EASE_MASUK));
    outs.forEach((o) => {
      anim(o, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 1100, EASE_MASUK);
      const cnt = o?.querySelector('[data-nw-count]');
      if (cnt) countUp(cnt, parseFloat(cnt.getAttribute('data-nw-count') || '0'), 0, 600, 1100);
    });
    clearInlineAfter(1750, () => {
      ready = true;
    });
  });

  wireGroupHighlight(card, ['staging', 'other'], () => ready);
}

/* ======================== 5.1 REPO SYNC ======================== */
function initRepoSyncCard(card: HTMLElement) {
  const hl = card.querySelector<SVGGElement>('[data-nw-el="highlight"]');
  const nodes = [0, 1, 2].map((i) => card.querySelector<SVGGElement>(`[data-nw-el="node-${i}"]`));
  const links = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="link-${i}"]`));
  const offsets = [0, 62, 110];

  let ready = REDUCED;
  const selectFile = (idx: number | null) => {
    const targetIdx = idx ?? 0;
    if (hl) hl.style.transform = `translateY(${offsets[targetIdx]}px)`;
    nodes.forEach((n, i) => {
      if (!n) return;
      n.style.transform = idx !== null && i === idx ? 'scale(1.12)' : 'scale(1)';
    });
  };

  if (!REDUCED) {
    hideForEntrance(hl, { opacity: '0' });
    if (hl) hl.style.transform = 'translateY(110px)';
    nodes.forEach((n) => hideForEntrance(n, { transform: 'scale(0)', opacity: '0' }));
    links.forEach((l) => hideForEntrance(l, { strokeDashoffset: '1' }));
  }

  onEnterOnce(
    card,
    0.4,
    () => {
      anim(hl, [{ opacity: 0 }, { opacity: 1 }], 200, 0, EASE_MASUK);
      anim(nodes[2], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, 200, EASE_POP);
      setTimeout(() => {
        if (hl) hl.style.transform = 'translateY(62px)';
      }, 550);
      anim(nodes[1], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, 750, EASE_POP);
      setTimeout(() => {
        if (hl) hl.style.transform = 'translateY(0px)';
      }, 1100);
      anim(nodes[0], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1300, EASE_POP);
      links.forEach((l) => anim(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 450, 1350, EASE_ALIR));
      clearInlineAfter(1850, () => {
        ready = true;
      });
    },
    getRowStagger(card)
  );

  let pinned: number | null = null;
  card.querySelectorAll<HTMLElement>('[data-nw-file-btn]').forEach((btn) => {
    const idx = parseInt(btn.getAttribute('data-nw-file-btn') || '0', 10);
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && ready) selectFile(idx);
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && ready) selectFile(pinned);
      });
    }
    btn.addEventListener('focus', () => {
      if (ready) selectFile(idx);
    });
    btn.addEventListener('blur', () => {
      if (ready) selectFile(pinned);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!ready) return;
      pinned = pinned === idx ? null : idx;
      selectFile(pinned);
    });
  });
}

/* ======================== 5.2 SANDBOX BRANCH ======================== */
function initSandboxCard(card: HTMLElement) {
  const mainClip = card.querySelector('[data-nw-el="main-clip"]');
  const dots = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="dot-${i}"]`));
  const branchOut = card.querySelector('[data-nw-el="branch-out"]');
  const branchBack = card.querySelector('[data-nw-el="branch-back"]');
  const container = card.querySelector('[data-nw-el="container"]');
  const dashed = card.querySelector('[data-nw-el="dashed"]');
  const check = card.querySelector('[data-nw-el="check"]');
  const probe = card.querySelector<SVGCircleElement>('[data-nw-el="probe"]');

  let ready = REDUCED;
  let runningProbe = false;

  if (!REDUCED) {
    mainClip?.setAttribute('width', '0');
    dots.forEach((d) => hideForEntrance(d, { transform: 'scale(0)', opacity: '0' }));
    hideForEntrance(branchOut, { strokeDashoffset: '1' });
    hideForEntrance(branchBack, { strokeDashoffset: '1' });
    hideForEntrance(container, { transform: 'scale(0.6)', opacity: '0' });
    hideForEntrance(dashed, { opacity: '0' });
    hideForEntrance(check, { transform: 'scale(0)', opacity: '0' });
  }

  const runProbe = () => {
    if (!ready || runningProbe || REDUCED || !probe || !container) return;
    runningProbe = true;
    const outSampler = makePathSampler('M118 194C200 194 170 334 250 334');
    const backSampler = makePathSampler('M350 334C432 334 402 194 484 194');
    const start = performance.now();

    const step = (now: number) => {
      const t = now - start;
      if (t < 500) {
        const pt = outSampler(t / 500);
        probe.setAttribute('cx', pt.x.toFixed(1));
        probe.setAttribute('cy', pt.y.toFixed(1));
        probe.style.opacity = '1';
      } else if (t < 900) {
        probe.style.opacity = '0';
      } else if (t < 1400) {
        const pt = backSampler((t - 900) / 500);
        probe.setAttribute('cx', pt.x.toFixed(1));
        probe.setAttribute('cy', pt.y.toFixed(1));
        probe.style.opacity = '1';
      } else {
        probe.style.opacity = '0';
        anim(check, [{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], 280, 0, EASE_POP, 'none');
        runningProbe = false;
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    setTimeout(() => {
      anim(
        container,
        [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(-3deg)' },
          { transform: 'rotate(3deg)' },
          { transform: 'rotate(0deg)' },
        ],
        400,
        0,
        EASE_MASUK,
        'none'
      );
    }, 500);
  };

  onEnterOnce(
    card,
    0.4,
    () => {
      tweenAttr(mainClip, 'width', 0, 602, 700, 0, 'alir');
      dots.forEach((d, i) =>
        anim(d, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 300 + i * 120, EASE_POP)
      );
      anim(branchOut, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 450, 600, EASE_ALIR);
      anim(container, [{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 950, EASE_POP);
      anim(dashed, [{ opacity: 0 }, { opacity: 1 }], 400, 1050, EASE_MASUK);
      anim(branchBack, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 450, 1300, EASE_ALIR);
      anim(check, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1700, EASE_POP);
      clearInlineAfter(2180, () => {
        ready = true;
      });
    },
    getRowStagger(card)
  );

  if (FINE_HOVER) card.addEventListener('pointerenter', runProbe);
  card.addEventListener('click', runProbe);
  card.addEventListener('focus', runProbe);
}

/* ======================== 5.3 4 CI GATES (PRIORITY) ======================== */
function initCiGatesCard(card: HTMLElement) {
  const ribbonClip = card.querySelector('[data-nw-el="ribbon-clip"]');
  const gates = [0, 1, 2, 3].map((i) => card.querySelector<SVGGElement>(`[data-nw-el="gate-${i}"]`));
  const checks = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="check-${i}"]`));

  let ready = REDUCED;
  if (!REDUCED) {
    ribbonClip?.setAttribute('width', '0');
    gates.forEach((g) => hideForEntrance(g, { opacity: '0', transform: 'translateY(14px)' }));
    checks.forEach((c) => hideForEntrance(c, { transform: 'scale(0)', opacity: '0' }));
  }

  onEnterOnce(
    card,
    0.4,
    () => {
      // Gates rise first
      gates.forEach((g, i) =>
        anim(g, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 80, EASE_MASUK)
      );
      // Critical sequence: ribbon STOPS at each gate, checkmark POPS, then advances!
      tweenAttr(ribbonClip, 'width', 0, 80, 220, 500, 'masuk');
      anim(checks[0], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 680, EASE_POP);

      tweenAttr(ribbonClip, 'width', 80, 198, 220, 900, 'masuk');
      anim(checks[1], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1080, EASE_POP);

      tweenAttr(ribbonClip, 'width', 198, 316, 220, 1300, 'masuk');
      anim(checks[2], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1480, EASE_POP);

      tweenAttr(ribbonClip, 'width', 316, 434, 220, 1700, 'masuk');
      anim(checks[3], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1880, EASE_POP);

      tweenAttr(ribbonClip, 'width', 434, 602, 400, 2100, 'alir');

      clearInlineAfter(2550, () => {
        ready = true;
      });
    },
    getRowStagger(card)
  );

  let lifted: number | null = null;
  const applyLift = (idx: number | null) => {
    gates.forEach((g, i) => {
      if (!g) return;
      g.style.transform = idx === i ? 'translateY(-12px)' : 'translateY(0px)';
    });
  };
  card.querySelectorAll<HTMLElement>('[data-nw-gate-btn]').forEach((btn) => {
    const idx = parseInt(btn.getAttribute('data-nw-gate-btn') || '0', 10);
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && ready) applyLift(idx);
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && ready) applyLift(lifted);
      });
    }
    btn.addEventListener('focus', () => {
      if (ready) applyLift(idx);
    });
    btn.addEventListener('blur', () => {
      if (ready) applyLift(lifted);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!ready) return;
      lifted = lifted === idx ? null : idx;
      applyLift(lifted);
    });
  });
}

/* ======================== 5.4 MULTI-MODEL PR ======================== */
function initMultiModelCard(card: HTMLElement) {
  const lbls = Array.from(card.querySelectorAll('button.nw-lbl-btn[data-nw-group-btn]'));
  const caps = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="cap-${i}"]`));
  const clips = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="clip-${i}"]`));
  const shield = card.querySelector('[data-nw-el="shield"]');
  const linkPr = card.querySelector('[data-nw-el="link-pr"]');
  const checks = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="check-${i}"]`));

  let ready = REDUCED;
  if (!REDUCED) {
    lbls.forEach((l) => hideForEntrance(l, { opacity: '0', transform: 'translateY(14px)' }));
    caps.forEach((c) => hideForEntrance(c, { transform: 'scaleY(0)' }));
    clips.forEach((c) => c?.setAttribute('width', '0'));
    hideForEntrance(shield, { transform: 'scale(0)', opacity: '0' });
    hideForEntrance(linkPr, { strokeDashoffset: '1' });
    checks.forEach((c) => hideForEntrance(c, { transform: 'scale(0)', opacity: '0' }));
  }

  onEnterOnce(
    card,
    0.4,
    () => {
      lbls.forEach((l, i) =>
        anim(l, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 100, EASE_MASUK)
      );
      caps.forEach((c, i) => anim(c, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 300, 150 + i * 100, EASE_MASUK));
      clips.forEach((c) => tweenAttr(c, 'width', 0, 108, 700, 400, 'alir'));
      anim(shield, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 950, EASE_POP);
      anim(linkPr, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 250, 1200, EASE_ALIR);
      checks.forEach((c, i) =>
        anim(c, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1350 + i * 200, EASE_POP)
      );
      clearInlineAfter(2250, () => {
        ready = true;
      });
    },
    getRowStagger(card)
  );

  // Only model lanes dim; PR panel remains unchanged!
  wireGroupHighlight(card, ['0', '1', '2'], () => ready);
}

/* ======================== 6. FAQ SINGLE-OPEN + STAGGER ======================== */
function initFaq() {
  const root = document.querySelector<HTMLElement>('[data-nw-faq]');
  if (!root) return;
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-nw-faq-item]'));

  if (!REDUCED) {
    items.forEach((it) => hideForEntrance(it, { opacity: '0', transform: 'translateY(14px)' }));
    onEnterOnce(root, 0.4, () => {
      items.forEach((it, i) =>
        anim(
          it,
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          500,
          i * 60,
          EASE_MASUK
        )
      );
    });
  }

  items.forEach((item) => {
    const btn = item.querySelector<HTMLButtonElement>('.v3-faq-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      // Close all others per spec
      items.forEach((other) => {
        const otherBtn = other.querySelector<HTMLButtonElement>('.v3-faq-trigger');
        other.classList.remove('is-open');
        otherBtn?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ======================== 7. CTA STAGGER & 8. WATERMARK ======================== */
function initCtaAndWatermark() {
  const cta = document.querySelector<HTMLElement>('[data-nw-cta]');
  if (cta && !REDUCED) {
    const items = Array.from(cta.querySelectorAll<HTMLElement>('[data-nw-cta-item]'));
    items.forEach((el) => hideForEntrance(el, { opacity: '0', transform: 'translateY(14px)' }));
    onEnterOnce(cta, 0.4, () => {
      items.forEach((el, i) =>
        anim(
          el,
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          500,
          i * 100,
          EASE_MASUK
        )
      );
    });
  }

  const wm = document.querySelector<SVGElement>('[data-nw-wm]');
  const wmWrap = wm?.closest('.v3-footer-watermark') || wm;
  if (wm && wmWrap && !REDUCED) {
    hideForEntrance(wm, { clipPath: 'inset(0 100% 0 0)' });
    onEnterOnce(wmWrap, 0.3, () => {
      const a = anim(
        wm,
        [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
        1600,
        0,
        EASE_ALIR
      );
      if (a) {
        a.finished.then(
          () => {
            wm.style.clipPath = 'inset(0 0% 0 0)';
          },
          () => {}
        );
      }
    });
  }
}

/* ======================== HALFTONE SCROLL PARALLAX (±24px) ======================== */
function initHalftoneParallax() {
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
      const parent = bg.parentElement;
      if (!parent) continue;
      const r = parent.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;
      const progress = (r.top + r.height * 0.5 - vh * 0.5) / (vh * 0.5 + r.height * 0.5);
      const y = Math.max(-24, Math.min(24, progress * 24));
      bg.style.setProperty('--nw-px-y', `${y.toFixed(1)}px`);
    }
  };

  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/* ======================== BOOT ======================== */
function boot() {
  initHero();
  initSectionHeads();

  const cardMap: Record<string, (el: HTMLElement) => void> = {
    testing: initTestingCard,
    human: initHumanCard,
    multi: initMultiAgentCard,
    audit: initAuditCard,
    flow: initAgentExecFlow,
    trace: initAgentTraceCard,
    planmap: initPlanMapCard,
    guardrails: initGuardrailsCard,
    budget: initBudgetCard,
    verify: initVerificationCard,
    reposync: initRepoSyncCard,
    sandbox: initSandboxCard,
    cigates: initCiGatesCard,
    multimodel: initMultiModelCard,
  };

  document.querySelectorAll<HTMLElement>('[data-nw-card]').forEach((card) => {
    const key = card.getAttribute('data-nw-card');
    if (key && cardMap[key]) cardMap[key](card);
  });

  initFaq();
  initCtaAndWatermark();
  initHalftoneParallax();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
