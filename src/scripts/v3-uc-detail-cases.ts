/**
 * Bespoke entrance, loop (01/02/06 only), and interactive hover/focus/tap
 * controllers for all 12 Use Case Detail inline SVG diagrams (Figma 6256:6859).
 */

export const EASE_MASUK = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const EASE_POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
export const EASE_ALIR = 'cubic-bezier(0.65, 0, 0.35, 1)';

export const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FINE_HOVER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isMobile = () => window.innerWidth < 768;

let docVisible = !document.hidden;
const loopRegistry: Array<{ setRunning: (run: boolean) => void; isVisible: () => boolean }> = [];
document.addEventListener('visibilitychange', () => {
  docVisible = !document.hidden;
  for (const item of loopRegistry) item.setRunning(docVisible && item.isVisible());
});

export function registerLoop(el: Element, setRunning: (run: boolean) => void) {
  let visible = false;
  loopRegistry.push({ setRunning, isVisible: () => visible });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        visible = e.isIntersecting;
        setRunning(docVisible && visible);
      }
    },
    { threshold: 0.05 }
  );
  io.observe(el);
}

export function anim(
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

export function hide(el: Element | null | undefined, styles: Partial<CSSStyleDeclaration>) {
  if (!el || REDUCED) return;
  Object.assign((el as HTMLElement).style, styles);
}

function clipRect(stage: Element, name: string, axis: 'x' | 'y' | 'x-end', duration: number, delay: number, easing = EASE_ALIR) {
  const rect = stage.querySelector<SVGRectElement>(`[data-nw-clip="${name}"]`);
  if (!rect || REDUCED) return;
  const attr = axis === 'y' ? 'height' : 'width';
  const stored = rect.dataset.nwFullSize;
  const target = stored ? parseFloat(stored) : parseFloat(rect.getAttribute(attr) || '0');
  if (!stored) rect.dataset.nwFullSize = String(target);
  rect.setAttribute(attr, '0');
  setTimeout(() => {
    const start = performance.now();
    const bezier = easing === EASE_ALIR ? (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) : (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      rect.setAttribute(attr, String((target * bezier(p)).toFixed(2)));
      if (p < 1) requestAnimationFrame(tick);
      else rect.setAttribute(attr, String(target));
    };
    requestAnimationFrame(tick);
  }, delay);
}

function revealOverlayNum(
  svgEl: Element | null,
  liveEl: HTMLElement | null,
  target: number,
  duration: number,
  delay: number,
  opts: { prefix?: string; suffix?: string; decimals?: number; easeAlir?: boolean } = {}
) {
  if (REDUCED || !liveEl) return;
  const { prefix = '', suffix = '', decimals = 0, easeAlir = false } = opts;
  if (svgEl) (svgEl as HTMLElement).style.opacity = '0';
  liveEl.style.opacity = '0';
  liveEl.textContent = `${prefix}${(0).toFixed(decimals)}${suffix}`;
  setTimeout(() => {
    liveEl.style.opacity = '1';
    const start = performance.now();
    const ease = easeAlir
      ? (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
      : (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      liveEl.textContent = `${prefix}${(target * ease(p)).toFixed(decimals)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
      else {
        liveEl.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
        if (svgEl) (svgEl as HTMLElement).style.opacity = '1';
        liveEl.style.opacity = '0';
      }
    };
    requestAnimationFrame(tick);
  }, delay);
}

function wireHit(stage: HTMLElement, onApply: (id: string | null, el?: HTMLElement) => void) {
  let active: string | null = null;
  stage.querySelectorAll<HTMLElement>('[data-nw-uc-hit]').forEach((btn) => {
    const id = btn.dataset.nwUcHit || '';
    if (FINE_HOVER) {
      btn.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && onApply(id, btn));
      btn.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && onApply(null, btn));
    }
    btn.addEventListener('focus', () => btn.matches(':focus-visible') && onApply(id, btn));
    btn.addEventListener('blur', () => onApply(null, btn));
    btn.addEventListener('click', (e) => {
      if (window.matchMedia('(hover: none)').matches || e.detail === 0) {
        active = active === id ? null : id;
        onApply(active, btn);
      }
    });
  });
  document.addEventListener('click', (e) => {
    if (active && !stage.contains(e.target as Node)) {
      active = null;
      onApply(null);
    }
  });
}

function dimBy(stage: Element, selector: string, keep: (el: Element) => boolean) {
  stage.querySelectorAll(selector).forEach((el) => el.classList.toggle('is-dim', !keep(el)));
}

function clearDim(stage: Element) {
  stage.querySelectorAll('.is-dim').forEach((el) => el.classList.remove('is-dim'));
}

/* ---------- Helper: move SVG dot smoothly along polyline ---------- */
function moveDot(dot: SVGCircleElement | null, pts: Array<[number, number]>, duration: number) {
  if (!dot || pts.length < 2) return;
  const lens: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(total);
  }
  const start = performance.now();
  dot.style.opacity = '1';
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const d = p * total;
    let idx = 1;
    while (idx < lens.length - 1 && lens[idx] < d) idx++;
    const segLen = Math.max(0.001, lens[idx] - lens[idx - 1]);
    const lt = (d - lens[idx - 1]) / segLen;
    const x = pts[idx - 1][0] + (pts[idx][0] - pts[idx - 1][0]) * lt;
    const y = pts[idx - 1][1] + (pts[idx][1] - pts[idx - 1][1]) * lt;
    dot.setAttribute('cx', x.toFixed(1));
    dot.setAttribute('cy', y.toFixed(1));
    if (p < 1) requestAnimationFrame(tick);
    else dot.style.opacity = '0';
  };
  requestAnimationFrame(tick);
}

export function initUseCaseStage(slug: string, stage: HTMLElement) {
  const q = (el: string) => stage.querySelector<HTMLElement | SVGElement>(`[data-nw-el="${el}"]`);
  const tooltip = stage.querySelector<HTMLElement>('[data-nw-ucd-tooltip]');
  let ready = REDUCED;

  const setReady = (ms: number, after?: () => void) => {
    if (REDUCED) {
      after?.();
      return;
    }
    setTimeout(() => {
      ready = true;
      after?.();
    }, ms);
  };

  /* =================== 01. CLEAR SMALL-FEATURE BACKLOG =================== */
  if (slug === 'small-feature-backlog') {
    const loopDot = stage.querySelector<SVGCircleElement>('[data-nw-el="loop-dot"]');
    const startLoop = () => {
      if (REDUCED || !loopDot) return;
      let timer: number | undefined;
      let running = false;
      let ticket = 0;
      const starts: Array<Array<[number, number]>> = [
        [[299, 85], [440, 120], [578, 180], [660, 201], [1073, 201], [1128, 201]],
        [[299, 162], [440, 174], [578, 193], [660, 201], [1073, 201], [1128, 201]],
        [[299, 238], [440, 226], [578, 208], [660, 201], [1073, 201], [1128, 201]],
        [[299, 315], [440, 280], [578, 222], [660, 201], [1073, 201], [1128, 201]],
      ];
      const fire = () => {
        if (!running || isMobile()) return;
        moveDot(loopDot, starts[ticket % 4], 2400);
        ticket++;
      };
      registerLoop(stage, (run) => {
        running = run;
        if (timer) clearInterval(timer);
        timer = undefined;
        if (run && !isMobile()) {
          fire();
          timer = window.setInterval(fire, 5000);
        }
      });
    };

    if (!REDUCED) {
      const stagingLine = q('staging-line')?.querySelector<SVGPathElement>('.nw-draw') || q('staging-line');
      [0, 1, 2, 3].forEach((i) => hide(q(`t${i}`), { opacity: '0', transform: 'translateY(14px)' }));
      hide(q('bolt'), { opacity: '0', transform: 'scale(0)' });
      hide(stagingLine, { strokeDashoffset: '1' });
      hide(q('staging-check'), { opacity: '0', transform: 'scale(0)' });
      hide(q('staging-labels'), { opacity: '0', transform: 'translateY(14px)' });
      hide(q('big-ticket'), { opacity: '0', transform: 'translateY(14px)' });
      hide(q('team'), { opacity: '0', transform: 'translateY(14px)' });

      [0, 1, 2, 3].forEach((i) => {
        anim(q(`t${i}`), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, i * 70, EASE_MASUK);
        clipRect(stage, `r${i}`, 'x', 700, 350 + i * 60);
      });
      anim(q('bolt'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 350, 950, EASE_POP);
      clipRect(stage, 'auto', 'x', 600, 1150);
      anim(stagingLine, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 200, 1700, EASE_ALIR);
      anim(q('staging-check'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 450, 1850, EASE_POP);
      anim(q('staging-labels'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 1950, EASE_MASUK);
      anim(q('big-ticket'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 2000, EASE_MASUK);
      clipRect(stage, 'dash', 'x', 600, 2250);
      anim(q('team'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 2700, EASE_MASUK);
      setReady(3100);
      setTimeout(startLoop, 4050); // loop begins 1s after entrance finishes (~3050ms)
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      if (id === 'big') dimBy(stage, '.nw-dimmable', (el) => el.getAttribute('data-nw-group') === 'big');
      else dimBy(stage, '.nw-dimmable', (el) => el.getAttribute('data-nw-group') === id || el.getAttribute('data-nw-group') === 'pipe');
    });
    return;
  }

  /* =================== 02. TURN STAGING ERRORS INTO FIXES =================== */
  if (slug === 'errors-to-tickets') {
    const loopDot = stage.querySelector<SVGCircleElement>('[data-nw-el="loop-dot"]');
    const startLoop = () => {
      if (REDUCED || !loopDot) return;
      let timer: number | undefined;
      let running = false;
      const pathPts: Array<[number, number]> = [[294, 151], [350, 339], [470, 339], [720, 339], [970, 339], [1090, 339], [1153, 151]];
      const fire = () => {
        if (!running || isMobile()) return;
        moveDot(loopDot, pathPts, 3000);
      };
      registerLoop(stage, (run) => {
        running = run;
        if (timer) clearInterval(timer);
        timer = undefined;
        if (run && !isMobile()) {
          fire();
          timer = window.setInterval(fire, 6000);
        }
      });
    };

    if (!REDUCED) {
      hide(q('err-circle'), { opacity: '0', transform: 'scale(0)' });
      hide(q('err-lbl'), { opacity: '0', transform: 'translateY(10px)' });
      [0, 1, 2].forEach((i) => hide(q(`box-${i}`), { opacity: '0', transform: 'translateY(14px)' }));
      hide(q('fixed-circle'), { opacity: '0', transform: 'scale(0)' });
      hide(q('fixed-lbl'), { opacity: '0', transform: 'translateY(10px)' });

      clipRect(stage, 'main-l', 'x', 500, 0);
      anim(q('err-circle'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 350, 450, EASE_POP);
      anim(q('err-circle'), [
        { transform: 'translateX(0px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' },
        { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0px)' },
      ], 260, 800, EASE_MASUK, 'none');
      anim(q('err-lbl'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 300, 500, EASE_MASUK);
      clipRect(stage, 'd0', 'x', 350, 850);
      anim(q('box-0'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 1150, EASE_MASUK);
      clipRect(stage, 'd1', 'x', 260, 1360);
      anim(q('box-1'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 1450, EASE_MASUK);
      clipRect(stage, 'd2', 'x', 260, 1660);
      anim(q('box-2'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 1750, EASE_MASUK);
      clipRect(stage, 'd3', 'x', 350, 2000);
      anim(q('fixed-circle'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 450, 2300, EASE_POP);
      anim(q('fixed-lbl'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 2350, EASE_MASUK);
      clipRect(stage, 'main-r', 'x', 500, 2450);
      setReady(3000);
      setTimeout(startLoop, 3950); // 1s after ~2950ms entrance
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      const keepMap: Record<string, string[]> = {
        b0: ['d0', 'b0'],
        b1: ['d0', 'b0', 'd1', 'b1'],
        b2: ['d0', 'b0', 'd1', 'b1', 'd2', 'b2'],
      };
      const keep = keepMap[id] || [];
      dimBy(stage, '.nw-dimmable', (el) => keep.includes(el.getAttribute('data-nw-group') || ''));
    });
    return;
  }

  /* =================== 03. BUILD A NEW INTERNAL APP =================== */
  if (slug === 'new-internal-app') {
    if (!REDUCED) {
      hide(q('doc'), { opacity: '0', transform: 'translateY(14px)' });
      for (let i = 0; i < 9; i++) hide(q(`doc-line-${i}`), { transform: 'scaleX(0)' });
      hide(q('to-bolt'), { strokeDashoffset: '1' });
      hide(q('bolt'), { opacity: '0', transform: 'scale(0)' });
      hide(q('panel'), { opacity: '0' });
      [0, 1, 2].forEach((c) => {
        [0, 1, 2].forEach((r) => hide(q(`card-${c}-${r}`), { opacity: '0', transform: 'translateY(14px)' }));
      });

      anim(q('doc'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 0, EASE_MASUK);
      for (let i = 0; i < 9; i++) {
        anim(q(`doc-line-${i}`), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 600, 250 + i * 40, EASE_MASUK);
      }
      anim(q('to-bolt'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 250, 800, EASE_ALIR);
      anim(q('bolt'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 350, 1000, EASE_POP);
      clipRect(stage, 'fan', 'x', 600, 1200);
      anim(q('panel'), [{ opacity: 0 }, { opacity: 1 }], 450, 1500, EASE_MASUK);
      let idx = 0;
      for (let c = 0; c < 3; c++) {
        for (let r = 0; r < 3; r++) {
          anim(q(`card-${c}-${r}`), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 1700 + idx * 50, EASE_MASUK);
          idx++;
        }
      }
      revealOverlayNum(q('col-hdr-0'), stage.querySelector('[data-nw-live="0"]'), 13, 800, 1800);
      revealOverlayNum(q('col-hdr-1'), stage.querySelector('[data-nw-live="1"]'), 50, 800, 1950);
      revealOverlayNum(q('col-hdr-2'), stage.querySelector('[data-nw-live="2"]'), 7, 800, 2100);
      setReady(2800);
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      const col = id.replace('col', '');
      dimBy(stage, '[data-nw-col]', (el) => el.getAttribute('data-nw-col') === col);
    });
    return;
  }

  /* =================== 04. FIX RED CI AUTOMATICALLY =================== */
  if (slug === 'fix-red-ci') {
    const replayArc = () => {
      if (REDUCED) return;
      const arc = q('fixer-arc');
      const arrow = q('fixer-arrow');
      if (!arc || !arrow) return;
      arc.getAnimations().forEach((a) => a.cancel());
      arrow.getAnimations().forEach((a) => a.cancel());
      anim(arc, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 700, 0, EASE_ALIR);
      anim(arrow, [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'scale(1)' }], 200, 620, EASE_POP);
    };

    if (!REDUCED) {
      ['pr', 'ai', 'sec', 'rel'].forEach((n) => hide(q(n), { opacity: '0', transform: 'translateY(14px)' }));
      ['fails', 'fixer', 'green'].forEach((n) => hide(q(n), { opacity: '0', transform: 'scale(0)' }));
      ['fixer-arc', 'ai-in', 'ai-out', 'sec-in', 'sec-out'].forEach((n) => hide(q(n), { strokeDashoffset: '1' }));
      hide(q('fixer-arrow'), { opacity: '0' });

      anim(q('pr'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 0, EASE_MASUK);
      clipRect(stage, 'l1a', 'x', 300, 250);
      anim(q('fails'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 350, 500, EASE_POP);
      // 400ms intentional pause at CI fails before Fixer starts at 1250ms
      clipRect(stage, 'l1b', 'x', 300, 1250);
      anim(q('fixer'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 450, 1450, EASE_POP);
      anim(q('fixer-arc'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 700, 1750, EASE_ALIR);
      anim(q('fixer-arrow'), [{ opacity: 0 }, { opacity: 1 }], 200, 2380, EASE_POP);
      clipRect(stage, 'l2', 'x', 300, 2350);
      anim(q('green'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 450, 2600, EASE_POP);
      anim(q('ai-in'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 400, 2850, EASE_ALIR);
      anim(q('sec-in'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 400, 2850, EASE_ALIR);
      anim(q('ai'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 3100, EASE_MASUK);
      anim(q('sec'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 3100, EASE_MASUK);
      anim(q('ai-out'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 350, 3250, EASE_ALIR);
      anim(q('sec-out'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 350, 3250, EASE_ALIR);
      anim(q('rel'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 3450, EASE_MASUK);
      setReady(3850);
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      if (id === 'fixer') {
        clearDim(stage);
        replayArc();
      } else {
        dimBy(stage, '[data-nw-branch]', (el) => el.getAttribute('data-nw-branch') === id);
      }
    });
    return;
  }

  /* =================== 05. START WITHOUT JIRA OR LINEAR =================== */
  if (slug === 'no-tracker') {
    if (!REDUCED) {
      hide(q('board'), { opacity: '0', transform: 'translateY(14px)' });
      ['card-0-new', 'card-0-1', 'card-0-2', 'card-1-1', 'card-2-0', 'card-2-1', 'card-2-2', 'repo-box', 'old-trackers'].forEach((n) =>
        hide(q(n), { opacity: '0' })
      );
      hide(q('card-blue-wrap'), { opacity: '0', transform: 'translateX(-172px)' });
      hide(q('card-blue-on'), { opacity: '0' });
      ['ck-0', 'ck-1', 'ck-2', 'repo-check'].forEach((n) => hide(q(n), { opacity: '0', transform: 'scale(0)' }));

      anim(q('board'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
      ['card-0-1', 'card-0-2', 'card-1-1', 'card-2-0', 'card-2-1', 'card-2-2'].forEach((n, i) => {
        anim(q(n), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 250 + i * 60, EASE_MASUK);
      });
      // Blue card starts gray on To do top slot, slides right to Building top slot, turns blue midway!
      anim(q('card-blue-wrap'), [
        { opacity: 1, transform: 'translateX(-172px)' },
        { opacity: 1, transform: 'translateX(0px)' },
      ], 550, 900, EASE_ALIR);
      anim(q('card-blue-on'), [{ opacity: 0 }, { opacity: 1 }], 220, 1140, EASE_ALIR);
      anim(q('card-0-new'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 300, 1400, EASE_MASUK);
      [0, 1, 2].forEach((i) => {
        anim(q(`ck-${i}`), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 400, 1700 + i * 90, EASE_POP);
      });
      clipRect(stage, 'repo', 'x', 350, 2000);
      anim(q('repo-box'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 2300, EASE_MASUK);
      anim(q('repo-check'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 350, 2550, EASE_POP);
      anim(q('old-trackers'), [{ opacity: 0 }, { opacity: 1 }], 500, 2600, EASE_MASUK);
      setReady(3150);
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      if (id === 'repo') {
        dimBy(stage, '[data-nw-col]', (el) => el.getAttribute('data-nw-col') === 'repo' || el.getAttribute('data-nw-col') === '2');
      } else {
        const col = id.replace('col', '');
        dimBy(stage, '[data-nw-col]', (el) => el.getAttribute('data-nw-col') === col);
      }
    });
    return;
  }

  /* =================== 06. USE AI CODE WITHOUT LOSING QUALITY =================== */
  if (slug === 'ai-code-quality') {
    const loopDot = stage.querySelector<SVGCircleElement>('[data-nw-el="loop-dot"]');
    const startLoop = () => {
      if (REDUCED || !loopDot) return;
      let timer: number | undefined;
      let running = false;
      const fire = () => {
        if (!running || isMobile()) return;
        moveDot(loopDot, [[0, 236], [1440, 236]], 4000);
        // Gently pulse each check as the dot crosses it
        [610, 1380, 2150, 2920].forEach((ms, i) => {
          setTimeout(() => {
            if (!running) return;
            anim(q(`gck-${i}`), [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 280, 0, EASE_POP, 'none');
          }, ms);
        });
      };
      registerLoop(stage, (run) => {
        running = run;
        if (timer) clearInterval(timer);
        timer = undefined;
        if (run && !isMobile()) {
          fire();
          timer = window.setInterval(fire, 7000);
        }
      });
    };

    if (!REDUCED) {
      [0, 1, 2, 3].forEach((i) => {
        hide(q(`gate-${i}`), { opacity: '0', transform: 'translateY(40px)' });
        hide(q(`gck-${i}`), { opacity: '0', transform: 'scale(0)' });
      });

      [0, 1, 2, 3].forEach((i) => {
        anim(q(`gate-${i}`), [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, i * 100, EASE_MASUK);
      });
      clipRect(stage, 's0', 'x', 350, 500);
      anim(q('gck-0'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 300, 850, EASE_POP);
      clipRect(stage, 's1', 'x', 300, 1100);
      anim(q('gck-1'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 300, 1400, EASE_POP);
      clipRect(stage, 's2', 'x', 300, 1700);
      anim(q('gck-2'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 300, 2000, EASE_POP);
      clipRect(stage, 's3', 'x', 300, 2300);
      anim(q('gck-3'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 300, 2600, EASE_POP);
      clipRect(stage, 's4', 'x', 150, 2900);
      clipRect(stage, 'fan', 'x', 450, 3050);
      setReady(3550);
      setTimeout(startLoop, 4500); // 1s after ~3500ms entrance
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      const k = parseInt(id.replace('g', ''), 10);
      stage.querySelectorAll('[data-nw-gate]').forEach((el) => {
        el.classList.toggle('is-dim', parseInt(el.getAttribute('data-nw-gate') || '0', 10) !== k);
      });
      stage.querySelectorAll('[data-nw-seg]').forEach((el) => {
        el.classList.toggle('is-dim', parseInt(el.getAttribute('data-nw-seg') || '0', 10) > k);
      });
    });
    return;
  }

  /* =================== 07. KEEP KNOWLEDGE WHEN TEAMS CHANGE =================== */
  if (slug === 'knowledge-retention') {
    const pulseMemory = () => {
      if (REDUCED) return;
      const sats: Array<[number, number]> = [[552, 117], [901, 117], [552, 403], [901, 403]];
      sats.forEach((pt, i) => {
        const dot = stage.querySelector<SVGCircleElement>(`[data-nw-el="pd-${i}"]`);
        moveDot(dot, [pt, [727, 260]], 600);
      });
      setTimeout(() => {
        const dr = stage.querySelector<SVGCircleElement>('[data-nw-el="pd-r"]');
        moveDot(dr, [[727, 260], [1189, 260]], 600);
      }, 600);
    };

    if (!REDUCED) {
      hide(q('person-l'), { opacity: '0', transform: 'translateY(14px)' });
      hide(q('person-l-solid'), { opacity: '1' });
      hide(q('mem-core'), { opacity: '0', transform: 'scale(0)' });
      hide(q('mem-ring'), { opacity: '0', transform: 'scale(0.8)' });
      [0, 1, 2, 3].forEach((i) => {
        hide(q(`sat-line-${i}`), { strokeDashoffset: '1' });
        hide(q(`sat-${i}`), { opacity: '0', transform: 'translateY(14px)' });
      });
      hide(q('person-r'), { opacity: '0', transform: 'translateY(14px)' });
      hide(q('check-r'), { opacity: '0', transform: 'scale(0)' });

      anim(q('person-l'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 0, EASE_MASUK);
      clipRect(stage, 'ribL', 'x', 650, 400);
      anim(q('mem-core'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 500, 900, EASE_POP);
      anim(q('mem-ring'), [{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'scale(1)' }], 450, 1080, EASE_POP);
      [0, 1, 2, 3].forEach((i) => {
        anim(q(`sat-line-${i}`), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 320, 1200 + i * 90, EASE_ALIR);
        anim(q(`sat-${i}`), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 1340 + i * 90, EASE_MASUK);
      });
      // Left person fades to dashed outline while Project memory stays intact
      anim(q('person-l-solid'), [{ opacity: 1 }, { opacity: 0 }], 500, 1700, EASE_MASUK);
      clipRect(stage, 'ribR', 'x', 500, 2150);
      anim(q('person-r'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 2550, EASE_MASUK);
      anim(q('check-r'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 350, 2750, EASE_POP);
      setReady(3200);
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      if (id === 'memory') {
        clearDim(stage);
        pulseMemory();
      } else if (id === 'leaves') {
        // Right side remains completely bright to show nothing is lost
        q('person-l')?.classList.add('is-dim');
      }
    });
    return;
  }

  /* =================== 08. ONE CODE STANDARD ACROSS TEAMS =================== */
  if (slug === 'code-standards') {
    const pulseAgents = () => {
      if (REDUCED) return;
      const targets: Array<[number, number]> = [[1155, 95], [1155, 204], [1155, 313], [1155, 422]];
      targets.forEach((pt, i) => {
        const dot = stage.querySelector<SVGCircleElement>(`[data-nw-el="ad-${i}"]`);
        moveDot(dot, [[624, 258], pt], 1000);
      });
    };

    if (!REDUCED) {
      hide(q('doc'), { opacity: '0', transform: 'translateY(14px)' });
      for (let i = 0; i < 7; i++) hide(q(`doc-line-${i}`), { transform: 'scaleX(0)' });
      hide(q('doc-check'), { opacity: '0', transform: 'scale(0)' });
      hide(q('doc-lbl'), { opacity: '0', transform: 'translateY(10px)' });
      hide(q('to-shield'), { strokeDashoffset: '1' });
      hide(q('shield'), { opacity: '0', transform: 'scale(0)' });
      [0, 1, 2, 3].forEach((i) => {
        hide(q(`bar-${i}`), { opacity: '0' });
        hide(q(`ag-${i}`), { opacity: '0', transform: 'translateY(14px)' });
      });

      anim(q('doc'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 0, EASE_MASUK);
      for (let i = 0; i < 7; i++) {
        anim(q(`doc-line-${i}`), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 600, 250 + i * 40, EASE_MASUK);
      }
      anim(q('doc-check'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 450, 950, EASE_POP);
      anim(q('doc-lbl'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, 1000, EASE_MASUK);
      anim(q('to-shield'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 250, 1350, EASE_ALIR);
      anim(q('shield'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 350, 1550, EASE_POP);
      // All 4 ribbons flow simultaneously without stagger!
      ['r0', 'r1', 'r2', 'r3'].forEach((n) => clipRect(stage, n, 'x', 800, 1800));
      [0, 1, 2, 3].forEach((i) => {
        anim(q(`bar-${i}`), [{ opacity: 0 }, { opacity: 1 }], 200, 2500, EASE_MASUK);
        anim(q(`ag-${i}`), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 2600, EASE_MASUK);
      });
      setReady(3100);
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      if (id === 'doc') {
        clearDim(stage);
        pulseAgents();
      } else {
        const a = id.replace('a', '');
        dimBy(stage, '[data-nw-agent]', (el) => el.getAttribute('data-nw-agent') === a);
      }
    });
    return;
  }

  /* =================== 09. CLARIFY CLIENT REQUIREMENTS =================== */
  if (slug === 'clarify-requirements') {
    if (!REDUCED) {
      hide(q('doc'), { opacity: '0', transform: 'translateY(14px)' });
      hide(q('hl'), { opacity: '0', transform: 'translateY(-87px) scaleX(0.75)' });
      ['l1', 'lQ', 'lS'].forEach((n) => hide(q(n), { strokeDashoffset: '1' }));
      hide(q('q-circle'), { opacity: '0', transform: 'scale(0)' });
      hide(q('q-card'), { opacity: '0', transform: 'translateY(14px)' });
      hide(q('s-card'), { opacity: '0', transform: 'translateY(14px)' });
      hide(q('s-check'), { opacity: '0', transform: 'scale(0)' });

      anim(q('doc'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 0, EASE_MASUK);
      anim(q('hl'), [
        { offset: 0, opacity: 1, transform: 'translateY(-87px) scaleX(0.75)', easing: EASE_ALIR },
        { offset: 0.72, opacity: 1, transform: 'translateY(0px) scaleX(0.75)', easing: EASE_POP },
        { offset: 1, opacity: 1, transform: 'translateY(0px) scaleX(1)' },
      ], 900, 450);
      anim(q('l1'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 250, 1300, EASE_ALIR);
      anim(q('q-circle'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 400, 1500, EASE_POP);
      anim(q('lQ'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 300, 1800, EASE_ALIR);
      anim(q('q-card'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 2000, EASE_MASUK);
      anim(q('lS'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 300, 2500, EASE_ALIR);
      anim(q('s-card'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 400, 2700, EASE_MASUK);
      anim(q('s-check'), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 400, 3100, EASE_POP);
      setReady(3600);
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      if (id === 'q') {
        dimBy(stage, '.nw-dimmable', (el) => ['hl', 'l1', 'q-circle', 'lQ', 'q-card'].includes(el.getAttribute('data-nw-el') || ''));
      } else if (id === 's') {
        dimBy(stage, '.nw-dimmable', (el) => ['q-card', 'lS', 's-card', 's-check'].includes(el.getAttribute('data-nw-el') || ''));
      }
    });
    return;
  }

  /* =================== 10. AUDITABLE DECISION TRAIL =================== */
  if (slug === 'audit-trail') {
    if (!REDUCED) {
      [0, 1, 2, 3, 4].forEach((i) => {
        hide(q(`st-${i}`), { opacity: '0', transform: 'scale(0)' });
        hide(q(`stl-${i}`), { opacity: '0', transform: 'translateY(10px)' });
      });

      clipRect(stage, 'main', 'x', 2600, 0);
      // Node X positions along 1440px: 153, 436, 720, 1004, 1287
      [280, 790, 1300, 1810, 2325].forEach((ms, i) => {
        anim(q(`st-${i}`), [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], i === 4 ? 450 : 350, ms, EASE_POP);
        anim(q(`stl-${i}`), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 350, ms + 120, EASE_MASUK);
      });
      setReady(2950);
    }

    wireHit(stage, (id) => {
      if (!ready) return;
      if (!id) return clearDim(stage);
      const k = parseInt(id, 10);
      // Trace backward from hovered stage k to Paragraph (0..k)
      stage.querySelectorAll('[data-nw-stage]').forEach((el) => {
        el.classList.toggle('is-dim', parseInt(el.getAttribute('data-nw-stage') || '0', 10) > k);
      });
      stage.querySelectorAll('[data-nw-trail]').forEach((el) => {
        el.classList.toggle('is-dim', parseInt(el.getAttribute('data-nw-trail') || '0', 10) > k);
      });
    });
    return;
  }

  /* =================== 11. REPORT DELIVERY WITH NUMBERS =================== */
  if (slug === 'delivery-reporting') {
    if (!REDUCED) {
      [0, 1, 2].forEach((c) => {
        hide(q(`card-${c}`), { opacity: '0', transform: 'translateY(14px)' });
        hide(q(`tier-${c}`), { opacity: '0', transform: 'translateY(10px)' });
        for (let b = 0; b < 4; b++) {
          const bar = q(`b-${c}-${b}`);
          const gray = q(`bg-${c}-${b}`);
          if (gray) hide(gray, { transform: 'scaleY(0)' });
          if (bar) {
            if (gray) hide(bar, { opacity: '0' });
            else hide(bar, { transform: 'scaleY(0)' });
          }
        }
      });

      [0, 1, 2].forEach((c) => {
        anim(q(`card-${c}`), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, c * 120, EASE_MASUK);
        for (let b = 0; b < 4; b++) {
          const gray = q(`bg-${c}-${b}`);
          const bar = q(`b-${c}-${b}`);
          if (gray) {
            anim(gray, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 600, 350 + b * 70, EASE_MASUK);
            anim(bar, [{ opacity: 0 }, { opacity: 1 }], 350, 1300, EASE_MASUK);
          } else {
            anim(bar, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 600, 350 + b * 70, EASE_MASUK);
          }
        }
        anim(q(`tier-${c}`), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 300, 1500, EASE_MASUK);
      });

      revealOverlayNum(q('val-0'), stage.querySelector('[data-nw-live="0"]'), 5.6, 800, 500, { decimals: 1 });
      revealOverlayNum(q('val-1'), stage.querySelector('[data-nw-live="1"]'), 1.6, 800, 500, { decimals: 1, suffix: ' h' });
      anim(q('val-2'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 500, EASE_MASUK);
      setReady(1900);
    }

    wireHit(stage, (id, btn) => {
      if (!tooltip) return;
      if (!id || !btn) {
        tooltip.classList.remove('is-visible');
        return;
      }
      const level = btn.dataset.nwLevel || '';
      tooltip.textContent = level;
      tooltip.style.left = `calc(${btn.style.left} + ${btn.style.width} / 2)`;
      tooltip.style.top = `calc(${btn.style.top} - 10px)`;
      tooltip.classList.add('is-visible');
    });
    return;
  }

  /* =================== 12. CONTROL AI COST PER PROJECT =================== */
  if (slug === 'ai-budget') {
    if (!REDUCED) {
      hide(q('track'), { opacity: '0' });
      hide(q('stop-line'), { strokeDashoffset: '1' });
      hide(q('stop-lbl'), { opacity: '0', transform: 'translateY(10px)' });
      hide(q('warn-lbl'), { opacity: '0', transform: 'translateY(10px)' });
      hide(q('status-lbl'), { opacity: '0', transform: 'translateY(10px)' });
      hide(q('shield'), { opacity: '0', transform: 'translateX(-890px)' });

      anim(q('track'), [{ opacity: 0 }, { opacity: 1 }], 450, 0, EASE_MASUK);
      anim(q('stop-line'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 350, 250, EASE_ALIR);
      anim(q('stop-lbl'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 300, 450, EASE_MASUK);
      clipRect(stage, 'warn', 'y', 350, 450);
      anim(q('warn-lbl'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 300, 620, EASE_MASUK);
      clipRect(stage, 'fill', 'x', 1400, 800, EASE_ALIR);
      anim(q('shield'), [
        { opacity: 1, transform: 'translateX(-890px)' },
        { opacity: 1, transform: 'translateX(0px)' },
      ], 1400, 800, EASE_ALIR);
      revealOverlayNum(q('val-static'), stage.querySelector('[data-nw-live="budget"]'), 62, 1400, 800, { prefix: '$', easeAlir: true });
      anim(q('status-lbl'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 300, 2100, EASE_MASUK);
      setReady(2450);
    }

    const trackBtn = stage.querySelector<HTMLElement>('[data-nw-uc-hit="track"]');
    if (trackBtn && tooltip) {
      const showAt = (clientX: number) => {
        if (!ready) return;
        const r = trackBtn.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
        const dollars = Math.round(pct * 80);
        const stageRect = stage.getBoundingClientRect();
        tooltip.textContent = `$${dollars} (${Math.round(pct * 100)}%)`;
        tooltip.style.left = `${(clientX - stageRect.left).toFixed(1)}px`;
        tooltip.style.top = `${(r.top - stageRect.top - 10).toFixed(1)}px`;
        tooltip.classList.add('is-visible');
      };
      trackBtn.addEventListener('pointermove', (e) => showAt(e.clientX));
      trackBtn.addEventListener('pointerleave', () => tooltip.classList.remove('is-visible'));
      trackBtn.addEventListener('focus', () => {
        if (!trackBtn.matches(':focus-visible')) return;
        const r = trackBtn.getBoundingClientRect();
        showAt(r.left + r.width * 0.9);
      });
      trackBtn.addEventListener('blur', () => tooltip.classList.remove('is-visible'));
    }
  }
}
