/*
 * One gesture, one whole scene. However short the scroll, the stage plays the transition through to the next
 * fragrance and rests there; it never stops halfway behind the cloth. Outside the stage the page scrolls as usual.
 */
export function createSteps(el: HTMLElement, n: number, stepPx: () => number) {
  let raf = 0, flying = false, goal = 0, was = 0, outside = true, touching = false, idle = 0;
  let lastWheel = 0, lastD = 0, speed = 0, ty = -1, tx = 0, native = false;
  const top = () => el.getBoundingClientRect().top;
  const at = () => -top() / stepPx();
  const stop = () => {
    cancelAnimationFrame(raf);
    flying = false;
  };

  const fly = (to: number) => {
    cancelAnimationFrame(raf);
    clearTimeout(idle);
    goal = Math.min(n, Math.max(0, to));
    const from = at(), far = Math.abs(goal - from);
    if (far < 0.002) return stop();
    flying = true;
    const time = (far < 0.5 ? 550 : 1150 + 350 * Math.min(3, far - 0.5)), t0 = performance.now();
    const run = (now: number) => {
      const t = Math.min(1, Math.max(0, now - t0) / time), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      scrollTo({ top: scrollY + top() + (from + (goal - from) * e) * stepPx(), behavior: "instant" });
      if (t < 1) raf = requestAnimationFrame(run);
      else {
        was = goal;
        outside = false;
        flying = false;
      }
    };
    raf = requestAnimationFrame(run);
  };

  /* is this gesture ours? the first scene lets go upwards, the last one downwards */
  const next = (dir: number) => {
    const p = at();
    if (p < -0.25 || p > n + 0.01) return null;
    if (dir > 0) return p > n - 0.01 ? null : Math.min(n, Math.floor(Math.max(0, p) + 0.02) + 1);
    return p < 0.01 ? null : Math.max(0, Math.ceil(p - 0.02) - 1);
  };

  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const d = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1), gap = e.timeStamp - lastWheel;
    /* the tail of a trackpad flick is not a new gesture */
    const v = d / Math.max(8, gap); // px per ms: browsers merge events, so sizes alone mislead
    const fresh = gap > 350 || (gap > 160 && d >= 40) || (d > 30 && v > speed * 2.5) || (d >= 100 && d === lastD);
    speed = gap > 160 ? v : speed + (v - speed) * 0.3;
    const tail = !fresh && !outside;
    lastWheel = e.timeStamp;
    lastD = d;
    if (flying) return e.preventDefault();
    const to = next(Math.sign(e.deltaY));
    if (to === null) {
      if (tail && at() < n + 0.01 && at() > -0.01) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (fresh) fly(to);
  };

  const start = (e: TouchEvent) => {
    touching = true;
    native = e.touches.length > 1;
    ty = e.touches[0].clientY;
    tx = e.touches[0].clientX;
  };
  const drag = (e: TouchEvent) => {
    if (native) return;
    if (ty < 0 || flying) {
      if (e.cancelable) e.preventDefault(); // this swipe has already played its scene
      return;
    }
    const dy = ty - e.touches[0].clientY, dx = tx - e.touches[0].clientX;
    if (Math.abs(dx) > Math.abs(dy)) return;
    const to = dy ? next(Math.sign(dy)) : null;
    if (to === null || !e.cancelable) {
      if (dy) native = true;
      return;
    }
    e.preventDefault();
    if (Math.abs(dy) > 8) {
      ty = -1;
      fly(to);
    }
  };
  const end = (e: TouchEvent) => {
    touching = e.touches.length > 0;
    if (!touching) scroll();
  };

  /* keys, the scrollbar, or a page scroll that runs into the stage */
  const scroll = () => {
    if (flying) return;
    const p = at();
    if (p > n + 0.005 || p < -0.005) {
      outside = true;
      was = p > n ? n : 0;
      return;
    }
    clearTimeout(idle);
    if (touching) return;
    const off = p - was;
    if (Math.abs(off) < 0.004) {
      outside = false;
      return;
    }
    /* coming in from the page: land on the nearest edge first */
    if (outside && Math.abs(off) < 0.6) return fly(was === 0 && off > 0 ? 1 : was);
    if (Math.abs(off) < 1.05 && Math.abs(off) > 0.02) return fly(was + Math.sign(off));
    idle = window.setTimeout(() => !flying && !touching && fly(Math.round(at())), 140);
  };

  el.addEventListener("wheel", wheel, { passive: false });
  el.addEventListener("touchstart", start, { passive: true });
  el.addEventListener("touchmove", drag, { passive: false });
  el.addEventListener("touchend", end, { passive: true });
  el.addEventListener("touchcancel", end, { passive: true });
  addEventListener("scroll", scroll, { passive: true });
  was = Math.min(n, Math.max(0, Math.round(at())));
  scroll();
  return {
    fly,
    destroy() {
      stop();
      clearTimeout(idle);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", drag);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
      removeEventListener("scroll", scroll);
    },
  };
}
