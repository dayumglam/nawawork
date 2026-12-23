/**
 * NawaWork Use Cases Motion Controller (Figma 6235:7371 + 6228:7838 + 6228:7854)
 * No looping animations on this page — built for calm scanning & instant filtering.
 */

const EASE_MASUK = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const EASE_ALIR = 'cubic-bezier(0.65, 0, 0.35, 1)';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_HOVER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isMobile = () => window.innerWidth < 768;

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

/* ======================== 1B. FOUR STACKS BOARD (6235:7371) ======================== */
function initStacksBoard(onPickFilter: (key: string) => void) {
  const board = document.querySelector<HTMLElement>('[data-nw-uc-board]');
  if (!board) return;

  const slab = board.querySelector('[data-nw-el="slab"]');
  const stacks = [0, 1, 2, 3].map((i) => board.querySelector<SVGGElement>(`[data-nw-stack="${i}"]`));
  const conns = [0, 1, 2, 3].map((i) => board.querySelector(`[data-nw-el="conn-${i}"]`));
  const cdots = [0, 1, 2, 3].map((i) => board.querySelector(`[data-nw-el="cdot-${i}"]`));
  const connGroups = [0, 1, 2, 3].map((i) => board.querySelector(`[data-nw-conn-group="${i}"]`));
  const labels = [0, 1, 2, 3].map((i) => board.querySelector<HTMLElement>(`[data-nw-uc-btn="${i}"]`));

  let ready = REDUCED;

  if (!REDUCED) {
    hide(slab, { opacity: '0', transform: 'translateY(40px)' });
    board.querySelectorAll<SVGGElement>('.nw-uc-plate').forEach((p) => {
      hide(p, { opacity: '0', transform: 'translateY(-50px)' });
    });
    conns.forEach((c) => hide(c, { strokeDashoffset: '1' }));
    cdots.forEach((d) => hide(d, { transform: 'scale(0)', opacity: '0' }));
    labels.forEach((l) => hide(l, { opacity: '0', transform: 'translateY(14px)' }));
  }

  onEnterOnce(board, 0.3, () => {
    anim(slab, [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'translateY(0)' }], 600, 0, EASE_MASUK);

    // Gray plates drop bottom->top (90ms stagger, 4 stacks simultaneously), blue plate drops AFTER last gray plate!
    let maxEnd = 0;
    stacks.forEach((st) => {
      if (!st) return;
      const plates = Array.from(st.querySelectorAll<SVGGElement>('.nw-uc-plate'));
      let grayCount = 0;
      plates.forEach((pl) => {
        const isBlue = pl.getAttribute('data-nw-plate-blue') === '1';
        if (!isBlue) {
          const d = 350 + grayCount * 90;
          grayCount++;
          anim(pl, [{ opacity: 0, transform: 'translateY(-50px)' }, { opacity: 1, transform: 'translateY(0px)' }], 400, d, EASE_MASUK);
          maxEnd = Math.max(maxEnd, d + 400);
        } else {
          // 1-case stack finishes earliest, 5-case stack finishes last!
          const d = 350 + grayCount * 90;
          anim(pl, [{ opacity: 0, transform: 'translateY(-50px)' }, { opacity: 1, transform: 'translateY(0px)' }], 450, d, EASE_POP);
          maxEnd = Math.max(maxEnd, d + 450);
        }
      });
    });

    conns.forEach((c) => anim(c, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 500, 1000, EASE_ALIR));
    cdots.forEach((d) => anim(d, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 350, 1180, EASE_POP));
    labels.forEach((l) => {
      anim(l, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 1200, EASE_MASUK);
      const cnt = l?.querySelector('[data-nw-uc-count]');
      if (cnt) countUp(cnt, parseInt(cnt.getAttribute('data-nw-uc-count') || '0', 10), 700, 1200);
    });

    setTimeout(() => {
      // Clear WAAPI transform fill so hover spread (+6px each plate) works crisply
      board.querySelectorAll<SVGGElement>('.nw-uc-plate').forEach((p) => {
        p.getAnimations().forEach((a) => a.cancel());
        p.style.opacity = '1';
        p.style.transform = 'translateY(0px)';
      });
      ready = true;
    }, Math.max(maxEnd, 1920) + 40);
  });

  // Hover/focus: plates in hovered stack spread apart 6px each; others dim to 0.4
  const apply = (idx: number | null) => {
    stacks.forEach((st, i) => {
      if (!st) return;
      st.classList.toggle('is-dim-40', idx !== null && idx !== i);
      st.querySelectorAll<SVGGElement>('.nw-uc-plate').forEach((pl) => {
        const pIdx = parseInt(pl.getAttribute('data-nw-plate-idx') || '0', 10);
        pl.style.transform = idx === i ? `translateY(${-pIdx * 6}px)` : 'translateY(0px)';
      });
    });
    labels.forEach((l, i) => l?.classList.toggle('is-dim-40', idx !== null && idx !== i));
    connGroups.forEach((g, i) => {
      g?.classList.toggle('is-conn-active', idx === i);
      g?.classList.toggle('is-dim-40', idx !== null && idx !== i);
    });
  };

  board.querySelectorAll<HTMLElement>('[data-nw-uc-btn], [data-nw-uc-hit]').forEach((el) => {
    const raw = el.getAttribute('data-nw-uc-btn') ?? el.getAttribute('data-nw-uc-hit');
    const idx = parseInt(raw || '0', 10);
    const filterKey = el.getAttribute('data-nw-uc-filter') || 'all';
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
      // Clicking any stack or label scrolls straight to the list & selects matching filter
      onPickFilter(filterKey);
      document.getElementById('uc-list')?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    });
  });
}

