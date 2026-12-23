/**
 * NawaWork How It Works Motion Controller (Figma 6228:7148 specification)
 * Reuses shared easings, IntersectionObserver rules, CTA, watermark, and parallax.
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
): Animation | null {
  if (!el || REDUCED) return null;
  return el.animate(keyframes, { duration, delay, easing, fill });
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
      el.setAttribute(attr, (from + (to - from) * fn(p)).toFixed(2));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, delay);
}

function countUp(
  el: Element | null | undefined,
  target: number,
  decimals: number,
  prefix: string,
  duration: number,
  delay = 0
) {
  if (!el) return;
  const fmt = (v: number) => prefix + (decimals > 0 ? v.toFixed(decimals) : String(Math.round(v)));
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

function hide(el: Element | null | undefined, styles: Partial<CSSStyleDeclaration>) {
  if (!el || REDUCED) return;
  Object.assign((el as HTMLElement).style, styles);
}

function onEnterOnce(el: Element, threshold: number, cb: () => void, staggerMs = 0) {
  if (REDUCED) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(el);
        if (staggerMs > 0) setTimeout(cb, staggerMs);
        else cb();
      }
    },
    { threshold }
  );
  io.observe(el);
}

function makeSampler(d: string) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const len = p.getTotalLength();
  return (t: number) => {
    const pt = p.getPointAtLength(Math.max(0, Math.min(1, t)) * len);
    return { x: pt.x, y: pt.y };
  };
}

/* ======================== 1. HERO COPY & HALFTONE ======================== */
function initHeroCopy() {
  if (REDUCED) return;
  document.querySelectorAll('[data-nw-hiw-hero]').forEach((el, i) => {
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
  const bg = document.querySelector('[data-nw-hiw-hero-bg]');
  anim(bg, [{ opacity: 0 }, { opacity: 1 }], 800, 0, EASE_MASUK);
}

/* ======================== 1B. FOUR-STEP ISOMETRIC BOARD (6235:7321) ======================== */
function initBoardCard(card: HTMLElement) {
  const slab = card.querySelector('[data-nw-el="slab"]');
  const blocks = [0, 1, 2, 3].map((i) => card.querySelector<SVGGElement>(`[data-nw-block="${i}"]`));
  const segs = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="seg-${i}"]`));
  const conns = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="conn-${i}"]`));
  const cdots = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="cdot-${i}"]`));
  const connGroups = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-conn-group="${i}"]`));
  const labels = [0, 1, 2, 3].map((i) => card.querySelector<HTMLElement>(`[data-nw-board-btn="${i}"]`));
  const check1 = card.querySelector('[data-nw-el="check-1"]');
  const check3 = card.querySelector('[data-nw-el="check-3"]');
  const boardDot = card.querySelector<SVGCircleElement>('[data-nw-el="board-dot"]');

  let ready = REDUCED;

  if (!REDUCED) {
    hide(slab, { opacity: '0', transform: 'translateY(40px)' });
    blocks.forEach((b) => hide(b, { opacity: '0', transform: 'translateY(-60px)' }));
    segs.forEach((s) => hide(s, { strokeDashoffset: '1' }));
    conns.forEach((c) => hide(c, { strokeDashoffset: '1' }));
    cdots.forEach((d) => hide(d, { transform: 'scale(0)', opacity: '0' }));
    labels.forEach((l) => hide(l, { opacity: '0', transform: 'translateY(14px)' }));
    hide(check1, { transform: 'scale(0)', opacity: '0' });
    hide(check3, { transform: 'scale(0)', opacity: '0' });
  }

  // Exact repeating white dot: travels block 1->2 (pause 600ms + check pulse), 2->3->4 (pause 600ms + check pulse), 2s rest
  const startBoardLoop = () => {
    if (REDUCED || !boardDot) return;
    const s0 = makeSampler('M402 264L612 172');
    const s1 = makeSampler('M612 172L729.6 223.5L494.4 326.5L612 378');
    const s2 = makeSampler('M612 378L822 286');

    const T1 = 1000;
    const P1 = 600;
    const T2 = 1800;
    const T3 = 1000;
    const P2 = 600;
    const REST = 2000;
    const TOTAL = T1 + P1 + T2 + T3 + P2 + REST;

    let running = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;
    let pulsed1 = -1;
    let pulsed3 = -1;

    const tick = (ts: number) => {
      if (!running || isMobile()) {
        boardDot.style.opacity = '0';
        rafId = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      elapsed += Math.min(80, ts - lastTs);
      lastTs = ts;
      const cycle = Math.floor(elapsed / TOTAL);
      const t = elapsed % TOTAL;

      let pt: { x: number; y: number } | null = null;
      let op = 1;

      if (t < T1) {
        pt = s0(t / T1);
        op = t < 80 ? t / 80 : 1;
      } else if (t < T1 + P1) {
        pt = s0(1);
        if (pulsed1 !== cycle && check1) {
          pulsed1 = cycle;
          anim(check1, [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 450, 0, EASE_POP, 'none');
        }
      } else if (t < T1 + P1 + T2) {
        pt = s1((t - T1 - P1) / T2);
      } else if (t < T1 + P1 + T2 + T3) {
        pt = s2((t - T1 - P1 - T2) / T3);
      } else if (t < T1 + P1 + T2 + T3 + P2) {
        pt = s2(1);
        const local = t - (T1 + P1 + T2 + T3);
        op = local > P2 - 120 ? (P2 - local) / 120 : 1;
        if (pulsed3 !== cycle && check3) {
          pulsed3 = cycle;
          anim(check3, [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 450, 0, EASE_POP, 'none');
        }
      } else {
        op = 0;
      }

      if (pt) {
        boardDot.setAttribute('cx', pt.x.toFixed(1));
        boardDot.setAttribute('cy', pt.y.toFixed(1));
      }
      boardDot.style.opacity = op.toFixed(2);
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
        boardDot.style.opacity = '0';
      }
    });
  };

  onEnterOnce(card, 0.3, () => {
    anim(slab, [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'translateY(0)' }], 600, 0, EASE_MASUK);

    // Block 1 (doc, blue)
    anim(blocks[0], [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 400, EASE_MASUK);
    anim(conns[0], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 400, 700, EASE_ALIR);
    anim(cdots[0], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 300, 950, EASE_POP);
    anim(labels[0], [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 820, EASE_MASUK);

    // Path 1 -> 2
    anim(segs[0], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 350, 900, EASE_ALIR);

    // Block 2 (person, gray) + CHECK (waits before seg 2!)
    anim(blocks[1], [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 1150, EASE_MASUK);
    anim(conns[1], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 400, 1400, EASE_ALIR);
    anim(cdots[1], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 300, 1620, EASE_POP);
    anim(labels[1], [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 1500, EASE_MASUK);
    anim(check1, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1600, EASE_POP);

    // Path 2 -> 3 (starts AFTER check-1 pops!)
    anim(segs[1], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 500, 1900, EASE_ALIR);

    // Block 3 (code, blue)
    anim(blocks[2], [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 2250, EASE_MASUK);
    anim(conns[2], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 400, 2500, EASE_ALIR);
    anim(cdots[2], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 300, 2720, EASE_POP);
    anim(labels[2], [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 2600, EASE_MASUK);

    // Path 3 -> 4
    anim(segs[2], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 350, 2600, EASE_ALIR);

    // Block 4 (rocket, gray) + CHECK
    anim(blocks[3], [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 2850, EASE_MASUK);
    anim(conns[3], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 400, 3100, EASE_ALIR);
    anim(cdots[3], [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 300, 3320, EASE_POP);
    anim(labels[3], [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 3200, EASE_MASUK);
    anim(check3, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 3300, EASE_POP);

    // Clear transform fill-lock cleanly before hover lifts take over
    setTimeout(() => {
      blocks.forEach((b) => {
        if (b) {
          b.getAnimations().forEach((a) => a.cancel());
          b.style.opacity = '1';
          b.style.transform = '';
        }
      });
      ready = true;
      startBoardLoop();
    }, 3780);
  });

  // Hover/focus/tap: lifted -10px, connector line turns blue, other 3 dim to 0.4!
  let active: number | null = null;
  const apply = (idx: number | null) => {
    active = idx;
    blocks.forEach((b, i) => {
      b?.classList.toggle('is-lifted', idx === i);
      b?.classList.toggle('is-dim-40', idx !== null && idx !== i);
    });
    labels.forEach((l, i) => {
      l?.classList.toggle('is-dim-40', idx !== null && idx !== i);
    });
    connGroups.forEach((g, i) => {
      g?.classList.toggle('is-conn-active', idx === i);
      g?.classList.toggle('is-dim-40', idx !== null && idx !== i);
    });
  };

  card.querySelectorAll<HTMLElement>('[data-nw-board-btn], [data-nw-board-hit]').forEach((el) => {
    const raw = el.getAttribute('data-nw-board-btn') ?? el.getAttribute('data-nw-board-hit');
    const idx = parseInt(raw || '0', 10);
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
      if (ready && active === idx) apply(null);
    });
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (ready) apply(active === idx ? null : idx);
    });
  });

  document.addEventListener('click', (e) => {
    if (active !== null && !card.contains(e.target as Node)) apply(null);
  });
}

/* ======================== SECTION HEADERS ======================== */
function initHeads() {
  document.querySelectorAll('[data-nw-hiw-head]').forEach((h) => {
    if (REDUCED) return;
    hide(h, { opacity: '0', transform: 'translateY(14px)' });
    onEnterOnce(h, 0.4, () => {
      anim(h, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
    });
  });
}

/* ======================== 2.1 DOC SPLIT (6228:7344) ======================== */
function initDocSplit(card: HTMLElement) {
  const source = card.querySelector('[data-nw-el="source"]');
  const sourceLbl = card.querySelector('[data-nw-el="source-lbl"]');
  const clips = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="clip-${i}"]`));
  const caps = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="cap-${i}"]`));
  const outs = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="out-${i}"]`));
  const lbls = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="lbl-${i}"]`));
  const dots = Array.from(card.querySelectorAll<SVGCircleElement>('[data-nw-dot]')).map((el) => ({
    el,
    sample: makeSampler(el.getAttribute('data-nw-path') || ''),
  }));

  let ready = REDUCED;
  if (!REDUCED) {
    hide(source, { transform: 'translateX(-220px)', opacity: '0' });
    hide(sourceLbl, { transform: 'translateX(-220px)', opacity: '0' });
    clips.forEach((c) => c?.setAttribute('width', '0'));
    caps.forEach((c) => hide(c, { transform: 'scaleY(0)' }));
    outs.forEach((o) => hide(o, { opacity: '0', transform: 'translateY(14px)' }));
    lbls.forEach((l) => hide(l, { opacity: '0', transform: 'translateY(14px)' }));
  }

  const startLoop = () => {
    if (REDUCED || !dots.length) return;
    const TRAVEL = 1500;
    const STAGGER = 350;
    const PAUSE = 1400;
    const TOTAL = TRAVEL + 2 * STAGGER + PAUSE;
    let running = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!running || isMobile()) {
        dots.forEach((d) => (d.el.style.opacity = '0'));
        rafId = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      elapsed += Math.min(80, ts - lastTs);
      lastTs = ts;
      const mod = elapsed % TOTAL;
      dots.forEach((d, i) => {
        const local = mod - i * STAGGER;
        if (local < 0 || local > TRAVEL) {
          d.el.style.opacity = '0';
          return;
        }
        const p = local / TRAVEL;
        const pt = d.sample(p);
        d.el.setAttribute('cx', pt.x.toFixed(1));
        d.el.setAttribute('cy', pt.y.toFixed(1));
        const fade = p < 0.08 ? p / 0.08 : p > 0.92 ? (1 - p) / 0.08 : 1;
        d.el.style.opacity = fade.toFixed(2);
      });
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
        dots.forEach((d) => (d.el.style.opacity = '0'));
      }
    });
  };

  onEnterOnce(card, 0.4, () => {
    anim(source, [{ transform: 'translateX(-220px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
    anim(sourceLbl, [{ transform: 'translateX(-220px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, 0, EASE_MASUK);
    clips.forEach((c) => tweenAttr(c, 'width', 0, 328, 900, 500, 'alir'));
    caps.forEach((c, i) => anim(c, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 300, 1100 + i * 100, EASE_MASUK));
    outs.forEach((o, i) => {
      anim(o, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 1150 + i * 100, EASE_MASUK);
      const cnt = o?.querySelector('[data-nw-count]');
      if (cnt) countUp(cnt, parseFloat(cnt.getAttribute('data-nw-count') || '0'), 0, '', 1000, 1150 + i * 100);
    });
    lbls.forEach((l, i) =>
      anim(l, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 1150 + i * 100, EASE_MASUK)
    );
    setTimeout(() => {
      ready = true;
      startLoop();
    }, 2380);
  });

  // Hover/focus/tap highlights 1 ribbon & result, dims 2 others
  let active: string | null = null;
  const apply = (k: string | null) => {
    active = k;
    card.querySelectorAll('[data-nw-group]').forEach((el) => {
      el.classList.toggle('is-dimmed', k !== null && el.getAttribute('data-nw-group') !== k);
    });
    card.querySelectorAll('[data-nw-group-btn]').forEach((el) => {
      el.classList.toggle('is-dimmed', k !== null && el.getAttribute('data-nw-group-btn') !== k);
    });
  };
  card.querySelectorAll<HTMLElement>('[data-nw-group-btn]').forEach((btn) => {
    const k = btn.getAttribute('data-nw-group-btn');
    if (!k) return;
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && ready) apply(k);
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && ready) apply(null);
      });
    }
    btn.addEventListener('focus', () => {
      if (ready && btn.matches(':focus-visible')) apply(k);
    });
    btn.addEventListener('blur', () => {
      if (ready && active === k) apply(null);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (ready) apply(active === k ? null : k);
    });
  });
  document.addEventListener('click', (e) => {
    if (active !== null && !card.contains(e.target as Node)) apply(null);
  });
}

