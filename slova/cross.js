/* Word Hail — cross.js: складывает слова в кроссворд. Один и тот же уровень всегда выходит одинаковым */
'use strict';

class Cross {
  /* words — знакомые слова из букв уровня, main — слово со снимка, want — сколько слов, seed — номер уровня */
  static make(words, main, want, seed, W, H) {
    let s = (seed * 2654435761 + 12345) >>> 0; const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    const list = [...new Set(words)].filter((w) => w !== main && w.length > 2); let best = null;
    for (let k = 0; k < 70; k++) {
      const L = list.map((w) => [w, rnd() * 3 + w.length]).sort((a, b) => b[1] - a[1]).map((x) => x[0]), c = new Cross(W, H);
      c.put(main, 0, 0, main.length > W || (main.length <= H && rnd() < 0.3)); for (const w of L) { if (c.words.length >= want) break; c.fit(w, rnd); }
      /* в запасе слова покороче: второй проход, когда сетка уже больше */
      if (c.words.length < want) for (const w of L.slice().reverse()) { if (c.words.length >= want) break; if (!c.words.some((x) => x.w === w)) c.fit(w, rnd); }
      const v = c.words.length * 100 - Math.max(c.w / W, c.h / H) * 60 - c.w * c.h * 0.4 + c.cross * 5; if (!best || v > best.v) { best = c; best.v = v; }
    }
    return best.done();
  }
  constructor(W, H) { this.W = W; this.H = H; this.m = new Map(); this.dir = new Map(); this.words = []; this.x0 = this.y0 = this.x1 = this.y1 = 0; this.cross = 0; }
  get w() { return this.x1 - this.x0 + 1; } get h() { return this.y1 - this.y0 + 1; }
  g(x, y) { return this.m.get(x + ',' + y); }
  put(w, x, y, down) { const dx = down ? 0 : 1, dy = down ? 1 : 0; for (let i = 0; i < w.length; i++) { const k = (x + dx * i) + ',' + (y + dy * i); this.m.set(k, w[i]); this.dir.set(k, (this.dir.get(k) || 0) | (down ? 2 : 1)); } this.words.push({ w, x, y, down }); this.x0 = Math.min(this.x0, x); this.y0 = Math.min(this.y0, y); this.x1 = Math.max(this.x1, x + dx * (w.length - 1)); this.y1 = Math.max(this.y1, y + dy * (w.length - 1)); }
  /* слово встаёт только через общую букву и не касается соседних слов боком */
  test(w, x, y, down) {
    const dx = down ? 0 : 1, dy = down ? 1 : 0, n = w.length, ex = x + dx * (n - 1), ey = y + dy * (n - 1);
    if (Math.max(this.x1, ex) - Math.min(this.x0, x) >= this.W || Math.max(this.y1, ey) - Math.min(this.y0, y) >= this.H) return 0;
    if (this.g(x - dx, y - dy) || this.g(ex + dx, ey + dy)) return 0; let hit = 0;
    for (let i = 0; i < n; i++) { const a = x + dx * i, b = y + dy * i, c = this.g(a, b); if (c) { if (c !== w[i] || this.dir.get(a + ',' + b) & (down ? 2 : 1)) return 0; hit++; } else if (this.g(a + dy, b + dx) || this.g(a - dy, b - dx)) return 0; }
    return hit === n ? 0 : hit;
  }
  fit(w, rnd) {
    let top = null; for (const o of this.words) for (let i = 0; i < o.w.length; i++) for (let j = 0; j < w.length; j++) if (o.w[i] === w[j]) {
      const down = !o.down, x = o.x + (o.down ? 0 : i) - (down ? 0 : j), y = o.y + (o.down ? i : 0) - (down ? j : 0), h = this.test(w, x, y, down); if (!h) continue;
      const e = down ? [x, y + w.length - 1] : [x + w.length - 1, y], area = (Math.max(this.x1, e[0]) - Math.min(this.x0, x) + 1) / this.W + (Math.max(this.y1, e[1]) - Math.min(this.y0, y) + 1) / this.H, v = h * 0.8 - area + rnd() * 0.25; if (!top || v > top.v) top = { v, x, y, down, h };
    }
    if (top) { this.put(w, top.x, top.y, top.down); this.cross += top.h; } return !!top;
  }
  /* готовая сетка: слова с номерами клеток и буквы клеток */
  done() {
    const w = this.w, h = this.h, cells = {}, words = this.words.map((o) => ({ w: o.w, c: [...o.w].map((ch, i) => { const k = (o.y - this.y0 + (o.down ? i : 0)) * w + o.x - this.x0 + (o.down ? 0 : i); cells[k] = ch; return k; }) })); return { w, h, cells, words };
  }
}
