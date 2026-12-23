/*
 * The opening: four letters, four scents. Each letter of SKKY is a window onto one fragrance,
 * filled with photographs of its real notes. An open letter lets them out; scrolling walks into the first one.
 */
import type { WorldId } from "@/lib/worlds";

export const GLYPHS = [
  { w: 100, stroke: "M82 42C80 24 66 16.5 50 16.5C31 16.5 19 26 19 40C19 56 33 60 50 64.5C69 69 83 74 83 91C83 106 69 113.5 50 113.5C32 113.5 18 105 16 87" },
  { w: 112, fill: "M0 0H34V46L68 0H108L67 53L112 130H71L44 80L34 92V130H0Z" },
  { w: 112, fill: "M0 0H34V46L68 0H108L67 53L112 130H71L44 80L34 92V130H0Z" },
  { w: 112, fill: "M0 0H39L56 38L73 0H112L73 78V130H39V78Z" },
] as const;
export const TINT: Record<WorldId, [string, string]> = { noel: ["#bf1a31", "#7a0a1a"], creme: ["#f8bccf", "#e2809f"], stars: ["#f3d8a5", "#cf9f52"], sea: ["#9fe5ec", "#30a9bd"] };

/* note photograph, centre x / y and height as fractions of the letter's height, turn, depth */
type Bit = [src: string, x: number, y: number, h: number, r: number, d: number];
const BITS: Record<WorldId, Bit[]> = {
  noel: [["cinnamon", 0.16, 0.13, 0.42, -20, 1.2], ["anise", 0.5, 0.08, 0.17, 12, 0.7], ["chestnut0", 0.14, 0.4, 0.25, 10, 1], ["chestnut4", 0.64, 0.3, 0.2, -20, 1.5], ["vanilla", 0.62, 0.7, 0.3, -30, 0.9], ["anise", 0.12, 0.72, 0.2, 40, 1.4], ["cinnamon", 0.3, 0.93, 0.36, 35, 1], ["chestnut0", 0.62, 0.92, 0.22, -30, 1.3]],
  creme: [["rose", 0.12, 0.13, 0.36, -10, 1], ["petal", 0.1, 0.36, 0.13, 60, 1.6], ["amber", 0.13, 0.53, 0.25, 20, 1.2], ["rose", 0.15, 0.84, 0.42, 24, 0.9], ["petal", 0.4, 0.42, 0.14, -30, 1.7], ["vanilla", 0.66, 0.13, 0.27, 20, 0.8], ["rose", 0.56, 0.6, 0.27, 50, 1.3], ["amber", 0.74, 0.9, 0.23, -10, 1.1]],
  stars: [["peony", 0.13, 0.2, 0.44, -14, 0.9], ["raspberry1", 0.12, 0.55, 0.23, 20, 1.4], ["amber", 0.14, 0.86, 0.26, -16, 1.1], ["raspberry2", 0.38, 0.47, 0.18, 0, 1.6], ["raspberry1", 0.68, 0.1, 0.24, -30, 1], ["peony", 0.56, 0.6, 0.34, 70, 0.8], ["raspberry2", 0.75, 0.9, 0.22, 40, 1.3]],
  sea: [["lemon0", 0.1, 0.09, 0.33, -18, 1], ["lemon1", 0.32, 0.36, 0.25, 30, 1.4], ["vanilla", 0.44, 0.62, 0.25, -60, 0.8], ["lemon0", 0.42, 0.9, 0.33, 14, 1.1], ["lemon1", 0.74, 0.1, 0.29, -12, 1.3]],
};

type Box = { x: number; y: number; w: number; h: number };
export type LettersFrame = { dt: number; time: number; mx: number; my: number; hot: number; q: number };

const paint = (c: CanvasRenderingContext2D, i: number) => {
  const g = GLYPHS[i % 4];
  if ("stroke" in g) {
    c.lineWidth = 33;
    c.stroke(new Path2D(g.stroke));
  } else c.fill(new Path2D(g.fill));
};