/* ======================== 2.2 TOOLS (6228:7367) ======================== */
function initTools(card: HTMLElement) {
  const big = card.querySelector<SVGGElement>('[data-nw-el="tile-big"]');
  const ta = card.querySelector<SVGGElement>('[data-nw-el="tile-a"]');
  const tb = card.querySelector<SVGGElement>('[data-nw-el="tile-b"]');

  let ready = REDUCED;
  if (!REDUCED) {
    hide(big, { transform: 'scale(0.8)', opacity: '0' });
    hide(ta, { transform: 'scale(0.6)', opacity: '0' });
    hide(tb, { transform: 'scale(0.6)', opacity: '0' });
  }

  onEnterOnce(card, 0.4, () => {
    anim(big, [{ transform: 'scale(0.8)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 500, 0, EASE_POP);
    anim(ta, [{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 150, EASE_POP);
    anim(tb, [{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 270, EASE_POP);
    setTimeout(() => {
      [big, ta, tb].forEach((el) => {
        if (!el) return;
        el.getAnimations().forEach((a) => a.cancel());
        el.style.opacity = '1';
        el.style.transform = 'translate(0px, 0px)';
      });
      ready = true;
    }, 760);
  });

  if (FINE_HOVER) {
    card.addEventListener('pointermove', (e) => {
      if (!ready || isMobile() || e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      if (big) big.style.transform = `translate(${(nx * 12).toFixed(1)}px, ${(ny * 12).toFixed(1)}px)`;
      if (ta) ta.style.transform = `translate(${(nx * 24).toFixed(1)}px, ${(ny * 24).toFixed(1)}px)`;
      if (tb) tb.style.transform = `translate(${(nx * -24).toFixed(1)}px, ${(ny * -24).toFixed(1)}px)`;
    });
    card.addEventListener('pointerleave', () => {
      if (!ready) return;
      [big, ta, tb].forEach((el) => el && (el.style.transform = 'translate(0px, 0px)'));
    });
  }
}

/* ======================== 2.3 PLAN (6228:7382) ======================== */
function initPlan(card: HTMLElement) {
  const clock = card.querySelector('[data-nw-el="clock"]');
  const hand = card.querySelector('[data-nw-el="hand"]');
  const bubble = card.querySelector('[data-nw-el="bubble"]');
  const bubbleText = card.querySelector('[data-nw-el="bubble-text"]');
  const numEl = card.querySelector('[data-nw-el="plan-num"]');

  let ready = REDUCED;
  let replaying = false;

  if (!REDUCED) {
    hide(clock, { transform: 'scale(0)', opacity: '0' });
    hide(bubble, { transform: 'scale(0)', opacity: '0' });
    hide(bubbleText, { transform: 'scale(0)', opacity: '0' });
  }

  const replay = () => {
    if (!ready || replaying || REDUCED) return;
    replaying = true;
    anim(hand, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 900, 0, EASE_ALIR, 'none');
    countUp(numEl, 29, 0, '', 900, 0);
    setTimeout(() => {
      replaying = false;
    }, 930);
  };

  onEnterOnce(card, 0.4, () => {
    anim(clock, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 0, EASE_POP);
    anim(hand, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 900, 300, EASE_ALIR, 'none');
    anim(bubble, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, 900, EASE_POP);
    anim(bubbleText, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, 900, EASE_POP);
    countUp(numEl, 29, 0, '', 800, 900);
    setTimeout(() => {
      ready = true;
    }, 1750);
  }, 120);

  if (FINE_HOVER) card.addEventListener('pointerenter', replay);
  card.addEventListener('click', replay);
  card.addEventListener('focus', () => card.matches(':focus-visible') && replay());
}

/* ======================== 2.4 DECISIONS (6228:7392) ======================== */
function initDecisions(card: HTMLElement) {
  const docs = [0, 1, 2, 3].map((i) => card.querySelector(`[data-nw-el="doc-${i}"]`));
  const conns = [0, 1, 2, 3].map((i) => card.querySelector<SVGPathElement>(`[data-nw-el="conn-${i}"]`));
  const person = card.querySelector('[data-nw-el="person"]');
  const outer = card.querySelector('[data-nw-el="outer-ring"]');
  const dot = card.querySelector<SVGCircleElement>('[data-nw-el="dec-dot"]');

  const paths = [
    'M112 262H158C186 262 194 288 210 304',
    'M112 388H158C186 388 194 362 210 346',
    'M348 262H302C274 262 266 288 250 304',
    'M348 388H302C274 388 266 362 250 346',
  ].map(makeSampler);

  let ready = REDUCED;
  let active: number | null = null;

  if (!REDUCED) {
    docs.forEach((d, i) => hide(d, { transform: `translateX(${i < 2 ? -50 : 50}px)`, opacity: '0' }));
    conns.forEach((c) => hide(c, { strokeDashoffset: '1' }));
    hide(person, { transform: 'scale(0.6)', opacity: '0' });
    hide(outer, { transform: 'scale(0.8)', opacity: '0' });
  }

  onEnterOnce(card, 0.4, () => {
    docs.forEach((d, i) => {
      const dx = i < 2 ? -50 : 50;
      anim(d, [{ transform: `translateX(${dx}px)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 600, i * 80, EASE_MASUK);
    });
    conns.forEach((c) => anim(c, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 600, 450, EASE_ALIR));
    anim(person, [{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 500, 700, EASE_POP);
    anim(outer, [{ transform: 'scale(0.8)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 600, 1000, EASE_MASUK);
    setTimeout(() => {
      ready = true;
    }, 1620);
  }, 120);

  let pulsing = false;
  const fireDot = (idx: number) => {
    if (REDUCED || !dot || pulsing) return;
    pulsing = true;
    const sample = paths[idx];
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 500);
      const pt = sample(p);
      dot.setAttribute('cx', pt.x.toFixed(1));
      dot.setAttribute('cy', pt.y.toFixed(1));
      dot.style.opacity = p > 0.9 ? ((1 - p) / 0.1).toFixed(2) : '1';
      if (p < 1) requestAnimationFrame(tick);
      else {
        dot.style.opacity = '0';
        anim(outer, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], 380, 0, EASE_POP, 'none');
        setTimeout(() => {
          pulsing = false;
        }, 180);
      }
    };
    requestAnimationFrame(tick);
  };

  const apply = (idx: number | null) => {
    active = idx;
    card.querySelectorAll('[data-nw-doc-group]').forEach((el) => {
      const match = Number(el.getAttribute('data-nw-doc-group')) === idx;
      el.classList.toggle('is-dimmed', idx !== null && !match);
    });
    conns.forEach((c, i) => {
      if (!c) return;
      c.setAttribute('stroke', idx === i ? '#4F97FF' : '#8A90A3');
      c.setAttribute('stroke-opacity', idx === i ? '1' : '0.55');
    });
    if (idx !== null) fireDot(idx);
  };

  card.querySelectorAll<HTMLElement>('[data-nw-dec-btn]').forEach((btn) => {
    const idx = parseInt(btn.getAttribute('data-nw-dec-btn') || '0', 10);
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && ready) apply(idx);
      });
      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'touch' && ready) apply(null);
      });
    }
    btn.addEventListener('focus', () => {
      if (ready && btn.matches(':focus-visible')) apply(idx);
    });
    btn.addEventListener('blur', () => {
      if (ready && active === idx) apply(null);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (ready) apply(active === idx ? null : idx);
    });
  });

  document.addEventListener('click', (e) => {
    if (active !== null && !card.contains(e.target as Node)) apply(null);
  });
}

/* ======================== 2.5 TESTS (6228:7428) ======================== */
function initTests(card: HTMLElement) {
  const scanBar = card.querySelector('[data-nw-el="scan-bar"]');
  const scanLbl = card.querySelector('[data-nw-el="scan-lbl"]');
  const lines = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="line-${i}"]`));
  const edges = [0, 1, 2].map((i) => card.querySelector(`[data-nw-el="edges-${i}"]`));
  const c0 = [0, 1, 2].map((i) => card.querySelector<SVGPathElement>(`[data-nw-el="c0-dot-${i}"]`));
  const c1 = [0, 1, 2, 3].map((i) => card.querySelector<SVGPathElement>(`[data-nw-el="c1-dot-${i}"]`));
  const c2 = [0, 1].map((i) => card.querySelector<SVGPathElement>(`[data-nw-el="c2-dot-${i}"]`));

  let ready = REDUCED;
  let replaying = false;

  const setDotGray = (el: SVGPathElement | null) => el?.setAttribute('fill', 'url(#nw-test-dot-gray)');
  const restoreDotBlue = (el: SVGPathElement | null) => {
    const orig = el?.getAttribute('data-nw-orig-fill');
    if (orig && el) el.setAttribute('fill', orig);
  };

  if (!REDUCED) {
    hide(scanBar, { transform: 'translateX(-310px)', opacity: '0' });
    hide(scanLbl, { transform: 'translateX(-310px)', opacity: '0' });
    lines.forEach((l) => hide(l, { transform: 'scaleX(0)' }));
    edges.forEach((e) => hide(e, { strokeDashoffset: '1' }));
    c0.forEach((d) => {
      setDotGray(d);
      hide(d, { transform: 'scale(0)', opacity: '0' });
    });
    c1.forEach((d) => {
      setDotGray(d);
      hide(d, { transform: 'scale(0)', opacity: '0' });
    });
    c2.forEach((d) => hide(d, { transform: 'scale(0)', opacity: '0' }));
  }

  const replaySweep = () => {
    if (!ready || replaying || REDUCED) return;
    replaying = true;
    [...c0, ...c1].forEach(setDotGray);
    c2.forEach((d) => {
      if (d) d.style.opacity = '0.25';
    });
    setTimeout(() => {
      c0.forEach(restoreDotBlue);
    }, 280);
    setTimeout(() => {
      c1.forEach(restoreDotBlue);
    }, 640);
    setTimeout(() => {
      c2.forEach((d, i) => {
        if (!d) return;
        d.style.opacity = '1';
        anim(d, [{ transform: 'scale(0.6)' }, { transform: 'scale(1)' }], 320, i * 100, EASE_POP, 'none');
      });
    }, 920);
    setTimeout(() => {
      replaying = false;
    }, 1260);
  };

  onEnterOnce(card, 0.4, () => {
    anim(scanBar, [{ transform: 'translateX(-310px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 400, 0, EASE_MASUK);
    anim(scanLbl, [{ transform: 'translateX(-310px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 400, 0, EASE_MASUK);
    lines.forEach((l, i) => anim(l, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 400, 200 + i * 60, EASE_MASUK));
    edges.forEach((e, i) => anim(e, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 500, 400 + i * 300, EASE_ALIR));
    c0.forEach((d, i) =>
      anim(d, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, 550 + i * 60, EASE_POP)
    );
    c1.forEach((d, i) =>
      anim(d, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, 730 + i * 60, EASE_POP)
    );
    setTimeout(() => {
      c0.forEach(restoreDotBlue);
    }, 1300);
    setTimeout(() => {
      c1.forEach(restoreDotBlue);
    }, 1600);
    c2.forEach((d, i) =>
      anim(d, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 450, 1700 + i * 120, EASE_POP)
    );
    setTimeout(() => {
      ready = true;
    }, 2300);
  });

  if (FINE_HOVER) card.addEventListener('pointerenter', replaySweep);
  card.addEventListener('click', replaySweep);
  card.addEventListener('focus', () => card.matches(':focus-visible') && replaySweep());
}

/* ======================== 2.6 COST (6228:7449) ======================== */
function initCost(card: HTMLElement) {
  const g0 = card.querySelector('[data-nw-el="gray-0"]');
  const g1 = card.querySelector('[data-nw-el="gray-1"]');
  const blue = card.querySelector<SVGGElement>('[data-nw-el="blue-bar"]');
  const numEl = card.querySelector('[data-nw-el="cost-num"]');

  let ready = REDUCED;
  let replaying = false;

  if (!REDUCED) {
    hide(g0, { transform: 'scaleY(0)' });
    hide(g1, { transform: 'scaleY(0)' });
    hide(blue, { transform: 'scaleY(0)' });
    if (numEl) numEl.textContent = '$0.00';
  }

  const replay = () => {
    if (!ready || replaying || REDUCED) return;
    replaying = true;
    anim(blue, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.2)', offset: 0.3 }, { transform: 'scaleY(1)' }], 900, 0, EASE_MASUK, 'none');
    countUp(numEl, 0.65, 2, '$', 900, 0);
    setTimeout(() => {
      replaying = false;
    }, 930);
  };

  onEnterOnce(card, 0.4, () => {
    anim(g0, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 600, 0, EASE_MASUK);
    anim(g1, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 600, 80, EASE_MASUK);
    anim(blue, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 1000, 200, EASE_MASUK);
    countUp(numEl, 0.65, 2, '$', 1000, 200);
    setTimeout(() => {
      if (blue) {
        blue.getAnimations().forEach((a) => a.cancel());
        blue.style.transform = 'scaleY(1)';
      }
      ready = true;
    }, 1250);
  }, 120);

  if (FINE_HOVER) card.addEventListener('pointerenter', replay);
  card.addEventListener('click', replay);
  card.addEventListener('focus', () => card.matches(':focus-visible') && replay());
}

/* ======================== 3. TWO LISTS (6228:7461) ======================== */
function initStartingPoints() {
  const sec = document.querySelector('[data-nw-hiw-starts]');
  if (!sec || REDUCED) return;
  const heads = Array.from(sec.querySelectorAll('[data-nw-starts-head]'));
  const lines = Array.from(sec.querySelectorAll('[data-nw-starts-line]'));
  const items = Array.from(sec.querySelectorAll('[data-nw-starts-content]'));

  heads.forEach((h) => hide(h, { opacity: '0', transform: 'translateY(14px)' }));
  lines.forEach((l) => hide(l, { transform: 'scaleX(0)' }));
  items.forEach((it) => hide(it, { opacity: '0', transform: 'translateY(14px)' }));

  onEnterOnce(sec, 0.4, () => {
    heads.forEach((h) =>
      anim(h, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK)
    );
    lines.forEach((l) => {
      const idx = parseInt(l.getAttribute('data-nw-starts-line') || '0', 10);
      anim(l, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 500, 200 + idx * 80, EASE_ALIR);
    });
    items.forEach((it) => {
      const idx = parseInt(it.getAttribute('data-nw-starts-content') || '0', 10);
      anim(it, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 260 + idx * 80, EASE_MASUK);
    });
  });
}

/* ======================== 4. LIMITS (6228:7506) ======================== */
function initLimits() {
  const sec = document.querySelector('[data-nw-hiw-limits]');
  if (!sec || REDUCED) return;
  const cols = Array.from(sec.querySelectorAll('[data-nw-limit-col]'));
  cols.forEach((col) => {
    hide(col.querySelector('[data-nw-limit-line]'), { transform: 'scaleX(0)' });
    col.querySelectorAll('[data-nw-limit-copy]').forEach((c) => hide(c, { opacity: '0', transform: 'translateY(14px)' }));
  });

  onEnterOnce(sec, 0.4, () => {
    cols.forEach((col, i) => {
      anim(col.querySelector('[data-nw-limit-line]'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 600, i * 100, EASE_ALIR);
      col.querySelectorAll('[data-nw-limit-copy]').forEach((c) =>
        anim(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 150 + i * 100, EASE_MASUK)
      );
    });
  });
}

/* ======================== SHARED CTA, WATERMARK & HALFTONE PARALLAX ======================== */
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
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/* ======================== BOOT ======================== */
function boot() {
  initHeroCopy();
  initHeads();

  const map: Record<string, (el: HTMLElement) => void> = {
    board: initBoardCard,
    docsplit: initDocSplit,
    tools: initTools,
    plan: initPlan,
    decisions: initDecisions,
    tests: initTests,
    cost: initCost,
  };
  document.querySelectorAll<HTMLElement>('[data-nw-hiw-card]').forEach((card) => {
    const key = card.getAttribute('data-nw-hiw-card');
    if (key && map[key]) map[key](card);
  });

  initStartingPoints();
  initLimits();
  initSharedClosingAndParallax();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
