/** Falling snow with a cool rim, so the flakes read on a white page. Driven by the stage's own frame loop. */
export function createSnow(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d")!;
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  const sprite = (rad: number) => {
    const cv = document.createElement("canvas"), s = Math.ceil(rad * 2 + 4);
    cv.width = cv.height = s;
    const g = cv.getContext("2d")!, gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.55, "rgba(240,244,250,0.95)");
    gr.addColorStop(0.8, "rgba(178,192,212,0.42)");
    gr.addColorStop(1, "rgba(178,192,212,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
    return cv;
  };
  const sp = [2, 3.4, 6].map((r) => sprite(r * dpr));
  let w = 0, h = 0, t = 0, blank = true;
  let fl: { x: number; y: number; z: number; v: number; ph: number }[] = [];
  const resize = () => {
    w = c.width = Math.round(c.clientWidth * dpr);
    h = c.height = Math.round(c.clientHeight * dpr);
    fl = Array.from({ length: c.clientWidth < 760 ? 50 : 110 }, () => {
      const z = Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2;
      return { x: Math.random() * w, y: Math.random() * h, z, v: (20 + Math.random() * 16) * (0.6 + z * 0.6) * dpr, ph: Math.random() * 6.3 };
    });
  };
  resize();
  return {
    resize,
    frame(dt: number, amount: number) {
      if (amount <= 0) {
        if (!blank) ctx.clearRect(0, 0, w, h);
        blank = true;
        return;
      }
      blank = false;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      for (const f of fl) {
        f.y += f.v * dt;
        f.x += (Math.sin(t * 0.3) * 10 + Math.cos(t + f.ph) * 9) * dpr * dt;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        ctx.globalAlpha = (f.z === 0 ? 0.65 : 0.95) * amount;
        ctx.drawImage(sp[f.z], f.x, f.y);
      }
    },
  };
}