export function createLetters(canvas: HTMLCanvasElement, worlds: WorldId[], tints: [string, string][], calm: boolean, onReady: () => void) {
  const main = canvas.getContext("2d");
  if (!main) return null;
  const work = document.createElement("canvas"), tmp = work.getContext("2d")!;
  const pics: Record<string, HTMLImageElement> = {};
  const names = [...new Set(worlds.flatMap((w) => BITS[w].map((b) => b[0])))];
  const sprites: Record<string, HTMLCanvasElement> = {}, done = new Set<string>();
  const ready = (i: number) => BITS[worlds[i]].every((b) => done.has(b[0]));
  let insets: HTMLCanvasElement[] = [], boxes: Box[] = [];
  let ratio = 1, W = 0, H = 0, dead = false;
  const open = worlds.map(() => 0), intro = worlds.map(() => (calm ? 9 : 0));

  /* one photograph at display size, with its shadow */
  const sprite = (n: string) => {
    const im = pics[n], L = boxes[0]?.h ?? 0;
    if (!L || !im?.naturalWidth) return;
    const big = Math.max(...worlds.flatMap((w) => BITS[w].filter((b) => b[0] === n).map((b) => b[3])));
    const h = Math.min(im.naturalHeight, big * L * ratio * 1.2), w = (h * im.naturalWidth) / im.naturalHeight, m = h * 0.2;
    const s = document.createElement("canvas");
    s.width = w + m * 2;
    s.height = h + m * 2;
    const c = s.getContext("2d")!;
    c.shadowColor = "rgba(50,8,20,.42)";
    c.shadowBlur = h * 0.1;
    c.shadowOffsetY = h * 0.06;
    c.drawImage(im, m, m, w, h);
    sprites[n] = s;
  };
  /* the white page with each letter cut out of it, casting its shadow inwards */
  const bake = () => {
    done.forEach(sprite);
    insets = boxes.map((b, i) => {
      const k = (b.h * ratio) / 130, cut = document.createElement("canvas"), out = document.createElement("canvas");
      cut.width = out.width = Math.ceil(b.w * ratio) + 80;
      cut.height = out.height = Math.ceil(b.h * ratio) + 80;
      const c = cut.getContext("2d")!, o = out.getContext("2d")!;
      c.fillStyle = "#fff";
      c.fillRect(0, 0, cut.width, cut.height);
      c.globalCompositeOperation = "destination-out";
      c.setTransform(k, 0, 0, k, 40, 40);
      paint(c, i);
      o.shadowColor = "rgba(45,5,18,.55)";
      o.shadowBlur = 15 * ratio;
      o.shadowOffsetX = 3 * ratio;
      o.shadowOffsetY = 7 * ratio;
      o.drawImage(cut, 0, 0);
      return out;
    });
  };

  for (const n of names) {
    const im = new Image();
    im.decoding = "async";
    im.onload = im.onerror = () => {
      if (dead) return;
      done.add(n);
      sprite(n);
      onReady();
    };
    /* phones reuse the small files the slides below already load */
    im.src = innerWidth < 760 ? `/_next/image?url=%2Fhero%2Fscent%2F${n}.webp&w=256&q=85` : `/hero/scent/${n}.webp`;
    pics[n] = im;
  }

  const bits = (c: CanvasRenderingContext2D, i: number, f: LettersFrame, out: number, alpha: number) => {
    const b = boxes[i], L = b.h, half = b.w / L / 2;
    BITS[worlds[i]].forEach(([n, x, y, h, r, d], j) => {
      const s = sprites[n];
      if (!s) return;
      const t = Math.min(1, Math.max(0, (intro[i] - i * 0.13 - (1 - y) * 0.45) / 0.75)), u = t - 1, fall = 1 + 2.1 * u ** 3 + 1.1 * u * u;
      const dx = x - half, dy = y - 0.5;
      const X = b.x + (half + dx * (1 + out * (0.7 + d * 0.25))) * L + f.mx * -13 * d + Math.sin(f.time * 0.6 + j * 2 + i) * 5 * d;
      const Y = b.y + (0.5 + dy * (1 + out * (dy > 0 ? 0.12 : 0.55 + d * 0.2)) - (1 - fall) * 1.5) * L + f.my * -10 * d + Math.cos(f.time * 0.5 + j * 1.6) * 5 * d;
      const k = ((h * L) / (s.height / 1.4)) * (1 + out * 0.16);
      c.save();
      c.globalAlpha = alpha;
      c.translate(X, Y);
      c.rotate(((r + out * (j % 2 ? 26 : -22) + (1 - fall) * 80 + Math.sin(f.time * 0.4 + j) * 4) * Math.PI) / 180);
      c.drawImage(s, (-s.width * k) / 2, (-s.height * k) / 2, s.width * k, s.height * k);
      c.restore();
    });
  };

  return {
    layout(w: number, h: number, b: Box[]) {
      W = w;
      H = h;
      boxes = b;
      ratio = Math.min(devicePixelRatio || 1, w < 760 ? 1.5 : 2);
      canvas.width = work.width = Math.round(w * ratio);
      canvas.height = work.height = Math.round(h * ratio);
      bake();
    },
    clear: () => main.clearRect(0, 0, canvas.width, canvas.height),
    draw(f: LettersFrame) {
      if (!boxes.length) return;
      intro.forEach((_, i) => ready(i) && (intro[i] += f.dt));
      main.setTransform(1, 0, 0, 1, 0, 0);
      main.clearRect(0, 0, canvas.width, canvas.height);
      /* walking in: the view closes on the heart of the first letter */
      const z = Math.exp(f.q ** 1.35 * Math.log(W < 760 ? 40 : 30)), e = f.q * f.q * (3 - 2 * f.q), a = boxes[0];
      const cx = a.x + a.w / 2, cy = a.y + (a.h * 64.5) / 130, tx = cx + (W / 2 - cx) * e, ty = cy + (H / 2 - cy) * e;
      const view = (c: CanvasRenderingContext2D) => c.setTransform(z * ratio, 0, 0, z * ratio, (tx - cx * z) * ratio, (ty - cy * z) * ratio);
      const fade = Math.max(0, 1 - Math.max(0, (f.q - 0.35) / 0.3));
      const still = f.q < 0.001;
      boxes.forEach((b, i) => {
        open[i] += ((i === f.hot && f.q < 0.05 ? 1 : 0) - open[i]) * (calm ? 1 : 1 - Math.exp(-f.dt * 5.5));
        if (still) {
          /* at rest the paper frame hides everything outside the letter: no second canvas, no compositing */
          main.save();
          main.setTransform(ratio, 0, 0, ratio, 0, 0);
          main.beginPath();
          main.rect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
          main.clip();
          const g = main.createLinearGradient(b.x, b.y, b.x + b.w * 0.5, b.y + b.h);
          g.addColorStop(0, tints[i][0]);
          g.addColorStop(1, tints[i][1]);
          main.fillStyle = g;
          main.fillRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
          bits(main, i, f, open[i] * 0.5, 1);
          if (insets[i]) main.drawImage(insets[i], b.x - 40 / ratio, b.y - 40 / ratio, insets[i].width / ratio, insets[i].height / ratio);
          main.restore();
          return;
        }
        /* only touch the pixels of this letter */
        const x0 = Math.max(0, Math.floor((tx + (b.x - 14 - cx) * z) * ratio)), y0 = Math.max(0, Math.floor((ty + (b.y - 14 - cy) * z) * ratio));
        const x1 = Math.min(work.width, Math.ceil((tx + (b.x + b.w + 14 - cx) * z) * ratio)), y1 = Math.min(work.height, Math.ceil((ty + (b.y + b.h + 14 - cy) * z) * ratio));
        if (x1 <= x0 || y1 <= y0) return;
        tmp.setTransform(1, 0, 0, 1, 0, 0);
        tmp.save();
        tmp.beginPath();
        tmp.rect(x0, y0, x1 - x0, y1 - y0);
        tmp.clip();
        tmp.clearRect(x0, y0, x1 - x0, y1 - y0);
        view(tmp);
        const g = tmp.createLinearGradient(b.x, b.y, b.x + b.w * 0.5, b.y + b.h);
        g.addColorStop(0, tints[i][0]);
        g.addColorStop(1, tints[i][1]);
        tmp.fillStyle = g;
        tmp.fillRect(b.x - 14, b.y - 14, b.w + 28, b.h + 28);
        if (fade > 0) bits(tmp, i, f, open[i] * 0.5, fade);
        if (insets[i]) {
          tmp.globalAlpha = fade;
          tmp.drawImage(insets[i], b.x - 40 / ratio, b.y - 40 / ratio, insets[i].width / ratio, insets[i].height / ratio);
          tmp.globalAlpha = 1;
        }
        tmp.globalCompositeOperation = "destination-in";
        tmp.translate(b.x, b.y);
        tmp.scale(b.h / 130, b.h / 130);
        paint(tmp, i);
        tmp.restore();
        main.setTransform(1, 0, 0, 1, 0, 0);
        main.drawImage(work, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
      });
      view(main);
      open.forEach((o, i) => o > 0.02 && fade > 0 && boxes[i] && bits(main, i, f, o, Math.min(1, o * 1.6) * fade));
    },
    destroy: () => {
      dead = true;
    },
  };
}