/* ======================== 2. FILTER BAR (SLIDING PILL + FLIP) + ROWS ======================== */
function initFilterAndGroups() {
  const sec = document.querySelector<HTMLElement>('[data-nw-uc-section]');
  if (!sec) return () => {};

  const filterWrap = sec.querySelector<HTMLElement>('[data-nw-uc-filter-wrap]');
  const bar = sec.querySelector<HTMLElement>('.nw-uc-filter-bar');
  const ind = sec.querySelector<HTMLElement>('[data-nw-uc-ind]');
  const buttons = Array.from(sec.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  const groups = Array.from(sec.querySelectorAll<HTMLElement>('[data-uc-group]'));
  const live = sec.querySelector<HTMLElement>('[data-nw-uc-live]');

  // Filter row entrance (500ms rise)
  if (filterWrap && !REDUCED) {
    hide(filterWrap, { opacity: '0', transform: 'translateY(14px)' });
    onEnterOnce(filterWrap, 0.4, () => {
      anim(filterWrap, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
    });
  }

  // Row entrances per group (triggered once at 20% visibility)
  groups.forEach((g) => {
    if (REDUCED) return;
    const title = g.querySelector('[data-nw-group-title]');
    const lines = Array.from(g.querySelectorAll('[data-nw-uc-line]'));
    const rows = Array.from(g.querySelectorAll('[data-nw-uc-row]'));
    hide(title, { opacity: '0', transform: 'translateY(14px)' });
    lines.forEach((l) => hide(l, { transform: 'scaleX(0)' }));
    rows.forEach((r) => r.querySelectorAll('[data-nw-uc-copy]').forEach((c) => hide(c, { opacity: '0', transform: 'translateY(14px)' })));

    onEnterOnce(g, 0.2, () => {
      anim(title, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 500, 0, EASE_MASUK);
      lines.forEach((l) => {
        const idx = parseInt(l.getAttribute('data-nw-uc-line') || '0', 10);
        anim(l, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 500, 100 + idx * 60, EASE_ALIR);
      });
      rows.forEach((r, i) => {
        r.querySelectorAll('[data-nw-uc-copy]').forEach((c) =>
          anim(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 450, 150 + i * 60, EASE_MASUK)
        );
      });
    });
  });

  const positionIndicator = (activeBtn: HTMLButtonElement | undefined, instant = false) => {
    if (!ind || !bar || !activeBtn) return;
    const x = activeBtn.offsetLeft - 5;
    const w = activeBtn.offsetWidth;
    if (instant || REDUCED) {
      ind.style.transition = 'none';
      ind.style.transform = `translateX(${x}px)`;
      ind.style.width = `${w}px`;
      void ind.offsetWidth;
      ind.style.transition = '';
    } else {
      ind.style.transform = `translateX(${x}px)`;
      ind.style.width = `${w}px`;
    }
    if (isMobile() && filterWrap) {
      activeBtn.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  let currentFilter = 'all';
  let filterSeq = 0;

  const applyFilter = (key: string, updateHash = false, instant = false) => {
    const valid = key === 'all' || groups.some((g) => g.dataset.ucGroup === key);
    const next = valid ? key : 'all';
    const seq = ++filterSeq;
    currentFilter = next;

    const activeBtn = buttons.find((b) => b.dataset.filter === next);
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === next ? 'true' : 'false'));
    positionIndicator(activeBtn, instant);

    // Count announcement for screen readers
    const visibleCount = groups
      .filter((g) => next === 'all' || g.dataset.ucGroup === next)
      .reduce((acc, g) => acc + g.querySelectorAll('.v3s-uc-row').length, 0);
    if (live) {
      live.textContent = next === 'all' ? `Showing all ${visibleCount} use cases` : `Showing ${visibleCount} ${next} use cases`;
    }

    if (updateHash) {
      const nextHash = next === 'all' ? '' : `#${next}`;
      history.replaceState(null, '', window.location.pathname + nextHash);
    }

    if (instant || REDUCED) {
      groups.forEach((g) => {
        g.hidden = next !== 'all' && g.dataset.ucGroup !== next;
        g.style.opacity = '';
        g.style.transform = '';
      });
      return;
    }

    // Cancel any mid-flight filter animations cleanly so rapid clicks always land on final choice!
    groups.forEach((g) => g.getAnimations({ subtree: false }).forEach((a) => a.cancel()));

    // First snapshot (FLIP)
    const firstRects = new Map<HTMLElement, DOMRect>();
    groups.forEach((g) => {
      if (!g.hidden) firstRects.set(g, g.getBoundingClientRect());
    });

    const toHide = groups.filter((g) => !g.hidden && next !== 'all' && g.dataset.ucGroup !== next);
    toHide.forEach((g) => {
      g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: EASE_MASUK, fill: 'forwards' });
    });

    setTimeout(() => {
      if (seq !== filterSeq) return; // Superseded by a newer click!
      const newlyShown: HTMLElement[] = [];

      groups.forEach((g) => {
        const show = next === 'all' || g.dataset.ucGroup === next;
        if (!show) {
          g.hidden = true;
          g.style.opacity = '';
        } else {
          if (g.hidden) newlyShown.push(g);
          g.hidden = false;
          g.style.opacity = '1';
        }
      });

      // Last + Invert + Play (FLIP for kept groups)
      groups.forEach((g) => {
        if (g.hidden || newlyShown.includes(g)) return;
        const first = firstRects.get(g);
        if (!first) return;
        const last = g.getBoundingClientRect();
        const dy = first.top - last.top;
        if (Math.abs(dy) > 2) {
          g.animate(
            [{ transform: `translateY(${dy.toFixed(1)}px)` }, { transform: 'translateY(0px)' }],
            { duration: 350, easing: EASE_MASUK, fill: 'none' }
          );
        }
      });

      // Rows inside newly revealed groups rise gently (40ms stagger)
      newlyShown.forEach((g) => {
        const rows = Array.from(g.querySelectorAll('[data-nw-uc-row]'));
        rows.forEach((r, i) => {
          r.animate(
            [
              { opacity: 0, transform: 'translateY(14px)' },
              { opacity: 1, transform: 'translateY(0px)' },
            ],
            { duration: 400, delay: 50 + i * 40, easing: EASE_MASUK, fill: 'both' }
          );
        });
      });
    }, 150);
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.filter) applyFilter(btn.dataset.filter, true);
    });
  });

  // Initial hash OR restored session state from detail page breadcrumb
  const savedRaw = sessionStorage.getItem('nw_uc_list_state');
  let restored: { filter?: string; scrollY?: number } | null = null;
  if (savedRaw) {
    sessionStorage.removeItem('nw_uc_list_state');
    try {
      restored = JSON.parse(savedRaw);
    } catch {
      restored = null;
    }
  }
  const hash = window.location.hash.replace('#', '').toLowerCase();
  const initial =
    restored?.filter && (restored.filter === 'all' || groups.some((g) => g.dataset.ucGroup === restored?.filter))
      ? restored.filter
      : hash && groups.some((g) => g.dataset.ucGroup === hash)
        ? hash
        : 'all';
  applyFilter(initial, false, true);
  requestAnimationFrame(() => {
    positionIndicator(buttons.find((b) => b.dataset.filter === currentFilter), true);
    if (typeof restored?.scrollY === 'number' && restored.scrollY > 0) {
      window.scrollTo({ top: restored.scrollY, behavior: 'auto' });
    }
  });
  window.addEventListener('resize', () => positionIndicator(buttons.find((b) => b.dataset.filter === currentFilter), true), { passive: true });

  // Persist active filter + scroll position and fade main content on row navigation
  document.querySelectorAll<HTMLAnchorElement>('.v3s-uc-row').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      sessionStorage.setItem('nw_uc_list_state', JSON.stringify({ filter: currentFilter, scrollY: Math.round(window.scrollY) }));
      const main = document.getElementById('main-content');
      if (!REDUCED && main) {
        e.preventDefault();
        const href = row.href;
        main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: EASE_MASUK, fill: 'forwards' }).finished.then(
          () => (window.location.href = href),
          () => (window.location.href = href)
        );
      }
    });
  });

  return (k: string) => applyFilter(k, true, false);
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
  const applyFilter = initFilterAndGroups();
  initStacksBoard(applyFilter);
  initSharedClosingAndParallax();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
