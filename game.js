/* =========================================================
   Put Block — game.js
   ЧАСТЬ 1/3: конфиг, фигуры, цвета, поле 8×8,
   умный генератор троек, спрайт-кэш 6 скинов (Offscreen Canvas).
   ЧАСТЬ 2/3: этапы и вызов дня, игровая сессия (очки, комбо,
   монеты, бустеры, отмена, Блиц), рендер на Canvas, управление.
   ЧАСТЬ 3/3: интерфейс (экраны, окна, магазин, награды),
   приложение и запуск.
   Подключается последним. Без import/export.
   ========================================================= */

'use strict';

/* ---------------------------------------------------------
   CONFIG — единый конфиг игры
   --------------------------------------------------------- */
const CONFIG = Object.freeze({
  GAME_TITLE: 'Put Block',
  PACKAGE_NAME: 'com.mamatkulov.putblock',
  VERSION: '6.2.1',

  ADS_ENABLED: false,
  USE_AUDIO_ASSETS: false,

  BOARD_SIZE: 8,
  TRAY_SIZE: 3,
  /* Карман для одной фигуры: доля ширины лотка справа */
  POCKET_RATIO: 0.2,
  /* Карман: сколько раз за партию (тест логики №2: без предела бот
     набирал в 6 раз больше очков — рекорды обесценивались) */
  POCKET_PER_GAME: 3,
  DRAG_OFFSET_CELLS: 1.5,
  /* Зазор между нижним краем фигуры и пальцем (в клетках) */
  DRAG_GAP_CELLS: 1.0,
  MAX_DPR: 2,
  SPLASH_MS: 2500,
  SPLASH_FADE_MS: 900,

  SCORE_PER_CELL: 10,
  LINE_SCORES: [0, 100, 300, 600, 1000],
  COMBO_BONUS: 50,
  COINS_PER_LINE: 2,
  /* «Ещё шанс» (один раз за партию): цена в монетах и область,
     которая освобождается (центр 4×4) */
  SECOND_CHANCE_PRICE: 60,
  SECOND_CHANCE_AREA: 4,
  /* «Чистое поле!»: бонус очков и монет за полностью пустое поле */
  ALL_CLEAR_SCORE: 300,
  ALL_CLEAR_COINS: 10,

  BLITZ_START_SECONDS: 60,
  BLITZ_SECONDS_PER_LINE: 3,
  BLITZ_BOOSTER_SECONDS: 15,
  BLITZ_WARNING_SECONDS: 10,

  GENERATOR_ATTEMPTS: 20,
  GENERATOR_BUDGET: 30000,

  CLASSIC_COMPLEX_START: 15,
  CLASSIC_COMPLEX_MAX: 45,
  BLITZ_COMPLEX: 25,
  DAILY_COMPLEX: 30,

  DAILY_CHALLENGE_REWARD: 40,
  DAILY_TARGET_SCORE: 1200,
  /* true, когда в assets/audio/voice/ появятся записи фраз (good, great,
     super, amazing, combo, clear .mp3); до этого говорит голос телефона */
  VOICE_FILES: false,
  DAILY_TARGET_CRYSTALS: 6,
  DAILY_PRESET_BLOCKS: 8,

  STAGE_COUNT: STAGE_LIMIT,
  /* Праздничный финал — на 150-м; этапы 151–180 (3.0) — туман и гравитация */
  FINALE_STAGE: 150,
  CRYSTAL_SPAWN_EVERY: 3,

  BOOSTERS: {
    shuffle: { price: 40, icon: '⚡' },
    time: { price: 25, icon: '⏱' },
    undo: { price: 25, icon: '↩' },
    bomb: { price: 50, icon: '💣' },
    rotate: { price: 30, icon: '🔄' }
  },
  BOOSTER_ORDER: ['shuffle', 'time', 'undo', 'bomb', 'rotate'],

  /* Особые клетки в фигурах (18.12.2026):
     взрывной блок — при сгорании линии взрывает квадрат 3×3 вокруг;
     звезда — при сгорании идёт в коллекцию (альбом рамок в профиле) */
  BARREL_CHANCE: 0.1,
  STAR_CHANCE: 0.06,
  BARREL_CELL_SCORE: 5,

  /* Цель дня в мини-играх: награда (монеты) */
  MINI_GOAL_REWARD: 10,

  /* Финал «Приключений»: награда за все 100 этапов (один раз) */
  FINALE_REWARD: 500,

  /* «Упростить этап»: после скольких поражений подряд предлагать */
  EASY_AFTER_FAILS: 3,

  /* Правила дня для «Вызова дня» (одно на день по дате UTC) */
  DAILY_RULES: ['barrels', 'stars', 'nobooster', 'hard', 'easy', 'fog', 'gravity'],
  /* Режим «Рост» (3.0): поле начинается с 5×5 и растёт до 8×8.
     size — сторона, at — отступ, score — сколько очков нужно */
  GROW_STEPS: [{ size: 5, at: 1, score: 0 }, { size: 6, at: 1, score: 800 }, { size: 7, at: 0, score: 2400 }, { size: 8, at: 0, score: 5000 }],
  /* Сколько раз подряд падающие блоки могут собрать новые линии */
  GRAVITY_CHAIN_MAX: 6,

  /* Режим «Прилив»: каждые N ходов снизу поднимается ряд камней */
  TIDE_START_EVERY: 7,
  TIDE_MIN_EVERY: 4,
  TIDE_GRACE_MOVES: 4,
  TIDE_SPEEDUP_SCORE: 2000,

  /* Скрытая помощь: если поле заполнено больше чем на 55%,
     доля сложных фигур временно снижается */
  HELP_FILL: 0.55,
  HELP_COMPLEX_DROP: 15,

  SKINS: [
    /* 4.7: порядок в магазине — от дешёвых к дорогим.
       Цены 27.12.2026 — по расчёту: обычный игрок (30 мин в день) собирает
       все стили и аксессуары примерно за 4–5 недель */
    { id: 'classic', price: 0 },
    { id: 'neon', price: 150 },
    { id: 'candy', price: 250 },
    { id: 'crystal', price: 350 },
    { id: 'remix', price: 450 },
    { id: 'retro', price: 600 },
    { id: 'block2', price: 750 },
    { id: 'snow', price: 950 },
    { id: 'gold', price: 1300 },
    { id: 'neon2', price: 1700 },
    { id: 'wood', price: 2000 },
    { id: 'pixel', price: 3000 }
  ],

  /* У некоторых стилей своё поле: одинаковое в обеих темах */
  SKIN_BOARDS: {
    neon2: { bg: '#080613', cell: '#120e25' },
    block2: { bg: '#07282b', cell: '#0f3b3f' }
  },

  /* «Ремикс»: каждый цвет блока в своём стиле (по порядку COLORS:
     красный, оранжевый, жёлтый, зелёный, бирюзовый, фиолетовый, розовый) */
  REMIX_STYLES: ['retro', 'candy', 'gold', 'classic', 'crystal', 'neon', 'candy'],

  /* Оранжевый темнее и краснее (#ff7b1c вместо #ffa726) — раньше его путали с жёлтым */
  /* Палитра подобрана перебором по замеру ΔE2000 (18.12.2026): минимальная
     разница цветов — 20,8 при обычном зрении, 11,3 при протанопии и 12,6
     при дейтеранопии (было 19,5 / 3,9 / 3,4). Зелёный светлее красного,
     розовый светлее и теплее фиолетового */
  COLORS: ['#e53935', '#ff7b1c', '#ffd740', '#66d17a', '#26c6da', '#7e57c2', '#f06292'],

  GEMS: {
    blue: '#4fc3f7',
    emerald: '#2ecc71',
    ruby: '#e53950',
    gold: '#ffc107'
  },
  GEM_ORDER: ['blue', 'emerald', 'ruby', 'gold'],

  STONE_COLOR: '#8a8f98'
});

/* ---------------------------------------------------------
   Фигуры. '#' — клетка, '.' — пусто.
   simple — пул простых фигур для отката генератора.
   --------------------------------------------------------- */
const SHAPE_DEFS = [
  { id: 'o1', cat: 'simple', rows: ['#'] },
  { id: 'i2h', cat: 'simple', rows: ['##'] },
  { id: 'i2v', cat: 'simple', rows: ['#', '#'] },
  { id: 'i3h', cat: 'simple', rows: ['###'] },
  { id: 'i3v', cat: 'simple', rows: ['#', '#', '#'] },
  { id: 'o2', cat: 'simple', rows: ['##', '##'] },
  { id: 'l3a', cat: 'simple', rows: ['#.', '##'] },
  { id: 'l3b', cat: 'simple', rows: ['.#', '##'] },
  { id: 'l3c', cat: 'simple', rows: ['##', '#.'] },
  { id: 'l3d', cat: 'simple', rows: ['##', '.#'] },

  { id: 'i4h', cat: 'normal', rows: ['####'] },
  { id: 'i4v', cat: 'normal', rows: ['#', '#', '#', '#'] },
  { id: 'l4a', cat: 'normal', rows: ['#.', '#.', '##'] },
  { id: 'l4b', cat: 'normal', rows: ['.#', '.#', '##'] },
  { id: 'l4c', cat: 'normal', rows: ['##', '#.', '#.'] },
  { id: 'l4d', cat: 'normal', rows: ['##', '.#', '.#'] },
  { id: 'l4e', cat: 'normal', rows: ['###', '#..'] },
  { id: 'l4f', cat: 'normal', rows: ['###', '..#'] },
  { id: 'l4g', cat: 'normal', rows: ['#..', '###'] },
  { id: 'l4h', cat: 'normal', rows: ['..#', '###'] },
  { id: 't4a', cat: 'normal', rows: ['###', '.#.'] },
  { id: 't4b', cat: 'normal', rows: ['.#.', '###'] },
  { id: 't4c', cat: 'normal', rows: ['#.', '##', '#.'] },
  { id: 't4d', cat: 'normal', rows: ['.#', '##', '.#'] },
  { id: 's4a', cat: 'normal', rows: ['.##', '##.'] },
  { id: 's4b', cat: 'normal', rows: ['##.', '.##'] },
  { id: 's4c', cat: 'normal', rows: ['#.', '##', '.#'] },
  { id: 's4d', cat: 'normal', rows: ['.#', '##', '#.'] },
  { id: 'r6h', cat: 'normal', rows: ['###', '###'] },
  { id: 'r6v', cat: 'normal', rows: ['##', '##', '##'] },
  { id: 'd2a', cat: 'normal', rows: ['#.', '.#'] },
  { id: 'd2b', cat: 'normal', rows: ['.#', '#.'] },

  { id: 'i5h', cat: 'complex', rows: ['#####'] },
  { id: 'i5v', cat: 'complex', rows: ['#', '#', '#', '#', '#'] },
  { id: 'o3', cat: 'complex', rows: ['###', '###', '###'] },
  { id: 'l5a', cat: 'complex', rows: ['#..', '#..', '###'] },
  { id: 'l5b', cat: 'complex', rows: ['..#', '..#', '###'] },
  { id: 'l5c', cat: 'complex', rows: ['###', '#..', '#..'] },
  { id: 'l5d', cat: 'complex', rows: ['###', '..#', '..#'] },
  { id: 'x5', cat: 'complex', rows: ['.#.', '###', '.#.'] },
  { id: 'd3a', cat: 'complex', rows: ['#..', '.#.', '..#'] },
  { id: 'd3b', cat: 'complex', rows: ['..#', '.#.', '#..'] }
];

/* ---------------------------------------------------------
   ShapeLibrary — разобранные фигуры и выбор по категориям
   --------------------------------------------------------- */
class ShapeLibrary {
  constructor(defs) {
    this.all = [];
    this.byId = {};
    this.byCat = { simple: [], normal: [], complex: [] };
    for (let i = 0; i < defs.length; i++) {
      const shape = ShapeLibrary.parse(defs[i]);
      this.all.push(shape);
      this.byId[shape.id] = shape;
      this.byCat[shape.cat].push(shape);
    }
  }

  static parse(def) {
    const cells = [];
    for (let r = 0; r < def.rows.length; r++) {
      for (let c = 0; c < def.rows[r].length; c++) {
        if (def.rows[r][c] === '#') {
          cells.push([r, c]);
        }
      }
    }
    return {
      id: def.id,
      cat: def.cat,
      cells: cells,
      h: def.rows.length,
      w: def.rows[0].length,
      size: cells.length
    };
  }

  get(id) {
    return this.byId[id] || null;
  }

  /* Фигура, повёрнутая на 90° по часовой, и куда переходит каждая клетка.
     null — если такой фигуры нет в наборе или поворот ничего не меняет */
  rotated(id) {
    const shape = this.byId[id];
    if (!shape) {
      return null;
    }
    const cells = shape.cells.map((p) => [p[1], shape.h - 1 - p[0]]);
    const key = (list) => list.map((p) => p[0] + ':' + p[1]).sort().join(',');
    const target = key(cells);
    for (let i = 0; i < this.all.length; i++) {
      const other = this.all[i];
      if (other.id !== id && other.size === shape.size && other.h === shape.w && other.w === shape.h && key(other.cells) === target) {
        const map = cells.map((p) => other.cells.findIndex((q) => q[0] === p[0] && q[1] === p[1]));
        return { id: other.id, map: map };
      }
    }
    return null;
  }

  /* complexPercent — доля сложных фигур, остальное:
     45% простых и 55% обычных */
  pick(rng, complexPercent) {
    const roll = rng.next() * 100;
    if (roll < complexPercent) {
      return rng.pick(this.byCat.complex);
    }
    return rng.next() < 0.45 ? rng.pick(this.byCat.simple) : rng.pick(this.byCat.normal);
  }
}

/* Цены, награды, фигуры и правила заморожены целиком (аудит 19.12.2026):
   в консоли нельзя подменить цену стиля или помощника */
deepFreeze(CONFIG);
deepFreeze(SHAPE_DEFS);
const SHAPES = new ShapeLibrary(SHAPE_DEFS);

/* Обычный (не детерминированный) генератор с тем же
   интерфейсом, что SeededRandom из storage.js */
class MathRandom {
  next() {
    return Math.random();
  }

  int(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }
}

/* ---------------------------------------------------------
   ColorUtil — осветление/затемнение цветов для скинов
   --------------------------------------------------------- */
class ColorUtil {
  static toRgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h[0] + h[0] + h[1] + h[1] + h[2] + h[2] : h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  static clamp(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
  }

  /* amount от -1 (к чёрному) до 1 (к белому) */
  static shade(hex, amount) {
    const c = ColorUtil.toRgb(hex);
    const target = amount < 0 ? 0 : 255;
    const k = Math.abs(amount);
    return 'rgb(' +
      ColorUtil.clamp(c.r + (target - c.r) * k) + ',' +
      ColorUtil.clamp(c.g + (target - c.g) * k) + ',' +
      ColorUtil.clamp(c.b + (target - c.b) * k) + ')';
  }

  static mix(hexA, hexB, k) {
    const a = ColorUtil.toRgb(hexA);
    const b = ColorUtil.toRgb(hexB);
    return 'rgb(' +
      ColorUtil.clamp(a.r + (b.r - a.r) * k) + ',' +
      ColorUtil.clamp(a.g + (b.g - a.g) * k) + ',' +
      ColorUtil.clamp(a.b + (b.b - a.b) * k) + ')';
  }

  static alpha(hex, a) {
    const c = ColorUtil.toRgb(hex);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }
}

/* ---------------------------------------------------------
   Board — поле 8×8.
   Клетка: null или объект
     { k: 'b', c: индекс цвета }     — обычный блок
     { k: 's' }                      — камень
     { k: 'g', g: 'blue'|'emerald'|'ruby'|'gold' } — кристалл
   Камень занят для проверки линии, но ставить на него нельзя.
   --------------------------------------------------------- */
class Board {
  constructor(size) {
    this.size = size || CONFIG.BOARD_SIZE;
    this.cells = new Array(this.size * this.size).fill(null);
  }

  index(r, c) {
    return r * this.size + c;
  }

  inside(r, c) {
    return r >= 0 && c >= 0 && r < this.size && c < this.size;
  }

  get(r, c) {
    return this.inside(r, c) ? this.cells[this.index(r, c)] : null;
  }

  set(r, c, cell) {
    if (this.inside(r, c)) {
      this.cells[this.index(r, c)] = cell;
    }
  }

  isEmpty(r, c) {
    return this.inside(r, c) && this.cells[this.index(r, c)] === null;
  }

  canPlace(shape, row, col) {
    if (row < 0 || col < 0 || row + shape.h > this.size || col + shape.w > this.size) {
      return false;
    }
    for (let i = 0; i < shape.cells.length; i++) {
      if (this.cells[(row + shape.cells[i][0]) * this.size + col + shape.cells[i][1]] !== null) {
        return false;
      }
    }
    return true;
  }

  /* special — особая клетка фигуры: { i: номер клетки, t: 'x' (взрывной) | 'st' (звезда) } */
  place(shape, row, col, colorIndex, special) {
    for (let i = 0; i < shape.cells.length; i++) {
      const cell = { k: 'b', c: colorIndex };
      if (special && special.i === i) {
        cell[special.t] = 1;
      }
      this.set(row + shape.cells[i][0], col + shape.cells[i][1], cell);
    }
  }

  /* Какие строки и столбцы сгорят, если поставить фигуру сюда.
     Поле временно дополняется и сразу возвращается в исходный вид:
     без копирования массива, дёшево для слабых телефонов */
  /* Зона взрыва бочек, которые сгорят вместе с линиями (с цепочкой).
     sp — особая клетка фигуры (бочка t:'x'). Только для подсказки:
     поле не меняется. Возвращает список индексов клеток вне линий */
  previewBlast(lines, shape, row, col, sp) {
    if (!lines || lines.count === 0) {
      return null;
    }
    const n = this.size;
    const inLine = (r, c) => lines.rows.indexOf(r) !== -1 || lines.cols.indexOf(c) !== -1;
    const placedBarrel = sp && sp.t === 'x' && shape.cells[sp.i] ? (row + shape.cells[sp.i][0]) * n + col + shape.cells[sp.i][1] : -1;
    const isBarrel = (idx) => idx === placedBarrel || !!(this.cells[idx] && this.cells[idx].x);
    const queue = [];
    const seen = {};
    for (let idx = 0; idx < n * n; idx++) {
      if (isBarrel(idx) && inLine(Math.floor(idx / n), idx % n)) {
        queue.push(idx);
        seen[idx] = true;
      }
    }
    if (!queue.length) {
      return null;
    }
    const zone = {};
    while (queue.length) {
      const idx = queue.shift();
      const r0 = Math.floor(idx / n);
      const c0 = idx % n;
      for (let r = r0 - 1; r <= r0 + 1; r++) {
        for (let c = c0 - 1; c <= c0 + 1; c++) {
          if (r < 0 || c < 0 || r >= n || c >= n) {
            continue;
          }
          const k = r * n + c;
          if (!inLine(r, c)) {
            zone[k] = true;
          }
          if (!seen[k] && isBarrel(k)) {
            seen[k] = true;
            queue.push(k);
          }
        }
      }
    }
    return Object.keys(zone).map(Number);
  }

  previewLines(shape, row, col) {
    const temp = { k: 'b', c: 0 };
    const placed = [];
    for (let i = 0; i < shape.cells.length; i++) {
      const idx = (row + shape.cells[i][0]) * this.size + col + shape.cells[i][1];
      if (this.cells[idx] === null) {
        this.cells[idx] = temp;
        placed.push(idx);
      }
    }
    const lines = this.findFullLines();
    for (let i = 0; i < placed.length; i++) {
      this.cells[placed[i]] = null;
    }
    return lines;
  }

  hasPlacement(shape) {
    for (let r = 0; r <= this.size - shape.h; r++) {
      for (let c = 0; c <= this.size - shape.w; c++) {
        if (this.canPlace(shape, r, c)) {
          return true;
        }
      }
    }
    return false;
  }

  /* k:'w' — закрытая клетка режима «Рост»: линия из одних закрытых не считается */
  findFullLines() {
    const rows = [];
    const cols = [];
    for (let r = 0; r < this.size; r++) {
      let full = true;
      let open = false;
      for (let c = 0; c < this.size; c++) {
        const cell = this.cells[r * this.size + c];
        if (cell === null) {
          full = false;
          break;
        }
        open = open || cell.k !== 'w';
      }
      if (full && open) {
        rows.push(r);
      }
    }
    for (let c = 0; c < this.size; c++) {
      let full = true;
      let open = false;
      for (let r = 0; r < this.size; r++) {
        const cell = this.cells[r * this.size + c];
        if (cell === null) {
          full = false;
          break;
        }
        open = open || cell.k !== 'w';
      }
      if (full && open) {
        cols.push(c);
      }
    }
    return { rows: rows, cols: cols, count: rows.length + cols.length };
  }

  static emptyRemoval() {
    return { removed: [], crystals: { blue: 0, emerald: 0, ruby: 0, gold: 0 }, crystalTotal: 0, stones: 0, blocks: 0, ice: 0, stars: 0, blasts: [], blastCells: 0 };
  }

  /* Убирает клетки по списку индексов и считает, что было убрано */
  removeIndices(indices) {
    const result = Board.emptyRemoval();
    for (let i = 0; i < indices.length; i++) {
      const idx = indices[i];
      const cell = this.cells[idx];
      if (!cell || cell.k === 'w') {
        continue;
      }
      result.removed.push({ r: Math.floor(idx / this.size), c: idx % this.size, cell: cell });
      if (cell.st) {
        result.stars += 1;
      }
      if (cell.i) {
        result.ice += 1;
      }
      if (cell.k === 'g') {
        result.crystals[cell.g] += 1;
        result.crystalTotal += 1;
      } else if (cell.k === 's') {
        result.stones += 1;
      } else {
        result.blocks += 1;
      }
      this.cells[idx] = null;
    }
    return result;
  }

  /* Сгорание линий. Лёд: клетка во льду не убирается — лёд
     раскалывается (второе сгорание уберёт её). Взрывной блок:
     после сгорания взрывает квадрат 3×3 (цепочкой, если рядом
     другой взрывной), лёд в зоне взрыва тоже разбивается */
  clearLines(lines) {
    const marked = {};
    let indices = [];
    for (let i = 0; i < lines.rows.length; i++) {
      for (let c = 0; c < this.size; c++) {
        const idx = this.index(lines.rows[i], c);
        if (!marked[idx]) {
          marked[idx] = true;
          indices.push(idx);
        }
      }
    }
    for (let i = 0; i < lines.cols.length; i++) {
      for (let r = 0; r < this.size; r++) {
        const idx = this.index(r, lines.cols[i]);
        if (!marked[idx]) {
          marked[idx] = true;
          indices.push(idx);
        }
      }
    }
    let iceBroken = 0;
    indices = indices.filter((idx) => {
      const cell = this.cells[idx];
      if (cell && cell.i) {
        delete cell.i;
        iceBroken += 1;
        return false;
      }
      return true;
    });
    const result = this.removeIndices(indices);
    result.ice = iceBroken;
    /* Цепочка взрывов */
    const queue = result.removed.filter((it) => it.cell.x).map((it) => ({ r: it.r, c: it.c }));
    while (queue.length) {
      const center = queue.shift();
      result.blasts.push(center);
      const extra = [];
      for (let r = center.r - 1; r <= center.r + 1; r++) {
        for (let c = center.c - 1; c <= center.c + 1; c++) {
          const cell = this.get(r, c);
          if (!cell) {
            continue;
          }
          if (cell.i) {
            delete cell.i;
            result.ice += 1;
            continue;
          }
          extra.push(this.index(r, c));
        }
      }
      const boom = this.removeIndices(extra);
      for (let i = 0; i < boom.removed.length; i++) {
        result.removed.push(boom.removed[i]);
        if (boom.removed[i].cell.x) {
          queue.push({ r: boom.removed[i].r, c: boom.removed[i].c });
        }
      }
      const gems = Object.keys(boom.crystals);
      for (let g = 0; g < gems.length; g++) {
        result.crystals[gems[g]] += boom.crystals[gems[g]];
      }
      result.crystalTotal += boom.crystalTotal;
      result.stones += boom.stones;
      result.blocks += boom.blocks;
      result.stars += boom.stars;
      result.blastCells += boom.removed.length;
    }
    return result;
  }

  /* «Прилив»: всё поле сдвигается на ряд вверх, снизу — ряд камней
     с 1–2 дырками. false — если верхний ряд был занят (конец игры) */
  riseTide(rng) {
    for (let c = 0; c < this.size; c++) {
      if (this.cells[c] !== null) {
        return false;
      }
    }
    for (let r = 0; r < this.size - 1; r++) {
      for (let c = 0; c < this.size; c++) {
        this.cells[r * this.size + c] = this.cells[(r + 1) * this.size + c];
      }
    }
    const holes = rng.next() < 0.5 ? 1 : 2;
    const gaps = rng.shuffle(Array.from({ length: this.size }, (v, i) => i)).slice(0, holes);
    for (let c = 0; c < this.size; c++) {
      this.cells[(this.size - 1) * this.size + c] = gaps.indexOf(c) === -1 ? { k: 's' } : null;
    }
    return true;
  }

  /* Доля занятых клеток (для скрытой помощи); закрытые не считаются */
  fillRatio() {
    let n = 0;
    let open = 0;
    for (let i = 0; i < this.cells.length; i++) {
      const cell = this.cells[i];
      if (cell && cell.k === 'w') {
        continue;
      }
      open++;
      if (cell !== null) {
        n++;
      }
    }
    return open ? n / open : 1;
  }

  /* «Рост»: открыты только клетки квадрата size×size с отступом at */
  setZone(size, at) {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const idx = this.index(r, c);
        const open = r >= at && c >= at && r < at + size && c < at + size;
        if (!open && this.cells[idx] === null) {
          this.cells[idx] = { k: 'w' };
        } else if (open && this.cells[idx] && this.cells[idx].k === 'w') {
          this.cells[idx] = null;
        }
      }
    }
  }

  /* «Гравитация»: блоки падают вниз в своих столбцах. Камни, лёд и закрытые
     клетки висят на месте. Возвращает { индекс: на сколько клеток упал } */
  fall() {
    const moved = {};
    let count = 0;
    for (let c = 0; c < this.size; c++) {
      let floor = this.size - 1;
      for (let r = this.size - 1; r >= 0; r--) {
        const idx = this.index(r, c);
        const cell = this.cells[idx];
        if (!cell) {
          continue;
        }
        if (cell.k === 's' || cell.k === 'w' || cell.i) {
          floor = r - 1;
          continue;
        }
        if (floor > r) {
          const to = this.index(floor, c);
          this.cells[to] = cell;
          this.cells[idx] = null;
          moved[to] = floor - r;
          count++;
        }
        floor--;
      }
    }
    return { moved: moved, count: count };
  }

  /* Прямоугольник клеток (для «Ещё шанса»): убирается всё, что в нём есть */
  clearArea(row, col, height, width) {
    const indices = [];
    for (let r = row; r < row + height; r++) {
      for (let c = col; c < col + width; c++) {
        const cell = this.inside(r, c) ? this.cells[this.index(r, c)] : null;
        if (cell !== null && cell.k !== 'w') {
          indices.push(this.index(r, c));
        }
      }
    }
    return this.removeIndices(indices);
  }

  isClear() {
    for (let i = 0; i < this.cells.length; i++) {
      if (this.cells[i] !== null && this.cells[i].k !== 'w') {
        return false;
      }
    }
    return true;
  }

  /* Квадрат 3×3 с центром в (row, col). null — если блоков нет */
  bomb(row, col) {
    const indices = [];
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) {
        const cell = this.inside(r, c) ? this.cells[this.index(r, c)] : null;
        if (cell !== null && cell.k !== 'w') {
          indices.push(this.index(r, c));
        }
      }
    }
    if (indices.length === 0) {
      return null;
    }
    return this.removeIndices(indices);
  }

  emptyIndices() {
    const list = [];
    for (let i = 0; i < this.cells.length; i++) {
      if (this.cells[i] === null) {
        list.push(i);
      }
    }
    return list;
  }

  countCrystals() {
    const result = { blue: 0, emerald: 0, ruby: 0, gold: 0 };
    for (let i = 0; i < this.cells.length; i++) {
      const cell = this.cells[i];
      if (cell && cell.k === 'g') {
        result[cell.g] += 1;
      }
    }
    return result;
  }

  /* Занятость клеток для генератора: 1 — занято, 0 — свободно */
  toOccupancy() {
    const occ = new Uint8Array(this.cells.length);
    for (let i = 0; i < this.cells.length; i++) {
      occ[i] = this.cells[i] === null ? 0 : (this.cells[i].k === 'w' ? 2 : 1);
    }
    return occ;
  }

  serialize() {
    return this.cells.map((cell) => (cell ? Object.assign({}, cell) : null));
  }

  static deserialize(data, size) {
    const board = new Board(size);
    if (Array.isArray(data) && data.length === board.cells.length) {
      for (let i = 0; i < data.length; i++) {
        const cell = data[i];
        if (cell && (cell.k === 'b' || cell.k === 's' || cell.k === 'g' || cell.k === 'w')) {
          board.cells[i] = Object.assign({}, cell);
        }
      }
    }
    return board;
  }
}

/* ---------------------------------------------------------
   PieceGenerator — умный генератор троек.
   Строгий критерий: тройка целиком выкладывается на текущее
   поле хотя бы в одном из 6 порядков (с учётом сгорания линий
   после каждой постановки).
   20 попыток из текущего пула, затем откат на пул простых фигур.
   Бюджет перебора ограничивает худший случай на слабых телефонах:
   при исчерпании тройка считается непроходной (строгость
   сохраняется — мы можем отбросить годную, но не пропустим плохую).
   --------------------------------------------------------- */
class PieceGenerator {
  constructor(library) {
    this.library = library;
    this.size = CONFIG.BOARD_SIZE;
    this.budget = 0;
  }

  static permutations(n) {
    if (n === 1) {
      return [[0]];
    }
    if (n === 2) {
      return [[0, 1], [1, 0]];
    }
    return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  }

  canPlaceOcc(occ, shape, row, col) {
    const size = this.size;
    for (let i = 0; i < shape.cells.length; i++) {
      if (occ[(row + shape.cells[i][0]) * size + col + shape.cells[i][1]]) {
        return false;
      }
    }
    return true;
  }

  placeAndClear(occ, shape, row, col) {
    const size = this.size;
    const next = occ.slice();
    for (let i = 0; i < shape.cells.length; i++) {
      next[(row + shape.cells[i][0]) * size + col + shape.cells[i][1]] = 1;
    }
    const fullRows = [];
    const fullCols = [];
    for (let r = 0; r < size; r++) {
      let full = true;
      let open = false;
      for (let c = 0; c < size; c++) {
        const v = next[r * size + c];
        if (!v) {
          full = false;
          break;
        }
        open = open || v === 1;
      }
      if (full && open) {
        fullRows.push(r);
      }
    }
    for (let c = 0; c < size; c++) {
      let full = true;
      let open = false;
      for (let r = 0; r < size; r++) {
        const v = next[r * size + c];
        if (!v) {
          full = false;
          break;
        }
        open = open || v === 1;
      }
      if (full && open) {
        fullCols.push(c);
      }
    }
    for (let i = 0; i < fullRows.length; i++) {
      for (let c = 0; c < size; c++) {
        if (next[fullRows[i] * size + c] !== 2) {
          next[fullRows[i] * size + c] = 0;
        }
      }
    }
    for (let i = 0; i < fullCols.length; i++) {
      for (let r = 0; r < size; r++) {
        if (next[r * size + fullCols[i]] !== 2) {
          next[r * size + fullCols[i]] = 0;
        }
      }
    }
    return next;
  }

  dfs(occ, shapes, order, depth) {
    if (depth === order.length) {
      return true;
    }
    const shape = shapes[order[depth]];
    for (let r = 0; r <= this.size - shape.h; r++) {
      for (let c = 0; c <= this.size - shape.w; c++) {
        if (!this.canPlaceOcc(occ, shape, r, c)) {
          continue;
        }
        this.budget--;
        if (this.budget <= 0) {
          return false;
        }
        if (depth === order.length - 1) {
          return true;
        }
        if (this.dfs(this.placeAndClear(occ, shape, r, c), shapes, order, depth + 1)) {
          return true;
        }
      }
    }
    return false;
  }

  /* true — фигуры можно выложить целиком хотя бы в одном порядке */
  fitsAll(occ, shapes) {
    for (let i = 0; i < shapes.length; i++) {
      let any = false;
      for (let r = 0; r <= this.size - shapes[i].h && !any; r++) {
        for (let c = 0; c <= this.size - shapes[i].w; c++) {
          if (this.canPlaceOcc(occ, shapes[i], r, c)) {
            any = true;
            break;
          }
        }
      }
      if (!any) {
        return false;
      }
    }
    this.budget = CONFIG.GENERATOR_BUDGET;
    const orders = PieceGenerator.permutations(shapes.length);
    const seen = {};
    for (let i = 0; i < orders.length; i++) {
      const key = orders[i].map((k) => shapes[k].id).join('|');
      if (seen[key]) {
        continue;
      }
      seen[key] = true;
      if (this.dfs(occ, shapes, orders[i], 0)) {
        return true;
      }
      if (this.budget <= 0) {
        return false;
      }
    }
    return false;
  }

  makePieces(shapes, rng) {
    return shapes.map((shape) => ({
      shapeId: shape.id,
      color: rng.int(0, CONFIG.COLORS.length - 1),
      used: false
    }));
  }

  generate(board, complexPercent, rng) {
    const occ = board.toOccupancy();
    /* Честное правило для всех: тройку всегда можно выложить целиком */
    for (let attempt = 0; attempt < CONFIG.GENERATOR_ATTEMPTS; attempt++) {
      const shapes = [];
      for (let i = 0; i < CONFIG.TRAY_SIZE; i++) {
        shapes.push(this.library.pick(rng, complexPercent));
      }
      if (this.fitsAll(occ, shapes)) {
        return this.makePieces(shapes, rng);
      }
    }
    return this.fallback(occ, rng);
  }

  /* Откат: перебор троек из простых фигур в случайном порядке,
     первая, прошедшая ту же строгую проверку */
  fallback(occ, rng) {
    const simple = this.library.byCat.simple;
    const triples = [];
    for (let a = 0; a < simple.length; a++) {
      for (let b = a; b < simple.length; b++) {
        for (let c = b; c < simple.length; c++) {
          triples.push([simple[a], simple[b], simple[c]]);
        }
      }
    }
    triples.sort((x, y) => (x[0].size + x[1].size + x[2].size) - (y[0].size + y[1].size + y[2].size));
    const groups = {};
    const sizes = [];
    for (let i = 0; i < triples.length; i++) {
      const total = triples[i][0].size + triples[i][1].size + triples[i][2].size;
      if (!groups[total]) {
        groups[total] = [];
        sizes.push(total);
      }
      groups[total].push(triples[i]);
    }
    sizes.sort((x, y) => y - x);
    for (let s = 0; s < sizes.length; s++) {
      const group = rng.shuffle(groups[sizes[s]]);
      for (let i = 0; i < group.length; i++) {
        if (this.fitsAll(occ, group[i])) {
          return this.makePieces(rng.shuffle(group[i]), rng);
        }
      }
    }
    const single = this.library.get('o1');
    return this.makePieces([single, single, single], rng);
  }
}

/* ---------------------------------------------------------
   SpriteCache — все скины рисуются один раз в offscreen
   <canvas> при старте, смене размера, скина или темы.
   В игровом цикле используется только drawImage().
   Ключи: 'b0'..'b6' — блоки цветов, 'g:blue' — кристаллы,
   's' — камень.
   --------------------------------------------------------- */
class SpriteCache {
  constructor() {
    this.sprites = {};
    this.skin = '';
    this.pixelSize = 0;
    this.theme = '';
  }

  static createCanvas(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h));
    return canvas;
  }

  static roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  /* Пересобирает кэш, только если что-то изменилось */
  build(skin, pixelSize, theme) {
    const px = Math.max(8, Math.round(pixelSize));
    if (this.skin === skin && this.pixelSize === px && this.theme === theme && this.symbols === !!SpriteCache.symbols) {
      return false;
    }
    this.symbols = !!SpriteCache.symbols;
    this.skin = skin;
    this.pixelSize = px;
    this.theme = theme;
    this.sprites = {};
    for (let i = 0; i < CONFIG.COLORS.length; i++) {
      this.sprites['b' + i] = SpriteCache.renderBlock(skin, CONFIG.COLORS[i], px, theme);
    }
    for (let i = 0; i < CONFIG.GEM_ORDER.length; i++) {
      const gem = CONFIG.GEM_ORDER[i];
      this.sprites['g:' + gem] = SpriteCache.renderCrystal(skin, gem, px, theme);
    }
    this.sprites.s = SpriteCache.renderStone(px);
    this.sprites.x = SpriteCache.renderBarrel(px, skin, theme);
    this.sprites.st = SpriteCache.renderStar(px, skin, theme);
    this.sprites.ice = SpriteCache.renderIce(px);
    /* «Пиксели»: особые клетки и лёд на поле тоже пиксельные (тест стилей №8) */
    if (skin === 'pixel') {
      const keys = Object.keys(this.sprites);
      for (let i = 0; i < keys.length; i++) {
        if (keys[i].charAt(0) !== 'b' && keys[i] !== 'ice' && keys[i] !== 's') {
          this.sprites[keys[i]] = SpriteCache.pixelate(this.sprites[keys[i]], px);
        }
      }
    }
    return true;
  }

  /* Взрывной блок: красный глянцевый блок с бомбочкой и искрой */
  /* Основа — блок выбранного стиля (бочка и звезда не выглядят «чужими») */
  static renderBarrel(px, skin, theme) {
    const canvas = SpriteCache.renderBlock(skin || 'classic', '#e53935', px, theme);
    const ctx = canvas.getContext('2d');
    const cx = px * 0.5;
    const cy = px * 0.56;
    const r = px * 0.2;
    /* жёлтый «предупреждающий» круг под бомбой — её не спутать
       с обычным красным блоком ни в одном стиле (особенно в «Пузырях») */
    ctx.fillStyle = '#ffd740';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(1, px * 0.03);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
    ctx.fillStyle = '#1a0f2e';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a0f2e';
    ctx.lineWidth = Math.max(1.5, px * 0.05);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.6, cy - r * 0.7);
    ctx.quadraticCurveTo(cx + r * 1.1, cy - r * 1.5, cx + r * 1.4, cy - r * 1.35);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + r * 1.45, cy - r * 1.4, px * 0.07, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }

  /* Звезда для коллекции: золотой блок с белой звездой */
  static renderStar(px, skin, theme) {
    const canvas = SpriteCache.renderBlock(skin || 'classic', '#ffb300', px, theme);
    const ctx = canvas.getContext('2d');
    const cx = px * 0.5;
    const cy = px * 0.5;
    const R = px * 0.33;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 === 0 ? R : R * 0.45;
      const a = -Math.PI / 2 + k * Math.PI / 5;
      if (k === 0) {
        ctx.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
      } else {
        ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
      }
    }
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    /* крупная белая звезда с тёмной обводкой — не спутать с жёлтым блоком */
    ctx.lineWidth = Math.max(1.5, px * 0.05);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
    return canvas;
  }

  /* Лёд поверх клетки: полупрозрачная голубая корка с трещинками */
  static renderIce(px) {
    const canvas = SpriteCache.createCanvas(px, px);
    const ctx = canvas.getContext('2d');
    const pad = px * 0.04;
    /* Лёд: цвет блока виден насквозь, а лёд выдаёт яркая морозная рамка */
    SpriteCache.roundRect(ctx, pad, pad, px - pad * 2, px - pad * 2, px * 0.2);
    ctx.fillStyle = 'rgba(210, 245, 255, 0.42)';
    ctx.fill();
    ctx.lineWidth = Math.max(2.5, px * 0.1);
    ctx.strokeStyle = 'rgba(150, 230, 255, 0.95)';
    ctx.stroke();
    SpriteCache.roundRect(ctx, pad + px * 0.06, pad + px * 0.06, px - pad * 2 - px * 0.12, px - pad * 2 - px * 0.12, px * 0.14);
    ctx.lineWidth = Math.max(1, px * 0.03);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.stroke();
    /* Снежинка (у камня — трещина, их больше не перепутать):
       тёмная подводка + белая линия — видна даже на жёлтом блоке */
    const flake = (width, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI / 3 + Math.PI / 2;
        const dx = Math.cos(a) * px * 0.24;
        const dy = Math.sin(a) * px * 0.24;
        ctx.moveTo(px * 0.5 - dx, px * 0.52 - dy);
        ctx.lineTo(px * 0.5 + dx, px * 0.52 + dy);
        /* веточки на концах */
        for (let e = -1; e <= 1; e += 2) {
          const ex = px * 0.5 + dx * e * 0.62;
          const ey = px * 0.52 + dy * e * 0.62;
          const b1 = a + e * 0 + Math.PI / 4;
          const b2 = a - Math.PI / 4;
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex + Math.cos(b1) * px * 0.07 * e, ey + Math.sin(b1) * px * 0.07 * e);
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex + Math.cos(b2) * px * 0.07 * e, ey + Math.sin(b2) * px * 0.07 * e);
        }
      }
      ctx.stroke();
    };
    flake(Math.max(2.5, px * 0.085), 'rgba(20, 60, 110, 0.75)');
    flake(Math.max(1.2, px * 0.04), '#ffffff');
    ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    SpriteCache.roundRect(ctx, px * 0.58, px * 0.14, px * 0.22, px * 0.08, px * 0.04);
    ctx.fill();
    return canvas;
  }

  /* Одна клетка отдельной картинкой (для карточек меню) */
  static renderCell(cell, skin, px, theme) {
    /* «Пиксели»: особые клетки (бочка, звезда, камень, кристалл) тоже
       становятся пиксельными — рисуются мелко и увеличиваются без сглаживания */
    if (skin === 'pixel' && (cell.x || cell.st || cell.k === 'g')) {
      return SpriteCache.pixelate(SpriteCache.renderCellBase(cell, skin, px, theme), px);
    }
    return SpriteCache.renderCellBase(cell, skin, px, theme);
  }

  /* Рисует картинку мелко (16×16) и увеличивает без сглаживания.
     Делается один раз при сборке спрайтов — на кадр не влияет */
  static pixelate(src, px) {
    const n = 16;
    const small = SpriteCache.createCanvas(n, n);
    small.getContext('2d').drawImage(src, 0, 0, n, n);
    const out = SpriteCache.createCanvas(px, px);
    const octx = out.getContext('2d');
    octx.imageSmoothingEnabled = false;
    octx.drawImage(small, 0, 0, px, px);
    return out;
  }

  static renderCellBase(cell, skin, px, theme) {
    if (cell.x) {
      return SpriteCache.renderBarrel(px, skin, theme);
    }
    if (cell.st) {
      return SpriteCache.renderStar(px, skin, theme);
    }
    if (cell.k === 's') {
      return SpriteCache.renderStone(px);
    }
    if (cell.k === 'g') {
      /* В «Леденце» кристалл без полосок — чтобы цель было видно */
      return SpriteCache.renderCrystal(skin === 'candy' ? 'classic' : skin, cell.g, px, theme);
    }
    const color = CONFIG.COLORS[cell.c % CONFIG.COLORS.length];
    return SpriteCache.renderBlock(skin, color, px, theme);
  }

  static keyFor(cell) {
    if (!cell) {
      return '';
    }
    if (cell.k === 'w') {
      return 'w';
    }
    if (cell.x) {
      return 'x';
    }
    if (cell.st) {
      return 'st';
    }
    if (cell.k === 's') {
      return 's';
    }
    if (cell.k === 'g') {
      return 'g:' + cell.g;
    }
    return 'b' + cell.c;
  }

  get(key) {
    /* 6.1.2: 'g:ruby:3' — кристалл на блоке цвета фигуры, для подсказки
       о полной линии. Рисуется один раз, когда впервые понадобился */
    if (!this.sprites[key] && key.charAt(0) === 'g' && this.skin) {
      const part = key.split(':');
      if (part.length === 3 && CONFIG.GEMS[part[1]] && CONFIG.COLORS[+part[2]]) {
        const lit = SpriteCache.renderCrystal(this.skin, part[1], this.pixelSize, this.theme, CONFIG.COLORS[+part[2]]);
        this.sprites[key] = this.skin === 'pixel' ? SpriteCache.pixelate(lit, this.pixelSize) : lit;
      }
    }
    return this.sprites[key] || null;
  }

  /* theme нужен скинам, которые зависят от фона поля
     (неон светится только на тёмной подложке) */
  static renderBlock(skin, color, px, theme) {
    /* «Узоры» (бывший «Ремикс»): один глянцевый стиль, у каждого цвета
       свой белый узор — цвета различимы даже при дальтонизме */
    if (skin === 'remix') {
      const canvas = SpriteCache.createCanvas(px, px);
      const ctx = canvas.getContext('2d');
      SpriteCache.drawClassic(ctx, color, px);
      SpriteCache.drawPattern(ctx, CONFIG.COLORS.indexOf(color), px);
      return canvas;
    }
    const canvas = SpriteCache.createCanvas(px, px);
    const ctx = canvas.getContext('2d');
    switch (skin) {
      case 'neon': SpriteCache.drawGlow(ctx, color, px, theme); break;
      case 'candy': SpriteCache.drawGummy(ctx, color, px, theme); break;
      case 'crystal': SpriteCache.drawCrystalSkin(ctx, color, px); break;
      case 'retro': SpriteCache.drawBubble(ctx, color, px, theme); break;
      case 'gold': SpriteCache.drawRoyal(ctx, color, px); break;
      case 'wood': SpriteCache.drawWood(ctx, color, px, theme); break;
      case 'pixel': SpriteCache.drawPixel(ctx, color, px, theme); break;
      case 'neon2': SpriteCache.drawNeonLine(ctx, color, px); break;
      case 'block2': SpriteCache.drawFacet(ctx, color, px); break;
      case 'snow': SpriteCache.drawSnow(ctx, color, px); break;
      default: SpriteCache.drawClassic(ctx, color, px); break;
    }
    /* Настройка «Значки на блоках»: узор на каждом цвете во всех стилях */
    if (SpriteCache.symbols) {
      SpriteCache.drawPattern(ctx, CONFIG.COLORS.indexOf(color), px);
    }
    /* Светлая тема: тонкая тёмная обводка, чтобы блок не сливался с полем */
    if (theme === 'light' && !CONFIG.SKIN_BOARDS[skin] && skin !== 'neon' && skin !== 'wood' && skin !== 'pixel') {
      const pad = px * 0.05;
      SpriteCache.roundRect(ctx, pad, pad, px - pad * 2, px - pad * 2, px * 0.16);
      ctx.lineWidth = Math.max(1.5, px * 0.05);
      ctx.strokeStyle = 'rgba(26, 15, 46, 0.8)';
      ctx.stroke();
    }
    return canvas;
  }

  /* «Снежный»: обычный блок с шапкой снега сверху */
  static drawSnow(ctx, color, px) {
    SpriteCache.drawClassic(ctx, color, px);
    const p = px * 0.035;
    const s = px - p * 2;
    const y = p + s * 0.2;
    ctx.save();
    SpriteCache.roundRect(ctx, p, p, s, s, px * 0.13);
    ctx.clip();
    const cap = (dy) => {
      ctx.beginPath();
      ctx.moveTo(p, p);
      ctx.lineTo(p + s, p);
      ctx.lineTo(p + s, y + dy);
      ctx.quadraticCurveTo(p + s * 0.86, y + s * 0.17 + dy, p + s * 0.72, y + dy);
      ctx.quadraticCurveTo(p + s * 0.55, y - s * 0.03 + dy, p + s * 0.46, y + s * 0.08 + dy);
      ctx.quadraticCurveTo(p + s * 0.3, y + s * 0.24 + dy, p + s * 0.18, y + s * 0.03 + dy);
      ctx.quadraticCurveTo(p + s * 0.08, y - s * 0.02 + dy, p, y + s * 0.1 + dy);
      ctx.closePath();
    };
    cap(s * 0.05);
    ctx.fillStyle = 'rgba(10, 20, 60, 0.28)';
    ctx.fill();
    cap(0);
    const g = ctx.createLinearGradient(0, p, 0, y + s * 0.15);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#cfe6fb');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }

  /* Стиль блока для «Ремикса» по его цвету; основа кристаллов
     и любые другие цвета — классика */
  static drawPattern(ctx, index, px) {
    const c = px / 2;
    const u = px * 0.11;
    ctx.save();
    /* лёгкое «тиснение» знака (тест стилей №8) */
    ctx.shadowColor = 'rgba(26, 15, 46, 0.3)';
    ctx.shadowOffsetX = px * 0.02;
    ctx.shadowOffsetY = px * 0.02;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = Math.max(1.5, px * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    switch (index) {
      case 0: /* круг */
        ctx.arc(c, c + u * 0.3, u * 1.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 1: /* треугольник */
        ctx.moveTo(c, c - u * 1.5);
        ctx.lineTo(c + u * 1.7, c + u * 1.4);
        ctx.lineTo(c - u * 1.7, c + u * 1.4);
        ctx.closePath();
        ctx.fill();
        break;
      case 2: /* сердечко (звезда — это особая клетка, не путаем) */
        ctx.moveTo(c, c + u * 1.7);
        ctx.bezierCurveTo(c - u * 2.4, c + u * 0.2, c - u * 1.2, c - u * 1.9, c, c - u * 0.6);
        ctx.bezierCurveTo(c + u * 1.2, c - u * 1.9, c + u * 2.4, c + u * 0.2, c, c + u * 1.7);
        ctx.fill();
        break;
      case 3: /* квадрат */
        ctx.rect(c - u * 1.3, c - u * 1.1, u * 2.6, u * 2.6);
        ctx.fill();
        break;
      case 4: /* полоски */
        for (let k = -1; k <= 1; k++) {
          ctx.moveTo(c - u * 1.6, c + u * 0.2 + k * u * 1.2);
          ctx.lineTo(c + u * 1.6, c + u * 0.2 + k * u * 1.2);
        }
        ctx.stroke();
        break;
      case 5: /* ромб */
        ctx.moveTo(c, c - u * 1.7);
        ctx.lineTo(c + u * 1.5, c + u * 0.2);
        ctx.lineTo(c, c + u * 2.1);
        ctx.lineTo(c - u * 1.5, c + u * 0.2);
        ctx.closePath();
        ctx.fill();
        break;
      default: /* крестик */
        ctx.moveTo(c - u * 1.3, c - u * 1.1);
        ctx.lineTo(c + u * 1.3, c + u * 1.5);
        ctx.moveTo(c + u * 1.3, c - u * 1.1);
        ctx.lineTo(c - u * 1.3, c + u * 1.5);
        ctx.stroke();
        break;
    }
    ctx.restore();
  }

  static remixStyle(color) {
    const index = CONFIG.COLORS.indexOf(color);
    return index === -1 ? 'classic' : CONFIG.REMIX_STYLES[index % CONFIG.REMIX_STYLES.length];
  }

  /* «Неон»: светящийся контур на тёмной клетке. Свечение рисуется
     один раз в спрайт, в кадре — обычный drawImage */
  static drawNeonLine(ctx, color, px) {
    const pad = px * 0.13;
    const s = px - pad * 2;
    const r = px * 0.17;
    const glow = ColorUtil.shade(color, 0.12);
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.fillStyle = ColorUtil.shade(color, -0.76);
    ctx.fill();
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = px * 0.17;
    ctx.strokeStyle = glow;
    ctx.lineWidth = Math.max(2, px * 0.1);
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.stroke();
    ctx.shadowBlur = px * 0.08;
    ctx.stroke();
    ctx.restore();
    /* середина остаётся тёмной: свечение только у самого контура */
    const hole = Math.max(1, px * 0.05);
    const dark = ctx.createRadialGradient(px / 2, px / 2, s * 0.08, px / 2, px / 2, s * 0.6);
    dark.addColorStop(0, ColorUtil.shade(color, -0.86));
    dark.addColorStop(1, ColorUtil.shade(color, -0.66));
    SpriteCache.roundRect(ctx, pad + hole, pad + hole, s - hole * 2, s - hole * 2, r - hole);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = ColorUtil.shade(color, 0.5);
    ctx.lineWidth = Math.max(1, px * 0.034);
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.stroke();
  }

  /* «Блок 2»: гранёный объёмный блок — четыре скоса и ровная середина */
  static drawFacet(ctx, color, px) {
    const pad = px * 0.025;
    const s = px - pad * 2;
    const b = s * 0.17;
    const a = pad;
    const z = pad + s;
    ctx.save();
    SpriteCache.roundRect(ctx, a, a, s, s, px * 0.08);
    ctx.clip();
    const side = (pts, k) => {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) {
        ctx.lineTo(pts[i], pts[i + 1]);
      }
      ctx.closePath();
      ctx.fillStyle = ColorUtil.shade(color, k);
      ctx.fill();
    };
    ctx.fillStyle = color;
    ctx.fillRect(a, a, s, s);
    side([a, a, z, a, z - b, a + b, a + b, a + b], 0.42);
    side([a, a, a + b, a + b, a + b, z - b, a, z], 0.16);
    side([z, a, z, z, z - b, z - b, z - b, a + b], -0.2);
    side([a, z, a + b, z - b, z - b, z - b, z, z], -0.38);
    const face = ctx.createLinearGradient(0, a + b, 0, z - b);
    face.addColorStop(0, ColorUtil.shade(color, 0.1));
    face.addColorStop(1, ColorUtil.shade(color, -0.06));
    ctx.fillStyle = face;
    ctx.fillRect(a + b, a + b, s - b * 2, s - b * 2);
    ctx.restore();
  }

  /* Классика в стиле иконки и логотипа: мягкий глянцевый блок
     с тёмной обводкой, «объёмом вниз» и бликом. Рисуется один раз
     в спрайт-кэш, в игровом цикле — только drawImage. */
  static drawClassic(ctx, color, px) {
    /* 4.1: матовый блок. Цвет глубже, углы строже, вместо глянцевого
       пятна — тонкая светлая кромка сверху и тень снизу */
    const pad = px * 0.035;
    const s = px - pad * 2;
    const r = px * 0.13;
    const lip = s * 0.1;
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.fillStyle = ColorUtil.shade(color, -0.46);
    ctx.fill();
    const faceH = s - lip;
    const face = ctx.createLinearGradient(0, pad, 0, pad + faceH);
    face.addColorStop(0, ColorUtil.shade(color, 0.1));
    face.addColorStop(1, ColorUtil.shade(color, -0.13));
    SpriteCache.roundRect(ctx, pad, pad, s, faceH, r);
    ctx.fillStyle = face;
    ctx.fill();
    ctx.save();
    SpriteCache.roundRect(ctx, pad, pad, s, faceH, r);
    ctx.clip();
    ctx.lineWidth = Math.max(1.5, px * 0.07);
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    SpriteCache.roundRect(ctx, pad, pad, s, faceH + px, r);
    ctx.stroke();
    ctx.restore();
    /* едва заметная середина: блок не кажется плоским */
    const inset = s * 0.24;
    SpriteCache.roundRect(ctx, pad + inset, pad + inset * 0.9, s - inset * 2, faceH - inset * 1.8, r * 0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();
  }

  /* «Свечение» (вместо «Неона», 18.12.2026): сплошной светящийся
     блок — яркая середина, мягкий ореол, светлая кромка. Видно и в
     светлой теме (у старого неона был только контур) */
  static drawGlow(ctx, color, px, theme) {
    const pad = px * 0.06;
    const s = px - pad * 2;
    const r = px * 0.2;
    const c = px / 2;
    if (theme === 'light') {
      /* в светлой теме свечению нужна тёмная подложка, иначе ореол не виден */
      SpriteCache.roundRect(ctx, px * 0.02, px * 0.02, px * 0.96, px * 0.96, px * 0.22);
      ctx.fillStyle = '#3a2a60';
      ctx.fill();
    }
    ctx.save();
    ctx.shadowColor = theme === 'light' ? 'rgba(58, 42, 96, 0.45)' : color;
    ctx.shadowBlur = px * 0.18;
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.fillStyle = ColorUtil.shade(color, theme === 'light' ? -0.25 : -0.35);
    ctx.fill();
    ctx.restore();
    ctx.save();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.clip();
    const g = ctx.createRadialGradient(c, c, s * 0.05, c, c, s * 0.62);
    g.addColorStop(0, ColorUtil.shade(color, 0.55));
    g.addColorStop(0.5, color);
    g.addColorStop(1, ColorUtil.shade(color, -0.3));
    ctx.fillStyle = g;
    ctx.fillRect(pad, pad, s, s);
    ctx.restore();
    SpriteCache.roundRect(ctx, pad + px * 0.03, pad + px * 0.03, s - px * 0.06, s - px * 0.06, r * 0.85);
    ctx.lineWidth = Math.max(1.5, px * 0.05);
    ctx.strokeStyle = ColorUtil.shade(color, 0.6);
    ctx.stroke();
    if (theme === 'light') {
      /* в тёмной теме внешний контур гасил свечение (тест стилей №8) */
      SpriteCache.roundRect(ctx, pad, pad, s, s, r);
      ctx.lineWidth = Math.max(1, px * 0.035);
      ctx.strokeStyle = '#1a0f2e';
      ctx.stroke();
    }
  }

  /* «Мармелад» (вместо «Леденца», 18.12.2026): полупрозрачная желейка —
     цвет на всю клетку, глубина внутри, крупный блик и сахарные крупинки */
  /* «Дерево» (2.9.0): крашеный брусок — цвет блока, волокна древесины,
     светлая фаска сверху и тёмная снизу. Цвет остаётся главным */
  static drawWood(ctx, color, px, theme) {
    /* 2.9.0 (тест стилей №6): окрашенный деревянный ящик — коричневая
       рамка-доска с гвоздиками, внутри доска, покрашенная цветом блока,
       сквозь краску видны годичные кольца и волокна */
    const pad = px * 0.05;
    const s = px - pad * 2;
    const r = px * 0.08;
    const f = s * 0.1;
    ctx.save();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.clip();
    const frame = ctx.createLinearGradient(0, pad, 0, pad + s);
    frame.addColorStop(0, '#f3e6cc');
    frame.addColorStop(0.55, '#dcc59b');
    frame.addColorStop(1, '#8a6a40');
    ctx.fillStyle = frame;
    ctx.fillRect(pad, pad, s, s);
    ctx.strokeStyle = 'rgba(110, 70, 30, 0.45)';
    ctx.lineWidth = Math.max(1, px * 0.02);
    for (let i = 0; i < 3; i++) {
      const y = pad + f * (0.3 + i * 0.25);
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(pad + s, y + f * 0.08);
      ctx.stroke();
      const y2 = pad + s - f * (0.3 + i * 0.25);
      ctx.beginPath();
      ctx.moveTo(pad, y2);
      ctx.lineTo(pad + s, y2 - f * 0.08);
      ctx.stroke();
    }
    const ix = pad + f;
    const iw = s - f * 2;
    const g = ctx.createLinearGradient(0, ix, 0, ix + iw);
    g.addColorStop(0, ColorUtil.shade(color, 0.12));
    g.addColorStop(1, ColorUtil.shade(color, -0.12));
    ctx.fillStyle = g;
    ctx.fillRect(ix, ix, iw, iw);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, ix, iw, iw);
    ctx.clip();
    ctx.strokeStyle = 'rgba(70, 35, 10, 0.42)';
    ctx.lineWidth = Math.max(1, px * 0.03);
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath();
      ctx.ellipse(ix + iw * 0.3, ix + iw * 1.05, iw * 0.22 * k, iw * 0.2 * k, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(ix, ix + iw * 0.18);
    ctx.bezierCurveTo(ix + iw * 0.4, ix + iw * 0.1, ix + iw * 0.6, ix + iw * 0.3, ix + iw, ix + iw * 0.2);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(40, 20, 5, 0.3)';
    ctx.lineWidth = Math.max(1, px * 0.025);
    ctx.strokeRect(ix, ix, iw, iw);
    ctx.fillStyle = '#3e2f22';
    const nail = Math.max(2.5, px * 0.065);
    const nc = [[pad + f * 0.5, pad + f * 0.5], [pad + s - f * 0.5, pad + f * 0.5], [pad + f * 0.5, pad + s - f * 0.5], [pad + s - f * 0.5, pad + s - f * 0.5]];
    for (let i = 0; i < nc.length; i++) {
      ctx.beginPath();
      ctx.arc(nc[i][0], nc[i][1], nail, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    for (let i = 0; i < nc.length; i++) {
      ctx.beginPath();
      ctx.arc(nc[i][0] - nail * 0.3, nc[i][1] - nail * 0.3, nail * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#1e140c';
    for (let i = 0; i < nc.length; i++) {
      ctx.beginPath();
      ctx.arc(nc[i][0] + nail * 0.15, nc[i][1] + nail * 0.15, nail * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3e2f22';
    ctx.fillStyle = 'rgba(255, 230, 190, 0.35)';
    ctx.fillRect(pad, pad, s, s * 0.05);
    ctx.restore();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.lineWidth = Math.max(1.5, px * (theme === 'light' ? 0.035 : 0.05));
    ctx.strokeStyle = theme === 'light' ? 'rgba(26, 15, 46, 0.7)' : '#1a0f2e';
    ctx.stroke();
  }

  /* «Пиксели» (2.9.0, тест стилей №6): настоящий 8-битный блок 8×8 —
     срезанные «лесенкой» углы, видимая сетка пикселей, светлая грань
     сверху-слева, тёмная снизу-справа и пиксельный блик */
  static drawPixel(ctx, color, px, theme) {
    const pad = px * 0.04;
    const s = px - pad * 2;
    const n = 8;
    const cell = s / n;
    const light = ColorUtil.shade(color, 0.42);
    const mid = ColorUtil.shade(color, 0.18);
    const dark = ColorUtil.shade(color, -0.18);
    const deep = ColorUtil.shade(color, theme === 'light' ? -0.35 : -0.55);
    const shine = [[2, 2], [3, 2]];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const edgeX = x === 0 || x === n - 1;
        const edgeY = y === 0 || y === n - 1;
        if (edgeX && edgeY) {
          continue;
        }
        let fill = color;
        if (edgeX || edgeY) {
          fill = (x === 0 || y === 0) ? ColorUtil.shade(color, -0.2) : deep;
        } else if (x === n - 2 || y === n - 2) {
          fill = dark;
        } else if (x === 1 || y === 1) {
          fill = light;
        } else if (x === 2 || y === 2) {
          fill = mid;
        }
        for (let i = 0; i < shine.length; i++) {
          if (shine[i][0] === x && shine[i][1] === y) {
            fill = '#ffffff';
          }
        }
        const x0 = Math.round(pad + x * cell);
        const y0 = Math.round(pad + y * cell);
        ctx.fillStyle = fill;
        ctx.fillRect(x0, y0, Math.round(pad + (x + 1) * cell) - x0, Math.round(pad + (y + 1) * cell) - y0);
      }
    }
  }

  static drawGummy(ctx, color, px, theme) {
    const pad = px * 0.05;
    const s = px - pad * 2;
    const r = px * 0.28;
    ctx.save();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.clip();
    const g = ctx.createLinearGradient(0, pad, 0, pad + s);
    g.addColorStop(0, ColorUtil.shade(color, 0.45));
    g.addColorStop(0.55, color);
    g.addColorStop(1, ColorUtil.shade(color, theme === 'light' ? -0.28 : -0.22));
    ctx.fillStyle = g;
    ctx.fillRect(pad, pad, s, s);
    /* внутренняя «толща» желе */
    SpriteCache.roundRect(ctx, pad + s * 0.14, pad + s * 0.2, s * 0.72, s * 0.66, r * 0.7);
    ctx.fillStyle = 'rgba(26, 15, 46, 0.08)';
    ctx.fill();
    /* сахарные крупинки — фиксированные места */
    const dots = [[0.25, 0.7], [0.74, 0.66], [0.5, 0.5]];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    for (let i = 0; i < dots.length; i++) {
      ctx.fillRect(pad + s * dots[i][0], pad + s * dots[i][1], px * 0.04, px * 0.04);
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    SpriteCache.roundRect(ctx, pad + s * 0.14, pad + s * 0.08, s * 0.46, s * 0.16, s * 0.08);
    ctx.fill();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.lineWidth = Math.max(1.5, px * 0.05);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
  }

  /* «Королевский» (вместо «Галактики», 18.12.2026): золотая
     огранённая рамка и яркий самоцвет своего цвета с гранями,
     площадкой и искрой — самый «дорогой» вид, цвет остаётся чистым */
  static drawRoyal(ctx, color, px) {
    const pad = px * 0.04;
    const s = px - pad * 2;
    const r = px * 0.16;
    const gold = ctx.createLinearGradient(pad, pad, pad + s, pad + s);
    /* тёмное «старое золото»: жёлтый и оранжевый самоцветы
       не сливаются с рамкой (тест №7) */
    gold.addColorStop(0, '#f1d58e');
    gold.addColorStop(0.3, '#b98a2e');
    gold.addColorStop(0.7, '#8c621c');
    gold.addColorStop(1, '#5a3a0c');
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.fillStyle = gold;
    ctx.fill();
    const f = s * 0.13;
    const x0 = pad + f;
    const y0 = pad + f;
    const w = s - f * 2;
    const t = w * 0.22;
    const quad = (pts, fill) => {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    const x1 = x0 + w;
    const y1 = y0 + w;
    quad([x0, y0, x1, y0, x1 - t, y0 + t, x0 + t, y0 + t], ColorUtil.shade(color, 0.3));
    quad([x0, y0, x0 + t, y0 + t, x0 + t, y1 - t, x0, y1], ColorUtil.shade(color, 0.2));
    quad([x1, y0, x1, y1, x1 - t, y1 - t, x1 - t, y0 + t], ColorUtil.shade(color, -0.25));
    quad([x0, y1, x0 + t, y1 - t, x1 - t, y1 - t, x1, y1], ColorUtil.shade(color, -0.2));
    const table = ctx.createLinearGradient(0, y0 + t, 0, y1 - t);
    table.addColorStop(0, color);
    table.addColorStop(1, color);
    ctx.fillStyle = table;
    ctx.fillRect(x0 + t, y0 + t, w - t * 2, w - t * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(x0 + t + w * 0.06, y0 + t + w * 0.06, w * 0.2, w * 0.08);
    /* искра в углу */
    const sx = x0 + w * 0.78;
    const sy = y0 + w * 0.2;
    const sr = px * 0.09;
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx + sr * 0.25, sy - sr * 0.25);
    ctx.lineTo(sx + sr, sy);
    ctx.lineTo(sx + sr * 0.25, sy + sr * 0.25);
    ctx.lineTo(sx, sy + sr);
    ctx.lineTo(sx - sr * 0.25, sy + sr * 0.25);
    ctx.lineTo(sx - sr, sy);
    ctx.lineTo(sx - sr * 0.25, sy - sr * 0.25);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(26, 15, 46, 0.35)';
    ctx.lineWidth = Math.max(1, px * 0.02);
    ctx.strokeRect(x0, y0, w, w);
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.lineWidth = Math.max(1.5, px * 0.045);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
  }

  static drawNeon(ctx, color, px, theme) {
    const pad = px * 0.12;
    const s = px - pad * 2;
    const r = px * 0.14;
    if (theme === 'light') {
      SpriteCache.roundRect(ctx, px * 0.04, px * 0.04, px * 0.92, px * 0.92, px * 0.18);
      ctx.fillStyle = '#1c2029';
      ctx.fill();
    }
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = px * 0.18;
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    /* Заливка 40% — блок виден и на тёмном поле, не только контур */
    ctx.fillStyle = ColorUtil.alpha(color, 0.4);
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, px * 0.08);
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
    SpriteCache.roundRect(ctx, pad + s * 0.28, pad + s * 0.28, s * 0.44, s * 0.44, r * 0.5);
    ctx.fillStyle = ColorUtil.alpha(color, 0.55);
    ctx.fill();
  }

  /* «Леденец» (вместо «Дерева», 18.12.2026): блок цвета конфеты
     с белыми косыми полосками, глянцем и тёмной обводкой —
     в духе нашего кубика */
  static drawCandy(ctx, color, px) {
    const pad = px * 0.05;
    const s = px - pad * 2;
    const r = px * 0.24;
    ctx.save();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = px * 0.11;
    for (let k = -2; k <= 3; k++) {
      const off = k * px * 0.3;
      ctx.beginPath();
      ctx.moveTo(pad + off, pad + s + px * 0.05);
      ctx.lineTo(pad + off + s + px * 0.05, pad);
      ctx.stroke();
    }
    const shade = ctx.createLinearGradient(0, pad, 0, pad + s);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
    shade.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = shade;
    ctx.fillRect(pad, pad, s, s);
    ctx.restore();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.lineWidth = Math.max(1.5, px * 0.05);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    SpriteCache.roundRect(ctx, pad + s * 0.18, pad + s * 0.1, s * 0.3, s * 0.1, s * 0.05);
    ctx.fill();
  }


  /* «Кристалл» v3 (тест №9): огранка «бриллиант» — ромб-площадка
     в центре и четыре треугольные грани разной яркости, без рамки.
     Не путается с «Королевским» (там квадратный самоцвет в золоте) */
  static drawCrystalSkin(ctx, color, px) {
    const pad = px * 0.05;
    const s = px - pad * 2;
    const c = px / 2;
    const x0 = pad;
    const y0 = pad;
    const x1 = pad + s;
    const y1 = pad + s;
    const k = s * 0.16;
    SpriteCache.roundRect(ctx, pad, pad, s, s, px * 0.08);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.save();
    SpriteCache.roundRect(ctx, pad, pad, s, s, px * 0.08);
    ctx.clip();
    const tri = (pts, fill) => {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    /* ромб-площадка */
    const top = [c, y0 + k];
    const right = [x1 - k, c];
    const bottom = [c, y1 - k];
    const left = [x0 + k, c];
    /* угловые грани */
    tri([x0, y0, top[0], top[1], left[0], left[1]], ColorUtil.shade(color, 0.42));
    tri([x1, y0, right[0], right[1], top[0], top[1]], ColorUtil.shade(color, 0.18));
    tri([x0, y1, left[0], left[1], bottom[0], bottom[1]], ColorUtil.shade(color, -0.12));
    tri([x1, y1, bottom[0], bottom[1], right[0], right[1]], ColorUtil.shade(color, -0.28));
    /* боковые грани между углами */
    tri([x0, y0, x1, y0, top[0], top[1]], ColorUtil.shade(color, 0.3));
    tri([x1, y0, x1, y1, right[0], right[1]], ColorUtil.shade(color, -0.05));
    tri([x0, y1, x1, y1, bottom[0], bottom[1]], ColorUtil.shade(color, -0.2));
    tri([x0, y0, x0, y1, left[0], left[1]], ColorUtil.shade(color, 0.12));
    const g = ctx.createLinearGradient(left[0], top[1], right[0], bottom[1]);
    g.addColorStop(0, ColorUtil.shade(color, 0.35));
    g.addColorStop(1, color);
    tri([top[0], top[1], right[0], right[1], bottom[0], bottom[1], left[0], left[1]], g);
    /* рёбра огранки (мягче — тест стилей №6, не утомляют глаза) */
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = Math.max(1, px * 0.02);
    ctx.beginPath();
    ctx.moveTo(top[0], top[1]); ctx.lineTo(right[0], right[1]); ctx.lineTo(bottom[0], bottom[1]); ctx.lineTo(left[0], left[1]); ctx.closePath();
    ctx.moveTo(x0, y0); ctx.lineTo(left[0], left[1]); ctx.moveTo(x0, y0); ctx.lineTo(top[0], top[1]);
    ctx.moveTo(x1, y0); ctx.lineTo(top[0], top[1]); ctx.moveTo(x1, y0); ctx.lineTo(right[0], right[1]);
    ctx.moveTo(x1, y1); ctx.lineTo(right[0], right[1]); ctx.moveTo(x1, y1); ctx.lineTo(bottom[0], bottom[1]);
    ctx.moveTo(x0, y1); ctx.lineTo(bottom[0], bottom[1]); ctx.moveTo(x0, y1); ctx.lineTo(left[0], left[1]);
    ctx.stroke();
    /* блик на площадке */
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.moveTo(c - s * 0.12, c - s * 0.04);
    ctx.lineTo(c - s * 0.02, c - s * 0.16);
    ctx.lineTo(c + s * 0.02, c - s * 0.12);
    ctx.lineTo(c - s * 0.08, c);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    SpriteCache.roundRect(ctx, pad, pad, s, s, px * 0.08);
    ctx.lineWidth = Math.max(1.5, px * 0.045);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
  }

  /* «Пузыри» (вместо «Ретро», 18.12.2026): глянцевый шар цвета блока
     на тёмной подложке, с большим бликом и отражением снизу */
  static drawBubble(ctx, color, px, theme) {
    const c = px / 2;
    const R = px * 0.44;
    ctx.fillStyle = 'rgba(26, 15, 46, 0.3)';
    SpriteCache.roundRect(ctx, px * 0.04, px * 0.04, px * 0.92, px * 0.92, px * 0.2);
    ctx.fill();
    const g = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.1, c, c, R);
    g.addColorStop(0, ColorUtil.shade(color, 0.55));
    g.addColorStop(0.45, color);
    g.addColorStop(1, ColorUtil.shade(color, -0.4));
    ctx.beginPath();
    ctx.arc(c, c, R, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, px * 0.045);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
    if (theme !== 'light') {
      /* тонкий светлый ободок — шарик не тонет в тёмном поле (тест стилей №9) */
      ctx.beginPath();
      ctx.arc(c, c, R - px * 0.035, Math.PI * 0.85, Math.PI * 1.65);
      ctx.lineWidth = Math.max(1, px * 0.025);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(c - R * 0.32, c - R * 0.4, R * 0.3, R * 0.17, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(c + R * 0.42, c + R * 0.38, R * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  /* «Галактика» (вместо «Золота», 18.12.2026): насыщенный цвет,
     светящийся центр, тёмный край и звёзды — «дорогой» вид,
     цвет занимает всю клетку, поэтому цвета не путаются */
  static drawGalaxy(ctx, color, px) {
    const pad = px * 0.05;
    const s = px - pad * 2;
    const r = px * 0.18;
    const c = px / 2;
    ctx.save();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.clip();
    const g = ctx.createRadialGradient(c - s * 0.15, c - s * 0.15, s * 0.05, c, c, s * 0.75);
    g.addColorStop(0, ColorUtil.shade(color, 0.6));
    g.addColorStop(0.35, color);
    g.addColorStop(1, ColorUtil.shade(color, -0.55));
    ctx.fillStyle = g;
    ctx.fillRect(pad, pad, s, s);
    /* Звёзды: одни и те же места (без случайности — спрайт одинаковый) */
    const stars = [[0.22, 0.3, 0.035], [0.7, 0.22, 0.025], [0.78, 0.66, 0.04], [0.35, 0.76, 0.025], [0.55, 0.48, 0.02]];
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < stars.length; i++) {
      ctx.beginPath();
      ctx.arc(pad + s * stars[i][0], pad + s * stars[i][1], px * stars[i][2], 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.lineWidth = Math.max(1.5, px * 0.05);
    ctx.strokeStyle = '#1a0f2e';
    ctx.stroke();
    SpriteCache.roundRect(ctx, pad + px * 0.05, pad + px * 0.05, s - px * 0.1, s - px * 0.1, r * 0.8);
    ctx.lineWidth = Math.max(1, px * 0.025);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.stroke();
  }

  static drawRetro(ctx, color, px) {
    const unit = Math.max(1, Math.round(px / 10));
    const s = px;
    ctx.fillStyle = ColorUtil.shade(color, -0.45);
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = color;
    ctx.fillRect(unit, unit, s - unit * 2, s - unit * 2);
    ctx.fillStyle = ColorUtil.shade(color, 0.45);
    ctx.fillRect(unit, unit, s - unit * 2, unit);
    ctx.fillRect(unit, unit, unit, s - unit * 2);
    ctx.fillStyle = ColorUtil.shade(color, -0.25);
    ctx.fillRect(unit, s - unit * 2, s - unit * 2, unit);
    ctx.fillRect(s - unit * 2, unit, unit, s - unit * 2);
    ctx.fillStyle = ColorUtil.shade(color, 0.2);
    ctx.fillRect(unit * 3, unit * 3, s - unit * 6, s - unit * 6);
  }

  static drawGold(ctx, color, px) {
    const pad = px * 0.05;
    const s = px - pad * 2;
    const r = px * 0.14;
    const grad = ctx.createLinearGradient(pad, pad, pad, pad + s);
    grad.addColorStop(0, '#fffbe0');
    grad.addColorStop(0.4, '#ffd84a');
    grad.addColorStop(1, '#c98a00');
    SpriteCache.roundRect(ctx, pad, pad, s, s, r);
    ctx.fillStyle = grad;
    ctx.fill();
    /* Цвет — главный (82%), золото — только кант: цвета различимы */
    const inner = s * 0.82;
    const off = (s - inner) / 2;
    const innerGrad = ctx.createLinearGradient(pad + off, pad + off, pad + off + inner, pad + off + inner);
    innerGrad.addColorStop(0, ColorUtil.shade(color, 0.3));
    innerGrad.addColorStop(1, ColorUtil.shade(color, -0.3));
    SpriteCache.roundRect(ctx, pad + off, pad + off, inner, inner, r * 0.6);
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = Math.max(1, px * 0.03);
    SpriteCache.roundRect(ctx, pad + px * 0.02, pad + px * 0.02, s - px * 0.04, s - px * 0.04, r);
    ctx.stroke();
    /* Металлический блик и искорка — «дорогой» вид */
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    SpriteCache.roundRect(ctx, pad + off + inner * 0.12, pad + off + inner * 0.1, inner * 0.5, inner * 0.14, inner * 0.07);
    ctx.fill();
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    const sx = pad + s * 0.8;
    const sy = pad + s * 0.2;
    const sr = px * 0.07;
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx + sr * 0.3, sy - sr * 0.3);
    ctx.lineTo(sx + sr, sy);
    ctx.lineTo(sx + sr * 0.3, sy + sr * 0.3);
    ctx.lineTo(sx, sy + sr);
    ctx.lineTo(sx - sr * 0.3, sy + sr * 0.3);
    ctx.lineTo(sx - sr, sy);
    ctx.lineTo(sx - sr * 0.3, sy - sr * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  /* Кристалл: блок скина нейтрального цвета + ромб цвета камня */
  static renderCrystal(skin, gem, px, theme, lit) {
    const base = lit || (theme === 'light' ? '#b3b9c4' : '#4a5060');
    const canvas = SpriteCache.renderBlock(skin, base, px, theme);
    const ctx = canvas.getContext('2d');
    const color = CONFIG.GEMS[gem];
    const cx = px / 2;
    const cy = px / 2;
    const rx = px * 0.27;
    const ry = px * 0.33;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    if (lit) {
      /* белая кайма: красный камень виден и на красном блоке */
      ctx.lineWidth = Math.max(2, px * 0.13);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = Math.max(1, px * 0.04);
    ctx.strokeStyle = ColorUtil.shade(color, -0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
    return canvas;
  }

  static renderStone(px) {
    const canvas = SpriteCache.createCanvas(px, px);
    const ctx = canvas.getContext('2d');
    const pad = px * 0.05;
    const s = px - pad * 2;
    const grad = ctx.createLinearGradient(pad, pad, pad + s, pad + s);
    grad.addColorStop(0, '#a3a8b0');
    grad.addColorStop(1, '#5d626b');
    SpriteCache.roundRect(ctx, pad, pad, s, s, px * 0.12);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,32,36,0.55)';
    ctx.lineWidth = Math.max(1, px * 0.04);
    ctx.beginPath();
    ctx.moveTo(pad + s * 0.2, pad + s * 0.3);
    ctx.lineTo(pad + s * 0.45, pad + s * 0.45);
    ctx.lineTo(pad + s * 0.4, pad + s * 0.7);
    ctx.moveTo(pad + s * 0.45, pad + s * 0.45);
    ctx.lineTo(pad + s * 0.75, pad + s * 0.35);
    ctx.moveTo(pad + s * 0.6, pad + s * 0.8);
    ctx.lineTo(pad + s * 0.8, pad + s * 0.65);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    SpriteCache.roundRect(ctx, pad + s * 0.1, pad + s * 0.08, s * 0.8, s * 0.16, px * 0.06);
    ctx.fill();
    return canvas;
  }

  /* Превью скина для магазина (2×2 блока) */
  static drawPreview(canvas, skin, theme) {
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DPR);
    const size = 96;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const cell = size / 2;
    const colors = [0, 2, 4, 5];
    for (let i = 0; i < 4; i++) {
      const sprite = SpriteCache.renderBlock(skin, CONFIG.COLORS[colors[i]], Math.round(cell * dpr), theme);
      ctx.drawImage(sprite, (i % 2) * cell, Math.floor(i / 2) * cell, cell, cell);
    }
  }
}

/* =========================================================
   Put Block — game.js — ЧАСТЬ 2/3
   ========================================================= */

/* ---------------------------------------------------------
   LevelFactory — этапы «Приключений» и «Ежедневный вызов».
   Раскладка камней и кристаллов детерминирована по номеру
   этапа (или по дате UTC для вызова дня).
   Цель:
     { type: 'score', target }
     { type: 'crystals', targets: { blue: 4, ... } }
     { type: 'ice', target, progress }       — разбить весь лёд
     { type: 'paint', cells: [...], painted: [...] } — закрасить
       отмеченные клетки сгоревшими линиями (этапы 16, 26, 36…)
   --------------------------------------------------------- */
class LevelFactory {
  static stageTable() {
    return {
      1: { goal: { type: 'score', target: 300 }, complex: 10 },
      2: { goal: { type: 'crystals', targets: { blue: 4 } }, crystals: { blue: 6 }, complex: 15 },
      3: { goal: { type: 'score', target: 600 }, corners: true, complex: 20 },
      4: { goal: { type: 'crystals', targets: { emerald: 6 } }, crystals: { emerald: 9 }, complex: 20 },
      5: { goal: { type: 'score', target: 900 }, stones: 6, complex: 25 },
      6: { goal: { type: 'crystals', targets: { blue: 4, ruby: 4 } }, crystals: { blue: 6, ruby: 6 }, stones: 2, complex: 25 },
      7: { goal: { type: 'score', target: 1200 }, stones: 8, complex: 30 },
      8: { goal: { type: 'crystals', targets: { gold: 10 } }, crystals: { gold: 6 }, spawn: ['gold', 'gold', 'gold', 'gold'], complex: 30 },
      9: { goal: { type: 'score', target: 1500 }, stones: 10, complex: 35 },
      10: { goal: { type: 'crystals', targets: { ruby: 6, gold: 6 } }, crystals: { ruby: 4, gold: 4 }, spawn: ['ruby', 'gold', 'ruby', 'gold'], stones: 4, complex: 40 }
    };
  }

  /* Описание этапа N (1..180). Этапы 101–150 (2.9.0) — «мастер»:
     те же цели, но больше камней, льда, клеток и очков */
  static stageSpec(n) {
    if (n > CONFIG.FINALE_STAGE) {
      /* 3.0: этапы 151–180. Основа — средние этапы 41–70, новое — правила:
         нечётные в тумане, чётные с гравитацией, каждый пятый — с обоими */
      const base = LevelFactory.stageSpec(n - 110);
      const both = n % 5 === 0;
      return Object.assign({}, base, { fog: both || n % 2 === 1, gravity: both || n % 2 === 0 });
    }
    const table = LevelFactory.stageTable();
    if (table[n]) {
      return table[n];
    }
    /* Баланс 17.12.2026: рост сложности смягчён — по прежней формуле
       этапы с 20-го были почти непроходимы (проверено ботом) */
    const complex = Math.min(45, 35 + 0.5 * (n - 10));
    /* Мастер-этапы: прибавка к лимитам (0 до сотого этапа) */
    const m = Math.max(0, Math.floor((n - 100) / 10));
    /* Новые цели (18.12.2026): лёд на этапах 13, 17, 23, 27…,
       «Закрась поле» на этапах 16, 26, 36… */
    if (n % 10 === 3 || n % 10 === 7) {
      const ice = Math.min(14 + m, 6 + Math.floor((n - 11) / 8));
      return {
        goal: { type: 'ice', target: ice },
        ice: ice,
        stones: Math.min(6 + Math.floor(m / 2), 2 + Math.floor((n - 11) / 20)),
        complex: Math.max(25, complex - 5)
      };
    }
    if (n % 10 === 6) {
      return {
        goal: { type: 'paint', count: Math.min(18 + m, 10 + Math.floor((n - 16) / 10)) },
        stones: Math.min(6 + Math.floor(m / 2), 2 + Math.floor((n - 16) / 20)),
        complex: Math.max(25, complex - 5)
      };
    }
    if (n % 2 === 1) {
      return {
        goal: { type: 'score', target: Math.min(8000 + 400 * m, 1500 + 60 * (n - 9)) },
        stones: Math.min(12, 6 + Math.floor((n - 11) / 10)),
        complex: complex
      };
    }
    const perColor = Math.min(10 + Math.floor(m / 2), 6 + Math.floor((n - 10) / 6));
    const rng = new SeededRandom('stage-colors-' + n);
    const colors = rng.shuffle(CONFIG.GEM_ORDER).slice(0, 2);
    const onField = Math.min(perColor, 6);
    const extra = perColor - onField + 2;
    const targets = {};
    const crystals = {};
    const spawn = [];
    targets[colors[0]] = perColor;
    targets[colors[1]] = perColor;
    crystals[colors[0]] = onField;
    crystals[colors[1]] = onField;
    for (let i = 0; i < extra; i++) {
      spawn.push(colors[0]);
      spawn.push(colors[1]);
    }
    return {
      goal: { type: 'crystals', targets: targets },
      crystals: crystals,
      spawn: spawn,
      stones: Math.min(8 + Math.floor(m / 2), 2 + Math.floor((n - 12) / 10)),
      complex: complex
    };
  }

  static cloneGoal(goal) {
    if (goal.type === 'score') {
      return { type: 'score', target: goal.target };
    }
    if (goal.type === 'ice') {
      return { type: 'ice', target: goal.target, progress: 0 };
    }
    if (goal.type === 'paint') {
      return { type: 'paint', cells: (goal.cells || []).slice(), painted: [] };
    }
    const targets = Object.assign({}, goal.targets);
    const progress = {};
    const keys = Object.keys(targets);
    for (let i = 0; i < keys.length; i++) {
      progress[keys[i]] = 0;
    }
    return { type: 'crystals', targets: targets, progress: progress };
  }

  /* Раскладывает камни и кристаллы, не создавая полных линий */
  static layout(rng, stones, crystals, corners, ice) {
    const size = CONFIG.BOARD_SIZE;
    for (let attempt = 0; attempt < 30; attempt++) {
      const board = new Board(size);
      if (corners) {
        board.set(0, 0, { k: 's' });
        board.set(0, size - 1, { k: 's' });
        board.set(size - 1, 0, { k: 's' });
        board.set(size - 1, size - 1, { k: 's' });
      }
      const free = rng.shuffle(board.emptyIndices());
      let pointer = 0;
      for (let i = 0; i < stones && pointer < free.length; i++) {
        board.cells[free[pointer++]] = { k: 's' };
      }
      const gems = Object.keys(crystals || {});
      for (let g = 0; g < gems.length; g++) {
        for (let i = 0; i < crystals[gems[g]] && pointer < free.length; i++) {
          board.cells[free[pointer++]] = { k: 'g', g: gems[g] };
        }
      }
      for (let i = 0; i < (ice || 0) && pointer < free.length; i++) {
        board.cells[free[pointer++]] = { k: 'b', c: rng.int(0, CONFIG.COLORS.length - 1), i: 1 };
      }
      if (board.findFullLines().count === 0) {
        return board;
      }
    }
    return new Board(size);
  }

  static buildStage(n) {
    const spec = LevelFactory.stageSpec(n);
    const rng = new SeededRandom('stage-' + n);
    const board = LevelFactory.layout(rng, spec.stones || 0, spec.crystals, !!spec.corners, spec.ice || 0);
    const goal = LevelFactory.cloneGoal(spec.goal);
    if (goal.type === 'paint') {
      goal.cells = rng.shuffle(board.emptyIndices()).slice(0, spec.goal.count).sort((a, b) => a - b);
    }
    return {
      board: board,
      goal: goal,
      spawn: (spec.spawn || []).slice(),
      complex: spec.complex,
      fog: !!spec.fog,
      gravity: !!spec.gravity
    };
  }

  /* Вызов дня: 8 блоков по сиду даты UTC; цель — 800 очков
     или 6 кристаллов случайного цвета (тогда 8 блоков — кристаллы) */
  static buildDaily(utcKey) {
    const rng = new SeededRandom('daily-' + utcKey);
    const crystalGoal = rng.next() < 0.5;
    const gem = rng.pick(CONFIG.GEM_ORDER);
    let board = null;
    for (let attempt = 0; attempt < 30 && !board; attempt++) {
      const candidate = new Board(CONFIG.BOARD_SIZE);
      const free = rng.shuffle(candidate.emptyIndices()).slice(0, CONFIG.DAILY_PRESET_BLOCKS);
      for (let i = 0; i < free.length; i++) {
        candidate.cells[free[i]] = crystalGoal
          ? { k: 'g', g: gem }
          : { k: 'b', c: rng.int(0, CONFIG.COLORS.length - 1) };
      }
      if (candidate.findFullLines().count === 0) {
        board = candidate;
      }
    }
    const targets = {};
    targets[gem] = CONFIG.DAILY_TARGET_CRYSTALS;
    const goal = crystalGoal
      ? { type: 'crystals', targets: targets }
      : { type: 'score', target: CONFIG.DAILY_TARGET_SCORE };
    return {
      board: board || new Board(CONFIG.BOARD_SIZE),
      goal: LevelFactory.cloneGoal(goal),
      spawn: [],
      complex: CONFIG.DAILY_COMPLEX,
      rng: new SeededRandom('daily-pieces-' + utcKey)
    };
  }

  /* Правило дня — одно на всех в этот день (по дате UTC):
     barrels — много взрывных блоков, stars — звёздный день (×3),
     nobooster — без бустеров (+50% награды за вызов),
     hard — сложные фигуры, easy — спокойный день,
     fog — туман над полем, gravity — блоки падают после линии */
  static dailyRule(utcKey) {
    const rng = new SeededRandom('daily-rule-' + utcKey);
    return rng.pick(CONFIG.DAILY_RULES);
  }
}

/* ---------------------------------------------------------
   GameSession — правила одной партии: постановка, линии,
   очки, комбо, монеты, бустеры, отмена хода, таймер «Блица»,
   цели этапа и вызова дня, конец партии, автосохранение.
   Связь с интерфейсом — через hooks:
     changed(), cleared(removal, lines, x, y), floatText(text, r, c),
     bombed(removal, r, c), bombFailed(), ended(result)
   --------------------------------------------------------- */
class GameSession {
  constructor(deps) {
    this.profile = deps.profile;
    /* Свои этапы из редактора — тренировка: ни заданий, ни опыта, ни монет
       (иначе лёгкий этап стал бы станком для наград) */
    this.bus = { emit: (name, data) => { if (this.mode !== 'custom') { deps.bus.emit(name, data); } } };
    this.audio = deps.audio;
    this.haptics = deps.haptics;
    this.ads = deps.ads;
    this.generator = deps.generator;
    this.hooks = deps.hooks;

    this.active = false;
    this.over = true;
    this.paused = false;
    this.mode = '';
    this.chain = 0;
    this.fog = null;
    this.gravity = false;
    this.growStep = 0;
    this.custom = null;
    this.stage = 0;
    this.board = new Board(CONFIG.BOARD_SIZE);
    this.tray = [];
    /* Карман: одна отложенная фигура (null — пусто) и замок
       «уже пользовался в этом наборе» */
    this.pocket = null;
    this.pocketLock = false;
    this.pocketUses = 0;
    this.nextTray = null;
    this.score = 0;
    this.combo = 0;
    this.moves = 0;
    this.timeLeft = 0;
    this.lastTick = 0;
    this.goal = null;
    this.spawn = [];
    this.complex = CONFIG.CLASSIC_COMPLEX_START;
    this.rng = new MathRandom();
    this.dailyKey = '';
    this.history = null;
    this.bombArmed = false;
    this.rotateArmed = false;
    this.coinsEarned = 0;
    this.starsEarned = 0;
    this.tideLeft = 0;
    this.easy = false;
    /* Анализ игры внутри партии: ходов подряд без линии, линий всего */
    this.dryMoves = 0;
    this.linesTotal = 0;
    this.chanceReason = '';
    /* Подстройка под игрока (PlayerSkill.tuning), задаёт App перед стартом */
    this.tuning = { tier: 'normal', complex: 0, complexMax: CONFIG.CLASSIC_COMPLEX_MAX, helpFill: CONFIG.HELP_FILL, blitzPerLine: CONFIG.BLITZ_SECONDS_PER_LINE, tideEvery: CONFIG.TIDE_START_EVERY, tideMin: CONFIG.TIDE_MIN_EVERY };
    this.dailyRule = '';
  }

  /* ---------- Старт и восстановление ---------- */
  start(mode, options) {
    const opts = options || {};
    this.mode = mode;
    this.stage = 0;
    this.score = 0;
    this.combo = 0;
    this.moves = 0;
    this.coinsEarned = 0;
    this.goal = null;
    this.spawn = [];
    this.history = null;
    this.bombArmed = false;
    this.chanceUsed = false;
    this.awaitingChance = false;
    this.awaitingRescue = false;
    this.rescueDeclined = false;
    this.dailyKey = '';
    this.rng = new MathRandom();
    this.timeLeft = mode === 'blitz' ? CONFIG.BLITZ_START_SECONDS : 0;
    this.lastTick = Math.ceil(this.timeLeft);
    this.rotateArmed = false;
    this.starsEarned = 0;
    this.dailyRule = '';
    this.tideLeft = mode === 'tide' ? this.tuning.tideEvery : 0;
    this.tideSaved = false;
    this.easy = mode === 'adventure' && !!opts.easy;
    this.dryMoves = 0;
    this.linesTotal = 0;
    this.chanceReason = '';
    this.fog = null;
    this.gravity = false;
    this.growStep = 0;
    this.custom = null;
    this.chain = 0;

    if (mode === 'adventure') {
      this.stage = Math.max(1, Math.min(CONFIG.STAGE_COUNT, opts.stage || 1));
      const level = LevelFactory.buildStage(this.stage);
      this.board = level.board;
      this.goal = level.goal;
      this.spawn = level.spawn;
      this.complex = level.complex;
      this.gravity = level.gravity;
      if (level.fog) {
        this.fog = GameSession.newFog();
      }
      if (this.easy) {
        this.makeEasy();
      }
    } else if (mode === 'daily') {
      this.dailyKey = DateUtil.utcKey();
      const level = LevelFactory.buildDaily(this.dailyKey);
      this.board = level.board;
      this.goal = level.goal;
      this.complex = level.complex;
      this.rng = level.rng;
      this.dailyRule = LevelFactory.dailyRule(this.dailyKey);
      this.gravity = this.dailyRule === 'gravity';
      if (this.dailyRule === 'fog') {
        this.fog = GameSession.newFog();
      }
    } else if (mode === 'custom') {
      const level = opts.level;
      this.custom = level;
      /* вызов другу: пустое поле, цели нет, фигуры задаёт код */
      this.board = level.friend ? new Board(CONFIG.BOARD_SIZE) : Board.deserialize(level.cells, CONFIG.BOARD_SIZE);
      this.goal = level.friend ? null : LevelFactory.cloneGoal(level.goal);
      this.complex = 25;
      this.gravity = !!level.gravity;
      if (level.fog) {
        this.fog = GameSession.newFog();
      }
    } else {
      this.board = new Board(CONFIG.BOARD_SIZE);
      if (mode === 'grow') {
        this.applyZone();
      }
      this.complex = mode === 'blitz' ? CONFIG.BLITZ_COMPLEX : CONFIG.CLASSIC_COMPLEX_START;
    }

    this.tray = this.newTray();
    this.pocket = null;
    this.pocketLock = false;
    this.pocketUses = 0;
    this.nextTray = null;
    this.active = true;
    this.over = false;
    this.paused = false;
    this.ads.setGameplayActive(true);
    this.save();
    this.hooks.changed();
  }

  restore(saved) {
    this.mode = saved.mode;
    this.stage = saved.stage || 0;
    this.board = Board.deserialize(saved.board, CONFIG.BOARD_SIZE);
    this.tray = Array.isArray(saved.tray) ? saved.tray.filter((p) => !!SHAPES.get(p.shapeId)).map((p) => GameSession.copyPiece(p)) : [];
    this.score = GameSession.plausibleScore(saved.score || 0, saved.moves, saved.gravity ? CONFIG.GRAVITY_CHAIN_MAX + 1 : 1);
    this.combo = saved.combo || 0;
    this.moves = saved.moves || 0;
    this.coinsEarned = saved.coinsEarned || 0;
    this.timeLeft = typeof saved.timeLeft === 'number' ? saved.timeLeft : 0;
    this.lastTick = Math.ceil(this.timeLeft);
    this.goal = saved.goal || null;
    this.spawn = Array.isArray(saved.spawn) ? saved.spawn.slice() : [];
    this.complex = typeof saved.complex === 'number' ? saved.complex : CONFIG.CLASSIC_COMPLEX_START;
    this.dailyKey = saved.dailyKey || '';
    this.dailyRule = this.mode === 'daily' && this.dailyKey ? LevelFactory.dailyRule(this.dailyKey) : '';
    this.starsEarned = saved.starsEarned || 0;
    this.easy = this.mode === 'adventure' && !!saved.easy;
    this.dryMoves = saved.dryMoves || 0;
    this.linesTotal = saved.linesTotal || 0;
    this.chanceReason = '';
    this.chain = 0;
    this.custom = null;
    this.gravity = !!saved.gravity;
    this.fog = Array.isArray(saved.fog) && saved.fog.length === this.board.cells.length ? saved.fog.map((v) => (v ? 1 : 0)) : null;
    this.growStep = 0;
    if (this.mode === 'grow') {
      this.growStep = Math.max(0, Math.min(CONFIG.GROW_STEPS.length - 1, Math.floor(Number(saved.growStep) || 0)));
      this.applyZone();
    }
    /* 0 — прилив упёрся в верх и ждал «Ещё шанс»: не сбрасываем (тест ошибок) */
    this.tideLeft = this.mode === 'tide' ? (saved.tideLeft === 0 ? 0 : Math.max(1, saved.tideLeft || this.tideEvery())) : 0;
    this.rotateArmed = false;
    this.rng = new MathRandom();
    if (this.mode === 'daily') {
      this.rng = new SeededRandom('daily-pieces-' + this.dailyKey);
      if (typeof saved.rngState === 'number') {
        this.rng.state = saved.rngState >>> 0;
      }
    }
    this.history = null;
    this.bombArmed = false;
    this.chanceUsed = !!saved.chanceUsed;
    this.tideSaved = !!saved.tideSaved;
    this.awaitingChance = false;
    this.awaitingRescue = false;
    this.rescueDeclined = false;

    this.pocket = saved.pocket && SHAPES.get(saved.pocket.shapeId) ? GameSession.copyPiece(saved.pocket) : null;
    if (this.pocket) {
      this.pocket.used = false;
    }
    this.pocketLock = !!saved.pocketLock;
    this.pocketUses = Math.max(0, Math.min(CONFIG.POCKET_PER_GAME, Math.floor(Number(saved.pocketUses) || 0)));
    /* Набор, обещанный после отмены, переживает перезапуск —
       иначе «отмена + перезагрузка» перебирала наборы (тест логики №2) */
    const nt = Array.isArray(saved.nextTray) ? saved.nextTray : null;
    this.nextTray = nt && nt.length === CONFIG.TRAY_SIZE && nt.every((p) => p && SHAPES.get(p.shapeId))
      ? nt.map((p) => { const c = GameSession.copyPiece(p); c.used = false; return c; })
      : null;
    if (this.tray.length !== CONFIG.TRAY_SIZE || this.tray.every((p) => p.used)) {
      this.tray = this.newTray();
      this.pocketLock = false;
    }
    this.active = true;
    this.over = false;
    this.paused = true;
    this.ads.setGameplayActive(true);
    this.hooks.changed();
    if (this.mode === 'tide' && this.tideLeft <= 0) {
      /* Перезагрузка во время «Ещё шанс?» в Приливе — окно снова, без бесплатного продолжения */
      if (!this.board.riseTide(this.rng)) {
        if (!this.offerChanceFor('tide')) {
          this.end(false, 'tide');
        }
        return;
      }
      this.tideLeft = this.tideEvery();
    }
    this.checkGameOver();
  }

  serialize() {
    return {
      stage: this.stage,
      board: this.board.serialize(),
      tray: this.tray.map((p) => GameSession.copyPiece(p)),
      pocket: this.pocket ? GameSession.copyPiece(this.pocket) : null,
      pocketLock: this.pocketLock,
      pocketUses: this.pocketUses,
      nextTray: this.nextTray ? this.nextTray.map((p) => GameSession.copyPiece(p)) : null,
      score: this.score,
      combo: this.combo,
      moves: this.moves,
      coinsEarned: this.coinsEarned,
      starsEarned: this.starsEarned,
      tideLeft: this.tideLeft,
      easy: this.easy,
      dryMoves: this.dryMoves,
      linesTotal: this.linesTotal,
      timeLeft: this.timeLeft,
      goal: this.goal ? JSON.parse(JSON.stringify(this.goal)) : null,
      spawn: this.spawn.slice(),
      fog: this.fog ? this.fog.slice() : null,
      gravity: this.gravity,
      growStep: this.growStep,
      complex: this.complex,
      dailyKey: this.dailyKey,
      chanceUsed: this.chanceUsed,
      tideSaved: this.tideSaved,
      utcDate: this.dailyKey || undefined,
      rngState: this.rng instanceof SeededRandom ? this.rng.state : undefined
    };
  }

  save() {
    if (this.active && !this.over) {
      this.profile.saveSession(this.mode, this.serialize());
    }
  }

  currentComplex() {
    let base = this.complex;
    const t = this.tuning;
    if (this.mode === 'classic' || this.mode === 'tide' || this.mode === 'grow') {
      base = Math.min(t.complexMax, CONFIG.CLASSIC_COMPLEX_START + Math.floor(this.score / 1000) * 3);
    }
    /* 3.2.0, честная игра: рост сложности один для всех и зависит только
       от очков. t.complex бывает только отрицательным — помощь новичку */
    if (this.mode !== 'daily') {
      base += t.complex;
    }
    /* Игрок застрял: 4+ хода подряд без линии — ещё проще, для всех */
    if (this.dryMoves >= 4) {
      base -= 10;
    }
    if (this.dailyRule === 'hard') {
      base += 20;
    } else if (this.dailyRule === 'easy') {
      base -= 15;
    }
    /* Помощь (о ней написано в «Об игре»): на забитом поле чуть чаще простые фигуры */
    if (this.board && this.board.fillRatio() > (this.mode === 'daily' ? CONFIG.HELP_FILL : t.helpFill)) {
      base -= CONFIG.HELP_COMPLEX_DROP;
    }
    return Math.max(0, Math.min(100, base));
  }

  /* «Упростить этап»: проще фигуры и цель на ~30% меньше
     (лёд частично растаял, отметок «Закрась поле» меньше) */
  makeEasy() {
    this.complex = Math.max(0, this.complex - 15);
    const g = this.goal;
    if (!g) {
      return;
    }
    if (g.type === 'score') {
      g.target = Math.max(100, Math.round(g.target * 0.7 / 50) * 50);
    } else if (g.type === 'crystals') {
      const keys = Object.keys(g.targets);
      for (let i = 0; i < keys.length; i++) {
        g.targets[keys[i]] = Math.max(1, Math.ceil(g.targets[keys[i]] * 0.7));
      }
    } else if (g.type === 'ice') {
      const iced = [];
      for (let i = 0; i < this.board.cells.length; i++) {
        if (this.board.cells[i] && this.board.cells[i].i) {
          iced.push(i);
        }
      }
      const melt = Math.floor(iced.length * 0.3);
      for (let i = 0; i < melt; i++) {
        delete this.board.cells[iced[i]].i;
      }
      g.target = iced.length - melt;
    } else if (g.type === 'paint') {
      g.cells = g.cells.slice(0, Math.ceil(g.cells.length * 0.7));
    }
  }

  /* Копия фигуры лотка (с особой клеткой, если есть) */
  static copyPiece(p) {
    const copy = { shapeId: p.shapeId, color: p.color, used: !!p.used };
    if (p.sp && (p.sp.t === 'x' || p.sp.t === 'st') && typeof p.sp.i === 'number') {
      copy.sp = { i: p.sp.i, t: p.sp.t };
    }
    return copy;
  }

  /* Новая тройка фигур + особые клетки (взрывной блок, звезда) */
  newTray() {
    if (this.custom && this.custom.friend) {
      return FriendCode.tray(this);
    }
    /* 4.5: самая первая партия игрока — первые три тройки простые, без
       взрывных блоков и звёзд: сначала учимся двигать фигуры */
    const calm = this.mode === 'classic' && !!this.tuning.first && this.moves < 9;
    const tray = this.generator.generate(this.board, calm ? 0 : this.currentComplex(), this.rng);
    let barrel = calm ? 0 : CONFIG.BARREL_CHANCE;
    let star = calm ? 0 : CONFIG.STAR_CHANCE;
    if (this.dailyRule === 'barrels') {
      barrel = 0.35;
    } else if (this.dailyRule === 'stars') {
      star = 0.2;
    }
    for (let i = 0; i < tray.length; i++) {
      const shape = SHAPES.get(tray[i].shapeId);
      if (!shape || shape.size < 2) {
        continue;
      }
      const roll = this.rng.next();
      if (roll < barrel) {
        tray[i].sp = { i: this.rng.int(0, shape.size - 1), t: 'x' };
      } else if (roll < barrel + star) {
        tray[i].sp = { i: this.rng.int(0, shape.size - 1), t: 'st' };
      }
    }
    return tray;
  }

  /* «Прилив»: через сколько ходов поднимется следующий ряд */
  tideEvery() {
    return Math.max(this.tuning.tideMin, this.tuning.tideEvery - Math.floor(this.score / CONFIG.TIDE_SPEEDUP_SCORE));
  }

  isPlaying() {
    return this.active && !this.over && !this.paused;
  }

  setPaused(paused) {
    if (!this.active || this.over) {
      this.paused = false;
      return;
    }
    /* Пока открыто «Ещё шанс?», партия стоит (таймер Блица тоже) */
    if (this.awaitingChance) {
      this.paused = true;
      return;
    }
    this.paused = !!paused;
    if (this.paused) {
      this.bombArmed = false;
      this.rotateArmed = false;
      this.save();
    }
    this.hooks.changed();
  }

  shapeOf(piece) {
    return SHAPES.get(piece.shapeId);
  }

  /* Фигура по номеру: 0..2 — лоток, CONFIG.TRAY_SIZE — карман */
  pieceAt(index) {
    return index === CONFIG.TRAY_SIZE ? this.pocket : this.tray[index];
  }

  canPieceFit(index) {
    const piece = this.pieceAt(index);
    return !!piece && !piece.used && this.board.hasPlacement(this.shapeOf(piece));
  }

  /* Можно ли сейчас положить фигуру из лотка в карман (или поменять) */
  pocketLeft() {
    return Math.max(0, CONFIG.POCKET_PER_GAME - this.pocketUses);
  }

  canStash(index) {
    if (!this.isPlaying() || this.pocketLock || this.pocketLeft() <= 0 || index < 0 || index >= this.tray.length) {
      return false;
    }
    const piece = this.tray[index];
    return !!piece && !piece.used;
  }

  /* Новый набор фигур — карман снова доступен */
  refillTray() {
    this.tray = this.nextTray || this.newTray();
    this.nextTray = null;
    this.pocketLock = false;
  }

  /* Положить фигуру в карман. Карман занят — фигуры меняются местами.
     Один раз за набор: это помощь, а не бесконечный обход неудобных фигур */
  stashPiece(index) {
    if (!this.canStash(index)) {
      return false;
    }
    const piece = this.tray[index];
    const prev = this.pocket;
    this.pocket = GameSession.copyPiece(piece);
    this.pocket.used = false;
    if (prev) {
      const back = GameSession.copyPiece(prev);
      back.used = false;
      this.tray[index] = back;
    } else {
      piece.used = true;
    }
    this.pocketLock = true;
    this.pocketUses += 1;
    this.bombArmed = false;
    this.rotateArmed = false;
    if (this.tray.every((p) => p.used)) {
      this.refillTray();
    }
    /* Отмена хода по-прежнему отменяет последнюю ПОСТАНОВКУ (вместе с
       карманом после неё), как обещает текст помощника */
    this.audio.play('stash');
    this.haptics.vibrate('tap');
    this.bus.emit('pocket_used', { value: 1, mode: this.mode });
    this.hooks.changed();
    if (!this.checkGameOver()) {
      this.save();
    }
    return true;
  }

  /* ---------- Ход ---------- */
  snapshot() {
    return {
      board: this.board.serialize(),
      tray: this.tray.map((p) => GameSession.copyPiece(p)),
      pocket: this.pocket ? GameSession.copyPiece(this.pocket) : null,
      pocketLock: this.pocketLock,
      pocketUses: this.pocketUses,
      score: this.score,
      combo: this.combo,
      moves: this.moves,
      starsEarned: this.starsEarned,
      tideLeft: this.tideLeft,
      tideSaved: this.tideSaved,
      dryMoves: this.dryMoves,
      linesTotal: this.linesTotal,
      goal: this.goal ? JSON.parse(JSON.stringify(this.goal)) : null,
      spawn: this.spawn.slice(),
      fog: this.fog ? this.fog.slice() : null,
      growStep: this.growStep,
      rngState: this.rng instanceof SeededRandom ? this.rng.state : undefined,
      timeLeft: this.timeLeft,
      coins: 0
    };
  }

  tryPlace(index, row, col) {
    if (!this.isPlaying()) {
      return false;
    }
    const piece = this.pieceAt(index);
    if (!piece || piece.used) {
      return false;
    }
    const shape = this.shapeOf(piece);
    if (!this.board.canPlace(shape, row, col)) {
      return false;
    }

    const history = this.snapshot();
    const scoreBefore = this.score;
    this.board.place(shape, row, col, piece.color, piece.sp);
    if (index === CONFIG.TRAY_SIZE) {
      this.pocket = null;
    } else {
      piece.used = true;
    }
    this.moves += 1;
    if (this.hooks.placed) {
      this.hooks.placed(shape, row, col);
    }
    this.score += shape.size * CONFIG.SCORE_PER_CELL;
    this.bus.emit('piece_placed', { value: shape.size, mode: this.mode });

    this.liftFog(shape.cells.map((p) => [row + p[0], col + p[1]]));
    const lines = this.board.findFullLines();
    this.chain = 0;
    if (lines.count > 0) {
      history.coins = this.resolveLines(lines, row + shape.h / 2, col + shape.w / 2);
      history.coins += this.settle();
    } else {
      /* Комбо прощает один ход без линии и сгорает на втором */
      this.dryMoves += 1;
      if (this.dryMoves >= 2) {
        this.combo = 0;
      }
      this.audio.play('place');
      this.haptics.vibrate('place');
    }

    this.guardScore(scoreBefore, shape);
    this.growBoard();
    this.spawnCrystal();
    if (this.mode === 'tide' && !this.advanceTide()) {
      this.history = null;
      this.hooks.changed();
      if (!this.offerChanceFor('tide')) {
        this.end(false, 'tide');
      }
      return true;
    }
    if (this.tray.every((p) => p.used)) {
      this.refillTray();
      history.refilled = this.tray.map((p) => GameSession.copyPiece(p));
    }

    this.history = history;
    this.hooks.changed();

    if (this.checkGoal()) {
      return true;
    }
    if (this.checkGameOver()) {
      return true;
    }
    this.save();
    return true;
  }

  /* ---------- Туман (3.0) ----------
     1 — клетка скрыта. Открыта середина 4×4; остальное рассеивается
     рядом с поставленной фигурой, сгоревшей линией и взрывом */
  static newFog() {
    const n = CONFIG.BOARD_SIZE;
    return Array.from({ length: n * n }, (v, i) => {
      const r = Math.floor(i / n);
      const c = i % n;
      return r >= 2 && r < n - 2 && c >= 2 && c < n - 2 ? 0 : 1;
    });
  }

  liftFog(cells) {
    if (!this.fog) {
      return;
    }
    const n = CONFIG.BOARD_SIZE;
    const opened = [];
    for (let i = 0; i < cells.length; i++) {
      for (let r = cells[i][0] - 1; r <= cells[i][0] + 1; r++) {
        for (let c = cells[i][1] - 1; c <= cells[i][1] + 1; c++) {
          if (r >= 0 && c >= 0 && r < n && c < n && this.fog[r * n + c]) {
            this.fog[r * n + c] = 0;
            opened.push(r * n + c);
          }
        }
      }
    }
    if (opened.length > 0 && this.hooks.fogLifted) {
      this.hooks.fogLifted(opened);
    }
    if (this.fog.indexOf(1) === -1) {
      this.fog = null;
    }
  }

  /* ---------- Гравитация (3.0) ----------
     После сгорания блоки падают; если сложились новые линии — сгорают
     и они. Возвращает монеты за всю цепочку (для отмены хода) */
  settle() {
    if (!this.gravity) {
      return 0;
    }
    const size = CONFIG.BOARD_SIZE;
    let coins = 0;
    let total = {};
    let any = false;
    while (true) {
      const drop = this.board.fall();
      if (drop.count > 0) {
        any = true;
        const next = {};
        for (let i = 0; i < this.board.cells.length; i++) {
          if (this.board.cells[i]) {
            const step = drop.moved[i] || 0;
            const was = total[i - step * size] || 0;
            if (step + was > 0) {
              next[i] = step + was;
            }
          }
        }
        total = next;
      }
      const lines = this.chain < CONFIG.GRAVITY_CHAIN_MAX ? this.board.findFullLines() : { count: 0 };
      if (lines.count === 0) {
        break;
      }
      this.chain += 1;
      coins += this.resolveLines(lines, size / 2, size / 2);
    }
    if (any && this.hooks.fell) {
      this.hooks.fell(total);
    }
    if (this.chain > 0) {
      this.hooks.floatText(I18N.t('chain', { n: this.chain + 1 }), size / 2 + 1, size / 2, true);
    }
    return coins;
  }

  /* ---------- Режим «Рост» (3.0) ---------- */
  applyZone() {
    const step = CONFIG.GROW_STEPS[this.growStep];
    this.board.setZone(step.size, step.at);
  }

  /* Сколько очков осталось до расширения (0 — поле уже полное) */
  growLeft() {
    const next = CONFIG.GROW_STEPS[this.growStep + 1];
    return next ? Math.max(0, next.score - this.score) : 0;
  }

  growBoard() {
    if (this.mode !== 'grow') {
      return;
    }
    let grew = false;
    while (this.growStep < CONFIG.GROW_STEPS.length - 1 && this.score >= CONFIG.GROW_STEPS[this.growStep + 1].score) {
      this.growStep += 1;
      grew = true;
    }
    if (!grew) {
      return;
    }
    this.applyZone();
    this.audio.play('chance');
    this.haptics.vibrate('reward');
    if (this.hooks.grew) {
      this.hooks.grew(CONFIG.GROW_STEPS[this.growStep].size);
    }
  }

  /* «Прилив»: отсчёт ходов; на нуле поле поднимается на ряд.
     false — подниматься некуда (верхний ряд занят) */
  advanceTide() {
    this.tideLeft -= 1;
    if (this.tideLeft > 0) {
      if (this.tideLeft === 1 && this.hooks.tideWarn) {
        this.hooks.tideWarn();
      }
      return true;
    }
    if (!this.board.riseTide(this.rng)) {
      /* Первый раз за партию прощаем: поле не поднимается, есть ещё
         несколько ходов, чтобы освободить верх */
      if (this.tideSaved) {
        return false;
      }
      this.tideSaved = true;
      this.tideLeft = CONFIG.TIDE_GRACE_MOVES;
      this.audio.play('bomb_fail');
      this.haptics.vibrate('line');
      if (this.hooks.tideSpared) {
        this.hooks.tideSpared();
      }
      return true;
    }
    this.tideLeft = this.tideEvery();
    this.audio.play('bomb_fail');
    this.haptics.vibrate('line');
    if (this.hooks.tideRose) {
      this.hooks.tideRose();
    }
    return true;
  }

  /* Сгорание линий: очки, комбо, монеты, время, кристаллы.
     Возвращает монеты, начисленные за ход (для отмены) */
  resolveLines(lines, centerR, centerC) {
    const removal = this.board.clearLines(lines);
    const count = lines.count;
    this.dryMoves = 0;
    this.linesTotal += count;
    const lineScore = CONFIG.LINE_SCORES[Math.min(count, CONFIG.LINE_SCORES.length - 1)];
    this.combo += 1;
    const comboBonus = this.combo >= 2 ? CONFIG.COMBO_BONUS * (this.combo - 1) : 0;
    this.score += lineScore + comboBonus;

    const coins = this.mode === 'custom' ? 0 : count * CONFIG.COINS_PER_LINE;
    const clearCoins = this.mode === 'custom' ? 0 : CONFIG.ALL_CLEAR_COINS;
    this.coinsEarned += coins;
    if (coins > 0) {
      this.profile.addCoins(coins, 'lines');
    }

    if (this.mode === 'blitz') {
      /* Потолок времени: быстрый игрок не копит его бесконечно */
      this.timeLeft = Math.min(this.tuning.blitzCap || 120, this.timeLeft + count * this.tuning.blitzPerLine);
      this.hooks.timeAdded();
    }

    this.collectCrystals(removal);
    this.paintLines(lines, removal);
    this.liftFog(removal.removed.map((x) => [x.r, x.c]));

    /* Взрывные блоки: +5 очков за каждую клетку взрыва */
    if (removal.blasts.length > 0) {
      const blastScore = removal.blastCells * CONFIG.BARREL_CELL_SCORE;
      this.score += blastScore;
      this.audio.play('bomb');
      this.haptics.vibrate('boom');
      if (this.hooks.blasted) {
        this.hooks.blasted(removal.blasts);
      }
      if (blastScore > 0) {
        const b = removal.blasts[0];
        this.hooks.floatText('+' + blastScore, b.r + 0.5, b.c + 0.5, true);
      }
      this.bus.emit('barrels_blasted', { value: removal.blasts.length, mode: this.mode });
    }

    /* «Чистое поле!» — на поле не осталось ничего */
    let allClear = false;
    if (this.board.isClear()) {
      allClear = true;
      this.score += CONFIG.ALL_CLEAR_SCORE;
      this.coinsEarned += clearCoins;
      if (clearCoins > 0) {
        this.profile.addCoins(clearCoins, 'all_clear');
      }
    }

    this.bus.emit('lines_cleared', { value: count, mode: this.mode });
    this.bus.emit('combo', { value: this.combo, mode: this.mode });

    /* На «Чистом поле» звучит его собственный «вау», без обычной линии */
    if (!this.board.isClear()) {
      this.audio.play('clear', count, this.combo);
    }
    if (this.combo >= 2) {
      this.audio.play('combo', this.combo);
    }
    this.haptics.vibrateClear(count, this.combo);

    this.hooks.cleared(removal, lines, this.combo);
    this.hooks.floatText('+' + (lineScore + comboBonus), centerR, centerC, false);
    if (this.combo >= 2) {
      this.hooks.floatText(I18N.t('combo', { n: this.combo }), centerR - 1, centerC, true);
    }
    /* Похвала словом (и иногда голосом): за несколько линий —
       по числу линий, иначе за длинную серию комбо 3 / 5 / 8 */
    let praise = '';
    if (count >= 2) {
      praise = ['', '', 'great', 'super', 'amazing'][Math.min(count, 4)];
    } else if (this.combo === 3) {
      praise = 'good';
    } else if (this.combo === 5) {
      praise = 'combo';
    } else if (this.combo >= 8 && this.combo % 4 === 0) {
      praise = 'super';
    }
    /* Похвала за несколько линий одним ходом: 2 — «Отлично!», 3 — «Супер!», 4+ — «Невероятно!» */
    if (allClear) {
      this.hooks.floatText(I18N.t('all_clear'), CONFIG.BOARD_SIZE / 2 - 0.5, CONFIG.BOARD_SIZE / 2, 'praise');
      this.hooks.floatText('+' + CONFIG.ALL_CLEAR_SCORE, CONFIG.BOARD_SIZE / 2 + 0.6, CONFIG.BOARD_SIZE / 2, true);
      this.audio.play('all_clear');
      this.haptics.vibrate('reward');
      if (this.hooks.allClear) {
        this.hooks.allClear();
      }
      if (this.hooks.praise) {
        this.hooks.praise('clear', I18N.t('all_clear'));
      }
    } else if (praise) {
      const text = I18N.t('praise_' + praise);
      this.hooks.floatText(text, CONFIG.BOARD_SIZE / 2 - 0.5, CONFIG.BOARD_SIZE / 2, 'praise');
      if (this.hooks.praise) {
        this.hooks.praise(praise, text);
      }
    }
    return allClear ? coins + clearCoins : coins;
  }

  /* «Закрась поле»: отмеченные клетки в сгоревших линиях и в зоне взрыва */
  paintLines(lines, removal) {
    if (!this.goal || this.goal.type !== 'paint' || !lines) {
      return;
    }
    const size = CONFIG.BOARD_SIZE;
    const hit = {};
    for (let i = 0; i < lines.rows.length; i++) {
      for (let c = 0; c < size; c++) {
        hit[lines.rows[i] * size + c] = true;
      }
    }
    for (let i = 0; i < lines.cols.length; i++) {
      for (let r = 0; r < size; r++) {
        hit[r * size + lines.cols[i]] = true;
      }
    }
    for (let i = 0; i < removal.removed.length; i++) {
      hit[removal.removed[i].r * size + removal.removed[i].c] = true;
    }
    for (let i = 0; i < this.goal.cells.length; i++) {
      const idx = this.goal.cells[i];
      if (hit[idx] && this.goal.painted.indexOf(idx) === -1) {
        this.goal.painted.push(idx);
      }
    }
  }

  collectCrystals(removal) {
    if (removal.stars > 0) {
      this.starsEarned += removal.stars;
      this.audio.play('coin');
      this.haptics.vibrate('tap');
      if (this.hooks.starsCollected) {
        this.hooks.starsCollected(removal.stars);
      }
    }
    if (removal.ice > 0 && this.goal && this.goal.type === 'ice') {
      this.goal.progress = Math.min(this.goal.target, this.goal.progress + removal.ice);
    }
    if (removal.crystalTotal === 0) {
      return;
    }
    if (this.goal && this.goal.type === 'crystals') {
      const keys = Object.keys(this.goal.targets);
      for (let i = 0; i < keys.length; i++) {
        const gem = keys[i];
        this.goal.progress[gem] = Math.min(this.goal.targets[gem], (this.goal.progress[gem] || 0) + removal.crystals[gem]);
      }
    }
    this.bus.emit('crystals_collected', { value: removal.crystalTotal, mode: this.mode });
  }

  /* Доспавн кристаллов каждые N ходов (этапы 8, 10 и чётные 12+).
     Клетка выбирается так, чтобы не собрать готовую линию */
  spawnCrystal() {
    if (this.spawn.length === 0 || this.moves % CONFIG.CRYSTAL_SPAWN_EVERY !== 0) {
      return;
    }
    const free = this.rng.shuffle(this.board.emptyIndices());
    if (free.length === 0) {
      return;
    }
    const gem = this.spawn.shift();
    let chosen = free[0];
    for (let i = 0; i < free.length; i++) {
      this.board.cells[free[i]] = { k: 'g', g: gem };
      const full = this.board.findFullLines().count > 0;
      this.board.cells[free[i]] = null;
      if (!full) {
        chosen = free[i];
        break;
      }
    }
    this.board.cells[chosen] = { k: 'g', g: gem };
  }

  goalReached() {
    if (!this.goal) {
      return false;
    }
    if (this.goal.type === 'score') {
      return this.score >= this.goal.target;
    }
    if (this.goal.type === 'ice') {
      return this.goal.progress >= this.goal.target;
    }
    if (this.goal.type === 'paint') {
      return this.goal.painted.length >= this.goal.cells.length;
    }
    const keys = Object.keys(this.goal.targets);
    for (let i = 0; i < keys.length; i++) {
      if ((this.goal.progress[keys[i]] || 0) < this.goal.targets[keys[i]]) {
        return false;
      }
    }
    return true;
  }

  checkGoal() {
    if (this.goal && this.goalReached()) {
      this.end(true, 'goal');
      return true;
    }
    return false;
  }

  hasAnyMove() {
    for (let i = 0; i < this.tray.length; i++) {
      if (this.canPieceFit(i)) {
        return true;
      }
    }
    if (this.canPieceFit(CONFIG.TRAY_SIZE)) {
      return true;
    }
    /* Последняя фигура набора в пустой карман — придёт новый набор */
    const left = this.tray.filter((p) => !p.used).length;
    return left === 1 && !this.pocket && !this.pocketLock && this.pocketLeft() > 0;
  }

  checkGameOver() {
    if (this.over || this.awaitingChance || this.awaitingRescue || this.hasAnyMove()) {
      return false;
    }
    /* 2.9.0: ходов нет, но у игрока есть помощник, который спасёт
       партию, — сначала предлагаем его (бесплатно, из запаса) */
    const rescue = this.rescueOptions();
    if (rescue.length > 0 && this.hooks.offerRescue && !this.rescueDeclined) {
      this.awaitingRescue = true;
      this.bombArmed = false;
      this.rotateArmed = false;
      this.save();
      this.hooks.offerRescue(rescue);
      return true;
    }
    this.rescueDeclined = false;
    if (this.offerChanceFor('no_moves')) {
      return true;
    }
    this.end(false, 'no_moves');
    return true;
  }

  /* Помощники, которые есть в запасе (не за монеты) и реально помогут:
     бомба и замена набора — всегда, отмена — если есть ход для отмены,
     поворот — если повёрнутая фигура куда-то влезет */
  /* Без помощников: такое правило дня и свои этапы из редактора */
  noBoosters() {
    return this.dailyRule === 'nobooster' || this.mode === 'custom';
  }

  rescueOptions() {
    if (this.over || !this.active || this.noBoosters()) {
      return [];
    }
    const has = (t) => this.profile.getBoosterCount(t) > 0;
    const list = [];
    if (has('bomb')) {
      list.push('bomb');
    }
    if (has('shuffle')) {
      list.push('shuffle');
    }
    if (has('undo') && this.history !== null) {
      list.push('undo');
    }
    if (has('rotate')) {
      for (let i = 0; i <= CONFIG.TRAY_SIZE; i++) {
        const piece = this.pieceAt(i);
        const turn = piece && !piece.used ? SHAPES.rotated(piece.shapeId) : null;
        if (turn && this.board.hasPlacement(SHAPES.get(turn.id))) {
          list.push('rotate');
          break;
        }
      }
    }
    return list;
  }

  /* Игрок выбрал помощника из окна «Ходов нет» */
  closeRescue() {
    this.awaitingRescue = false;
  }

  /* Игрок отказался от помощи — дальше «Ещё шанс» или конец партии */
  declineRescue() {
    if (!this.awaitingRescue) {
      return;
    }
    this.awaitingRescue = false;
    this.rescueDeclined = true;
    this.checkGameOver();
  }

  /* Один раз за партию предлагаем «Ещё шанс» (нет ходов или прилив) */
  offerChanceFor(reason) {
    if (this.chanceUsed || !this.hooks.offerChance || this.mode === 'custom') {
      return false;
    }
    this.chanceReason = reason;
    this.awaitingChance = true;
    this.paused = true;
    this.bombArmed = false;
    this.rotateArmed = false;
    this.save();
    this.hooks.offerChance(CONFIG.SECOND_CHANCE_PRICE, reason);
    return true;
  }

  /* «Ещё шанс» принят (монеты уже списаны или реклама досмотрена):
     освобождаем центр поля, даём новые фигуры, отмена хода сгорает */
  acceptChance() {
    if (!this.awaitingChance || this.over) {
      return false;
    }
    let removal;
    if (this.chanceReason === 'tide') {
      /* Прилив: убираем три верхних ряда, поле поднимается, отсчёт заново */
      removal = this.board.clearArea(0, 0, 3, CONFIG.BOARD_SIZE);
      this.board.riseTide(this.rng);
      this.tideLeft = this.tideEvery();
    } else {
      const size = CONFIG.SECOND_CHANCE_AREA;
      const start = Math.floor((CONFIG.BOARD_SIZE - size) / 2);
      removal = this.board.clearArea(start, start, size, size);
    }
    this.collectCrystals(removal);
    this.awaitingChance = false;
    this.chanceUsed = true;
    this.history = null;
    this.combo = 0;
    this.refillTray();
    this.paused = false;
    this.audio.play('bomb');
    this.audio.play('chance');
    this.haptics.vibrate('boom');
    this.hooks.cleared(removal, null, 0);
    this.bus.emit('second_chance', { mode: this.mode });
    this.hooks.changed();
    if (!this.checkGoal()) {
      this.save();
      this.checkGameOver();
    }
    return true;
  }

  /* «Нет, спасибо» — обычное окончание партии */
  declineChance() {
    if (!this.awaitingChance) {
      return;
    }
    this.awaitingChance = false;
    this.end(false, this.chanceReason || 'no_moves');
  }

  /* ---------- Таймер «Блица» ---------- */
  update(dt) {
    if (this.mode !== 'blitz' || !this.isPlaying()) {
      return;
    }
    /* Время Блица идёт с первого хода и не идёт, пока видна карточка режима */
    if (this.moves === 0 || (this.timerHoldUntil && Date.now() < this.timerHoldUntil)) {
      return;
    }
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const tick = Math.ceil(this.timeLeft);
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      if (tick > 0 && tick <= CONFIG.BLITZ_WARNING_SECONDS) {
        this.audio.play('tick');
      }
      this.hooks.timerChanged();
    }
    if (this.timeLeft <= 0) {
      this.hooks.timeUp();
      this.end(false, 'time');
    }
  }

  /* ---------- Бустеры ---------- */
  boosterAllowed(type) {
    if (!this.isPlaying()) {
      return false;
    }
    /* Правило дня «Без помощников» — запрещены ВСЕ, включая отмену
       (тест логики №2: отмена работала, а награда шла +50%) */
    if (this.noBoosters()) {
      return false;
    }
    if (type === 'time') {
      return this.mode === 'blitz';
    }
    if (type === 'undo') {
      return this.history !== null;
    }
    return true;
  }

  boosterUsable(type) {
    return this.boosterAllowed(type) && this.profile.canUseBooster(type, CONFIG.BOOSTERS[type].price);
  }

  consume(type) {
    const paid = this.profile.consumeBooster(type, CONFIG.BOOSTERS[type].price);
    if (!paid) {
      return false;
    }
    this.bus.emit('booster_used', { value: 1, type: type, mode: this.mode });
    return true;
  }

  useShuffle() {
    if (!this.boosterUsable('shuffle') || !this.consume('shuffle')) {
      return false;
    }
    this.bombArmed = false;
    this.history = null;
    this.refillTray();
    this.audio.play('ui');
    this.haptics.vibrate('tap');
    this.save();
    this.hooks.changed();
    /* Новый набор тоже может никуда не влезть */
    this.checkGameOver();
    return true;
  }

  useTime() {
    if (!this.boosterUsable('time') || !this.consume('time')) {
      return false;
    }
    this.bombArmed = false;
    this.history = null;
    this.timeLeft += CONFIG.BLITZ_BOOSTER_SECONDS;
    this.lastTick = Math.ceil(this.timeLeft);
    this.audio.play('time_bonus');
    this.haptics.vibrate('tap');
    this.hooks.timeAdded();
    this.save();
    this.hooks.changed();
    return true;
  }

  /* Отмена последней обычной постановки (глубина 1).
     Монеты, полученные за отменённый ход, списываются,
     иначе отмену можно было бы использовать для фарма монет */
  useUndo() {
    if (!this.boosterUsable('undo')) {
      return false;
    }
    const h = this.history;
    if (!this.consume('undo')) {
      return false;
    }
    this.bombArmed = false;
    this.history = null;
    this.board = Board.deserialize(h.board, CONFIG.BOARD_SIZE);
    this.tray = h.tray;
    this.pocket = h.pocket || null;
    this.pocketLock = !!h.pocketLock;
    /* Карман, отменённый вместе с ходом, возвращается в запас */
    if (typeof h.pocketUses === 'number') {
      this.pocketUses = h.pocketUses;
    }
    this.score = h.score;
    this.combo = h.combo;
    this.moves = h.moves;
    this.dryMoves = h.dryMoves || 0;
    this.linesTotal = h.linesTotal || 0;
    this.starsEarned = h.starsEarned || 0;
    this.tideLeft = h.tideLeft || 0;
    this.tideSaved = !!h.tideSaved;
    this.goal = h.goal;
    this.spawn = h.spawn;
    this.fog = h.fog || null;
    this.growStep = h.growStep || 0;
    if (this.rng instanceof SeededRandom && typeof h.rngState === 'number') {
      this.rng.state = h.rngState;
    }
    /* Блиц: секунды, добавленные отменённой линией, забираются */
    if (this.mode === 'blitz' && typeof h.timeLeft === 'number') {
      this.timeLeft = Math.min(this.timeLeft, h.timeLeft);
    }
    /* Если отменённый ход принёс новый набор — он же придёт снова
       (иначе отменой можно перебирать наборы фигур) */
    if (h.refilled) {
      this.nextTray = h.refilled;
    }
    if (h.coins > 0) {
      const back = Math.min(h.coins, this.profile.getCoins());
      this.profile.spendCoins(back);
      this.coinsEarned = Math.max(0, this.coinsEarned - back);
    }
    this.audio.play('return');
    this.haptics.vibrate('tap');
    this.save();
    this.hooks.changed();
    return true;
  }

  /* Прицеливание бомбы: включение и выключение без списания */
  toggleBomb() {
    if (this.bombArmed) {
      this.bombArmed = false;
      this.hooks.changed();
      this.checkGameOver();
      return;
    }
    if (!this.boosterUsable('bomb')) {
      return;
    }
    this.rotateArmed = false;
    this.bombArmed = true;
    this.audio.play('ui');
    this.haptics.vibrate('tap');
    this.hooks.changed();
  }

  bombAt(row, col) {
    if (!this.bombArmed || !this.isPlaying()) {
      return false;
    }
    const preview = this.board.serialize();
    const removal = this.board.bomb(row, col);
    if (!removal) {
      /* Мимо блоков — бомба не тратится и выключается, с подсказкой */
      this.audio.play('bomb_fail');
      this.haptics.vibrate('fail');
      this.bombArmed = false;
      this.hooks.bombFailed();
      this.hooks.changed();
      /* Промах, а ходов нет — снова предложим помощь (или конец) */
      this.checkGameOver();
      return false;
    }
    if (!this.consume('bomb')) {
      this.board = Board.deserialize(preview, CONFIG.BOARD_SIZE);
      this.bombArmed = false;
      this.hooks.changed();
      return false;
    }
    this.bombArmed = false;
    this.history = null;
    this.collectCrystals(removal);
    this.audio.play('bomb');
    this.haptics.vibrate('boom');
    this.hooks.bombed(removal, row, col);
    this.hooks.changed();
    if (!this.checkGoal()) {
      this.save();
      this.checkGameOver();
    }
    return true;
  }

  /* Поворот: включение режима (затем тап по фигуре в лотке) */
  toggleRotate() {
    if (this.rotateArmed) {
      this.rotateArmed = false;
      this.hooks.changed();
      this.checkGameOver();
      return;
    }
    if (!this.boosterUsable('rotate')) {
      return;
    }
    this.bombArmed = false;
    this.rotateArmed = true;
    this.audio.play('ui');
    this.haptics.vibrate('tap');
    this.hooks.changed();
  }

  /* Поворот фигуры index на 90°. Списывается только при успехе */
  rotatePiece(index) {
    if (!this.rotateArmed || !this.isPlaying()) {
      return false;
    }
    const piece = this.pieceAt(index);
    if (!piece || piece.used) {
      return false;
    }
    const turn = SHAPES.rotated(piece.shapeId);
    if (!turn) {
      this.rotateArmed = false;
      this.hooks.changed();
      this.audio.play('bomb_fail');
      this.haptics.vibrate('fail');
      if (this.hooks.rotateFailed) {
        this.hooks.rotateFailed();
      }
      return false;
    }
    if (!this.consume('rotate')) {
      this.rotateArmed = false;
      this.hooks.changed();
      return false;
    }
    piece.shapeId = turn.id;
    if (piece.sp) {
      piece.sp.i = Math.max(0, turn.map[piece.sp.i]);
    }
    this.rotateArmed = false;
    this.history = null;
    this.audio.play('rotate');
    this.haptics.vibrate('tap');
    this.save();
    this.hooks.changed();
    /* Повёрнутая фигура может больше никуда не влезать — проверяем конец партии */
    this.checkGameOver();
    return true;
  }

  /* ---------- Конец партии ---------- */
  /* Античит: за один ход нельзя набрать больше теоретического
     максимума (фигура + 4+ линии + комбо + взрыв всего поля +
     чистое поле). Невозможный прирост откатывается */
  static maxGainPerMove(shapeSize, combo) {
    const lines = CONFIG.LINE_SCORES[CONFIG.LINE_SCORES.length - 1];
    const blast = CONFIG.BOARD_SIZE * CONFIG.BOARD_SIZE * CONFIG.BARREL_CELL_SCORE;
    return shapeSize * CONFIG.SCORE_PER_CELL + lines + CONFIG.COMBO_BONUS * Math.max(1, combo) + blast + CONFIG.ALL_CLEAR_SCORE;
  }

  guardScore(before, shape) {
    const gain = this.score - before;
    if (!Number.isSafeInteger(this.score) || gain < 0 || gain > GameSession.maxGainPerMove(shape.size, this.combo) * (this.chain + 1)) {
      this.score = before;
      this.anomalies = (this.anomalies || 0) + 1;
    }
  }

  /* Сохранённая партия: счёт не может быть больше максимума за её ходы */
  static plausibleScore(score, moves, chains) {
    if (!Number.isSafeInteger(score) || score < 0) {
      return 0;
    }
    const m = Math.max(0, Math.floor(Number(moves) || 0));
    let cap = 0;
    for (let i = 1; i <= m; i++) {
      cap += GameSession.maxGainPerMove(9, i);
    }
    return Math.min(score, cap * (chains || 1), MAX_SCORE);
  }

  end(win, reason) {
    if (this.over) {
      return;
    }
    this.over = true;
    this.paused = false;
    this.awaitingChance = false;
    this.awaitingRescue = false;
    this.bombArmed = false;
    this.rotateArmed = false;
    this.history = null;
    this.ads.setGameplayActive(false);
    this.ads.registerRoundEnd();
    this.profile.clearSession(this.mode);
    this.fog = null;

    const result = {
      mode: this.mode,
      win: win,
      reason: reason,
      score: this.score,
      stage: this.stage,
      coins: this.coinsEarned,
      stars: this.starsEarned,
      moves: this.moves,
      lines: this.linesTotal,
      easy: this.easy,
      easyOffer: false,
      finale: false,
      newRecord: false,
      best: 0,
      prevBest: 0,
      dailyReward: false,
      dailyAlreadyClaimed: false
    };

    if (this.mode === 'classic' || this.mode === 'blitz' || this.mode === 'daily' || this.mode === 'tide' || this.mode === 'grow') {
      /* Прошлый рекорд нужен экрану «Новый рекорд» (счёт набегает от него, плашка +N%) */
      result.prevBest = this.profile.getRecord(this.mode);
      result.newRecord = this.profile.submitScore(this.mode, this.score);
      result.best = this.profile.getRecord(this.mode);
    }

    /* Повтор пройденного этапа или вызова: опыт за победу второй раз не даётся */
    const repeat = win && (this.mode === 'adventure' ? this.stage <= this.profile.getMaxPassedStage()
      : this.mode === 'daily' && this.profile.isDailyChallengeClaimed(this.dailyKey));
    this.bus.emit('game_end', { value: this.score, mode: this.mode, win: win, repeat: repeat });

    if (this.mode === 'adventure' && win) {
      /* Награда за этап — только за первое прохождение */
      if (!repeat) {
        const prize = stageReward(this.stage, this.starsEarned);
        this.profile.addCoins(prize, 'stage');
        result.coins += prize;
      }
      this.profile.passStage(this.stage);
      /* Финал: пройден 150-й этап — праздничный экран и награда (один раз) */
      if (this.stage === CONFIG.FINALE_STAGE && this.profile.claimFinale(CONFIG.FINALE_REWARD)) {
        result.finale = true;
        result.coins += CONFIG.FINALE_REWARD;
      }
    }
    if (this.mode === 'adventure') {
      const fails = this.profile.noteStageResult(this.stage, win);
      result.easyOffer = !win && !this.easy && fails >= CONFIG.EASY_AFTER_FAILS;
    }
    if (this.mode === 'daily' && win) {
      result.dailyAlreadyClaimed = this.profile.isDailyChallengeClaimed(this.dailyKey);
      if (!result.dailyAlreadyClaimed) {
        const reward = this.dailyRule === 'nobooster' ? Math.round(CONFIG.DAILY_CHALLENGE_REWARD * 1.5) : CONFIG.DAILY_CHALLENGE_REWARD;
        result.dailyReward = this.profile.claimDailyChallenge(reward, this.dailyKey);
        if (result.dailyReward) {
          const bonus = this.profile.lastDailyBonus || { coins: 0 };
          result.dailyRewardAmount = reward;
          result.dailyBonus = bonus;
          result.coins += reward + bonus.coins;
        }
      }
    }

    /* «Почти рекорд» (до рекорда не хватило меньше 15%) — звук,
       который не «закрывается»: хочется сыграть ещё раз */
    const almost = !win && !result.newRecord && result.prevBest > 0 && this.score >= result.prevBest * 0.85;
    if (result.newRecord && !win) {
      this.audio.play('record');
      this.haptics.vibrate('reward');
    } else if (win || result.newRecord) {
      this.audio.play('win');
      this.haptics.vibrate('reward');
    } else if (almost) {
      this.audio.play('almost');
      this.haptics.vibrate('gameover');
    } else {
      this.audio.play('gameover');
      this.haptics.vibrate('gameover');
    }
    this.hooks.changed();
    this.hooks.ended(result);
  }

  /* Выход в меню без конца партии: партия остаётся в «Продолжить» */
  leave() {
    if (this.active && !this.over) {
      this.save();
    }
    this.active = false;
    this.paused = false;
    this.bombArmed = false;
    this.rotateArmed = false;
    this.ads.setGameplayActive(false);
  }
}

/* ---------------------------------------------------------
   Renderer — отрисовка поля, лотка, призрака, фигуры в руке
   и эффектов. Фон поля рисуется один раз в offscreen-слой,
   блоки — готовыми спрайтами через drawImage().
   Кадр рисуется только когда что-то изменилось.
   --------------------------------------------------------- */
class Renderer {
  constructor(canvas, sprites) {
    this.fogFx = [];
    this.fallMap = null;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.sprites = sprites;
    this.layout = null;
    this.boardLayer = null;
    this.colors = {};
    this.effects = [];
    this.floats = [];
    this.dirty = true;
    this.skin = 'classic';
    this.theme = 'dark';
    this.lineMask = new Uint8Array(CONFIG.BOARD_SIZE * CONFIG.BOARD_SIZE);
    /* «Уменьшить движение» в системе — без осколков */
    this.reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  readThemeColors() {
    const style = getComputedStyle(document.body);
    const read = (name, fallback) => (style.getPropertyValue(name) || '').trim() || fallback;
    this.colors = {
      boardBg: read('--board-bg', '#161920'),
      cellEmpty: read('--cell-empty', '#222631'),
      gridLine: read('--grid-line', '#2b3040'),
      ghost: read('--ghost', 'rgba(255,255,255,0.28)'),
      trayBg: read('--tray-bg', '#13161c'),
      text: read('--text', '#f2f4f8'),
      accent: read('--accent', '#ffb020'),
      danger: read('--danger', '#ef5350'),
      lineHint: read('--line-hint', 'rgba(255,255,255,0.14)')
    };
    const own = CONFIG.SKIN_BOARDS[this.skin];
    if (own) {
      this.colors.boardBg = own.bg;
      this.colors.cellEmpty = own.cell;
      this.colors.ghost = 'rgba(255,255,255,0.28)';
      this.colors.lineHint = 'rgba(255,255,255,0.16)';
    }
  }

  setStyle(skin, theme) {
    this.skin = skin;
    this.theme = theme;
    this.readThemeColors();
    this.rebuild();
  }

  /* Пересчёт размеров под контейнер (портрет, любой экран) */
  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) {
      return;
    }
    const style = getComputedStyle(parent);
    const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    const w = Math.max(100, parent.clientWidth - padX);
    const h = Math.max(140, parent.clientHeight - padY);
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DPR);
    this.dpr = dpr;

    /* 3.1.0: внизу холста место под кнопку «Помощники» (foot) */
    const foot = h < 520 ? 48 : 56;
    const trayRatio = 0.34;
    const gap = 12;
    /* по 7 px с боков — под рамку поля: раньше холст срезал ей углы */
    const boardSize = Math.floor(Math.min(w - 14, (h - gap - foot) / (1 + trayRatio), 560));
    const cell = boardSize / CONFIG.BOARD_SIZE;
    let trayH = Math.max(boardSize * trayRatio, cell * 2.6);
    let gap2 = gap;
    /* Высокий экран (поле упёрлось в ширину): лишнее место — лотку
       (фигуры крупнее, их легче взять) и промежутку, а не пустоте */
    const spare = h - foot - (boardSize + gap + trayH);
    /* Карман уходит вниз, рядом с «Помощниками», — фигурам достаётся
       вся ширина, они крупнее и дальше друг от друга. На низких
       экранах карман остаётся справа в лотке */
    const below = spare >= 24;
    let footH = foot;
    if (below) {
      footH += Math.min(spare * 0.3, 24);
      trayH += Math.min(spare * 0.3, boardSize * 0.14);
      gap2 += Math.min(spare * 0.14, 20);
    }
    const totalH = boardSize + gap2 + trayH + footH;
    const offsetY = Math.max(7, (h - totalH) / 2);
    const slots = below ? boardSize : boardSize * (1 - CONFIG.POCKET_RATIO);
    const boardX = Math.round((w - boardSize) / 2);
    const trayY = Math.round(offsetY + boardSize + gap2);
    const pocketW = below ? Math.min(150, boardSize * 0.36) : boardSize * CONFIG.POCKET_RATIO;

    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    this.layout = {
      w: w,
      h: h,
      dpr: dpr,
      boardSize: boardSize,
      cell: cell,
      boardX: Math.round((w - boardSize) / 2),
      boardY: Math.round(offsetY),
      trayX: Math.round((w - boardSize) / 2),
      trayY: Math.round(offsetY + boardSize + gap2),
      trayW: boardSize,
      trayH: trayH,
      /* Справа в лотке — карман для одной фигуры */
      below: below,
      pocketW: pocketW,
      pocketX: boardX + boardSize - pocketW,
      pocketY: below ? trayY + trayH : trayY,
      pocketH: below ? footH : trayH,
      slotW: slots / CONFIG.TRAY_SIZE,
      trayCell: Math.min(cell * 0.58, (slots / CONFIG.TRAY_SIZE) / 5.0, trayH / 5.4)
    };
    /* Кнопка «Помощники» стоит ровно в нижнем ряду холста */
    const helpers = document.getElementById('helpers');
    if (helpers) {
      const bottom = parent.offsetTop + parseFloat(style.paddingTop) + trayY + trayH;
      helpers.style.top = Math.round(bottom) + 'px';
      helpers.style.height = Math.round(footH) + 'px';
      helpers.style.left = Math.round(parent.offsetLeft + parseFloat(style.paddingLeft) + boardX) + 'px';
      helpers.style.width = Math.round(boardSize) + 'px';
      helpers.classList.toggle('with-pocket', below);
    }
    this.readThemeColors();
    this.rebuild();
  }

  rebuild() {
    if (!this.layout) {
      return;
    }
    this.sprites.build(this.skin, this.layout.cell * this.layout.dpr, this.theme);
    this.photo = this.photoOf ? this.photoOf(this.sprites.pixelSize) : null;
    this.buildBoardLayer();
    this.dirty = true;
  }

  buildBoardLayer() {
    const L = this.layout;
    const pad = Math.min(7, Math.max(4, L.cell * 0.12));
    const layer = SpriteCache.createCanvas((L.boardSize + pad * 2) * L.dpr, (L.boardSize + pad * 2) * L.dpr);
    const ctx = layer.getContext('2d');
    ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
    SpriteCache.roundRect(ctx, 0, 0, L.boardSize + pad * 2, L.boardSize + pad * 2, L.cell * 0.3);
    ctx.fillStyle = this.colors.boardBg;
    ctx.fill();
    /* 3.1.0: клетки ровные и тёмные, щели тонкие — блоки выделяются сами */
    const inset = Math.max(0.75, L.cell * 0.022);
    for (let r = 0; r < CONFIG.BOARD_SIZE; r++) {
      for (let c = 0; c < CONFIG.BOARD_SIZE; c++) {
        SpriteCache.roundRect(ctx, pad + c * L.cell + inset, pad + r * L.cell + inset, L.cell - inset * 2, L.cell - inset * 2, L.cell * 0.09);
        ctx.fillStyle = this.colors.cellEmpty;
        ctx.fill();
      }
    }
    this.boardLayer = layer;
    this.boardPad = pad;
  }

  /* ---------- Координаты ---------- */
  cellAt(x, y) {
    const L = this.layout;
    if (!L) {
      return null;
    }
    const c = Math.floor((x - L.boardX) / L.cell);
    const r = Math.floor((y - L.boardY) / L.cell);
    if (r < 0 || c < 0 || r >= CONFIG.BOARD_SIZE || c >= CONFIG.BOARD_SIZE) {
      return null;
    }
    return { r: r, c: c };
  }

  slotAt(x, y) {
    const L = this.layout;
    if (!L || y < L.trayY - L.cell * 0.4 || y > L.pocketY + L.pocketH + (L.below ? 0 : L.cell) || x < L.trayX || x > L.trayX + L.trayW) {
      return -1;
    }
    if (L.below && y > L.trayY + L.trayH) {
      return x >= L.pocketX ? CONFIG.TRAY_SIZE : -1;
    }
    if (!L.below && x >= L.pocketX) {
      return CONFIG.TRAY_SIZE;
    }
    return Math.min(CONFIG.TRAY_SIZE - 1, Math.floor((x - L.trayX) / L.slotW));
  }

  slotCenter(index) {
    const L = this.layout;
    if (index === CONFIG.TRAY_SIZE) {
      return { x: L.pocketX + L.pocketW * (L.below ? 0.7 : 0.5), y: L.pocketY + L.pocketH / 2 };
    }
    return { x: L.trayX + L.slotW * (index + 0.5), y: L.trayY + L.trayH / 2 };
  }

  /* Палец над карманом (с запасом вниз — палец закрывает фигуру) */
  overPocket(x, y) {
    const L = this.layout;
    return !!L && x >= L.pocketX - L.cell * 0.25 && x <= L.pocketX + L.pocketW && y >= L.pocketY - L.cell * (L.below ? 0.1 : 0.3) && y <= L.pocketY + L.pocketH + L.cell;
  }

  /* Размер клетки фигуры в слоте: в кармане фигура вписывается в узкую ячейку */
  pieceCell(index, shape) {
    const L = this.layout;
    if (index !== CONFIG.TRAY_SIZE) {
      return L.trayCell;
    }
    if (L.below) {
      return Math.min(L.trayCell, (L.pocketW * 0.5) / shape.w, (L.pocketH * 0.8) / shape.h);
    }
    return Math.max(Math.min(13, L.trayCell), Math.min(L.trayCell, (L.pocketW * 0.92) / shape.w, (L.trayH * 0.5) / shape.h));
  }

  /* 4.5: размер клетки в лотке — по самой большой фигуре тройки. Если
     длинных фигур нет, вся тройка крупнее и её легче взять пальцем.
     Считаем и поставленные фигуры: размер не прыгает посреди тройки */
  fitTray(session) {
    const L = this.layout;
    let w = 1;
    let h = 1;
    for (let i = 0; i < session.tray.length; i++) {
      const shape = SHAPES.get(session.tray[i].shapeId);
      if (shape) {
        w = Math.max(w, shape.w);
        h = Math.max(h, shape.h);
      }
    }
    L.trayCell = Math.min(L.cell * 0.7, L.slotW / Math.max(3.4, w >= 5 ? 5 : w + 0.4), L.trayH / (h + 0.4));
  }

  /* Верхний левый угол фигуры на поле для позиции пальца */
  /* Насколько фигура выше пальца: нижний край всегда на 1 клетку
     над пальцем — высокие фигуры не прячутся под ним (тест №3) */
  dragLift(shape) {
    return (CONFIG.DRAG_GAP_CELLS + shape.h / 2) * this.layout.cell;
  }

  /* Фигура не уезжает за край экрана: центр зажат по ширине холста
     (и цель на поле считается от того же центра) */
  dragX(shape, x) {
    const L = this.layout;
    const half = (shape.w * L.cell) / 2 + 4;
    return Math.max(half, Math.min(L.w - half, x));
  }

  /* Палец заметно ниже поля над карманом — приоритет карману, даже
     если «магнит» нашёл место в нижнем ряду поля */
  pocketPriority(x, y) {
    const L = this.layout;
    return this.overPocket(x, y) && y > L.boardY + L.boardSize + L.cell * 1.4;
  }

  targetFor(shape, x, y) {
    const L = this.layout;
    const cx = this.dragX(shape, x);
    const cy = y - this.dragLift(shape);
    const left = cx - (shape.w * L.cell) / 2;
    const top = cy - (shape.h * L.cell) / 2;
    const fr = (top - L.boardY) / L.cell;
    const fc = (left - L.boardX) / L.cell;
    return { row: Math.round(fr), col: Math.round(fc), fr: fr, fc: fc };
  }

  /* ---------- Эффекты ----------
     Всё рисуется готовыми спрайтами (drawImage) и простыми
     прямоугольниками; одновременно не больше ~200 объектов
     и только ~0,5 с после хода — без нагрузки на слабые Android. */
  addClear(removal, lines) {
    const now = performance.now();
    for (let i = 0; i < removal.removed.length; i++) {
      const item = removal.removed[i];
      const key = SpriteCache.keyFor(item.cell);
      const t0 = now + (i % 8) * 14;
      this.effects.push({ r: item.r, c: item.c, key: key, t0: t0, dur: 320 });
      if (!this.reduceMotion) {
        /* Два осколка-«кубика» из каждого блока разлетаются и падают */
        for (let k = 0; k < 2; k++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.9 + Math.random() * 1.4;
          this.effects.push({
            shard: true, key: key, r: item.r, c: item.c, t0: t0, dur: 480,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.2,
            s: 0.22 + Math.random() * 0.14
          });
        }
      }
    }
    if (lines) {
      for (let i = 0; i < lines.rows.length; i++) {
        this.effects.push({ flash: 'row', i: lines.rows[i], t0: now, dur: 280 });
      }
      for (let i = 0; i < lines.cols.length; i++) {
        this.effects.push({ flash: 'col', i: lines.cols[i], t0: now, dur: 280 });
      }
    }
    this.dirty = true;
  }

  /* Фигура «приземлилась»: клетки чуть подпрыгивают (упругий «поп»)
     и на миг вспыхивают. Клетки по очереди с шагом 18 мс — волна */
  addPlace(shape, row, col) {
    const now = performance.now();
    const calm = Renderer.reducedMotion;
    for (let i = 0; i < shape.cells.length; i++) {
      const r = row + shape.cells[i][0];
      const c = col + shape.cells[i][1];
      this.effects.push({ land: true, r: r, c: c, t0: now + (calm ? 0 : i * 18), dur: calm ? 200 : 300 });
    }
    this.dirty = true;
  }

  addBomb(removal, row, col) {
    this.addClear(removal, null);
    this.effects.push({ blast: true, r: row, c: col, t0: performance.now(), dur: 380 });
  }

  /* Надписи над полем идут по очереди (не друг на друге):
     каждая следующая — не раньше чем через 220 мс после прошлой */
  addFloat(text, r, c, accent) {
    const praise = accent === 'praise';
    const now = performance.now();
    const t0 = Math.max(now, (this.lastFloatT0 || 0) + 220);
    this.lastFloatT0 = t0;
    this.floats.push({ text: text, r: r, c: c, accent: !!accent, praise: praise, t0: t0, dur: praise ? 1000 : 850 });
    this.dirty = true;
  }

  /* «Волна» по полю (3+ линии или комбо ×4): оставшиеся блоки по
     очереди слегка подпрыгивают от места сгорания, 22 мс на клетку */
  addWave(board, r0, c0) {
    if (Renderer.reducedMotion) {
      return;
    }
    const now = performance.now();
    const n = CONFIG.BOARD_SIZE;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (board.cells[r * n + c]) {
          const d = Math.hypot(r - r0, c - c0);
          this.effects.push({ land: true, wave: true, amp: 0.08, r: r, c: c, t0: now + 60 + d * 22, dur: 220 });
        }
      }
    }
    this.dirty = true;
  }

  /* «Прилив» поднял поле: блоки плавно въезжают на ряд вверх */
  addTideRise() {
    this.tideT0 = Renderer.reducedMotion ? 0 : performance.now();
    this.dirty = true;
  }

  /* «Гравитация»: блоки падают на свои места. drops — { индекс: клеток вниз } */
  addFall(drops) {
    this.fallMap = Renderer.reducedMotion ? null : drops;
    this.fallT0 = performance.now() + 90;
    this.dirty = true;
  }

  /* Туман рассеялся: клетки мягко проявляются */
  addFogLift(cells) {
    const now = performance.now();
    if (!Renderer.reducedMotion) {
      cells.forEach((idx) => this.fogFx.push({ idx: idx, t0: now }));
    }
    this.dirty = true;
  }

  /* Один готовый спрайт тумана на все клетки — дёшево для слабых телефонов */
  fogSprite() {
    const px = Math.max(24, Math.round(this.layout.cell * this.layout.dpr));
    const key = px + '|' + this.theme;
    if (this.fogKey !== key) {
      const light = this.theme === 'light';
      const cv = SpriteCache.createCanvas(px, px);
      const x = cv.getContext('2d');
      x.fillStyle = light ? '#cfc8ea' : '#3b3566';
      SpriteCache.roundRect(x, px * 0.03, px * 0.03, px * 0.94, px * 0.94, px * 0.16);
      x.fill();
      x.fillStyle = light ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.13)';
      /* Облачко — один контур, чтобы круги не просвечивали друг через друга */
      x.beginPath();
      [[0.33, 0.57, 0.15], [0.52, 0.45, 0.2], [0.69, 0.57, 0.15]].forEach((b) => {
        x.moveTo(px * (b[0] + b[2]), px * b[1]);
        x.arc(px * b[0], px * b[1], px * b[2], 0, Math.PI * 2);
      });
      x.rect(px * 0.33, px * 0.52, px * 0.36, px * 0.2);
      x.fill('nonzero');
      this.fogImg = cv;
      this.fogKey = key;
    }
    return this.fogImg;
  }

  drawFog(fog, now) {
    const L = this.layout;
    const n = CONFIG.BOARD_SIZE;
    if (fog) {
      const img = this.fogSprite();
      for (let i = 0; i < fog.length; i++) {
        if (fog[i]) {
          this.ctx.drawImage(img, L.boardX + (i % n) * L.cell, L.boardY + Math.floor(i / n) * L.cell, L.cell, L.cell);
        }
      }
    }
    for (let i = 0; i < this.fogFx.length; i++) {
      const f = this.fogFx[i];
      const t = Math.min(1, (now - f.t0) / 320);
      const grow = L.cell * 0.12 * t;
      this.ctx.globalAlpha = 1 - t;
      this.ctx.drawImage(this.fogSprite(), L.boardX + (f.idx % n) * L.cell - grow, L.boardY + Math.floor(f.idx / n) * L.cell - grow, L.cell + grow * 2, L.cell + grow * 2);
      this.ctx.globalAlpha = 1;
    }
  }

  /* Поражение: поле гаснет волной снизу вверх, ряд за рядом */
  startGameOverFx() {
    this.overT0 = Renderer.reducedMotion ? 0 : performance.now();
    this.dirty = true;
  }

  clearEffects() {
    this.effects = [];
    this.floats = [];
    this.tideT0 = 0;
    this.overT0 = 0;
    this.fallMap = null;
    this.fogFx = [];
    this.lastFloatT0 = 0;
    this.dirty = true;
  }

  isAnimating(now) {
    this.effects = this.effects.filter((e) => now < e.t0 + e.dur);
    this.floats = this.floats.filter((f) => now < f.t0 + f.dur);
    const trayPop = this.trayT0 && now < this.trayT0 + 2 * 70 + 280;
    const tide = this.tideT0 && now < this.tideT0 + 240;
    this.fogFx = this.fogFx.filter((f) => now < f.t0 + 320);
    if (this.fallMap && now >= this.fallT0 + 260) {
      this.fallMap = null;
      this.dirty = true;
    }
    const over = this.overT0 && now < this.overT0 + CONFIG.BOARD_SIZE * 35 + 240;
    return this.effects.length > 0 || this.floats.length > 0 || !!trayPop || !!tide || !!over || !!this.fallMap || this.fogFx.length > 0;
  }

  /* ---------- Кадр ---------- */
  /* at — номер клетки поля: какой кусочек своего фото показать на блоке */
  drawSprite(key, x, y, size, alpha, at) {
    const sprite = this.sprites.get(key);
    if (!sprite) {
      return;
    }
    if (alpha !== undefined && alpha < 1) {
      this.ctx.globalAlpha = alpha;
      this.ctx.drawImage(sprite, x, y, size, size);
      this.drawPhoto(key, x, y, size, at);
      this.ctx.globalAlpha = 1;
    } else {
      this.ctx.drawImage(sprite, x, y, size, size);
      this.drawPhoto(key, x, y, size, at);
    }
  }

  /* 5.7: своё фото на обычных блоках: готовая картинка поверх спрайта, один drawImage */
  drawPhoto(key, x, y, size, at) {
    const p = this.photo;
    if (!p || key.length !== 2 || key.charAt(0) !== 'b') {
      return;
    }
    const n = CONFIG.BOARD_SIZE;
    const i = p.each ? 0 : at === undefined ? n * 3 + 3 : at;
    this.ctx.drawImage(p.sheet, (i % n) * p.px, Math.floor(i / n) * p.px, p.px, p.px, x, y, size, size);
  }

  /* sp — особая клетка фигуры (взрывной блок или звезда);
     at — клетка поля под фигурой (для кусочков фото), без неё берётся середина */
  drawShape(shape, color, x, y, size, alpha, sp, at) {
    const key = 'b' + color;
    const n = CONFIG.BOARD_SIZE;
    const r0 = at ? at.row : Math.floor((n - shape.h) / 2);
    const c0 = at ? at.col : Math.floor((n - shape.w) / 2);
    for (let i = 0; i < shape.cells.length; i++) {
      const k = sp && sp.i === i ? sp.t : key;
      this.drawSprite(k, x + shape.cells[i][1] * size, y + shape.cells[i][0] * size, size, alpha, (r0 + shape.cells[i][0]) * n + c0 + shape.cells[i][1]);
    }
  }

  /* Взрывы бочек: вспышки по центрам */
  addBlasts(blasts) {
    const now = performance.now();
    for (let i = 0; i < blasts.length; i++) {
      this.effects.push({ blast: true, r: blasts[i].r, c: blasts[i].c, t0: now + i * 70, dur: 420 });
    }
    this.dirty = true;
  }

  /* «Закрась поле»: отмеченные клетки. Под блоками — золотая
     заливка закрашенных, поверх — рамка ещё не закрашенных */
  drawPaint(goal, top) {
    const L = this.layout;
    const ctx = this.ctx;
    const size = CONFIG.BOARD_SIZE;
    const inset = L.cell * 0.1;
    for (let i = 0; i < goal.cells.length; i++) {
      const idx = goal.cells[i];
      const r = Math.floor(idx / size);
      const c = idx % size;
      const done = goal.painted.indexOf(idx) !== -1;
      if (!top && done) {
        ctx.fillStyle = 'rgba(255, 200, 60, 0.32)';
        SpriteCache.roundRect(ctx, L.boardX + c * L.cell + inset * 0.4, L.boardY + r * L.cell + inset * 0.4, L.cell - inset * 0.8, L.cell - inset * 0.8, L.cell * 0.18);
        ctx.fill();
      } else if (top && !done) {
        ctx.lineWidth = Math.max(2, L.cell * 0.07);
        ctx.strokeStyle = 'rgba(255, 205, 70, 0.95)';
        SpriteCache.roundRect(ctx, L.boardX + c * L.cell + inset, L.boardY + r * L.cell + inset, L.cell - inset * 2, L.cell - inset * 2, L.cell * 0.16);
        ctx.stroke();
      }
    }
  }

  draw(session, input, now) {
    const L = this.layout;
    if (!L) {
      return;
    }
    const animating = this.isAnimating(now);
    const inputActive = input.isActive(now);
    /* Когда эффекты закончились, рисуем ещё один чистый кадр,
       иначе на поле остаётся почти прозрачный «след» надписи */
    const finishing = this.wasAnimating && !animating;
    this.wasAnimating = animating || inputActive;
    if (!this.dirty && !animating && !inputActive && !finishing) {
      return;
    }
    this.dirty = false;

    const ctx = this.ctx;
    ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
    ctx.clearRect(0, 0, L.w, L.h);

    ctx.drawImage(this.boardLayer, L.boardX - this.boardPad, L.boardY - this.boardPad, L.boardSize + this.boardPad * 2, L.boardSize + this.boardPad * 2);

    if (session.bombArmed) {
      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = this.colors.danger;
      SpriteCache.roundRect(ctx, L.boardX - this.boardPad + 1.5, L.boardY - this.boardPad + 1.5, L.boardSize + this.boardPad * 2 - 3, L.boardSize + this.boardPad * 2 - 3, L.cell * 0.3);
      ctx.stroke();
      ctx.restore();
    }

    /* Прицел бомбы: зона 3×3 под пальцем */
    if (input.bombAim && input.bombAim.r >= 0) {
      const a = input.bombAim;
      const r0 = Math.max(0, a.r - 1);
      const c0 = Math.max(0, a.c - 1);
      const r1 = Math.min(CONFIG.BOARD_SIZE - 1, a.r + 1);
      const c1 = Math.min(CONFIG.BOARD_SIZE - 1, a.c + 1);
      const ctx2 = this.ctx;
      ctx2.save();
      SpriteCache.roundRect(ctx2, L.boardX + c0 * L.cell + 2, L.boardY + r0 * L.cell + 2, (c1 - c0 + 1) * L.cell - 4, (r1 - r0 + 1) * L.cell - 4, L.cell * 0.22);
      ctx2.fillStyle = 'rgba(255,80,80,' + (0.18 + 0.08 * Math.sin(now / 120)).toFixed(3) + ')';
      ctx2.fill();
      ctx2.lineWidth = 3;
      ctx2.strokeStyle = 'rgba(255,120,120,0.95)';
      ctx2.stroke();
      ctx2.restore();
      this.dirty = true;
    }

    const drag = input.drag;
    const dragPiece = drag ? session.pieceAt(drag.index) : null;
    const hint = dragPiece && drag.target && drag.lines ? this.buildLineMask(drag.lines) : null;
    if (hint) {
      this.drawLineHint(drag.lines, now);
      if (drag.blast) {
        const inset = L.cell * 0.06;
        ctx.globalAlpha = 0.35 + 0.15 * Math.sin(now / 160);
        ctx.fillStyle = this.colors.lineHint;
        for (let i = 0; i < drag.blast.length; i++) {
          const k = drag.blast[i];
          SpriteCache.roundRect(ctx, L.boardX + (k % CONFIG.BOARD_SIZE) * L.cell + inset, L.boardY + Math.floor(k / CONFIG.BOARD_SIZE) * L.cell + inset, L.cell - inset * 2, L.cell - inset * 2, L.cell * 0.18);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    const paint = session.goal && session.goal.type === 'paint' ? session.goal : null;
    if (paint) {
      this.drawPaint(paint, false);
    }

    /* «Прилив»: верхний ряд краснеет, когда скоро подъём */
    if (session.mode === 'tide' && session.tideLeft <= 2 && !session.over) {
      ctx.globalAlpha = session.tideLeft <= 1 ? 0.4 : 0.22;
      ctx.fillStyle = this.colors.danger;
      SpriteCache.roundRect(ctx, L.boardX, L.boardY, L.boardSize, L.cell, L.cell * 0.2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    const board = session.board;
    let tideOff = 0;
    if (this.tideT0 && now < this.tideT0 + 240) {
      const tt = (now - this.tideT0) / 240;
      tideOff = L.cell * Math.pow(1 - tt, 3);
      this.dirty = true;
      ctx.save();
      ctx.beginPath();
      ctx.rect(L.boardX, L.boardY, L.boardSize, L.boardSize);
      ctx.clip();
    }
    /* Доля пути, которую падающим блокам ещё осталось пролететь */
    const fallK = this.fallMap ? 1 - Math.pow(Math.max(0, Math.min(1, (now - this.fallT0) / 260)), 2) : 0;
    for (let r = 0; r < CONFIG.BOARD_SIZE; r++) {
      for (let c = 0; c < CONFIG.BOARD_SIZE; c++) {
        const idx = r * CONFIG.BOARD_SIZE + c;
        const cell = board.cells[idx];
        if (cell && cell.k === 'w') {
          /* «Рост»: клетка ещё закрыта — сливается с рамкой поля */
          ctx.fillStyle = this.colors.boardBg;
          ctx.fillRect(L.boardX + c * L.cell, L.boardY + r * L.cell, L.cell + 0.5, L.cell + 0.5);
          ctx.fillStyle = this.theme === 'light' ? 'rgba(70, 50, 130, 0.16)' : 'rgba(255, 255, 255, 0.10)';
          ctx.beginPath();
          ctx.arc(L.boardX + (c + 0.5) * L.cell, L.boardY + (r + 0.5) * L.cell, L.cell * 0.09, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        if (cell) {
          const dropY = fallK && this.fallMap[idx] ? -this.fallMap[idx] * L.cell * fallK : 0;
          /* Обычные блоки в сгорающих линиях перекрашиваются в цвет
             фигуры в руке; у кристалла меняется блок, сам камень прежний */
          const plain = cell.k === 'b' && !cell.x && !cell.st;
          const key = hint && hint[idx] && plain ? 'b' + dragPiece.color : SpriteCache.keyFor(cell) + (hint && hint[idx] && cell.k === 'g' ? ':' + dragPiece.color : '');
          this.drawSprite(key, L.boardX + c * L.cell, L.boardY + r * L.cell + tideOff + dropY, L.cell, undefined, idx);
          if (cell.i) {
            this.drawSprite('ice', L.boardX + c * L.cell, L.boardY + r * L.cell + tideOff + dropY, L.cell);
          }
        }
      }
    }
    if (tideOff) {
      ctx.restore();
    }
    /* Поражение: ряды гаснут снизу вверх (35 мс на ряд) */
    if (this.overT0) {
      for (let r = 0; r < CONFIG.BOARD_SIZE; r++) {
        const t = Math.max(0, Math.min(1, (now - this.overT0 - (CONFIG.BOARD_SIZE - 1 - r) * 35) / 220));
        if (t > 0) {
          ctx.fillStyle = 'rgba(14,10,34,' + (0.55 * t).toFixed(3) + ')';
          ctx.fillRect(L.boardX, L.boardY + r * L.cell, L.boardSize, L.cell);
        }
      }
      if (now < this.overT0 + CONFIG.BOARD_SIZE * 35 + 240) {
        this.dirty = true;
      }
    }

    if (paint) {
      this.drawPaint(paint, true);
    }

    if (session.fog || this.fogFx.length > 0) {
      this.drawFog(session.fog, now);
    }

    this.drawEffects(now, board);

    if (dragPiece && drag.target) {
      this.drawShape(session.shapeOf(dragPiece), dragPiece.color, L.boardX + drag.target.col * L.cell, L.boardY + drag.target.row * L.cell, L.cell, hint ? 0.6 : 0.35, dragPiece.sp, drag.target);
    }
    /* Ряд вот-вот сгорит: поверх блоков яркая обводка (просьба тестировщика) */
    if (hint) {
      this.drawLineFrame(drag.lines, CONFIG.COLORS[dragPiece.color % CONFIG.COLORS.length], now);
    }

    this.drawTray(session, input, now);
    this.drawFloats(now);

    if (drag) {
      const piece = session.pieceAt(drag.index);
      if (piece) {
        const shape = session.shapeOf(piece);
        /* Взятие (тест анимации №3): 120 мс фигура плавно растёт из
           размера лотка и поднимается над пальцем, с лёгким перелётом */
        const dt = Renderer.reducedMotion ? 1 : Math.min(1, (now - (drag.t0 || 0)) / 120);
        const k = 1 - Math.pow(1 - dt, 3);
        const from = this.pieceCell(drag.index, shape);
        const size = (from + (L.cell - from) * k) * (1 + 0.06 * Math.sin(Math.PI * dt));
        const cx = this.dragX(shape, drag.x);
        const cy = drag.y - this.dragLift(shape) * k;
        this.drawShape(shape, piece.color, cx - (shape.w * size) / 2, cy - (shape.h * size) / 2, size, 1, piece.sp, drag.target);
        if (dt < 1) {
          this.dirty = true;
        }
      }
    }

    const back = input.returning;
    if (back) {
      const piece = session.pieceAt(back.index);
      if (piece && !piece.used) {
        const t = Math.min(1, (now - back.t0) / back.dur);
        const target = this.slotCenter(back.index);
        const shape = session.shapeOf(piece);
        const slotCell = this.pieceCell(back.index, shape);
        let x;
        let y;
        let size;
        if (back.bounce) {
          /* Полёт в слот (первые 48%), затем фигура подпрыгивает:
             лёгкий скачок вверх с «пружинкой» масштаба и затуханием */
          const m = Math.min(1, t / 0.48);
          const e = 1 - Math.pow(1 - m, 3);
          x = back.x + (target.x - back.x) * e;
          y = back.y + (target.y - back.y) * e;
          size = L.cell + (slotCell - L.cell) * e;
          if (t > 0.48) {
            const q = (t - 0.48) / 0.52;
            const damp = 1 - q;
            y -= slotCell * 0.8 * Math.max(0, Math.sin(Math.PI * Math.min(1, q / 0.6))) * damp;
            size *= 1 + 0.12 * Math.sin(Math.PI * 2 * q) * damp;
          }
        } else {
          const e = 1 - Math.pow(1 - t, 3);
          x = back.x + (target.x - back.x) * e;
          y = back.y + (target.y - back.y) * e;
          size = L.cell + (slotCell - L.cell) * e;
        }
        this.drawShape(shape, piece.color, x - (shape.w * size) / 2, y - (shape.h * size) / 2, size, 1, piece.sp);
      }
    }
  }

  /* Маска клеток сгорающих линий (переиспользуемый массив, без мусора) */
  buildLineMask(lines) {
    const size = CONFIG.BOARD_SIZE;
    const mask = this.lineMask;
    mask.fill(0);
    for (let i = 0; i < lines.rows.length; i++) {
      for (let c = 0; c < size; c++) {
        mask[lines.rows[i] * size + c] = 1;
      }
    }
    for (let i = 0; i < lines.cols.length; i++) {
      for (let r = 0; r < size; r++) {
        mask[r * size + lines.cols[i]] = 1;
      }
    }
    return mask;
  }

  /* Мягко пульсирующие полосы под сгорающими линиями */
  drawLineHint(lines, now) {
    const L = this.layout;
    const ctx = this.ctx;
    const inset = L.cell * 0.04;
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(now / 160);
    ctx.fillStyle = this.colors.lineHint;
    for (let i = 0; i < lines.rows.length; i++) {
      SpriteCache.roundRect(ctx, L.boardX + inset, L.boardY + lines.rows[i] * L.cell + inset, L.boardSize - inset * 2, L.cell - inset * 2, L.cell * 0.18);
      ctx.fill();
    }
    for (let i = 0; i < lines.cols.length; i++) {
      SpriteCache.roundRect(ctx, L.boardX + lines.cols[i] * L.cell + inset, L.boardY + inset, L.cell - inset * 2, L.boardSize - inset * 2, L.cell * 0.18);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* Обводка сгорающих линий: снаружи свечение цвета фигуры, внутри белый
     контур. Две линии без размытия, поэтому слабый телефон не тормозит */
  drawLineFrame(lines, color, now) {
    const L = this.layout;
    const ctx = this.ctx;
    const pulse = Renderer.reducedMotion ? 1 : 0.82 + 0.18 * Math.sin(now / 160);
    const boxes = [];
    for (let i = 0; i < lines.rows.length; i++) {
      boxes.push([L.boardX, L.boardY + lines.rows[i] * L.cell, L.boardSize, L.cell]);
    }
    for (let i = 0; i < lines.cols.length; i++) {
      boxes.push([L.boardX + lines.cols[i] * L.cell, L.boardY, L.cell, L.boardSize]);
    }
    const thin = Math.max(2, L.cell * 0.055);
    [[thin * 3.2, color, 0.55 * pulse], [thin, this.theme === 'light' ? '#ffffff' : '#fffdf2', pulse]].forEach((p) => {
      ctx.lineWidth = p[0];
      ctx.strokeStyle = p[1];
      ctx.globalAlpha = p[2];
      for (let i = 0; i < boxes.length; i++) {
        SpriteCache.roundRect(ctx, boxes[i][0], boxes[i][1], boxes[i][2], boxes[i][3], L.cell * 0.2);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
    this.dirty = true;
  }

  drawTray(session, input, now) {
    const L = this.layout;
    const ctx = this.ctx;
    SpriteCache.roundRect(ctx, L.trayX, L.trayY, L.trayW, L.trayH, L.cell * 0.3);
    ctx.fillStyle = this.colors.trayBg;
    ctx.fill();
    if (session.rotateArmed) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = this.colors.accent;
      SpriteCache.roundRect(ctx, L.trayX + 1.5, L.trayY + 1.5, L.trayW - 3, L.trayH - 3, L.cell * 0.3);
      ctx.stroke();
    }

    /* Новый набор фигур «выпрыгивает» в лоток по очереди (тест анимаций):
       масштаб с лёгким перелётом, 260 мс на фигуру, сдвиг 70 мс */
    if (session.tray !== this.trayRef) {
      this.trayRef = session.tray;
      this.trayT0 = Renderer.reducedMotion ? 0 : now;
    }
    this.fitTray(session);
    for (let i = 0; i < session.tray.length; i++) {
      const piece = session.tray[i];
      if (!piece || piece.used) {
        continue;
      }
      if (input.drag && input.drag.index === i) {
        continue;
      }
      if (input.returning && input.returning.index === i && now < input.returning.t0 + input.returning.dur) {
        continue;
      }
      const shape = session.shapeOf(piece);
      const center = this.slotCenter(i);
      const size = L.trayCell;
      const alpha = session.canPieceFit(i) && !session.over ? 1 : (this.theme === 'light' ? 0.5 : 0.32);
      const k = this.trayT0 ? Math.max(0, Math.min(1, (now - this.trayT0 - i * 70) / 260)) : 1;
      if (k < 1) {
        if (k <= 0) {
          continue;
        }
        const back = 1.70158;
        const e = 1 + (back + 1) * Math.pow(k - 1, 3) + back * Math.pow(k - 1, 2);
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.scale(e, e);
        ctx.translate(-center.x, -center.y);
        this.drawShape(shape, piece.color, center.x - (shape.w * size) / 2, center.y - (shape.h * size) / 2, size, alpha * Math.min(1, k * 2), piece.sp);
        ctx.restore();
      } else {
        this.drawShape(shape, piece.color, center.x - (shape.w * size) / 2, center.y - (shape.h * size) / 2, size, alpha, piece.sp);
      }
    }
    this.drawPocket(session, input, now);
  }

  /* Карман: пунктирная ячейка справа. Подсвечивается, когда фигуру
     несут над ним; в этом наборе уже использован — приглушён и с замком */
  drawPocket(session, input, now) {
    const L = this.layout;
    const index = CONFIG.TRAY_SIZE;
    const drag = input.drag;
    const hover = !!(drag && drag.overPocket);
    const locked = session.pocketLock || session.pocketLeft() <= 0;
    const pad = Math.max(3, L.pocketW * 0.06);
    const x = L.pocketX + pad;
    const y = L.below ? L.pocketY + 2 : L.trayY + L.trayH * 0.1;
    const w = L.pocketW - pad * (L.below ? 1 : 2);
    const h = L.below ? L.pocketH - 4 : L.trayH * 0.8;
    const fontSize = L.below ? 13 : Math.max(9, Math.round(Math.min(w * 0.17, 13)));
    /* Рамка, надпись и точки рисуются один раз в отдельный холст
       и в кадре просто копируются (тест №3: drawPocket съедал ~75%
       времени кадра при перетаскивании) */
    const empty = !session.pocket;
    const key = [hover, locked, empty, session.pocketLeft(), I18N.lang, this.theme, Math.round(w), Math.round(h), this.dpr].join('|');
    if (!this.pocketCache || this.pocketCache.key !== key) {
      const dpr = this.dpr || 1;
      const off = document.createElement('canvas');
      off.width = Math.ceil((w + 8) * dpr);
      off.height = Math.ceil((h + 8) * dpr);
      const octx = off.getContext('2d');
      octx.scale(dpr, dpr);
      this.paintPocketFrame(octx, 4, 4, w, h, hover, locked, session.pocketLeft(), fontSize, empty);
      this.pocketCache = { key: key, canvas: off };
    }
    this.ctx.drawImage(this.pocketCache.canvas, x - 4, y - 4, w + 8, h + 8);
    this.drawPocketContent(session, input, now, x, y, w, h, fontSize);
  }

  paintPocketFrame(ctx, x, y, w, h, hover, locked, left, fontSize, empty) {
    /* светлая тема: тёмные чернила, иначе «Карман» не виден (тест стилей №6) */
    const ink = this.theme === 'light' ? 'rgba(60,40,120,' : 'rgba(255,255,255,';
    ctx.save();
    SpriteCache.roundRect(ctx, x, y, w, h, Math.min(w, h) * 0.22);
    ctx.fillStyle = hover ? (locked ? 'rgba(255,90,90,0.16)' : 'rgba(120,215,255,0.2)') : ink + '0.05)';
    ctx.fill();
    ctx.lineWidth = hover ? 3 : 2;
    ctx.setLineDash(hover ? [] : [6, 5]);
    ctx.strokeStyle = hover ? (locked ? 'rgba(255,110,110,0.9)' : 'rgba(130,220,255,0.95)') : (locked ? ink + '0.14)' : ink + '0.3)');
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 ' + fontSize + 'px Rubik, system-ui, -apple-system, Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = locked ? ink + '0.35)' : ink + '0.6)';
    const wide = this.layout.below;
    const mid = wide ? x + w * (empty ? 0.5 : 0.225) : x + w / 2;
    /* 4.0: пустой карман сам говорит, зачем он нужен */
    const lines = I18N.t(locked ? (left <= 0 ? 'pocket_done' : 'pocket_wait') : 'pocket_put').split('|');
    if (wide && empty) {
      let size = fontSize - 1;
      const fits = () => {
        ctx.font = '800 ' + size + 'px Rubik, system-ui, -apple-system, Roboto, sans-serif';
        return lines.every((t) => ctx.measureText(t).width <= w - 10);
      };
      while (!fits() && size > 9) {
        size -= 0.5;
      }
      ctx.fillStyle = locked ? ink + '0.4)' : ink + '0.85)';
      lines.forEach((t, i) => ctx.fillText(t, mid, y + h / 2 - size * (1.7 - i * 1.12)));
    } else if (!wide && empty && !locked) {
      let size = fontSize;
      ctx.fillText(I18N.t('pocket_label'), mid, y + fontSize * 0.45);
      const small = I18N.t('pocket_put').split('|').join(' ').split(' ');
      do {
        size -= 0.5;
        ctx.font = '800 ' + size + 'px Rubik, system-ui, -apple-system, Roboto, sans-serif';
      } while (size > 8 && small.some((t) => ctx.measureText(t).width > w - 6));
      small.forEach((t, i) => ctx.fillText(t, mid, y + h * 0.5 + (i - small.length / 2) * size * 1.12));
    } else {
      if (wide) {
        /* рядом лежит фигура: надпись ужимаем, чтобы не залезла под неё */
        let size = fontSize;
        while (size > 8 && ctx.measureText(I18N.t('pocket_label')).width > w * 0.36) {
          size -= 0.5;
          ctx.font = '800 ' + size + 'px Rubik, system-ui, -apple-system, Roboto, sans-serif';
        }
      }
      ctx.fillText(I18N.t('pocket_label'), mid, wide ? y + h / 2 - fontSize * 1.05 : y + fontSize * 0.45);
      if (locked && !wide && empty) {
        /* замок рисуем сами: смайлик на каждом телефоне выглядит по-своему */
        const k = fontSize * 0.62;
        const cy = y + h * 0.52;
        SpriteCache.roundRect(ctx, mid - k, cy - k * 0.1, k * 2, k * 1.5, k * 0.3);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mid, cy - k * 0.1, k * 0.62, Math.PI, 0);
        ctx.lineWidth = k * 0.34;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.stroke();
      }
    }
    /* Сколько раз ещё можно за партию — точки внизу ячейки */
    const dot = Math.max(2.5, fontSize * 0.28);
    for (let i = 0; i < CONFIG.POCKET_PER_GAME; i++) {
      ctx.beginPath();
      ctx.arc(mid + (i - (CONFIG.POCKET_PER_GAME - 1) / 2) * dot * 3, wide ? y + h / 2 + fontSize * (empty ? 1.15 : 0.75) : y + h - dot * 2.4, dot, 0, Math.PI * 2);
      ctx.fillStyle = i < left ? 'rgba(130,220,255,0.9)' : ink + '0.18)';
      ctx.fill();
    }
    ctx.restore();
  }

  /* Каждый кадр: только пульсация подсказки и фигура в кармане */
  drawPocketContent(session, input, now, x, y, w, h, fontSize) {
    const ctx = this.ctx;
    const index = CONFIG.TRAY_SIZE;
    const drag = input.drag;
    /* Подсказка «Новое: карман» — ячейка мягко пульсирует */
    if (this.pocketHintUntil && now < this.pocketHintUntil) {
      const pulse = 0.5 + 0.5 * Math.sin(now / 160);
      ctx.save();
      SpriteCache.roundRect(ctx, x - 2, y - 2, w + 4, h + 4, Math.min(w, h) * 0.24);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(130,220,255,' + (0.35 + 0.55 * pulse).toFixed(2) + ')';
      ctx.stroke();
      ctx.restore();
      this.dirty = true;
    }

    /* 4.0: показ — прозрачная фигура летит из лотка в карман, два раза */
    const demo = this.pocketDemo;
    if (demo) {
      const p = session.tray[demo.index];
      const t = now - demo.t0;
      if (t > 4400 || drag || !p || p.used || session.pocket || !session.canStash(demo.index)) {
        this.pocketDemo = null;
      } else {
        const k = Math.max(0, Math.min(1, ((t % 2200) - 300) / 1200));
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const s = session.shapeOf(p);
        const a = this.slotCenter(demo.index);
        const z = this.slotCenter(index);
        const from = this.layout.trayCell;
        const size = from + (this.pieceCell(index, s) - from) * e;
        const cx = a.x + (z.x - a.x) * e;
        const cy = a.y + (z.y - a.y) * e - Math.sin(Math.PI * e) * 16;
        const fade = (t % 2200) > 1900 ? Math.max(0, 1 - ((t % 2200) - 1900) / 300) : 1;
        this.drawShape(s, p.color, cx - (s.w * size) / 2, cy - (s.h * size) / 2, size, 0.85 * fade, p.sp);
        ctx.save();
        ctx.globalAlpha = 0.9 * fade;
        ctx.beginPath();
        ctx.arc(cx + size * 0.6, cy + size * 0.9, 11, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(23,18,46,0.75)';
        ctx.stroke();
        ctx.restore();
        this.dirty = true;
      }
    }

    const piece = session.pocket;
    if (!piece || (drag && drag.index === index)) {
      return;
    }
    const back = input.returning;
    if (back && back.index === index && now < back.t0 + back.dur) {
      return;
    }
    const shape = session.shapeOf(piece);
    const size = this.pieceCell(index, shape);
    const center = this.slotCenter(index);
    const cy = center.y + (this.layout.below ? 0 : fontSize * 0.5);
    const alpha = session.canPieceFit(index) && !session.over ? 1 : (this.theme === 'light' ? 0.5 : 0.32);
    this.drawShape(shape, piece.color, center.x - (shape.w * size) / 2, cy - (shape.h * size) / 2, size, alpha, piece.sp);
  }

  drawEffects(now, board) {
    const L = this.layout;
    const ctx = this.ctx;
    for (let i = 0; i < this.effects.length; i++) {
      const e = this.effects[i];
      if (now < e.t0) {
        if (e.land) {
          continue;
        }
        if (!e.blast && !e.shard && !e.flash && !e.land) {
          this.drawSprite(e.key, L.boardX + e.c * L.cell, L.boardY + e.r * L.cell, L.cell, undefined, e.r * CONFIG.BOARD_SIZE + e.c);
        }
        continue;
      }
      const t = Math.min(1, (now - e.t0) / e.dur);
      if (e.blast) {
        const cx = L.boardX + (e.c + 0.5) * L.cell;
        const cy = L.boardY + (e.r + 0.5) * L.cell;
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = this.colors.accent;
        ctx.beginPath();
        ctx.arc(cx, cy, L.cell * (0.6 + t * 1.6), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        continue;
      }
      if (e.flash) {
        /* Вспышка вдоль сгоревшей линии: растёт из центра и гаснет */
        const grow = 1 - Math.pow(1 - Math.min(1, t * 2.2), 3);
        const long = L.boardSize * grow;
        const thick = L.cell * (1 - t * 0.5);
        ctx.globalAlpha = 0.6 * (1 - t);
        ctx.fillStyle = '#ffffff';
        if (e.flash === 'row') {
          const y = L.boardY + (e.i + 0.5) * L.cell - thick / 2;
          ctx.fillRect(L.boardX + (L.boardSize - long) / 2, y, long, thick);
        } else {
          const x = L.boardX + (e.i + 0.5) * L.cell - thick / 2;
          ctx.fillRect(x, L.boardY + (L.boardSize - long) / 2, thick, long);
        }
        ctx.globalAlpha = 1;
        continue;
      }
      if (e.land) {
        /* Упругий прыжок клетки: 1 → 1.14 → 0.98 → 1. Рисуем поверх
           только если клетка ещё на поле (линия могла сгореть) */
        const cell = board ? board.cells[e.r * CONFIG.BOARD_SIZE + e.c] : null;
        if (cell && !Renderer.reducedMotion && t < 1) {
          const k = Math.sin(Math.PI * Math.min(1, t / 0.55));
          const s2 = t < 0.55 ? 1 + (e.amp || 0.14) * k : 1 - 0.02 * Math.sin(Math.PI * (t - 0.55) / 0.45);
          if (s2 > 1.001) {
            const size = L.cell * s2;
            const lift = L.cell * 0.1 * (t < 0.55 ? k : 0);
            this.drawSprite(SpriteCache.keyFor(cell), L.boardX + e.c * L.cell + (L.cell - size) / 2, L.boardY + e.r * L.cell + (L.cell - size) / 2 - lift, size, undefined, e.r * CONFIG.BOARD_SIZE + e.c);
          }
        }
        if (e.wave) {
          continue;
        }
        ctx.globalAlpha = 0.45 * (1 - t);
        ctx.fillStyle = '#ffffff';
        const pad = L.cell * 0.08;
        SpriteCache.roundRect(ctx, L.boardX + e.c * L.cell + pad, L.boardY + e.r * L.cell + pad, L.cell - pad * 2, L.cell - pad * 2, L.cell * 0.2);
        ctx.fill();
        ctx.globalAlpha = 1;
        continue;
      }
      if (e.shard) {
        /* Осколок летит по дуге (простая «гравитация») */
        const size = L.cell * e.s * (1 - t * 0.5);
        const x = L.boardX + (e.c + 0.5 + e.vx * t) * L.cell - size / 2;
        const y = L.boardY + (e.r + 0.5 + e.vy * t + 2.2 * t * t) * L.cell - size / 2;
        this.drawSprite(e.key, x, y, size, 1 - t, e.r * CONFIG.BOARD_SIZE + e.c);
        continue;
      }
      /* Блок: короткий «поп» (чуть больше) и исчезает */
      const scale = t < 0.25 ? 1 + t * 0.6 : 1.15 - (t - 0.25) / 0.75 * 1.0;
      const size = L.cell * Math.max(0.05, scale);
      const x = L.boardX + e.c * L.cell + (L.cell - size) / 2;
      const y = L.boardY + e.r * L.cell + (L.cell - size) / 2;
      this.drawSprite(e.key, x, y, size, t < 0.25 ? 1 : 1 - (t - 0.25) / 0.75, e.r * CONFIG.BOARD_SIZE + e.c);
    }
  }

  drawFloats(now) {
    const L = this.layout;
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.floats.length; i++) {
      const f = this.floats[i];
      if (now < f.t0) {
        continue;
      }
      const t = Math.min(1, (now - f.t0) / f.dur);
      let x = L.boardX + f.c * L.cell;
      const rise = f.praise ? t * L.cell * 0.4 : t * L.cell * 0.9;
      const y = L.boardY + f.r * L.cell - rise;
      /* Появление с «прыжком»: сначала крупнее, потом обычный размер */
      const pop = t < 0.12 ? 0.6 + (t / 0.12) * 0.6 : (t < 0.22 ? 1.2 - ((t - 0.12) / 0.1) * 0.2 : 1);
      const base = f.praise ? 0.95 : (f.accent ? 0.5 : 0.6);
      const fontSize = Math.max(10, Math.round(L.cell * base * pop));
      ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.font = '900 ' + fontSize + 'px Rubik, system-ui, -apple-system, Roboto, sans-serif';
      /* Надпись целиком внутри поля (не обрезается у края):
         слишком широкая — уменьшаем шрифт до 92% ширины поля */
      let width = ctx.measureText(f.text).width;
      if (width > L.boardSize * 0.92) {
        const fitted = Math.max(10, Math.floor(fontSize * L.boardSize * 0.92 / width));
        ctx.font = '900 ' + fitted + 'px Rubik, system-ui, -apple-system, Roboto, sans-serif';
        width = ctx.measureText(f.text).width;
      }
      const half = width / 2 + 4;
      x = Math.max(L.boardX + half, Math.min(L.boardX + L.boardSize - half, x));
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(3, fontSize * (f.praise ? 0.2 : 0.16));
      ctx.strokeStyle = '#1a0f2e';
      ctx.strokeText(f.text, x, y);
      ctx.fillStyle = f.praise ? '#ffcf2e' : (f.accent ? this.colors.accent : '#ffffff');
      ctx.fillText(f.text, x, y);
    }
    ctx.globalAlpha = 1;
  }
}
Renderer.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------------------------------------------------------
   InputController — сенсорное управление на Canvas
   (Pointer Events, один палец).
   Фигура при взятии увеличивается до размера клетки и
   смещается вверх на 1.5 × cellSize от пальца.
   Отпускание вне поля или на занятых клетках — плавный
   возврат в слот лотка.
   --------------------------------------------------------- */
class InputController {
  constructor(canvas, renderer, getSession, callbacks) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.getSession = getSession;
    this.callbacks = callbacks;
    this.drag = null;
    this.returning = null;
    this.pointerId = null;

    this.onDown = this.onDown.bind(this);
    this.onMove = this.onMove.bind(this);
    this.onUp = this.onUp.bind(this);
    this.onCancel = this.onCancel.bind(this);

    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.onCancel);
    canvas.addEventListener('lostpointercapture', this.onCancel);
  }

  isActive(now) {
    if (this.returning && now >= this.returning.t0 + this.returning.dur) {
      this.returning = null;
      this.renderer.dirty = true;
    }
    return this.drag !== null || this.returning !== null;
  }

  /* Прямоугольник холста берём один раз на касание (onDown),
     а не на каждый pointermove — меньше пересчётов раскладки */
  point(e, fresh) {
    if (fresh || !this.rect) {
      this.rect = this.canvas.getBoundingClientRect();
    }
    return { x: e.clientX - this.rect.left, y: e.clientY - this.rect.top };
  }

  onDown(e) {
    const session = this.getSession();
    if (!session || !session.isPlaying() || this.pointerId !== null) {
      return;
    }
    e.preventDefault();
    const p = this.point(e, true);

    if (session.bombArmed) {
      const cell = this.renderer.cellAt(p.x, p.y);
      if (cell) {
        /* Бомба: при касании — только прицел 3×3, взрыв при отпускании.
           Увёл палец за поле — отмена (тест №3: срабатывала сразу) */
        this.bombAim = { r: cell.r, c: cell.c };
        this.pointerId = e.pointerId;
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch (err) {
          /* без захвата */
        }
        this.renderer.dirty = true;
        return;
      }
      /* Нажал мимо поля (например, на фигуру) — бомба выключается,
         и касание работает как обычно: игра никогда не «залипает» */
      session.toggleBomb();
    }

    const index = this.renderer.slotAt(p.x, p.y);
    if (session.rotateArmed) {
      if (index >= 0) {
        session.rotatePiece(index);
      } else {
        session.toggleRotate();
      }
      return;
    }
    if (index < 0) {
      return;
    }
    const piece = session.pieceAt(index);
    if (!piece || piece.used) {
      return;
    }
    if (this.returning && this.returning.index === index) {
      this.returning = null;
    }
    this.pointerId = e.pointerId;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* захват не поддерживается — работаем без него */
    }
    this.drag = { index: index, x: p.x, y: p.y, sx: p.x, sy: p.y, t0: performance.now(), moved: false, target: null, lines: null, blast: null, heard: 0 };
    this.updateTarget(session);
    this.callbacks.picked(index);
    this.renderer.dirty = true;
  }

  onMove(e) {
    if (this.bombAim && e.pointerId === this.pointerId) {
      e.preventDefault();
      const q = this.point(e);
      const cell = this.renderer.cellAt(q.x, q.y);
      this.bombAim = cell ? { r: cell.r, c: cell.c } : { r: -1, c: -1 };
      this.renderer.dirty = true;
      return;
    }
    if (!this.drag || e.pointerId !== this.pointerId) {
      return;
    }
    e.preventDefault();
    const p = this.point(e);
    this.drag.x = p.x;
    this.drag.y = p.y;
    if (!this.drag.moved && Math.hypot(p.x - this.drag.sx, p.y - this.drag.sy) > this.renderer.layout.cell * 0.35) {
      this.drag.moved = true;
    }
    const session = this.getSession();
    if (session) {
      this.updateTarget(session);
    }
    this.renderer.dirty = true;
  }

  /* Цель на поле и линии, которые сгорят. Линии пересчитываются
     только когда фигура переходит на другую клетку, а не каждый кадр */
  updateTarget(session) {
    const piece = session.pieceAt(this.drag.index);
    /* Пока палец не сдвинулся — фигура только «в руке»: простой тап
       ничего не ставит (тест №3: тап по верху лотка ставил фигуру) */
    if (!piece || !this.drag.moved) {
      this.drag.overPocket = false;
      this.drag.target = null;
      this.drag.lines = null;
      this.drag.blast = null;
      return;
    }
    const shape = session.shapeOf(piece);
    const t = this.renderer.targetFor(shape, this.drag.x, this.drag.y);
    let next = session.board.canPlace(shape, t.row, t.col) ? { row: t.row, col: t.col } : null;
    /* «Магнит»: округлённая клетка не подходит — берём ближайшую
       допустимую из соседних (до 4 проверок, в пределах 0,75 клетки) */
    if (!next) {
      let best = null;
      const rows = [Math.floor(t.fr), Math.ceil(t.fr)];
      const cols = [Math.floor(t.fc), Math.ceil(t.fc)];
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const dr = Math.abs(rows[i] - t.fr);
          const dc = Math.abs(cols[j] - t.fc);
          if (dr > 0.75 || dc > 0.75 || !session.board.canPlace(shape, rows[i], cols[j])) {
            continue;
          }
          const d = dr * dr + dc * dc;
          if (!best || d < best.d) {
            best = { row: rows[i], col: cols[j], d: d };
          }
        }
      }
      next = best ? { row: best.row, col: best.col } : null;
    }
    /* Карман — только если на поле фигуре места нет: иначе правый
       нижний угол поля был недостижим (палец оказывался над карманом) */
    this.drag.overPocket = this.drag.index < CONFIG.TRAY_SIZE && (this.renderer.pocketPriority(this.drag.x, this.drag.y) || (!next && this.renderer.overPocket(this.drag.x, this.drag.y)));
    if (this.drag.overPocket) {
      this.drag.target = null;
      this.drag.lines = null;
      this.drag.blast = null;
      return;
    }
    const prev = this.drag.target;
    if (prev && next && prev.row === next.row && prev.col === next.col) {
      return;
    }
    this.drag.target = next;
    this.drag.lines = next ? session.board.previewLines(shape, next.row, next.col) : null;
    if (this.drag.lines && this.drag.lines.count === 0) {
      this.drag.lines = null;
    }
    /* Бочка в сгорающей линии — показываем и её зону 3×3 */
    this.drag.blast = this.drag.lines ? session.board.previewBlast(this.drag.lines, shape, next.row, next.col, piece.sp) : null;
    /* Предвкушение: тихий звук, когда фигура впервые «ловит» сгорающие
       линии (или их стало больше); на соседних клетках не повторяется */
    const count = this.drag.lines ? this.drag.lines.count : 0;
    if (count > this.drag.heard && this.callbacks.preview) {
      this.callbacks.preview(count);
    }
    this.drag.heard = count;
  }

  onUp(e) {
    if (this.bombAim && e.pointerId === this.pointerId) {
      e.preventDefault();
      const aim = this.bombAim;
      this.bombAim = null;
      this.releasePointer();
      this.renderer.dirty = true;
      const session = this.getSession();
      if (session && session.isPlaying() && session.bombArmed && aim.r >= 0) {
        session.bombAt(aim.r, aim.c);
      }
      return;
    }
    if (!this.drag || e.pointerId !== this.pointerId) {
      return;
    }
    e.preventDefault();
    const drag = this.drag;
    this.releasePointer();
    const session = this.getSession();
    if (!drag.moved) {
      /* Простой тап по фигуре — она мягко возвращается на место */
      this.startReturn(drag, true);
      return;
    }
    if (session && session.isPlaying() && drag.overPocket) {
      if (session.stashPiece(drag.index)) {
        /* Фигура «влетает» в карман с подскоком */
        drag.index = CONFIG.TRAY_SIZE;
        this.startReturn(drag, true);
        return;
      }
      if (this.callbacks.pocketLocked) {
        this.callbacks.pocketLocked();
      }
    }
    if (session && session.isPlaying() && drag.target && session.tryPlace(drag.index, drag.target.row, drag.target.col)) {
      this.drag = null;
      this.renderer.dirty = true;
      return;
    }
    this.startReturn(drag);
  }

  onCancel(e) {
    if (this.bombAim) {
      this.bombAim = null;
      this.releasePointer();
      this.renderer.dirty = true;
    }
    if (!this.drag || (e && e.pointerId !== undefined && e.pointerId !== this.pointerId)) {
      return;
    }
    this.cancelDrag();
  }

  releasePointer() {
    if (this.pointerId !== null) {
      try {
        this.canvas.releasePointerCapture(this.pointerId);
      } catch (err) {
        /* захват уже снят */
      }
    }
    this.pointerId = null;
  }

  startReturn(drag, quiet) {
    this.drag = null;
    this.returning = {
      index: drag.index,
      x: this.renderer.dragX(this.liftShape(drag), drag.x),
      y: drag.y - this.renderer.dragLift(this.liftShape(drag)),
      t0: performance.now(),
      dur: Renderer.reducedMotion ? 160 : 360,
      bounce: !Renderer.reducedMotion
    };
    if (!quiet) {
      this.callbacks.returned();
    }
    this.renderer.dirty = true;
  }

  liftShape(drag) {
    const session = this.getSession();
    const piece = session ? session.pieceAt(drag.index) : null;
    return piece ? session.shapeOf(piece) : { h: 1 };
  }

  /* Сворачивание, пауза, конец таймера: фигура из руки — в лоток */
  cancelDrag() {
    if (!this.drag) {
      return;
    }
    const drag = this.drag;
    this.releasePointer();
    this.startReturn(drag);
  }

  reset() {
    this.releasePointer();
    this.drag = null;
    this.bombAim = null;
    this.returning = null;
    this.renderer.dirty = true;
  }
}
/* =========================================================
   МИНИ-ИГРЫ (обновление 18.12.2026)
   Змейка, Раскраска по номерам, Крестики-нолики, 2048,
   Найди пару. Каждая игра — свой класс с start()/stop():
   работает только пока открыта, потом всё останавливается
   и удаляется. Рисование — DOM или небольшой canvas по
   событию (без постоянного цикла), слабым Android не тяжело.
   Монеты: только за первую законченную раскраску (+10),
   чтобы мини-игры не ломали экономику основной игры.
   ========================================================= */
const PIXEL_PICTURES = [
  {
    id: 'heart', ru: 'Сердце', en: 'Heart',
    palette: ['#fde7ef', '#e23b4f', '#ff7a8a', '#ffffff'],
    rows: [
      '0011100011100',
      '0122210111110',
      '1223211111111',
      '1232111111111',
      '1221111111111',
      '1111111111111',
      '0111111111110',
      '0011111111100',
      '0001111111000',
      '0000111110000',
      '0000011100000',
      '0000001000000'
    ]
  },
  {
    id: 'star', ru: 'Звезда', en: 'Star',
    palette: ['#1f1b4d', '#ffb300', '#ffe066'],
    rows: [
      '0000000000000',
      '0000001000000',
      '0000001000000',
      '0000021100000',
      '0000021100000',
      '0222221111110',
      '0022221111100',
      '0000111110000',
      '0000111110000',
      '0001111111000',
      '0001100011000',
      '0001000001000',
      '0000000000000'
    ]
  },
  {
    id: 'flag', ru: 'Флаг Таджикистана', en: 'Flag of Tajikistan',
    palette: ['#cc0000', '#ffffff', '#006600', '#f8c300'],
    rows: [
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '11113131313111',
      '11311111111311',
      '11111313131111',
      '11111333331111',
      '22222222222222',
      '22222222222222',
      '22222222222222'
    ]
  },
  {
    id: 'mushroom', ru: 'Грибок', en: 'Mushroom',
    palette: ['#dff3ff', '#e53935', '#ffffff', '#f5deb3', '#3b1f1f'],
    rows: [
      '000044440000',
      '000411114000',
      '004122111400',
      '041122111140',
      '411111112214',
      '412211112214',
      '411111111114',
      '044443344440',
      '000043334000',
      '000043334000',
      '000043334000',
      '000004440000'
    ]
  },
  {
    id: 'fish', ru: 'Рыбка', en: 'Fish',
    palette: ['#bde8ff', '#ff8c1a', '#ffd28a', '#1a1a2e', '#e05a00', '#ffffff'],
    rows: [
      '00000000000050',
      '00000111100000',
      '40001112211005',
      '44011111132100',
      '04411111111110',
      '04411111111110',
      '44011111111100',
      '40001111111000',
      '00000444110000',
      '00000000000000'
    ]
  },
  {
    id: 'house', ru: 'Домик', en: 'House',
    palette: ['#cfeaff', '#c62828', '#ffe0b2', '#795548', '#4fc3f7', '#43a047', '#5d4037'],
    rows: [
      '000000066000',
      '000011166000',
      '000111111000',
      '001111111100',
      '011111111110',
      '002222222200',
      '002442224200',
      '002442224200',
      '002222332200',
      '002222332200',
      '555555555555',
      '555555555555'
    ]
  },
  {
    id: 'rocket', ru: 'Ракета', en: 'Rocket',
    palette: ['#1a1446', '#eceff1', '#4fc3f7', '#e53935', '#ffb300', '#fff59d'],
    rows: [
      '000000330000',
      '050003113000',
      '000003113000',
      '000031111300',
      '000011221100',
      '000011221100',
      '000011111100',
      '000011111100',
      '000311111130',
      '003311111133',
      '003300440033',
      '000004444000',
      '050000440000',
      '000000040005'
    ]
  },
  {
    id: 'blocks', ru: 'Кубики', en: 'Blocks',
    palette: ['#241b4d', '#ef5350', '#ff8a80', '#ffc400', '#fff59d', '#43a047', '#a5d6a7', '#7e57c2', '#d1c4e9'],
    rows: [
      '000000000000',
      '011110033330',
      '012110034330',
      '011110033330',
      '011110033330',
      '000000000000',
      '055550077770',
      '056550078770',
      '055550077770',
      '055550077770',
      '000000000000',
      '000000000000'
    ]
  }
];


/* Свайп и стрелки клавиатуры: up / down / left / right */
class MiniSwipe {
  constructor(element, onDir) {
    this.element = element;
    this.onDir = onDir;
    this.start = null;
    this.handlers = {
      ts: (e) => {
        if (e.touches.length === 1) {
          this.start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
      },
      tm: (e) => {
        /* Не даём странице прокручиваться, пока ведём пальцем по игре */
        if (this.start && e.cancelable) {
          e.preventDefault();
        }
      },
      te: (e) => {
        const t = e.changedTouches[0];
        if (this.start && t) {
          this.finish(t.clientX, t.clientY);
        }
      },
      pd: (e) => {
        if (e.pointerType === 'mouse') {
          this.start = { x: e.clientX, y: e.clientY };
        }
      },
      pu: (e) => {
        if (e.pointerType === 'mouse' && this.start) {
          this.finish(e.clientX, e.clientY);
        }
      },
      key: (e) => {
        const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
        if (map[e.key]) {
          e.preventDefault();
          this.onDir(map[e.key]);
        }
      }
    };
    element.addEventListener('touchstart', this.handlers.ts, { passive: true });
    element.addEventListener('touchmove', this.handlers.tm, { passive: false });
    element.addEventListener('touchend', this.handlers.te, { passive: true });
    element.addEventListener('pointerdown', this.handlers.pd);
    element.addEventListener('pointerup', this.handlers.pu);
    window.addEventListener('keydown', this.handlers.key);
  }

  finish(x, y) {
    const dx = x - this.start.x;
    const dy = y - this.start.y;
    this.start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      this.onDir(dx > 0 ? 'right' : 'left');
    } else {
      this.onDir(dy > 0 ? 'down' : 'up');
    }
  }

  destroy() {
    const el = this.element;
    el.removeEventListener('touchstart', this.handlers.ts);
    el.removeEventListener('touchmove', this.handlers.tm);
    el.removeEventListener('touchend', this.handlers.te);
    el.removeEventListener('pointerdown', this.handlers.pd);
    el.removeEventListener('pointerup', this.handlers.pu);
    window.removeEventListener('keydown', this.handlers.key);
  }
}

/* Общее для всех мини-игр: корень, строка счёта, звук, рекорды */
class MiniGameBase {
  constructor(host) {
    this.host = host;
    this.app = host.app;
    this.root = host.root;
    this.store = host.store();
    this.timers = [];
  }

  el(tag, cls, text) {
    return UIController.make(tag, cls, text);
  }

  setStat(text) {
    this.host.setStat(text);
  }

  sound(name, param) {
    this.app.audio.play(name, param);
  }

  vibrate(name) {
    this.app.haptics.vibrate(name);
  }

  later(fn, ms) {
    const id = setTimeout(fn, ms);
    this.timers.push(id);
    return id;
  }

  /* Новая игра/раунд: отложенные ходы бота и окна прошлой игры отменяются */
  clearTimers() {
    for (let i = 0; i < this.timers.length; i++) {
      clearTimeout(this.timers[i]);
    }
    this.timers = [];
    this.closeOverlay();
  }

  save() {
    this.app.profile.save();
  }

  /* Цель дня мини-игр: сообщаем результат (add — прибавить, иначе — максимум) */
  goal(id, value, add) {
    this.host.reportGoal(id, value, add);
  }

  /* Окно поверх игры: заголовок, текст, кнопка «Ещё раз» */
  overlay(title, text, buttonText, onButton, button2Text, onButton2) {
    this.closeOverlay();
    const box = this.el('div', 'mg-overlay');
    const card = this.el('div', 'mg-overlay-card');
    card.appendChild(this.el('h3', 'mg-overlay-title', title));
    if (text) {
      card.appendChild(this.el('p', 'mg-overlay-text', text));
    }
    if (buttonText) {
      const btn = this.el('button', 'menu-btn primary', buttonText);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        this.closeOverlay();
        onButton();
      });
      card.appendChild(btn);
    }
    if (button2Text) {
      const btn2 = this.el('button', 'menu-btn', button2Text);
      btn2.type = 'button';
      btn2.addEventListener('click', () => {
        this.closeOverlay();
        onButton2();
      });
      card.appendChild(btn2);
    }
    box.appendChild(card);
    this.root.appendChild(box);
    this.overlayNode = box;
  }

  closeOverlay() {
    if (this.overlayNode && this.overlayNode.parentNode) {
      this.overlayNode.parentNode.removeChild(this.overlayNode);
    }
    this.overlayNode = null;
  }

  /* Пауза при сворачивании приложения (переопределяют игры с таймером) */
  pause() {}

  stop() {
    for (let i = 0; i < this.timers.length; i++) {
      clearTimeout(this.timers[i]);
    }
    this.timers = [];
    if (this.swipe) {
      this.swipe.destroy();
      this.swipe = null;
    }
  }
}

/* ---------------------------------------------------------
   Змейка: поле 16×16, свайп или кнопки; змейка из блоков
   текущего скина, еда — кристалл. Скорость растёт с каждым
   кристаллом (150 → 75 мс на шаг).
   --------------------------------------------------------- */
class MiniSnake extends MiniGameBase {
  start() {
    this.size = 16;
    const wrap = this.el('div', 'mg-center');
    this.canvas = this.el('canvas', 'mg-canvas');
    wrap.appendChild(this.canvas);
    this.root.appendChild(wrap);
    this.root.appendChild(this.buildPad());
    this.fit();
    const skin = this.app.profile.getSelectedSkin();
    const theme = this.app.profile.getSetting('theme');
    this.sprites = {
      body: SpriteCache.renderCell({ k: 'b', c: 3 }, skin, 48, theme),
      head: SpriteCache.renderCell({ k: 'b', c: 2 }, skin, 48, theme),
      food: SpriteCache.renderCell({ k: 'g', g: 'ruby' }, skin, 48, theme)
    };
    this.swipe = new MiniSwipe(this.root, (d) => this.turn(d));
    this.reset();
  }

  buildPad() {
    const pad = this.el('div', 'mg-pad');
    const dirs = [['up', '▲'], ['left', '◀\uFE0E'], ['down', '▼'], ['right', '▶\uFE0E']];
    for (let i = 0; i < dirs.length; i++) {
      const b = this.el('button', 'mg-pad-btn mg-pad-' + dirs[i][0], dirs[i][1]);
      b.type = 'button';
      b.setAttribute('aria-label', I18N.t('mg_dir_' + dirs[i][0]));
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.turn(dirs[i][0]);
      });
      pad.appendChild(b);
    }
    return pad;
  }

  fit() {
    const w = this.root.clientWidth - 24;
    const h = this.root.clientHeight - 190;
    this.px = Math.max(200, Math.floor(Math.min(w, h, 460)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.px * dpr);
    this.canvas.height = Math.round(this.px * dpr);
    this.canvas.style.width = this.px + 'px';
    this.canvas.style.height = this.px + 'px';
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  reset() {
    const mid = Math.floor(this.size / 2);
    /* Старт у левого края — до стены впереди далеко (раньше было ~1 с) */
    this.snake = [{ x: 3, y: mid }, { x: 2, y: mid }, { x: 1, y: mid }];
    this.dir = 'right';
    this.queue = [];
    this.score = 0;
    this.speed = 150;
    this.running = false;
    this.over = false;
    this.placeFood();
    this.updateStat();
    this.draw();
    this.overlay(I18N.t('mg_snake'), I18N.t('mg_snake_hint'), I18N.t('mg_start'), () => this.run());
  }

  updateStat() {
    this.setStat(I18N.t('mg_score_best', { n: this.score, b: this.store.snake }));
  }

  placeFood() {
    const free = [];
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        if (!this.snake.some((s) => s.x === x && s.y === y)) {
          free.push({ x: x, y: y });
        }
      }
    }
    this.food = free[Math.floor(Math.random() * free.length)];
  }

  turn(d) {
    if (this.over) {
      return;
    }
    if (!this.running) {
      this.closeOverlay();
      this.run();
    }
    const last = this.queue.length ? this.queue[this.queue.length - 1] : this.dir;
    const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (d !== last && d !== opposite[last] && this.queue.length < 2) {
      this.queue.push(d);
    }
  }

  run() {
    if (this.running || this.over) {
      return;
    }
    this.running = true;
    /* Небольшая пауза перед первым шагом — успеть приготовиться */
    clearTimeout(this.timer);
    this.timer = this.later(() => this.tick(), 600);
  }

  pause() {
    if (this.running) {
      this.running = false;
      clearTimeout(this.timer);
      this.overlay(I18N.t('pause'), '', I18N.t('resume'), () => this.run());
    }
  }

  tick() {
    if (!this.running) {
      return;
    }
    if (this.queue.length) {
      this.dir = this.queue.shift();
    }
    const head = this.snake[0];
    const step = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[this.dir];
    const next = { x: head.x + step[0], y: head.y + step[1] };
    const ate = next.x === this.food.x && next.y === this.food.y;
    const body = ate ? this.snake : this.snake.slice(0, -1);
    if (next.x < 0 || next.y < 0 || next.x >= this.size || next.y >= this.size || body.some((s) => s.x === next.x && s.y === next.y)) {
      this.gameOver();
      return;
    }
    this.snake.unshift(next);
    if (ate) {
      this.score += 1;
      this.goal('snake', this.score);
      this.speed = Math.max(75, this.speed - 4);
      this.sound('place');
      this.vibrate('tap');
      this.placeFood();
      this.updateStat();
    } else {
      this.snake.pop();
    }
    this.draw();
    this.timer = this.later(() => this.tick(), this.speed);
  }

  gameOver() {
    this.running = false;
    this.over = true;
    const record = this.score > this.store.snake;
    if (record) {
      this.store.snake = this.score;
      this.save();
    }
    this.sound(record && this.score > 0 ? 'win' : 'gameover');
    this.vibrate('gameover');
    this.updateStat();
    this.draw();
    this.later(() => {
      this.overlay(record && this.score > 0 ? I18N.t('new_record') : I18N.t('game_over'), I18N.t('mg_score_best', { n: this.score, b: this.store.snake }), I18N.t('play_again'), () => this.reset());
    }, 350);
  }

  draw() {
    const ctx = this.ctx;
    const c = this.px / this.size;
    const light = this.app.profile.getSetting('theme') === 'light';
    ctx.clearRect(0, 0, this.px, this.px);
    ctx.fillStyle = light ? '#c9d4f0' : '#0a0e20';
    SpriteCache.roundRect(ctx, 0, 0, this.px, this.px, 14);
    ctx.fill();
    ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.04)';
    for (let y = 0; y < this.size; y++) {
      for (let x = (y % 2); x < this.size; x += 2) {
        ctx.fillRect(x * c, y * c, c, c);
      }
    }
    ctx.drawImage(this.sprites.food, this.food.x * c, this.food.y * c, c, c);
    for (let i = this.snake.length - 1; i >= 0; i--) {
      const s = this.snake[i];
      ctx.drawImage(i === 0 ? this.sprites.head : this.sprites.body, s.x * c, s.y * c, c, c);
    }
    /* Глаза у головы */
    const h = this.snake[0];
    ctx.fillStyle = '#1a0f2e';
    const ex = this.dir === 'left' ? 0.3 : (this.dir === 'right' ? 0.7 : 0.5);
    const ey = this.dir === 'up' ? 0.3 : (this.dir === 'down' ? 0.7 : 0.5);
    const off = (this.dir === 'left' || this.dir === 'right') ? [0, 0.18] : [0.18, 0];
    for (let k = -1; k <= 1; k += 2) {
      ctx.beginPath();
      ctx.arc((h.x + ex + off[0] * k) * c, (h.y + ey + off[1] * k) * c, c * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  stop() {
    this.running = false;
    clearTimeout(this.timer);
    super.stop();
  }
}

/* ---------------------------------------------------------
   Раскраска по номерам: выбираешь цвет внизу и закрашиваешь
   клетки с тем же номером (можно вести пальцем). Прогресс
   каждой картинки сохраняется. За первую законченную
   картинку — +10 монет.
   --------------------------------------------------------- */
class MiniPixel extends MiniGameBase {
  start() {
    this.showList();
  }

  progressOf(pic) {
    const saved = this.store.pixel[pic.id] || '';
    const total = pic.rows.length * pic.rows[0].length;
    let done = 0;
    for (let i = 0; i < saved.length; i++) {
      if (saved[i] === '1') {
        done++;
      }
    }
    return { done: done, total: total, ratio: total ? done / total : 0 };
  }

  showList() {
    this.stopPaint();
    UIController.clear(this.root);
    this.closeOverlay();
    this.setStat(I18N.t('mg_pixel_done_count', { n: this.store.pixelDone.length, t: PIXEL_PICTURES.length }));
    const grid = this.el('div', 'mg-pic-grid');
    for (let i = 0; i < PIXEL_PICTURES.length; i++) {
      const pic = PIXEL_PICTURES[i];
      const prog = this.progressOf(pic);
      const btn = this.el('button', 'mg-pic');
      btn.type = 'button';
      const thumb = this.el('canvas', 'mg-pic-thumb');
      this.drawThumb(thumb, pic, this.store.pixel[pic.id] || '');
      btn.appendChild(thumb);
      btn.appendChild(this.el('span', 'mg-pic-name', I18N.lang === 'en' ? pic.en : pic.ru));
      const done = this.store.pixelDone.indexOf(pic.id) !== -1;
      btn.appendChild(this.el('span', 'mg-pic-prog' + (done ? ' done' : ''), done ? '✓' : Math.floor(prog.ratio * 100) + '%'));
      btn.addEventListener('click', () => {
        this.sound('ui');
        this.openPicture(pic);
      });
      grid.appendChild(btn);
    }
    this.root.appendChild(grid);
  }

  /* Миниатюра: закрашенные клетки — цветом, остальные — бледно */
  drawThumb(canvas, pic, saved) {
    const h = pic.rows.length;
    const w = pic.rows[0].length;
    const c = 8;
    canvas.width = w * c;
    canvas.height = h * c;
    const ctx = canvas.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const color = pic.palette[Number(pic.rows[y][x])];
        ctx.fillStyle = saved[idx] === '1' ? color : MiniPixel.pale(color);
        ctx.fillRect(x * c, y * c, c, c);
      }
    }
  }

  static pale(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    /* Серый оттенок той же яркости: силуэт картинки виден, цвета — нет */
    const gray = 0.3 * r + 0.59 * g + 0.11 * b;
    const v = Math.round(110 + gray * 0.55);
    return 'rgb(' + v + ',' + v + ',' + Math.min(255, v + 10) + ')';
  }

  openPicture(pic) {
    UIController.clear(this.root);
    this.pic = pic;
    this.h = pic.rows.length;
    this.w = pic.rows[0].length;
    const saved = this.store.pixel[pic.id] || '';
    this.painted = [];
    for (let i = 0; i < this.w * this.h; i++) {
      this.painted.push(saved[i] === '1');
    }
    this.selected = this.firstUnfinishedColor();

    const back = this.el('button', 'mg-link', I18N.t('mg_pictures'));
    back.type = 'button';
    back.addEventListener('click', () => {
      this.sound('ui');
      this.showList();
    });
    this.root.appendChild(back);

    const wrap = this.el('div', 'mg-center');
    this.canvas = this.el('canvas', 'mg-canvas mg-paint');
    wrap.appendChild(this.canvas);
    this.root.appendChild(wrap);
    this.palette = this.el('div', 'mg-palette');
    this.root.appendChild(this.palette);

    const maxW = this.root.clientWidth - 24;
    const maxH = this.root.clientHeight - 200;
    this.cell = Math.max(14, Math.floor(Math.min(maxW / this.w, maxH / this.h, 34)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.w * this.cell * dpr);
    this.canvas.height = Math.round(this.h * this.cell * dpr);
    this.canvas.style.width = (this.w * this.cell) + 'px';
    this.canvas.style.height = (this.h * this.cell) + 'px';
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.painting = false;
    this.paintHandlers = {
      down: (e) => {
        this.painting = true;
        this.lastPaintSound = 0;
        this.paintAt(e);
      },
      move: (e) => {
        if (this.painting) {
          this.paintAt(e);
        }
      },
      up: () => {
        if (this.painting) {
          this.painting = false;
          this.commit();
        }
      }
    };
    this.canvas.style.touchAction = 'none';
    this.canvas.addEventListener('pointerdown', this.paintHandlers.down);
    this.canvas.addEventListener('pointermove', this.paintHandlers.move);
    window.addEventListener('pointerup', this.paintHandlers.up);
    window.addEventListener('pointercancel', this.paintHandlers.up);
    this.renderPalette();
    this.drawAll();
    this.updatePaintStat();
  }

  stopPaint() {
    if (this.paintHandlers) {
      window.removeEventListener('pointerup', this.paintHandlers.up);
      window.removeEventListener('pointercancel', this.paintHandlers.up);
      this.paintHandlers = null;
    }
    this.pic = null;
  }

  remaining(colorIndex) {
    let n = 0;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (Number(this.pic.rows[y][x]) === colorIndex && !this.painted[y * this.w + x]) {
          n++;
        }
      }
    }
    return n;
  }

  firstUnfinishedColor() {
    for (let i = 0; i < this.pic.palette.length; i++) {
      if (this.remaining(i) > 0) {
        return i;
      }
    }
    return 0;
  }

  renderPalette() {
    UIController.clear(this.palette);
    for (let i = 0; i < this.pic.palette.length; i++) {
      const left = this.remaining(i);
      const b = this.el('button', 'mg-color' + (i === this.selected ? ' selected' : '') + (left === 0 ? ' done' : ''));
      b.type = 'button';
      b.style.setProperty('--mg-color', this.pic.palette[i]);
      b.appendChild(this.el('b', '', left === 0 ? '✓' : String(i + 1)));
      b.setAttribute('aria-label', I18N.t('mg_color_n', { n: i + 1 }));
      b.addEventListener('click', () => {
        this.selected = i;
        this.sound('ui');
        this.renderPalette();
        this.drawAll();
      });
      this.palette.appendChild(b);
    }
  }

  paintAt(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / this.cell);
    const y = Math.floor((e.clientY - rect.top) / this.cell);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) {
      return;
    }
    const idx = y * this.w + x;
    if (this.painted[idx]) {
      return;
    }
    if (Number(this.pic.rows[y][x]) !== this.selected) {
      if (e.type === 'pointerdown') {
        this.vibrate('tap');
      }
      return;
    }
    this.painted[idx] = true;
    this.goal('pixel', 1, true);
    this.drawCell(x, y);
    const now = performance.now();
    if (now - this.lastPaintSound > 70) {
      this.lastPaintSound = now;
      this.sound('pick');
    }
  }

  /* Сохранить прогресс и проверить, не закончена ли картинка/цвет */
  commit() {
    const wasDone = this.store.pixel[this.pic.id] && this.store.pixel[this.pic.id].indexOf('0') === -1;
    const str = this.painted.map((p) => (p ? '1' : '0')).join('');
    this.store.pixel[this.pic.id] = str;
    this.save();
    if (this.remaining(this.selected) === 0) {
      const next = this.firstUnfinishedColor();
      if (this.remaining(next) > 0) {
        this.selected = next;
      }
      this.drawAll();
    }
    this.renderPalette();
    this.updatePaintStat();
    /* окно «Готово» — только когда картинку закончили этим касанием */
    if (!wasDone && this.painted.every((p) => p)) {
      this.complete();
    }
  }

  updatePaintStat() {
    const done = this.painted.filter((p) => p).length;
    this.setStat(Math.floor(done / this.painted.length * 100) + '%');
  }

  complete() {
    const first = this.store.pixelDone.indexOf(this.pic.id) === -1;
    if (first) {
      this.store.pixelDone.push(this.pic.id);
      this.app.profile.addCoins(10, 'minigame');
      this.save();
    }
    this.sound('win');
    this.vibrate('reward');
    /* «Следующий рисунок» — первая ещё не законченная картинка */
    const next = PIXEL_PICTURES.find((p) => p.id !== this.pic.id && this.store.pixelDone.indexOf(p.id) === -1) ||
      PIXEL_PICTURES[(PIXEL_PICTURES.indexOf(this.pic) + 1) % PIXEL_PICTURES.length];
    this.overlay(I18N.t('mg_pixel_complete'), first ? I18N.t('mg_pixel_reward', { n: 10 }) : '',
      I18N.t('mg_next_picture'), () => this.openPicture(next),
      I18N.t('mg_pictures'), () => this.showList());
  }

  drawAll() {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        this.drawCell(x, y);
      }
    }
  }

  drawCell(x, y) {
    const ctx = this.ctx;
    const c = this.cell;
    const n = Number(this.pic.rows[y][x]);
    const idx = y * this.w + x;
    if (this.painted[idx]) {
      ctx.fillStyle = this.pic.palette[n];
      ctx.fillRect(x * c, y * c, c, c);
      return;
    }
    const active = n === this.selected;
    ctx.fillStyle = active ? '#c9c2ea' : ((x + y) % 2 ? '#f4f2fb' : '#ebe8f6');
    ctx.fillRect(x * c, y * c, c, c);
    ctx.fillStyle = active ? '#241b4d' : '#9a94bf';
    ctx.font = '900 ' + Math.max(8, Math.round(c * 0.5)) + 'px Rubik, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n + 1), (x + 0.5) * c, (y + 0.54) * c);
  }

  stop() {
    this.stopPaint();
    super.stop();
  }
}

/* ---------------------------------------------------------
   Крестики-нолики: с ботом или вдвоём на одном телефоне.
   Бот играет почти идеально (минимакс), но в 1 случае из 4
   ошибается — выиграть можно. Счёт сохраняется.
   --------------------------------------------------------- */
class MiniTicTacToe extends MiniGameBase {
  start() {
    this.vsBot = this.store.tttMode !== 'duo';
    /* Бот: «легко» — ошибается в 1 ходе из 4, «сложно» — не ошибается */
    this.hard = this.store.tttMode === 'hard';
    this.youStart = true;
    const modes = this.el('div', 'mg-modes');
    this.modeIds = ['bot', 'hard', 'duo'];
    this.modeBtns = [['bot', I18N.t('mg_ttt_bot')], ['hard', I18N.t('mg_ttt_hard')], ['duo', I18N.t('mg_ttt_duo')]].map((m) => {
      const b = this.el('button', 'mg-mode', m[1]);
      b.type = 'button';
      b.addEventListener('click', () => {
        this.vsBot = m[0] !== 'duo';
        this.hard = m[0] === 'hard';
        this.store.tttMode = m[0];
        this.save();
        this.sound('ui');
        this.newRound();
      });
      modes.appendChild(b);
      return b;
    });
    this.root.appendChild(modes);
    this.status = this.el('p', 'mg-status');
    this.root.appendChild(this.status);
    this.board = this.el('div', 'mg-ttt');
    this.cells = [];
    for (let i = 0; i < 9; i++) {
      const b = this.el('button', 'mg-ttt-cell');
      b.type = 'button';
      b.addEventListener('click', () => this.play(i));
      this.board.appendChild(b);
      this.cells.push(b);
    }
    this.root.appendChild(this.board);
    const again = this.el('button', 'menu-btn primary mg-again', I18N.t('mg_ttt_again'));
    again.type = 'button';
    again.addEventListener('click', () => {
      this.sound('ui');
      this.newRound();
    });
    this.root.appendChild(again);
    this.newRound();
  }

  newRound() {
    this.clearTimers();
    this.cellsState = Array(9).fill('');
    this.turnMark = 'X';
    this.done = false;
    const current = !this.vsBot ? 'duo' : (this.hard ? 'hard' : 'bot');
    for (let i = 0; i < this.modeBtns.length; i++) {
      this.modeBtns[i].classList.toggle('active', this.modeIds[i] === current);
    }
    for (let i = 0; i < 9; i++) {
      this.cells[i].className = 'mg-ttt-cell';
      this.cells[i].textContent = '';
    }
    this.renderScore();
    /* С ботом ходим по очереди: в следующем раунде первым ходит бот */
    if (this.vsBot && !this.youStart) {
      this.status.textContent = I18N.t('mg_ttt_bot_turn');
      this.later(() => this.botMove(), 450);
    } else {
      this.status.textContent = this.vsBot ? I18N.t('mg_ttt_your_turn') : I18N.t('mg_ttt_turn', { m: this.turnMark });
    }
    this.youStart = !this.youStart;
  }

  renderScore() {
    const s = this.store.ttt;
    this.setStat(this.vsBot ? I18N.t('mg_ttt_score', { w: s.w, d: s.d, l: s.l }) : '');
  }

  static lines() {
    return [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  }

  static winner(b) {
    const L = MiniTicTacToe.lines();
    for (let i = 0; i < L.length; i++) {
      const [a, c, d] = L[i];
      if (b[a] && b[a] === b[c] && b[a] === b[d]) {
        return { mark: b[a], line: L[i] };
      }
    }
    return b.every((v) => v) ? { mark: '', line: [] } : null;
  }

  /* Игрок — всегда «X» против бота; бот — «O» */
  play(i) {
    if (this.done || this.cellsState[i]) {
      return;
    }
    if (this.vsBot && this.turnMark !== 'X') {
      return;
    }
    this.mark(i, this.turnMark);
    if (this.finishIfOver()) {
      return;
    }
    this.turnMark = this.turnMark === 'X' ? 'O' : 'X';
    if (this.vsBot) {
      this.status.textContent = I18N.t('mg_ttt_bot_turn');
      this.later(() => this.botMove(), 420);
    } else {
      this.status.textContent = I18N.t('mg_ttt_turn', { m: this.turnMark });
    }
  }

  mark(i, m) {
    this.cellsState[i] = m;
    this.cells[i].textContent = m === 'X' ? '✕' : '◯';
    this.cells[i].classList.add(m === 'X' ? 'x' : 'o');
    this.sound('place');
    this.vibrate('tap');
  }

  botMove() {
    if (this.done) {
      return;
    }
    const free = [];
    for (let i = 0; i < 9; i++) {
      if (!this.cellsState[i]) {
        free.push(i);
      }
    }
    let move = free[Math.floor(Math.random() * free.length)];
    if (this.hard || Math.random() > 0.25 || free.length >= 8) {
      move = MiniTicTacToe.bestMove(this.cellsState.slice(), 'O');
    }
    this.turnMark = 'O';
    this.mark(move, 'O');
    if (this.finishIfOver()) {
      return;
    }
    this.turnMark = 'X';
    this.status.textContent = I18N.t('mg_ttt_your_turn');
  }

  static bestMove(b, me) {
    const other = me === 'X' ? 'O' : 'X';
    const score = (board, turn, depth) => {
      const w = MiniTicTacToe.winner(board);
      if (w) {
        return w.mark === me ? 10 - depth : (w.mark === other ? depth - 10 : 0);
      }
      let best = turn === me ? -99 : 99;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = turn;
          const v = score(board, turn === me ? other : me, depth + 1);
          board[i] = '';
          best = turn === me ? Math.max(best, v) : Math.min(best, v);
        }
      }
      return best;
    };
    let bestI = -1;
    let bestV = -99;
    for (let i = 0; i < 9; i++) {
      if (!b[i]) {
        b[i] = me;
        const v = score(b, other, 1);
        b[i] = '';
        if (v > bestV) {
          bestV = v;
          bestI = i;
        }
      }
    }
    return bestI;
  }

  finishIfOver() {
    const w = MiniTicTacToe.winner(this.cellsState);
    if (!w) {
      return false;
    }
    this.done = true;
    for (let k = 0; k < w.line.length; k++) {
      this.cells[w.line[k]].classList.add('win');
    }
    const s = this.store.ttt;
    if (!w.mark) {
      this.status.textContent = I18N.t('mg_ttt_draw');
      if (this.vsBot) {
        s.d += 1;
      }
      this.sound('ui');
    } else if (this.vsBot) {
      if (w.mark === 'X') {
        s.w += 1;
        this.goal('ttt', 1, true);
        this.status.textContent = I18N.t('mg_ttt_you_win');
        this.sound('win');
        this.vibrate('reward');
      } else {
        s.l += 1;
        this.status.textContent = I18N.t('mg_ttt_bot_win');
        this.sound('gameover');
      }
    } else {
      this.status.textContent = I18N.t('mg_ttt_wins', { m: w.mark });
      this.sound('win');
    }
    this.save();
    this.renderScore();
    return true;
  }
}

/* ---------------------------------------------------------
   2048: сдвигай плитки свайпом, одинаковые сливаются.
   Плитки в цветах блоков игры.
   --------------------------------------------------------- */
class Mini2048 extends MiniGameBase {
  start() {
    this.grid = this.el('div', 'mg-2048');
    this.root.appendChild(this.grid);
    const again = this.el('button', 'menu-btn mg-again', I18N.t('mg_new_game'));
    again.type = 'button';
    again.addEventListener('click', () => {
      this.sound('ui');
      this.reset();
    });
    this.root.appendChild(again);
    this.swipe = new MiniSwipe(this.root, (d) => this.move(d));
    this.reset();
  }

  reset() {
    this.clearTimers();
    this.closeOverlay();
    this.cells = Array(16).fill(0);
    this.score = 0;
    this.won = false;
    this.fresh = [];
    this.merged = [];
    this.addTile();
    this.addTile();
    this.render();
  }

  addTile() {
    const free = [];
    for (let i = 0; i < 16; i++) {
      if (!this.cells[i]) {
        free.push(i);
      }
    }
    if (!free.length) {
      return;
    }
    const i = free[Math.floor(Math.random() * free.length)];
    this.cells[i] = Math.random() < 0.9 ? 2 : 4;
    this.fresh.push(i);
  }

  /* Сдвиг одной линии из 4 клеток к началу */
  static slide(line) {
    const vals = line.filter((v) => v);
    const out = [];
    const mergedAt = [];
    let gained = 0;
    for (let i = 0; i < vals.length; i++) {
      if (vals[i] === vals[i + 1]) {
        out.push(vals[i] * 2);
        gained += vals[i] * 2;
        mergedAt.push(out.length - 1);
        i++;
      } else {
        out.push(vals[i]);
      }
    }
    while (out.length < 4) {
      out.push(0);
    }
    return { line: out, gained: gained, mergedAt: mergedAt };
  }

  move(dir) {
    if (this.overlayNode) {
      return;
    }
    const before = this.cells.join(',');
    this.fresh = [];
    this.merged = [];
    let gained = 0;
    for (let k = 0; k < 4; k++) {
      const idx = [];
      for (let j = 0; j < 4; j++) {
        if (dir === 'left') idx.push(k * 4 + j);
        if (dir === 'right') idx.push(k * 4 + (3 - j));
        if (dir === 'up') idx.push(j * 4 + k);
        if (dir === 'down') idx.push((3 - j) * 4 + k);
      }
      const r = Mini2048.slide(idx.map((i) => this.cells[i]));
      for (let j = 0; j < 4; j++) {
        this.cells[idx[j]] = r.line[j];
      }
      for (let m = 0; m < r.mergedAt.length; m++) {
        this.merged.push(idx[r.mergedAt[m]]);
      }
      gained += r.gained;
    }
    if (this.cells.join(',') === before) {
      return;
    }
    this.score += gained;
    this.goal('g2048', this.score);
    this.sound(gained ? 'clear' : 'place', gained ? 1 : undefined);
    if (gained) {
      this.vibrate('tap');
    }
    this.addTile();
    if (this.score > this.store.g2048) {
      this.store.g2048 = this.score;
      this.save();
    }
    this.render();
    if (!this.won && this.cells.some((v) => v >= 2048)) {
      this.won = true;
      this.sound('win');
      this.overlay(I18N.t('mg_2048_win'), '', I18N.t('resume'), () => {});
    } else if (!this.canMove()) {
      this.sound('gameover');
      this.vibrate('gameover');
      this.later(() => this.overlay(I18N.t('game_over'), I18N.t('mg_score_best', { n: this.score, b: this.store.g2048 }), I18N.t('play_again'), () => this.reset()), 400);
    }
  }

  canMove() {
    for (let i = 0; i < 16; i++) {
      if (!this.cells[i]) {
        return true;
      }
      if (i % 4 < 3 && this.cells[i] === this.cells[i + 1]) {
        return true;
      }
      if (i < 12 && this.cells[i] === this.cells[i + 4]) {
        return true;
      }
    }
    return false;
  }

  render() {
    UIController.clear(this.grid);
    for (let i = 0; i < 16; i++) {
      const v = this.cells[i];
      const cell = this.el('div', 'mg-2048-cell');
      if (v) {
        const tile = this.el('div', 'mg-tile', String(v));
        tile.setAttribute('data-v', String(Math.min(v, 4096)));
        if (this.fresh.indexOf(i) !== -1) {
          tile.classList.add('new');
        }
        if (this.merged.indexOf(i) !== -1) {
          tile.classList.add('merged');
        }
        cell.appendChild(tile);
      }
      this.grid.appendChild(cell);
    }
    this.setStat(I18N.t('mg_score_best', { n: this.score, b: this.store.g2048 }));
  }
}

/* ---------------------------------------------------------
   Найди пару: 16 карточек (8 пар) с картинками игры.
   Рекорд — наименьшее число ходов.
   --------------------------------------------------------- */
class MiniMemory extends MiniGameBase {
  start() {
    this.grid = this.el('div', 'mg-memory');
    this.root.appendChild(this.grid);
    const again = this.el('button', 'menu-btn mg-again', I18N.t('mg_new_game'));
    again.type = 'button';
    again.addEventListener('click', () => {
      this.sound('ui');
      this.reset();
    });
    this.root.appendChild(again);
    this.reset();
  }

  static faces() {
    return ['booster-shuffle', 'booster-time', 'booster-undo', 'booster-bomb', 'coin', 'crown', 'lock', 'logo'];
  }

  reset() {
    this.clearTimers();
    this.closeOverlay();
    const faces = MiniMemory.faces();
    const deck = faces.concat(faces);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = deck[i];
      deck[i] = deck[j];
      deck[j] = t;
    }
    this.deck = deck;
    this.open = [];
    this.found = 0;
    this.moves = 0;
    this.lock = false;
    UIController.clear(this.grid);
    this.cards = deck.map((face, i) => {
      const card = this.el('button', 'mg-card');
      card.type = 'button';
      const inner = this.el('span', 'mg-card-inner');
      inner.appendChild(this.el('span', 'mg-card-back'));
      const front = this.el('span', 'mg-card-front');
      const img = this.el('img');
      img.src = 'assets/img/' + face + '.webp';
      img.alt = '';
      front.appendChild(img);
      inner.appendChild(front);
      card.appendChild(inner);
      card.addEventListener('click', () => this.flip(i));
      this.grid.appendChild(card);
      return card;
    });
    this.updateStat();
  }

  updateStat() {
    this.setStat(this.store.memory > 0 ? I18N.t('mg_memory_stat', { n: this.moves, b: this.store.memory }) : I18N.t('mg_memory_stat_new', { n: this.moves }));
  }

  flip(i) {
    const card = this.cards[i];
    if (this.lock || card.classList.contains('open') || card.classList.contains('found')) {
      return;
    }
    card.classList.add('open');
    this.sound('pick');
    this.open.push(i);
    if (this.open.length < 2) {
      return;
    }
    this.moves += 1;
    this.updateStat();
    const [a, b] = this.open;
    this.open = [];
    if (this.deck[a] === this.deck[b]) {
      this.cards[a].classList.add('found');
      this.cards[b].classList.add('found');
      this.found += 1;
      this.sound('coin');
      this.vibrate('tap');
      if (this.found === 8) {
        this.win();
      }
    } else {
      this.lock = true;
      this.later(() => {
        this.cards[a].classList.remove('open');
        this.cards[b].classList.remove('open');
        this.lock = false;
      }, 750);
    }
  }

  win() {
    this.goal('memory', 1);
    const record = this.store.memory === 0 || this.moves < this.store.memory;
    if (record) {
      this.store.memory = this.moves;
      this.save();
    }
    this.sound('win');
    this.vibrate('reward');
    this.updateStat();
    this.later(() => this.overlay(record ? I18N.t('new_record') : I18N.t('mg_memory_win'), I18N.t('mg_memory_moves', { n: this.moves }), I18N.t('play_again'), () => this.reset()), 500);
  }
}

/* ---------------------------------------------------------
   MiniGames — экран «Мини-игры» и запуск выбранной игры
   --------------------------------------------------------- */
/* ---------------------------------------------------------
   Одна линия: проведи одну линию через все клетки, начиная
   с отмеченной, не проходя дважды. Каждый шаг — нота мелодии.
   Уровни генерируются: сначала строится путь (он и есть ответ),
   клетки фигуры — клетки этого пути, поэтому решение всегда есть.
   --------------------------------------------------------- */
class MiniOneLine extends MiniGameBase {
  start() {
    this.level = Math.max(1, this.store.oneline || 1);
    this.root.appendChild(this.el('p', 'mg-help', I18N.t('mg_oneline_hint')));
    this.canvas = this.el('canvas', 'mg-line-canvas');
    this.root.appendChild(this.canvas);
    const bar = this.el('div', 'mg-actions');
    this.hintBtn = this.el('button', 'menu-btn mg-small-btn');
    this.hintBtn.type = 'button';
    this.hintBtn.addEventListener('click', () => this.hint());
    const restart = this.el('button', 'menu-btn mg-small-btn', I18N.t('mg_restart'));
    restart.type = 'button';
    restart.addEventListener('click', () => {
      this.sound('ui');
      this.path = [this.solution[0]];
      this.draw();
    });
    bar.appendChild(restart);
    bar.appendChild(this.hintBtn);
    this.root.appendChild(bar);
    this.canvas.addEventListener('pointerdown', (e) => this.onDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.onMove(e));
    this.canvas.addEventListener('pointerup', () => {
      this.dragging = false;
    });
    this.canvas.addEventListener('pointercancel', () => {
      this.dragging = false;
    });
    this.newLevel();
  }

  /* Размер поля и длина пути растут с уровнем */
  newLevel() {
    this.solved = false;
    this.closeOverlay();
    const n = this.level;
    /* Уровень 1 — уже 3×3 (раньше выходило 2×3, непонятно) */
    this.w = Math.min(7, 3 + Math.floor((n + 1) / 4));
    this.h = Math.min(8, 3 + Math.floor((n + 2) / 4));
    const total = this.w * this.h;
    const want = Math.max(7, Math.min(total, Math.round(total * (0.7 + Math.min(0.25, n * 0.02)))));
    let best = null;
    for (let attempt = 0; attempt < 60 && (!best || best.length < want); attempt++) {
      const p = this.walk(want);
      if (!best || p.length > best.length) {
        best = p;
      }
    }
    this.solution = best;
    this.cells = {};
    for (let i = 0; i < best.length; i++) {
      this.cells[best[i]] = true;
    }
    this.path = [best[0]];
    this.hints = 3;
    this.dragging = false;
    this.layout();
    this.draw();
    this.updateStat();
  }

  /* Случайный путь без самопересечений (эвристика Варнсдорфа:
     сначала идём туда, откуда меньше выходов — путь получается длинным) */
  walk(want) {
    const w = this.w;
    const h = this.h;
    const used = {};
    let cur = Math.floor(Math.random() * w * h);
    const path = [cur];
    used[cur] = true;
    const nb = (i) => {
      const x = i % w;
      const y = Math.floor(i / w);
      const out = [];
      if (x > 0) out.push(i - 1);
      if (x < w - 1) out.push(i + 1);
      if (y > 0) out.push(i - w);
      if (y < h - 1) out.push(i + w);
      return out.filter((j) => !used[j]);
    };
    while (path.length < want) {
      const options = nb(cur);
      if (!options.length) {
        break;
      }
      options.sort((a, b) => nb(a).length - nb(b).length + (Math.random() - 0.5) * 0.9);
      cur = options[0];
      used[cur] = true;
      path.push(cur);
    }
    return path;
  }

  layout() {
    const maxW = Math.min(this.root.clientWidth - 24, 440);
    const maxH = Math.max(220, this.root.clientHeight - 150);
    this.cell = Math.floor(Math.min(maxW / this.w, maxH / this.h));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.w * this.cell * dpr;
    this.canvas.height = this.h * this.cell * dpr;
    this.canvas.style.width = this.w * this.cell + 'px';
    this.canvas.style.height = this.h * this.cell + 'px';
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  updateStat() {
    this.setStat(I18N.t('mg_level_n', { n: this.level }) + ' · ' + this.path.length + ' / ' + this.solution.length);
    this.hintBtn.textContent = I18N.t('mg_hint') + ' (' + this.hints + ')';
    this.hintBtn.disabled = this.hints <= 0;
  }

  cellAt(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / this.cell);
    const y = Math.floor((e.clientY - rect.top) / this.cell);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) {
      return -1;
    }
    return y * this.w + x;
  }

  adjacent(a, b) {
    const ax = a % this.w;
    const bx = b % this.w;
    return (Math.abs(a - b) === 1 && Math.floor(a / this.w) === Math.floor(b / this.w)) || (Math.abs(a - b) === this.w && ax === bx);
  }

  onDown(e) {
    const i = this.cellAt(e);
    if (i < 0 || !this.cells[i] || this.solved) {
      return;
    }
    e.preventDefault();
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* не страшно */
    }
    /* Начать можно с конца линии или с любой её клетки (линия обрежется) */
    const at = this.path.indexOf(i);
    if (at >= 0) {
      this.path = this.path.slice(0, at + 1);
      this.dragging = true;
      this.draw();
      this.updateStat();
    }
  }

  onMove(e) {
    if (!this.dragging) {
      return;
    }
    const i = this.cellAt(e);
    if (i < 0 || !this.cells[i]) {
      return;
    }
    const end = this.path[this.path.length - 1];
    if (i === end) {
      return;
    }
    /* Шаг назад — стираем последнюю клетку */
    if (this.path.length > 1 && i === this.path[this.path.length - 2]) {
      this.path.pop();
      this.draw();
      this.updateStat();
      return;
    }
    if (this.path.indexOf(i) === -1 && this.adjacent(end, i)) {
      this.path.push(i);
      this.sound('note', this.path.length - 1);
      this.draw();
      this.updateStat();
      if (this.path.length === this.solution.length) {
        this.win();
      }
    }
  }

  hint() {
    if (this.hints <= 0 || this.solved) {
      return;
    }
    let k = 0;
    while (k < this.path.length && this.path[k] === this.solution[k]) {
      k++;
    }
    this.path = this.solution.slice(0, Math.min(this.solution.length, Math.max(1, k) + 2));
    this.hints -= 1;
    this.sound('ui');
    this.draw();
    this.updateStat();
    if (this.path.length === this.solution.length) {
      this.win();
    }
  }

  win() {
    /* один уровень за одну победу, даже если нажать ещё раз до окна */
    if (this.solved) {
      return;
    }
    this.solved = true;
    this.dragging = false;
    this.level += 1;
    this.store.oneline = Math.max(this.store.oneline || 1, this.level);
    this.save();
    this.goal('oneline', 1, true);
    this.sound('win');
    this.vibrate('reward');
    this.later(() => this.overlay(I18N.t('mg_level_done'), '', I18N.t('mg_next_level'), () => this.newLevel()), 350);
  }

  draw() {
    const ctx = this.ctx;
    const c = this.cell;
    ctx.clearRect(0, 0, this.w * c, this.h * c);
    const on = {};
    for (let i = 0; i < this.path.length; i++) {
      on[this.path[i]] = true;
    }
    for (let i = 0; i < this.w * this.h; i++) {
      if (!this.cells[i]) {
        continue;
      }
      const x = (i % this.w) * c;
      const y = Math.floor(i / this.w) * c;
      /* Ярче (тест №7): пустая клетка — синяя сталь с голубым контуром,
         пройденная — тёплая оранжевая */
      ctx.fillStyle = on[i] ? '#f2a93a' : '#3f5796';
      SpriteCache.roundRect(ctx, x + 4, y + 4, c - 8, c - 8, c * 0.18);
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, c * 0.025);
      ctx.strokeStyle = on[i] ? '#0b1024' : 'rgba(110, 200, 255, 0.45)';
      ctx.stroke();
    }
    /* Линия пути */
    ctx.strokeStyle = '#fff1c9';
    ctx.lineWidth = c * 0.26;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < this.path.length; i++) {
      const p = this.path[i];
      const x = (p % this.w + 0.5) * c;
      const y = (Math.floor(p / this.w) + 0.5) * c;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    const s = this.solution[0];
    ctx.fillStyle = '#fff1c9';
    ctx.beginPath();
    ctx.arc((s % this.w + 0.5) * c, (Math.floor(s / this.w) + 0.5) * c, c * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---------------------------------------------------------
   Судоку 6×6: в каждой строке, столбце и прямоугольнике 2×3
   цифры 1–6 без повторов. Выбери цифру снизу и нажми клетку.
   Ошибка (цифра уже есть рядом) — минус сердечко, их три.
   --------------------------------------------------------- */
class MiniSudoku extends MiniGameBase {
  start() {
    this.level = Math.max(1, this.store.sudoku || 1);
    this.hearts = this.el('div', 'mg-hearts');
    this.root.appendChild(this.hearts);
    this.grid = this.el('div', 'mg-sudoku');
    this.root.appendChild(this.el('p', 'mg-help', I18N.t('sudoku_help')));
    this.root.appendChild(this.grid);
    this.pad = this.el('div', 'mg-pad');
    this.root.appendChild(this.pad);
    this.newGame();
  }

  stop() {
    clearInterval(this.clock);
    super.stop();
  }

  static solved() {
    const base = [];
    for (let r = 0; r < 6; r++) {
      const row = [];
      for (let c = 0; c < 6; c++) {
        row.push(((r % 2) * 3 + Math.floor(r / 2) + c) % 6);
      }
      base.push(row);
    }
    const shuffle = (a) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i];
        a[i] = a[j];
        a[j] = t;
      }
      return a;
    };
    const digits = shuffle([1, 2, 3, 4, 5, 6]);
    const bands = shuffle([0, 1, 2]);
    const rows = [];
    bands.forEach((b) => shuffle([0, 1]).forEach((k) => rows.push(b * 2 + k)));
    const stacks = shuffle([0, 1]);
    const cols = [];
    stacks.forEach((s) => shuffle([0, 1, 2]).forEach((k) => cols.push(s * 3 + k)));
    return rows.map((r) => cols.map((c) => digits[base[r][c]]));
  }

  newGame() {
    this.closeOverlay();
    clearInterval(this.clock);
    const sol = MiniSudoku.solved();
    const holes = Math.min(24, 12 + this.level);
    const idx = [];
    for (let i = 0; i < 36; i++) {
      idx.push(i);
    }
    idx.sort(() => Math.random() - 0.5);
    this.values = [];
    this.fixed = [];
    for (let i = 0; i < 36; i++) {
      this.values.push(sol[Math.floor(i / 6)][i % 6]);
      this.fixed.push(true);
    }
    for (let k = 0; k < holes; k++) {
      this.values[idx[k]] = 0;
      this.fixed[idx[k]] = false;
    }
    this.lives = 3;
    this.selected = 1;
    this.time = 0;
    this.clock = setInterval(() => {
      this.time += 1;
      this.updateStat();
    }, 1000);
    this.render();
  }

  conflict(i, v) {
    const r = Math.floor(i / 6);
    const c = i % 6;
    for (let k = 0; k < 36; k++) {
      if (k === i || this.values[k] !== v) {
        continue;
      }
      const kr = Math.floor(k / 6);
      const kc = k % 6;
      if (kr === r || kc === c || (Math.floor(kr / 2) === Math.floor(r / 2) && Math.floor(kc / 3) === Math.floor(c / 3))) {
        return true;
      }
    }
    return false;
  }

  tap(i) {
    /* после проигрыша или победы поле не принимает нажатия до окна */
    if (this.fixed[i] || this.lives <= 0 || this.values.every((v) => v > 0)) {
      return;
    }
    if (this.values[i] === this.selected) {
      this.values[i] = 0;
      this.sound('return');
      this.render();
      return;
    }
    if (this.conflict(i, this.selected)) {
      this.lives -= 1;
      this.sound('bomb_fail');
      this.vibrate('tap');
      this.render(i);
      if (this.lives <= 0) {
        clearInterval(this.clock);
        this.later(() => this.overlay(I18N.t('game_over'), I18N.t('mg_sudoku_lost'), I18N.t('play_again'), () => this.newGame()), 400);
      }
      return;
    }
    this.values[i] = this.selected;
    this.sound('place');
    if (this.values.every((v) => v > 0)) {
      clearInterval(this.clock);
      this.level += 1;
      this.store.sudoku = Math.max(this.store.sudoku || 1, this.level);
      if (!this.store.sudokuBest || this.time < this.store.sudokuBest) {
        this.store.sudokuBest = this.time;
      }
      this.save();
      this.goal('sudoku', 1, true);
      this.sound('win');
      this.vibrate('reward');
      this.render();
      this.later(() => this.overlay(I18N.t('mg_level_done'), I18N.t('mg_time', { t: DateUtil.formatMS(this.time) }), I18N.t('mg_next_level'), () => this.newGame()), 400);
      return;
    }
    this.render();
  }

  updateStat() {
    this.setStat(I18N.t('mg_level_n', { n: this.level }) + ' · ' + DateUtil.formatMS(this.time));
  }

  render(wrong) {
    UIController.clear(this.hearts);
    for (let k = 0; k < 3; k++) {
      this.hearts.appendChild(this.el('span', 'mg-heart' + (k < this.lives ? '' : ' lost'), '♥\uFE0E'));
    }
    UIController.clear(this.grid);
    for (let i = 0; i < 36; i++) {
      const b = this.el('button', 'mg-sq');
      b.type = 'button';
      const r = Math.floor(i / 6);
      const c = i % 6;
      b.classList.toggle('fixed', this.fixed[i]);
      b.classList.toggle('same', this.values[i] === this.selected && this.values[i] > 0);
      b.classList.toggle('edge-r', c === 2);
      b.classList.toggle('edge-b', r === 1 || r === 3);
      b.classList.toggle('wrong', i === wrong);
      b.textContent = this.values[i] ? String(this.values[i]) : '';
      b.addEventListener('click', () => this.tap(i));
      this.grid.appendChild(b);
    }
    UIController.clear(this.pad);
    for (let d = 1; d <= 6; d++) {
      const left = 6 - this.values.filter((v) => v === d).length;
      const b = this.el('button', 'mg-pad-btn' + (d === this.selected ? ' active' : ''));
      b.type = 'button';
      b.appendChild(this.el('b', '', String(d)));
      b.appendChild(this.el('small', '', I18N.t('mg_left', { n: left })));
      b.disabled = left === 0;
      b.addEventListener('click', () => {
        this.selected = d;
        this.sound('ui');
        this.render();
      });
      this.pad.appendChild(b);
    }
    this.updateStat();
  }
}

/* ---------------------------------------------------------
   Общая основа настольных игр (шашки, шахматы): переключатель
   «Бот: легко / Бот: сложно / Вдвоём», строка статуса, доска
   8×8 из кнопок (DOM, без canvas — дёшево для слабых Android),
   счёт побед. Игрок против бота всегда играет белыми (снизу).
   --------------------------------------------------------- */
class MiniBoardGame extends MiniGameBase {
  setupBoard(key) {
    this.key = key;
    const saved = this.store[key + 'Mode'];
    this.mode = ['bot', 'hard', 'duo'].indexOf(saved) === -1 ? 'bot' : saved;
    const modes = this.el('div', 'mg-modes');
    this.modeIds = ['bot', 'hard', 'duo'];
    this.modeBtns = this.modeIds.map((id) => {
      const b = this.el('button', 'mg-mode', I18N.t('mg_ttt_' + id));
      b.type = 'button';
      b.addEventListener('click', () => {
        this.mode = id;
        this.store[key + 'Mode'] = id;
        this.save();
        this.sound('ui');
        this.newGame();
      });
      modes.appendChild(b);
      return b;
    });
    this.root.appendChild(modes);
    this.status = this.el('p', 'mg-status');
    this.status.setAttribute('aria-live', 'polite');
    this.root.appendChild(this.status);
    this.boardNode = this.el('div', 'mg-board');
    this.boardNode.setAttribute('role', 'group');
    this.boardNode.setAttribute('aria-label', I18N.t('mg_board_label'));
    this.squares = [];
    for (let i = 0; i < 64; i++) {
      const r = Math.floor(i / 8);
      const c = i % 8;
      const sq = this.el('button', 'mg-sq ' + ((r + c) % 2 ? 'dark' : 'light'));
      sq.type = 'button';
      sq.addEventListener('click', () => this.onSquare(i));
      this.boardNode.appendChild(sq);
      this.squares.push(sq);
    }
    this.root.appendChild(this.boardNode);
    const again = this.el('button', 'menu-btn primary mg-again', I18N.t('mg_board_new'));
    again.type = 'button';
    again.addEventListener('click', () => {
      this.sound('ui');
      this.newGame();
    });
    this.root.appendChild(again);
  }

  get vsBot() {
    return this.mode !== 'duo';
  }

  /* Новая партия: отменяем отложенное окно и ход бота прошлой партии */
  resetRound() {
    this.round = (this.round || 0) + 1;
    this.endFocusRow = 0;
    clearTimeout(this.endTimer);
    clearTimeout(this.botTimer);
    this.closeOverlay();
  }

  renderModes() {
    for (let i = 0; i < this.modeBtns.length; i++) {
      this.modeBtns[i].classList.toggle('active', this.modeIds[i] === this.mode);
    }
  }

  renderScore() {
    const s = this.store[this.key];
    this.setStat(this.vsBot ? I18N.t('mg_ttt_score', { w: s.w, d: s.d, l: s.l }) : '');
  }

  /* Клетка: текст фигуры и классы подсветки */
  paintSquare(i, glyph, classes, label) {
    const sq = this.squares[i];
    sq.setAttribute('aria-label', this.squareName(i) + (label ? ', ' + label : ''));
    const r = Math.floor(i / 8);
    const c = i % 8;
    sq.className = 'mg-sq ' + ((r + c) % 2 ? 'dark' : 'light') + (classes ? ' ' + classes : '');
    sq.textContent = glyph;
  }

  turnText(white) {
    if (this.vsBot) {
      return white ? I18N.t('mg_board_your_turn') : I18N.t('mg_ttt_bot_turn');
    }
    if (!white && this.key === 'checkers') {
      return I18N.t('mg_turn_red');
    }
    return I18N.t(white ? 'mg_turn_white' : 'mg_turn_black');
  }

  /* Плавный ход: фигура «едет» со старой клетки на новую (FLIP через
     Web Animations — только transform, без перерисовки доски) */
  animateMove(from, to, captured) {
    if (!this.squares[to] || UIController.reducedMotion()) {
      return;
    }
    const a = this.squares[from].getBoundingClientRect();
    const b = this.squares[to].getBoundingClientRect();
    const node = this.squares[to];
    if (node.animate) {
      node.animate([
        { transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(1.08)', zIndex: 2 },
        { transform: 'translate(0,0) scale(1.08)', zIndex: 2, offset: 0.85 },
        { transform: 'none', zIndex: 2 }
      ], { duration: 230, easing: 'cubic-bezier(.2,.8,.25,1)' });
    }
    for (let i = 0; i < (captured || []).length; i++) {
      const sq = this.squares[captured[i]];
      if (sq && sq.animate) {
        sq.animate([
          { boxShadow: 'inset 0 0 0 100px rgba(255, 90, 90, 0.7)' },
          { boxShadow: 'inset 0 0 0 100px rgba(255, 90, 90, 0)' }
        ], { duration: 380, delay: 120, easing: 'ease-out' });
      }
    }
  }

  /* Подпись клетки для TalkBack: «e4, белый конь» */
  squareName(i) {
    return 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  }

  /* winner: 'white' | 'black' | '' (ничья) */
  finish(winner, reasonText) {
    this.done = true;
    const s = this.store[this.key];
    let text = '';
    if (!winner) {
      text = I18N.t('mg_ttt_draw');
      if (this.vsBot) {
        s.d += 1;
      }
      this.sound('ui');
    } else if (this.vsBot) {
      if (winner === 'white') {
        s.w += 1;
        text = I18N.t('mg_ttt_you_win');
        this.sound('win');
        this.vibrate('reward');
        if (this.app && this.app.ui) {
          this.app.ui.confetti(this.boardNode.getBoundingClientRect());
        }
      } else {
        s.l += 1;
        text = I18N.t('mg_ttt_bot_win');
        this.sound('gameover');
      }
    } else {
      const blackKey = this.key === 'checkers' ? 'mg_red_wins' : 'mg_black_wins';
      text = I18N.t(winner === 'white' ? 'mg_white_wins' : blackKey);
      this.sound('win');
    }
    this.status.textContent = (reasonText ? reasonText + ' ' : '') + text;
    this.save();
    this.renderScore();
    /* Конец партии — заметное окно с кнопками, а не только строка статуса.
       Таймер запоминаем: «Новая партия» раньше окна отменяет его (тест №11) */
    const round = this.round;
    clearTimeout(this.endTimer);
    this.endTimer = this.later(() => {
      if (this.round !== round || !this.done) {
        return;
      }
      this.overlay(text, reasonText || '', I18N.t('mg_board_new'), () => this.newGame(), I18N.t('mg_board_look'), () => {});
      const box = this.root.querySelector('.mg-overlay');
      if (box) {
        box.classList.add('board-end');
        /* окно на той половине доски, где нет главной клетки (матовый король) */
        if (this.endFocusRow >= 4) {
          box.classList.add('top');
        }
      }
    }, 700);
  }
}

/* ---------------------------------------------------------
   Шашки (русские правила): простые ходят вперёд по диагонали,
   бьют вперёд и назад; бить обязательно, можно несколько шашек
   за ход; дамка ходит и бьёт на любое расстояние. Побитые шашки
   снимаются после хода («турецкий удар» запрещён). Кто не может
   ходить — проиграл. 40 ходов подряд без взятия — ничья.
   Клетка: 0 пусто, 1/2 белая шашка/дамка, −1/−2 чёрная.
   --------------------------------------------------------- */
class MiniCheckers extends MiniBoardGame {
  start() {
    this.setupBoard('checkers');
    this.root.insertBefore(this.el('p', 'mg-help mg-board-help', I18N.t('mg_checkers_help')), this.boardNode);
    this.newGame();
  }

  newGame() {
    this.resetRound();
    this.b = new Array(64).fill(0);
    for (let i = 0; i < 64; i++) {
      const r = Math.floor(i / 8);
      const c = i % 8;
      if ((r + c) % 2 === 1) {
        if (r < 3) {
          this.b[i] = -1;
        } else if (r > 4) {
          this.b[i] = 1;
        }
      }
    }
    this.side = 1;
    this.done = false;
    this.quiet = 0;
    this.sel = -1;
    this.partial = null;
    this.lastMove = null;
    this.renderModes();
    this.renderScore();
    this.refresh();
  }

  static seqs(b, side) {
    const res = [];
    for (let i = 0; i < 64; i++) {
      if (b[i] * side > 0) {
        MiniCheckers.capFrom(b, i, b[i], i, [], [], res);
      }
    }
    if (res.length) {
      return res;
    }
    const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (p * side <= 0) {
        continue;
      }
      const r = Math.floor(i / 8);
      const c = i % 8;
      for (let d = 0; d < 4; d++) {
        const dr = dirs[d][0];
        const dc = dirs[d][1];
        if (Math.abs(p) === 1) {
          if (dr !== -side) {
            continue;
          }
          const r2 = r + dr;
          const c2 = c + dc;
          if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r2 * 8 + c2] === 0) {
            res.push({ from: i, path: [r2 * 8 + c2], caps: [] });
          }
        } else {
          let r2 = r + dr;
          let c2 = c + dc;
          while (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r2 * 8 + c2] === 0) {
            res.push({ from: i, path: [r2 * 8 + c2], caps: [] });
            r2 += dr;
            c2 += dc;
          }
        }
      }
    }
    return res;
  }

  /* Все цепочки взятий из клетки sq; побитые остаются на доске до конца хода */
  static capFrom(b, sq, piece, from, path, caps, res) {
    const side = piece > 0 ? 1 : -1;
    const king = Math.abs(piece) === 2;
    const r = Math.floor(sq / 8);
    const c = sq % 8;
    const free = (x) => b[x] === 0 || x === from;
    const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    let found = false;
    for (let d = 0; d < 4; d++) {
      const dr = dirs[d][0];
      const dc = dirs[d][1];
      let r1 = r + dr;
      let c1 = c + dc;
      if (king) {
        while (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && free(r1 * 8 + c1)) {
          r1 += dr;
          c1 += dc;
        }
      }
      if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) {
        continue;
      }
      const mid = r1 * 8 + c1;
      if (b[mid] * side >= 0 || mid === from || caps.indexOf(mid) !== -1) {
        continue;
      }
      let r2 = r1 + dr;
      let c2 = c1 + dc;
      /* Дамка обязана встать туда, откуда бьёт дальше, если такое поле
         есть; иначе — на любое поле за побитой шашкой (русские правила) */
      const branches = [];
      while (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && free(r2 * 8 + c2)) {
        const land = r2 * 8 + c2;
        found = true;
        const promote = !king && ((side === 1 && r2 === 0) || (side === -1 && r2 === 7));
        const sub = [];
        MiniCheckers.capFrom(b, land, promote ? side * 2 : piece, from, path.concat([land]), caps.concat([mid]), sub);
        branches.push(sub);
        if (!king) {
          break;
        }
        r2 += dr;
        c2 += dc;
      }
      const goesOn = branches.filter((sub) => sub.some((m) => m.path.length > path.length + 1));
      const use = goesOn.length ? goesOn : branches;
      for (let k = 0; k < use.length; k++) {
        for (let q = 0; q < use[k].length; q++) {
          res.push(use[k][q]);
        }
      }
    }
    if (!found && path.length) {
      res.push({ from: from, path: path, caps: caps });
    }
  }

  static apply(b, m) {
    const n = b.slice();
    let p = n[m.from];
    const side = p > 0 ? 1 : -1;
    n[m.from] = 0;
    for (let k = 0; k < m.path.length; k++) {
      const r = Math.floor(m.path[k] / 8);
      if (Math.abs(p) === 1 && ((side === 1 && r === 0) || (side === -1 && r === 7))) {
        p = side * 2;
      }
    }
    for (let k = 0; k < m.caps.length; k++) {
      n[m.caps[k]] = 0;
    }
    n[m.path[m.path.length - 1]] = p;
    return n;
  }

  static evaluate(b) {
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) {
        continue;
      }
      const r = Math.floor(i / 8);
      const c = i % 8;
      const center = (c >= 2 && c <= 5) ? 0.05 : 0;
      if (p === 1) {
        v += 1 + (7 - r) * 0.04 + center;
      } else if (p === -1) {
        v -= 1 + r * 0.04 + center;
      } else {
        v += p > 0 ? 3 : -3;
      }
    }
    return v;
  }

  /* Минимакс с отсечением; side — кто ходит; оценка с точки зрения белых */
  static search(b, side, depth, alpha, beta) {
    const moves = MiniCheckers.seqs(b, side);
    if (!moves.length) {
      return side === 1 ? -100 - depth : 100 + depth;
    }
    if (depth === 0) {
      return MiniCheckers.evaluate(b);
    }
    if (side === 1) {
      let best = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        best = Math.max(best, MiniCheckers.search(MiniCheckers.apply(b, moves[i]), -1, depth - 1, alpha, beta));
        alpha = Math.max(alpha, best);
        if (alpha >= beta) {
          break;
        }
      }
      return best;
    }
    let best = Infinity;
    for (let i = 0; i < moves.length; i++) {
      best = Math.min(best, MiniCheckers.search(MiniCheckers.apply(b, moves[i]), 1, depth - 1, alpha, beta));
      beta = Math.min(beta, best);
      if (alpha >= beta) {
        break;
      }
    }
    return best;
  }

  botMove() {
    if (this.done) {
      return;
    }
    const moves = MiniCheckers.seqs(this.b, -1);
    if (!moves.length) {
      this.finish('white');
      return;
    }
    const hard = this.mode === 'hard';
    const depth = hard ? 5 : 2;
    let best = null;
    let bestV = Infinity;
    for (let i = 0; i < moves.length; i++) {
      let v = MiniCheckers.search(MiniCheckers.apply(this.b, moves[i]), 1, depth - 1, -Infinity, Infinity);
      if (!hard) {
        v += (Math.random() - 0.5) * 1.6;
      }
      if (v < bestV) {
        bestV = v;
        best = moves[i];
      }
    }
    this.commit(best);
  }

  commit(m) {
    const startAt = this.partial ? this.partial.at : m.from;
    this.b = MiniCheckers.apply(this.b, m);
    this.lastMove = m;
    this.quiet = m.caps.length ? 0 : this.quiet + 1;
    this.sound(m.caps.length ? 'clear' : 'place');
    this.vibrate('tap');
    this.side = -this.side;
    this.sel = -1;
    this.partial = null;
    this.refresh();
    this.animateMove(startAt, m.path[m.path.length - 1], m.caps);
  }

  refresh() {
    const moves = this.done ? [] : MiniCheckers.seqs(this.b, this.side);
    this.moves = moves;
    const targets = {};
    const movable = {};
    for (let i = 0; i < moves.length; i++) {
      movable[moves[i].from] = true;
    }
    let ghosts = [];
    let shownBoard = this.b;
    if (this.partial) {
      shownBoard = this.partial.board;
      ghosts = this.partial.caps;
      for (let i = 0; i < this.partial.cands.length; i++) {
        targets[this.partial.cands[i].path[this.partial.step]] = true;
      }
    } else if (this.sel !== -1) {
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].from === this.sel) {
          targets[moves[i].path[0]] = true;
        }
      }
    }
    /* Шашки, которые можно побить выбранной, отмечены красным кольцом */
    const threat = {};
    const pool = this.partial ? this.partial.cands : moves.filter((m) => m.from === this.sel);
    for (let i = 0; i < pool.length; i++) {
      for (let k = 0; k < pool[i].caps.length; k++) {
        threat[pool[i].caps[k]] = true;
      }
    }
    const last = {};
    if (this.lastMove) {
      last[this.lastMove.from] = true;
      last[this.lastMove.path[this.lastMove.path.length - 1]] = true;
    }
    const humanTurn = !this.done && (!this.vsBot || this.side === 1);
    for (let i = 0; i < 64; i++) {
      const p = shownBoard[i];
      const cls = [];
      let glyph = '';
      if (p) {
        cls.push('piece', p > 0 ? 'white' : 'black');
        if (Math.abs(p) === 2) {
          cls.push('king');
          glyph = '♛';
        }
        if (ghosts.indexOf(i) !== -1) {
          cls.push('ghost');
        }
      }
      if (targets[i]) {
        cls.push('target');
      }
      if (i === this.sel || (this.partial && i === this.partial.at)) {
        cls.push('selected');
      }
      if (humanTurn && movable[i] && !this.partial && this.sel === -1) {
        cls.push('movable');
      }
      if (last[i]) {
        cls.push('last');
      }
      if (threat[i] && ghosts.indexOf(i) === -1) {
        cls.push('threat');
      }
      let label = '';
      if (p) {
        label = I18N.t(p > 0 ? 'mg_piece_white' : 'mg_piece_red') + ' ' + I18N.t(Math.abs(p) === 2 ? 'mg_piece_king' : 'mg_piece_man');
      }
      this.paintSquare(i, glyph, cls.join(' '), label);
    }
    if (this.done) {
      return;
    }
    if (!moves.length) {
      const left = this.b.some((v) => v * this.side > 0);
      this.finish(this.side === 1 ? 'black' : 'white', I18N.t(left ? 'mg_checkers_nomoves' : 'mg_checkers_allgone'));
      return;
    }
    if (this.quiet >= 80) {
      this.finish('', I18N.t('mg_checkers_quiet'));
      return;
    }
    const mustTake = moves[0].caps.length > 0;
    this.status.textContent = this.turnText(this.side === 1) + (mustTake && humanTurn ? ' · ' + I18N.t('mg_checkers_must') : '');
    if (this.vsBot && this.side === -1) {
      clearTimeout(this.botTimer);
      this.botTimer = this.later(() => this.botMove(), 380);
    }
  }

  onSquare(i) {
    if (this.done || (this.vsBot && this.side !== 1)) {
      return;
    }
    if (this.partial) {
      const step = this.partial.step;
      const cands = this.partial.cands.filter((m) => m.path[step] === i);
      if (!cands.length) {
        return;
      }
      this.advance(cands, step);
      return;
    }
    const p = this.b[i];
    if (p * this.side > 0 && this.moves.some((m) => m.from === i)) {
      this.sel = i;
      this.sound('ui');
      this.refresh();
      return;
    }
    if (this.sel === -1) {
      if (p * this.side > 0) {
        this.status.textContent = I18N.t('mg_checkers_must');
      }
      return;
    }
    const cands = this.moves.filter((m) => m.from === this.sel && m.path[0] === i);
    if (!cands.length) {
      return;
    }
    this.advance(cands, 0);
  }

  /* Шаг цепочки взятий: если путь однозначно закончен — ход сделан */
  advance(cands, step) {
    const finished = cands.filter((m) => m.path.length === step + 1);
    if (finished.length && finished.length === cands.length) {
      this.commit(finished[0]);
      return;
    }
    const m = cands[0];
    const board = (this.partial ? this.partial.board : this.b).slice();
    const at = this.partial ? this.partial.at : m.from;
    const land = m.path[step];
    board[land] = board[at];
    board[at] = 0;
    const r = Math.floor(land / 8);
    if (Math.abs(board[land]) === 1 && ((this.side === 1 && r === 0) || (this.side === -1 && r === 7))) {
      board[land] = this.side * 2;
    }
    const caps = m.caps.slice(0, step + 1);
    this.partial = { cands: cands.filter((x) => x.path.length > step + 1), step: step + 1, board: board, at: land, caps: caps };
    this.sound('clear');
    this.refresh();
    this.animateMove(at, land, [m.caps[step]]);
  }
}

/* ---------------------------------------------------------
   Шахматы: все правила (рокировка, взятие на проходе,
   превращение пешки — в ферзя), шах, мат, пат, ничья при
   голых королях / короле с одной лёгкой фигурой и по правилу
   50 ходов. Бот: «легко» — 1 полуход со случайностью,
   «сложно» — перебор на 3 полухода с отсечением (на слабом
   телефоне ~0,1–0,3 с, считается после отрисовки хода игрока).
   Доска: 64 символа, белые — заглавные (PNBRQK), чёрные —
   строчные; клетка 0 — a8 (верх слева), белые ходят вверх.
   --------------------------------------------------------- */
class MiniChess extends MiniBoardGame {
  start() {
    this.setupBoard('chess');
    this.root.insertBefore(this.el('p', 'mg-help mg-board-help', I18N.t('mg_chess_help')), this.boardNode);
    this.newGame();
  }

  newGame() {
    this.resetRound();
    const rows = ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'];
    this.st = {
      b: rows.join('').split('').map((ch) => (ch === '.' ? '' : ch)),
      white: true,
      castle: { K: true, Q: true, k: true, q: true },
      ep: -1,
      half: 0
    };
    this.done = false;
    this.sel = -1;
    this.lastMove = null;
    this.renderModes();
    this.renderScore();
    this.refresh();
  }

  static isWhite(p) {
    return p !== '' && p === p.toUpperCase();
  }

  /* Бьёт ли сторона byWhite клетку sq */
  static attacked(b, sq, byWhite) {
    const r = Math.floor(sq / 8);
    const c = sq % 8;
    const at = (rr, cc) => (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 ? b[rr * 8 + cc] : null);
    const own = (p, t) => p && (byWhite ? p === t : p === t.toLowerCase());
    const pr = byWhite ? r + 1 : r - 1;
    if (own(at(pr, c - 1), 'P') || own(at(pr, c + 1), 'P')) {
      return true;
    }
    const kn = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    for (let i = 0; i < 8; i++) {
      if (own(at(r + kn[i][0], c + kn[i][1]), 'N')) {
        return true;
      }
    }
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if ((dr || dc) && own(at(r + dr, c + dc), 'K')) {
          return true;
        }
      }
    }
    const rays = [[1, 0, 'R'], [-1, 0, 'R'], [0, 1, 'R'], [0, -1, 'R'], [1, 1, 'B'], [1, -1, 'B'], [-1, 1, 'B'], [-1, -1, 'B']];
    for (let i = 0; i < 8; i++) {
      let rr = r + rays[i][0];
      let cc = c + rays[i][1];
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr * 8 + cc];
        if (p) {
          if (own(p, rays[i][2]) || own(p, 'Q')) {
            return true;
          }
          break;
        }
        rr += rays[i][0];
        cc += rays[i][1];
      }
    }
    return false;
  }

  static kingSq(b, white) {
    return b.indexOf(white ? 'K' : 'k');
  }

  static inCheck(st, white) {
    return MiniChess.attacked(st.b, MiniChess.kingSq(st.b, white), !white);
  }

  static pseudo(st) {
    const b = st.b;
    const white = st.white;
    const moves = [];
    const add = (from, to, extra) => {
      const m = { from: from, to: to, cap: b[to] };
      if (extra) {
        Object.assign(m, extra);
      }
      moves.push(m);
    };
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || MiniChess.isWhite(p) !== white) {
        continue;
      }
      const r = Math.floor(i / 8);
      const c = i % 8;
      const t = p.toUpperCase();
      const enemy = (x) => b[x] && MiniChess.isWhite(b[x]) !== white;
      if (t === 'P') {
        const dir = white ? -1 : 1;
        const r1 = r + dir;
        const lastRow = white ? 0 : 7;
        if (r1 >= 0 && r1 < 8) {
          if (!b[r1 * 8 + c]) {
            add(i, r1 * 8 + c, r1 === lastRow ? { promo: true } : null);
            const startRow = white ? 6 : 1;
            if (r === startRow && !b[(r + 2 * dir) * 8 + c]) {
              add(i, (r + 2 * dir) * 8 + c, { double: true });
            }
          }
          for (let dc = -1; dc <= 1; dc += 2) {
            const c1 = c + dc;
            if (c1 < 0 || c1 > 7) {
              continue;
            }
            const to = r1 * 8 + c1;
            if (enemy(to)) {
              add(i, to, r1 === lastRow ? { promo: true } : null);
            } else if (to === st.ep) {
              add(i, to, { ep: true, cap: white ? 'p' : 'P' });
            }
          }
        }
      } else if (t === 'N' || t === 'K') {
        const steps = t === 'N'
          ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
          : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (let k = 0; k < 8; k++) {
          const rr = r + steps[k][0];
          const cc = c + steps[k][1];
          if (rr < 0 || rr > 7 || cc < 0 || cc > 7) {
            continue;
          }
          const to = rr * 8 + cc;
          if (!b[to] || enemy(to)) {
            add(i, to);
          }
        }
        if (t === 'K') {
          const home = white ? 60 : 4;
          if (i === home && !MiniChess.attacked(b, home, !white)) {
            const kSide = white ? 'K' : 'k';
            const qSide = white ? 'Q' : 'q';
            if (st.castle[kSide] && !b[home + 1] && !b[home + 2] && b[home + 3] === (white ? 'R' : 'r') &&
                !MiniChess.attacked(b, home + 1, !white) && !MiniChess.attacked(b, home + 2, !white)) {
              add(i, home + 2, { castle: 'k' });
            }
            if (st.castle[qSide] && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (white ? 'R' : 'r') &&
                !MiniChess.attacked(b, home - 1, !white) && !MiniChess.attacked(b, home - 2, !white)) {
              add(i, home - 2, { castle: 'q' });
            }
          }
        }
      } else {
        const dirs = [];
        if (t !== 'B') {
          dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
        }
        if (t !== 'R') {
          dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
        }
        for (let k = 0; k < dirs.length; k++) {
          let rr = r + dirs[k][0];
          let cc = c + dirs[k][1];
          while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
            const to = rr * 8 + cc;
            if (b[to]) {
              if (enemy(to)) {
                add(i, to);
              }
              break;
            }
            add(i, to);
            rr += dirs[k][0];
            cc += dirs[k][1];
          }
        }
      }
    }
    return moves;
  }

  static make(st, m) {
    const b = st.b.slice();
    const p = b[m.from];
    const white = st.white;
    b[m.to] = m.promo ? (white ? 'Q' : 'q') : p;
    b[m.from] = '';
    if (m.ep) {
      b[m.to + (white ? 8 : -8)] = '';
    }
    if (m.castle === 'k') {
      b[m.from + 1] = b[m.from + 3];
      b[m.from + 3] = '';
    } else if (m.castle === 'q') {
      b[m.from - 1] = b[m.from - 4];
      b[m.from - 4] = '';
    }
    const castle = Object.assign({}, st.castle);
    if (p === 'K') {
      castle.K = false;
      castle.Q = false;
    } else if (p === 'k') {
      castle.k = false;
      castle.q = false;
    }
    if (m.from === 63 || m.to === 63) castle.K = false;
    if (m.from === 56 || m.to === 56) castle.Q = false;
    if (m.from === 7 || m.to === 7) castle.k = false;
    if (m.from === 0 || m.to === 0) castle.q = false;
    return {
      b: b,
      white: !white,
      castle: castle,
      ep: m.double ? (m.from + m.to) / 2 : -1,
      half: (p.toUpperCase() === 'P' || m.cap) ? 0 : st.half + 1
    };
  }

  static legal(st) {
    const res = [];
    const moves = MiniChess.pseudo(st);
    for (let i = 0; i < moves.length; i++) {
      const next = MiniChess.make(st, moves[i]);
      if (!MiniChess.attacked(next.b, MiniChess.kingSq(next.b, st.white), !st.white)) {
        res.push(moves[i]);
      }
    }
    return res;
  }

  static insufficient(b) {
    const left = b.filter((p) => p && p.toUpperCase() !== 'K');
    return left.length === 0 || (left.length === 1 && 'NBnb'.indexOf(left[0]) !== -1);
  }

  /* Оценка с точки зрения белых: материал + центр + продвижение пешек */
  static evaluate(b) {
    const val = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) {
        continue;
      }
      const t = p.toUpperCase();
      const w = p === t;
      const r = Math.floor(i / 8);
      const c = i % 8;
      let s = val[t];
      const center = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - c));
      if (t === 'N' || t === 'B') {
        s += center * 8;
      } else if (t === 'P') {
        s += (w ? 6 - r : r - 1) * 6 + (c >= 2 && c <= 5 ? center * 4 : 0);
      } else if (t === 'Q') {
        s += center * 2;
      }
      v += w ? s : -s;
    }
    return v;
  }

  /* Порядок ходов для отсечения: сначала взятия ценных фигур дешёвыми */
  static order(moves, b) {
    const val = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      m.score = m.cap ? val[m.cap.toUpperCase()] * 10 - val[b[m.from].toUpperCase()] : (m.promo ? 50 : -100);
    }
    moves.sort((x, y) => y.score - x.score);
    return moves;
  }

  /* Альфа-бета: легальность проверяем «лениво» — ход делается один раз,
     и если свой король под ударом, ход пропускается (в 2–3 раза быстрее,
     чем строить список легальных ходов в каждом узле) */
  static search(st, depth, alpha, beta) {
    if (depth === 0) {
      return MiniChess.evaluate(st.b);
    }
    const moves = MiniChess.order(MiniChess.pseudo(st), st.b);
    const white = st.white;
    let best = white ? -Infinity : Infinity;
    let any = false;
    for (let i = 0; i < moves.length; i++) {
      const next = MiniChess.make(st, moves[i]);
      if (MiniChess.attacked(next.b, MiniChess.kingSq(next.b, white), !white)) {
        continue;
      }
      any = true;
      const v = MiniChess.search(next, depth - 1, alpha, beta);
      if (white) {
        if (v > best) best = v;
        if (best > alpha) alpha = best;
      } else {
        if (v < best) best = v;
        if (best < beta) beta = best;
      }
      if (alpha >= beta) {
        break;
      }
    }
    if (!any) {
      if (MiniChess.inCheck(st, white)) {
        return white ? -100000 - depth : 100000 + depth;
      }
      return 0;
    }
    return best;
  }

  botMove() {
    if (this.done) {
      return;
    }
    const moves = MiniChess.order(MiniChess.legal(this.st), this.st.b);
    if (!moves.length) {
      return;
    }
    const hard = this.mode === 'hard';
    const depth = hard ? 3 : 1;
    let best = moves[0];
    let bestV = Infinity;
    for (let i = 0; i < moves.length; i++) {
      const noise = hard ? 0 : (Math.random() - 0.5) * 160;
      /* окно отсечения от лучшего найденного хода (бот играет чёрными) */
      const v = MiniChess.search(MiniChess.make(this.st, moves[i]), depth - 1, -Infinity, hard ? bestV : Infinity) + noise;
      if (v < bestV) {
        bestV = v;
        best = moves[i];
      }
    }
    this.commit(best);
  }

  commit(m) {
    this.st = MiniChess.make(this.st, m);
    this.lastMove = m;
    this.sel = -1;
    this.sound(m.cap ? 'clear' : 'place');
    this.vibrate('tap');
    this.refresh();
    this.animateMove(m.from, m.to, m.ep ? [m.to + (this.st.white ? -8 : 8)] : []);
    if (m.castle) {
      const rookTo = m.castle === 'k' ? m.from + 1 : m.from - 1;
      const rookFrom = m.castle === 'k' ? m.from + 3 : m.from - 4;
      this.animateMove(rookFrom, rookTo, []);
    }
  }

  static glyph(p) {
    const map = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
    return p ? map[p.toUpperCase()] + '\uFE0E' : '';
  }

  refresh() {
    const st = this.st;
    const moves = this.done ? [] : MiniChess.legal(st);
    this.moves = moves;
    const targets = {};
    if (this.sel !== -1) {
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].from === this.sel) {
          targets[moves[i].to] = moves[i].cap ? 'capture' : 'target';
        }
      }
    }
    const check = MiniChess.inCheck(st, st.white);
    const kSq = MiniChess.kingSq(st.b, st.white);
    for (let i = 0; i < 64; i++) {
      const p = st.b[i];
      const cls = [];
      if (p) {
        cls.push('piece', 'chess', MiniChess.isWhite(p) ? 'white' : 'black');
      }
      if (targets[i]) {
        cls.push(targets[i]);
      }
      if (i === this.sel) {
        cls.push('selected');
      }
      if (this.lastMove && (i === this.lastMove.from || i === this.lastMove.to)) {
        cls.push('last');
      }
      if (check && i === kSq) {
        cls.push('check');
      }
      const names = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
      const fem = p && 'RP'.indexOf(p.toUpperCase()) !== -1;
      const adj = p ? (MiniChess.isWhite(p) ? 'mg_piece_white' : 'mg_piece_black') + (fem ? '' : '_m') : '';
      const label = p ? I18N.t(adj) + ' ' + I18N.t('mg_chess_' + names[p.toUpperCase()]) : '';
      this.paintSquare(i, MiniChess.glyph(p), cls.join(' '), label);
    }
    if (this.done) {
      return;
    }
    if (!moves.length) {
      this.endFocusRow = Math.floor(kSq / 8);
      if (check) {
        this.finish(st.white ? 'black' : 'white', I18N.t('mg_chess_mate'));
      } else {
        this.finish('', I18N.t('mg_chess_stalemate'));
      }
      return;
    }
    if (MiniChess.insufficient(st.b)) {
      this.finish('', I18N.t('mg_chess_insufficient'));
      return;
    }
    if (st.half >= 100) {
      this.finish('', I18N.t('mg_chess_fifty'));
      return;
    }
    this.status.textContent = (check ? I18N.t('mg_chess_check') + ' ' : '') + this.turnText(st.white);
    if (this.vsBot && !st.white) {
      /* сначала показываем ход игрока, потом бот думает */
      clearTimeout(this.botTimer);
      this.botTimer = this.later(() => this.botMove(), 320);
    }
  }

  onSquare(i) {
    if (this.done || (this.vsBot && !this.st.white)) {
      return;
    }
    const p = this.st.b[i];
    if (p && MiniChess.isWhite(p) === this.st.white) {
      this.sel = this.sel === i ? -1 : i;
      this.sound('ui');
      this.refresh();
      return;
    }
    if (this.sel === -1) {
      return;
    }
    const m = this.moves.find((x) => x.from === this.sel && x.to === i);
    if (!m) {
      this.sel = -1;
      this.refresh();
      return;
    }
    this.commit(m);
  }
}

/* ---------------------------------------------------------
   Найди одинаковые: выбери 2 (а с 4-го уровня — 3) одинаковые
   плитки — они исчезают. Ошибся — выбор сбрасывается.
   Очистил поле — следующий уровень, плиток больше.
   --------------------------------------------------------- */
class MiniMatch extends MiniGameBase {
  start() {
    this.level = Math.max(1, this.store.match || 1);
    this.root.appendChild(this.el('p', 'mg-help', I18N.t('match_help')));
    this.grid = this.el('div', 'mg-match');
    this.root.appendChild(this.grid);
    this.newLevel();
  }

  stop() {
    clearInterval(this.clock);
    super.stop();
  }

  newLevel() {
    this.closeOverlay();
    clearInterval(this.clock);
    const n = this.level;
    this.group = n >= 7 ? 4 : (n >= 4 ? 3 : 2);
    const faces = MiniMemory.faces();
    const kinds = Math.min(faces.length, 3 + Math.floor(n / 2));
    const rounds = this.group === 2 ? 2 : 1;
    let tiles = [];
    for (let k = 0; k < kinds; k++) {
      for (let r = 0; r < this.group * rounds; r++) {
        tiles.push(faces[k]);
      }
    }
    tiles = tiles.slice(0, Math.floor(30 / this.group) * this.group);
    tiles.sort(() => Math.random() - 0.5);
    this.tiles = tiles;
    this.gone = tiles.map(() => false);
    this.pick = [];
    this.score = 0;
    this.time = 0;
    this.clock = setInterval(() => {
      this.time += 1;
      this.updateStat();
    }, 1000);
    UIController.clear(this.grid);
    this.grid.style.gridTemplateColumns = 'repeat(' + (tiles.length > 20 ? 6 : (tiles.length > 12 ? 5 : 4)) + ', 1fr)';
    this.btns = tiles.map((face, i) => {
      const b = this.el('button', 'mg-tile');
      b.type = 'button';
      const img = this.el('img');
      img.src = 'assets/img/' + face + '.webp';
      img.alt = '';
      b.appendChild(img);
      b.addEventListener('click', () => this.tap(i));
      this.grid.appendChild(b);
      return b;
    });
    this.updateStat();
  }

  updateStat() {
    this.setStat(I18N.t('mg_level_n', { n: this.level }) + ' · ' + I18N.t('mg_match_group', { n: this.group }) + ' · ' + DateUtil.formatMS(this.time));
  }

  tap(i) {
    if (this.gone[i] || this.pick.indexOf(i) !== -1 || this.lock) {
      return;
    }
    if (this.pick.length && this.tiles[this.pick[0]] !== this.tiles[i]) {
      /* Не та плитка — выбор сбрасывается */
      this.sound('bomb_fail');
      this.btns[i].classList.add('bad');
      const was = this.pick.concat([i]);
      this.lock = true;
      this.later(() => {
        was.forEach((k) => this.btns[k].classList.remove('picked', 'bad'));
        this.lock = false;
      }, 300);
      this.pick = [];
      return;
    }
    this.pick.push(i);
    this.btns[i].classList.add('picked');
    this.sound('note', this.pick.length + 1);
    if (this.pick.length === this.group) {
      const done = this.pick;
      this.pick = [];
      this.sound('clear', 1, 1);
      done.forEach((k) => {
        this.gone[k] = true;
        this.btns[k].classList.add('gone');
      });
      if (this.gone.every((g) => g)) {
        clearInterval(this.clock);
        this.level += 1;
        this.store.match = Math.max(this.store.match || 1, this.level);
        this.save();
        this.goal('match', 1, true);
        this.sound('win');
        this.vibrate('reward');
        this.later(() => this.overlay(I18N.t('mg_level_done'), I18N.t('mg_time', { t: DateUtil.formatMS(this.time) }), I18N.t('mg_next_level'), () => this.newLevel()), 450);
      }
    }
  }
}

class MiniGames {
  constructor(app) {
    this.app = app;
    this.root = document.getElementById('mini-root');
    this.title = document.getElementById('mini-title');
    this.stat = document.getElementById('mini-stat');
    this.current = null;
    this.currentId = '';
    /* решаем один раз при запуске: новичок или уже играл */
    this.lockedUntil('chess');
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.current) {
        this.current.pause();
      }
    });
  }

  static get LIST() {
    return [
      { id: 'cross', cls: MiniCross },
      { id: 'fish', cls: MiniFish },
      { id: 'diff', cls: MiniDiff },
      { id: 'clean', cls: MiniClean },
      { id: 'hens', cls: MiniHens },
      { id: 'maze', cls: MiniMaze },
      { id: 'park', cls: MiniPark },
      { id: 'vase', cls: MiniVase },
      { id: 'react', cls: MiniReact },
      { id: 'snake', cls: MiniSnake },
      { id: 'pixel', cls: MiniPixel },
      { id: 'ttt', cls: MiniTicTacToe },
      { id: 'g2048', cls: Mini2048 },
      { id: 'memory', cls: MiniMemory },
      { id: 'oneline', cls: MiniOneLine },
      { id: 'sudoku', cls: MiniSudoku },
      { id: 'match', cls: MiniMatch },
      { id: 'onemove', cls: MiniOneMove },
      { id: 'duel', cls: MiniDuel },
      { id: 'bricks', cls: MiniBricks },
      { id: 'mines', cls: MiniMines },
      { id: 'fifteen', cls: MiniFifteen },
      { id: 'flood', cls: MiniFlood },
      { id: 'checkers', cls: MiniCheckers },
      { id: 'chess', cls: MiniChess }
    ];
  }

  store() {
    return this.app.profile.section('minigames');
  }

  /* ---------- 4.5: мини-игры открываются постепенно ----------
     Первые пять (они же бывают целью дня) — сразу, дальше по две за
     уровень. gate: 1 — всё открыто (играл до 4.5), 2 — по уровням */
  static get UNLOCK() {
    return { oneline: 2, sudoku: 2, match: 3, duel: 3, bricks: 4, mines: 4, fifteen: 5, flood: 5, checkers: 6, chess: 6 };
  }

  /* 0 — открыта, иначе уровень, на котором откроется */
  lockedUntil(id) {
    const s = this.store();
    const p = this.app.profile.section('player');
    if (s.gate !== 1 && s.gate !== 2) {
      s.gate = this.app.profile.playedBefore() ? 1 : 2;
      this.app.profile.save();
    }
    const need = MiniGames.UNLOCK[id] || 0;
    return s.gate === 1 || p.prestige > 0 || p.level >= need ? 0 : need;
  }

  openedAt(level) {
    if (this.store().gate !== 2 || this.app.profile.section('player').prestige > 0) {
      return [];
    }
    return Object.keys(MiniGames.UNLOCK).filter((id) => MiniGames.UNLOCK[id] === level);
  }

  /* ---------- Цель дня в мини-играх ----------
     Одна цель на день (по местной дате, одинаковая весь день),
     награда 10 монет — забирает сам игрок кнопкой «Забрать» */
  static get GOALS() {
    return [
      { id: 'snake', target: 10 },
      { id: 'g2048', target: 600 },
      { id: 'memory', target: 1 },
      { id: 'ttt', target: 2 },
      { id: 'pixel', target: 40 }
    ];
  }

  dailyGoal() {
    const date = DateUtil.localKey();
    const d = this.store().daily;
    /* Часы назад — цель не сбрасывается (тест логики №2) */
    const back = typeof d.date === 'string' && d.date > date;
    if (d.date !== date && !back) {
      d.date = date;
      d.progress = 0;
      d.claimed = false;
      this.app.profile.save();
    }
    const rng = new SeededRandom('mini-goal-' + (back ? d.date : date));
    const goal = rng.pick(MiniGames.GOALS);
    return { id: goal.id, target: goal.target, progress: Math.min(goal.target, d.progress), claimed: d.claimed, done: d.progress >= goal.target };
  }

  reportGoal(id, value, add) {
    const goal = this.dailyGoal();
    if (goal.id !== id || goal.done) {
      return;
    }
    const d = this.store().daily;
    d.progress = add ? d.progress + value : Math.max(d.progress, value);
    this.app.profile.save();
    if (d.progress >= goal.target) {
      this.app.audio.play('reward');
      this.app.ui.toast('🎯', I18N.t('mg_goal_done'), I18N.t('mg_goal_claim_hint', { n: CONFIG.MINI_GOAL_REWARD }), 0);
      this.updateDot();
    }
  }

  claimGoal() {
    const goal = this.dailyGoal();
    if (!goal.done || goal.claimed) {
      return false;
    }
    this.store().daily.claimed = true;
    this.app.profile.addCoins(CONFIG.MINI_GOAL_REWARD, 'minigame');
    this.app.profile.saveNow();
    this.updateDot();
    return true;
  }

  updateDot() {
    const goal = this.dailyGoal();
    const dot = document.getElementById('games-dot');
    if (dot) {
      const cross = this.store().cross;
      dot.hidden = !(goal.done && !goal.claimed) && !(cross && cross.bag > 0);
    }
  }

  renderGoal() {
    const goal = this.dailyGoal();
    const box = document.getElementById('mini-goal');
    UIController.clear(box);
    /* 5.5: нажатие на цель открывает эту мини-игру */
    if (goal.done) {
      box.removeAttribute('data-way-mini');
      box.removeAttribute('role');
      box.removeAttribute('tabindex');
    } else {
      box.setAttribute('data-way-mini', goal.id);
      box.setAttribute('role', 'button');
      box.tabIndex = 0;
    }
    box.classList.toggle('done', goal.done);
    box.classList.toggle('claimed', goal.claimed);
    const head = UIController.make('div', 'mg-goal-head');
    const icon = document.createElement('img');
    icon.className = 'mg-goal-icon';
    icon.src = 'assets/img/crown.webp';
    icon.alt = '';
    head.appendChild(icon);
    const texts = UIController.make('div', 'mg-goal-texts');
    texts.appendChild(UIController.make('span', 'mg-goal-label', I18N.t('mg_goal_title')));
    texts.appendChild(UIController.make('b', 'mg-goal-text', I18N.t('mg_goal_' + goal.id, { n: goal.target })));
    head.appendChild(texts);
    box.appendChild(head);
    const bar = UIController.make('span', 'mg-goal-bar');
    const fill = UIController.make('i');
    fill.style.transform = 'scaleX(' + (goal.progress / goal.target).toFixed(3) + ')';
    bar.appendChild(fill);
    box.appendChild(bar);
    const foot = UIController.make('div', 'mg-goal-foot');
    foot.appendChild(UIController.make('span', 'mg-goal-count', goal.progress + ' / ' + goal.target));
    if (goal.claimed) {
      foot.appendChild(UIController.make('span', 'mg-goal-ok', I18N.t('mg_goal_claimed')));
    } else if (goal.done) {
      const button = UIController.make('button', 'mg-goal-claim', I18N.t('claim') + ' +' + CONFIG.MINI_GOAL_REWARD);
      button.type = 'button';
      button.setAttribute('data-action', 'mini-goal-claim');
      foot.appendChild(button);
    } else {
      const reward = UIController.make('span', 'mg-goal-reward', '+' + CONFIG.MINI_GOAL_REWARD + ' ');
      reward.appendChild(UIController.make('span', 'coin-icon mini'));
      foot.appendChild(reward);
    }
    box.appendChild(foot);
    this.updateDot();
  }

  renderList() {
    const s = this.store();
    this.renderGoal();
    const grid = document.getElementById('mini-list');
    UIController.clear(grid);
    const skin = this.app.profile.getSelectedSkin();
    const theme = this.app.profile.getSetting('theme');
    const list = MiniGames.LIST;
    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      const card = UIController.make('button', 'mg-game');
      card.type = 'button';
      card.setAttribute('data-mini', g.id);
      const art = UIController.make('canvas', 'mg-game-art');
      MiniGames.drawIcon(art, g.id, skin, theme);
      card.appendChild(art);
      card.appendChild(UIController.make('span', 'mg-game-name', I18N.t('mg_' + g.id)));
      card.appendChild(UIController.make('span', 'mg-game-desc', I18N.t('mg_' + g.id + '_desc')));
      const need = this.lockedUntil(g.id);
      card.classList.toggle('locked', need > 0);
      card.appendChild(UIController.make('span', 'mg-game-best', need ? I18N.t('mg_locked', { n: need }) : MiniGames.bestText(g.id, s)));
      grid.appendChild(card);
    }
  }

  static bestText(id, s) {
    /* новые мини-игры: уровень со звёздами или рекорд */
    const f = Profile.isPlainObject(s.fresh) && s.fresh[id];
    if (f) {
      if (id === 'react' && f.best) {
        return I18N.t('react_best', { n: f.best });
      }
      return f.level > 1 ? I18N.t('st_level', { n: f.level }) + ' · ' + I18N.t('st_stars', { n: MiniStage.total(f.stars) }) : f.best ? I18N.t('hub_record', { n: f.best }) : I18N.t('mg_new');
    }
    switch (id) {
      case 'cross': return s.cross && s.cross.best ? I18N.t('hub_record', { n: s.cross.best }) : I18N.t('mg_new');
      case 'snake': return s.snake ? I18N.t('hub_record', { n: s.snake }) : I18N.t('mg_new');
      case 'pixel': return I18N.t('mg_pixel_done_count', { n: s.pixelDone.length, t: PIXEL_PICTURES.length });
      case 'ttt': return s.ttt.w + s.ttt.d + s.ttt.l ? I18N.t('mg_ttt_score', { w: s.ttt.w, d: s.ttt.d, l: s.ttt.l }) : I18N.t('mg_new');
      case 'g2048': return s.g2048 ? I18N.t('hub_record', { n: s.g2048 }) : I18N.t('mg_new');
      case 'memory': return s.memory ? I18N.t('mg_memory_best', { n: s.memory }) : I18N.t('mg_new');
      case 'oneline': return (s.oneline || 1) > 1 ? I18N.t('mg_level_n', { n: s.oneline }) : I18N.t('mg_new');
      case 'sudoku': return (s.sudoku || 1) > 1 ? I18N.t('mg_level_n', { n: s.sudoku }) : I18N.t('mg_new');
      case 'match': return (s.match || 1) > 1 ? I18N.t('mg_level_n', { n: s.match }) : I18N.t('mg_new');
      case 'flood': return (s.flood || 1) > 1 ? I18N.t('mg_level_n', { n: s.flood }) : I18N.t('mg_new');
      case 'bricks': return s.bricks ? I18N.t('hub_record', { n: s.bricks }) : I18N.t('mg_new');
      case 'mines': return s.mines ? I18N.t('mines_best', { t: DateUtil.formatMS(s.mines) }) : I18N.t('mg_new');
      case 'fifteen': return s.fifteen ? I18N.t('mg_memory_best', { n: s.fifteen }) : I18N.t('mg_new');
      case 'onemove': return s.onemove && s.onemove.total ? I18N.t('mg_onemove_best', { n: s.onemove.total }) : I18N.t('mg_new');
      case 'duel': return s.duel.a + s.duel.b > 0 ? I18N.t('duel_total', { a: s.duel.a, b: s.duel.b }) : I18N.t('mg_new');
      case 'checkers':
      case 'chess': {
        const r = s[id];
        return r && r.w + r.d + r.l ? I18N.t('mg_ttt_score', { w: r.w, d: r.d, l: r.l }) : I18N.t('mg_new');
      }
      default: return I18N.t('mg_new');
    }
  }

  /* Картинка мини-игры: assets/img/mg-*.webp на тёмной плитке.
     Если файл не загрузился, остаётся сама плитка */
  static drawIcon(canvas, id) {
    const S = 160;
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');
    SpriteCache.roundRect(ctx, 0, 0, S, S, 30);
    ctx.fillStyle = '#1b2452';
    ctx.fill();
    const own = MiniGames.LIST.find((x) => x.id === id);
    if (own && own.cls.icon) {
      ctx.save();
      SpriteCache.roundRect(ctx, 0, 0, S, S, 30);
      ctx.clip();
      own.cls.icon(ctx, S);
      ctx.restore();
      return;
    }
    if (id === 'onemove') {
      /* рисуем кодом: почти полный ряд и фигура, которая его закроет */
      const sky = ctx.createLinearGradient(0, 0, 0, S);
      sky.addColorStop(0, '#ffb3d4');
      sky.addColorStop(1, '#ef6aa6');
      SpriteCache.roundRect(ctx, 0, 0, S, S, 30);
      ctx.fillStyle = sky;
      ctx.fill();
      const b = 36;
      ['1101', '1101', '0001'].forEach((row, r) => [...row].forEach((v, c) => {
        const x = 8 + c * b;
        const y = 44 + r * b;
        ctx.fillStyle = 'rgba(80, 20, 70, 0.22)';
        ctx.fillRect(x + 2, y + 2, b - 4, b - 4);
        if (v === '1') {
          ctx.drawImage(SpriteCache.renderBlock('classic', CONFIG.COLORS[c === 3 ? 4 : 3], b, 'dark'), x, y);
        }
      }));
      for (let r = 0; r < 2; r++) {
        ctx.drawImage(SpriteCache.renderBlock('classic', CONFIG.COLORS[2], b, 'dark'), 8 + 2 * b, 4 + r * b);
      }
      return;
    }
    const cache = MiniGames.icons || (MiniGames.icons = {});
    const im = cache[id] || (cache[id] = new Image());
    const paint = () => {
      ctx.save();
      SpriteCache.roundRect(ctx, 0, 0, S, S, 30);
      ctx.clip();
      ctx.drawImage(im, 0, 0, S, S);
      ctx.restore();
    };
    if (im.complete && im.naturalWidth) {
      paint();
      return;
    }
    im.addEventListener('load', paint, { once: true });
    if (!im.src) {
      im.src = 'assets/img/mg-' + id + '.webp';
    }
  }

  open(id) {
    const g = MiniGames.LIST.find((x) => x.id === id);
    if (!g) {
      return;
    }
    this.close();
    this.app.ui.showScreen('mini');
    this.title.textContent = I18N.t('mg_' + id);
    this.stat.textContent = '';
    UIController.clear(this.root);
    this.currentId = id;
    /* Размер области известен только после показа экрана */
    requestAnimationFrame(() => {
      if (this.currentId !== id) {
        return;
      }
      const go = () => {
        if (this.currentId === id && !this.current) {
          this.current = new g.cls(this);
          this.current.start();
        }
      };
      /* первый заход: сначала объясняем, потом начинается игра */
      if (this.store().help[id]) {
        go();
      } else {
        MiniHelp.show(this, id, go);
      }
    });
  }

  setStat(text) {
    this.stat.textContent = text;
  }

  close() {
    if (this.current) {
      this.current.stop();
      this.current = null;
    }
    this.currentId = '';
    MiniHelp.hide();
    UIController.clear(this.root);
  }
}


/* =========================================================
   Put Block — game.js — ЧАСТЬ 2в (обновление 3.0)
   Новые мини-игры: Сапёр, Пятнашки, Заливка, Кирпичи, Дуэль.
   Редактор своих этапов и код этапа (LevelCode).
   ========================================================= */

/* ---------------------------------------------------------
   Сапёр: 9×9 и 10 мин. Первое нажатие всегда безопасно.
   Флажок — кнопкой-переключателем или долгим нажатием.
   --------------------------------------------------------- */
class MiniMines extends MiniGameBase {
  start() {
    this.size = 9;
    this.count = 10;
    this.root.appendChild(this.el('p', 'mg-help', I18N.t('mines_help')));
    this.grid = this.el('div', 'mg-mines');
    this.root.appendChild(this.grid);
    this.flagBtn = this.el('button', 'menu-btn mg-again', '');
    this.flagBtn.type = 'button';
    this.flagBtn.addEventListener('click', () => {
      this.flagMode = !this.flagMode;
      this.sound('ui');
      this.syncFlag();
    });
    this.root.appendChild(this.flagBtn);
    this.reset();
  }

  stop() {
    clearInterval(this.clock);
    super.stop();
  }

  pause() {
    /* Свернули игру — секунды не идут (часы считают тики, а не время суток) */
  }

  syncFlag() {
    this.flagBtn.textContent = I18N.t(this.flagMode ? 'mines_flag_on' : 'mines_flag_off');
    this.flagBtn.classList.toggle('primary', this.flagMode);
  }

  reset() {
    this.clearTimers();
    clearInterval(this.clock);
    this.flagMode = false;
    this.syncFlag();
    this.mines = null;
    this.over = false;
    this.time = 0;
    this.open = Array(81).fill(false);
    this.flags = Array(81).fill(false);
    UIController.clear(this.grid);
    this.btns = this.open.map((v, i) => {
      const b = this.el('button', 'mg-mine');
      b.type = 'button';
      b.setAttribute('aria-label', String(i + 1));
      b.addEventListener('pointerdown', () => {
        this.held = false;
        clearTimeout(this.hold);
        this.hold = this.later(() => {
          this.held = true;
          this.flag(i);
        }, 380);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => b.addEventListener(n, () => clearTimeout(this.hold)));
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      b.addEventListener('click', () => {
        if (this.held) {
          this.held = false;
          return;
        }
        if (this.flagMode) {
          this.flag(i);
        } else {
          this.dig(i);
        }
      });
      this.grid.appendChild(b);
      return b;
    });
    this.updateStat();
  }

  around(i) {
    const r = Math.floor(i / 9);
    const c = i % 9;
    const list = [];
    for (let y = r - 1; y <= r + 1; y++) {
      for (let x = c - 1; x <= c + 1; x++) {
        if (y >= 0 && x >= 0 && y < 9 && x < 9 && (y !== r || x !== c)) {
          list.push(y * 9 + x);
        }
      }
    }
    return list;
  }

  updateStat() {
    const left = this.count - this.flags.filter((f) => f).length;
    this.setStat(I18N.t('mines_left', { n: left }) + ' · ' + DateUtil.formatMS(this.time));
  }

  lay(first) {
    const safe = this.around(first).concat([first]);
    const free = this.open.map((v, i) => i).filter((i) => safe.indexOf(i) === -1);
    this.mines = {};
    new MathRandom().shuffle(free).slice(0, this.count).forEach((i) => {
      this.mines[i] = true;
    });
    this.clock = setInterval(() => {
      if (!document.hidden) {
        this.time += 1;
        this.updateStat();
      }
    }, 1000);
  }

  flag(i) {
    if (this.over || this.open[i]) {
      return;
    }
    this.flags[i] = !this.flags[i];
    this.btns[i].classList.toggle('flag', this.flags[i]);
    this.sound('place');
    this.vibrate('tap');
    this.updateStat();
  }

  dig(i) {
    if (this.over || this.flags[i] || this.open[i]) {
      return;
    }
    if (!this.mines) {
      this.lay(i);
    }
    if (this.mines[i]) {
      this.lose(i);
      return;
    }
    const queue = [i];
    while (queue.length) {
      const k = queue.pop();
      if (this.open[k] || this.flags[k]) {
        continue;
      }
      this.open[k] = true;
      const near = this.around(k);
      const n = near.filter((x) => this.mines[x]).length;
      this.btns[k].classList.add('open');
      if (n > 0) {
        this.btns[k].textContent = String(n);
        this.btns[k].setAttribute('data-n', String(n));
      } else {
        near.forEach((x) => queue.push(x));
      }
    }
    this.sound('place');
    if (this.open.filter((v) => v).length === 81 - this.count) {
      this.win();
    }
  }

  win() {
    this.over = true;
    clearInterval(this.clock);
    const best = this.store.mines || 0;
    if (!best || this.time < best) {
      this.store.mines = Math.max(1, this.time);
      this.save();
    }
    this.sound('win');
    this.vibrate('reward');
    this.later(() => this.overlay(I18N.t('mines_win'), I18N.t('mg_time', { t: DateUtil.formatMS(this.time) }), I18N.t('play_again'), () => this.reset()), 450);
  }

  lose(hit) {
    this.over = true;
    clearInterval(this.clock);
    Object.keys(this.mines).forEach((k) => this.btns[k].classList.add('boom'));
    this.btns[hit].classList.add('hit');
    this.sound('bomb');
    this.vibrate('boom');
    this.later(() => this.overlay(I18N.t('game_over'), I18N.t('mines_lose'), I18N.t('play_again'), () => this.reset()), 900);
  }
}

/* ---------------------------------------------------------
   Пятнашки 4×4. Перемешиваем настоящими ходами из собранного
   положения, поэтому решение есть всегда. Нажатие двигает
   сразу весь ряд до пустой клетки.
   --------------------------------------------------------- */
class MiniFifteen extends MiniGameBase {
  start() {
    this.root.appendChild(this.el('p', 'mg-help', I18N.t('fifteen_help')));
    this.grid = this.el('div', 'mg-fifteen');
    this.root.appendChild(this.grid);
    const again = this.el('button', 'menu-btn mg-again', I18N.t('mg_new_game'));
    again.type = 'button';
    again.addEventListener('click', () => {
      this.sound('ui');
      this.reset();
    });
    this.root.appendChild(again);
    this.btns = [];
    for (let i = 0; i < 15; i++) {
      const b = this.el('button', 'mg-fifteen-tile', String(i + 1));
      b.type = 'button';
      b.addEventListener('click', () => this.tap(this.cells.indexOf(i + 1)));
      this.grid.appendChild(b);
      this.btns.push(b);
    }
    this.swipe = new MiniSwipe(this.grid, (d) => this.push(d));
    this.reset();
  }

  reset() {
    this.clearTimers();
    this.cells = Array.from({ length: 16 }, (v, i) => (i + 1) % 16);
    this.moves = 0;
    this.done = false;
    let last = -1;
    while (this.solved()) {
      for (let k = 0; k < 220; k++) {
        const e = this.cells.indexOf(0);
        const near = [e - 4, e + 4, e % 4 ? e - 1 : -1, e % 4 < 3 ? e + 1 : -1].filter((x) => x >= 0 && x < 16 && x !== last);
        const pick = near[Math.floor(Math.random() * near.length)];
        this.cells[e] = this.cells[pick];
        this.cells[pick] = 0;
        last = e;
      }
    }
    this.render();
  }

  solved() {
    return this.cells.every((v, i) => v === (i + 1) % 16);
  }

  /* Свайп двигает плитку в пустую клетку */
  push(d) {
    const e = this.cells.indexOf(0);
    const from = { up: e + 4, down: e - 4, left: e % 4 < 3 ? e + 1 : -1, right: e % 4 ? e - 1 : -1 }[d];
    if (from >= 0 && from < 16) {
      this.swiped = Date.now();
      this.slide(from);
    }
  }

  tap(i) {
    /* Свайп по плитке — ещё и «клик»: второй раз не двигаем */
    if (Date.now() - (this.swiped || 0) < 250) {
      return;
    }
    this.slide(i);
  }

  slide(i) {
    if (this.done || this.overlayNode) {
      return;
    }
    const e = this.cells.indexOf(0);
    const sameRow = Math.floor(i / 4) === Math.floor(e / 4);
    if (!sameRow && i % 4 !== e % 4) {
      this.sound('return');
      return;
    }
    const step = sameRow ? Math.sign(i - e) : 4 * Math.sign(i - e);
    for (let k = e; k !== i; k += step) {
      this.cells[k] = this.cells[k + step];
    }
    this.cells[i] = 0;
    this.moves += 1;
    this.sound('place');
    this.vibrate('tap');
    this.render();
    if (this.solved()) {
      this.done = true;
      if (!this.store.fifteen || this.moves < this.store.fifteen) {
        this.store.fifteen = this.moves;
        this.save();
      }
      this.sound('win');
      this.vibrate('reward');
      this.later(() => this.overlay(I18N.t('fifteen_win'), I18N.t('mg_moves', { n: this.moves }), I18N.t('play_again'), () => this.reset()), 450);
    }
  }

  render() {
    for (let i = 0; i < 16; i++) {
      const v = this.cells[i];
      if (v) {
        const b = this.btns[v - 1];
        b.style.transform = 'translate(' + (i % 4) * 100 + '%, ' + Math.floor(i / 4) * 100 + '%)';
        b.classList.toggle('right', v === i + 1);
      }
    }
    this.setStat(I18N.t('mg_moves', { n: this.moves }) + (this.store.fifteen ? ' · ' + I18N.t('fifteen_best', { n: this.store.fifteen }) : ''));
  }
}

/* ---------------------------------------------------------
   Заливка: из левого верхнего угла перекрась всё поле в один
   цвет. Лимит ходов считает сама игра: она проходит уровень
   простым способом и добавляет запас — уровень точно проходим.
   --------------------------------------------------------- */
class MiniFlood extends MiniGameBase {
  static get PALETTE() {
    return ['#c8454f', '#e0a530', '#3f9468', '#3387bd', '#7a5fb0', '#c96a93'];
  }

  start() {
    this.level = Math.max(1, this.store.flood || 1);
    this.root.appendChild(this.el('p', 'mg-help', I18N.t('flood_help')));
    this.grid = this.el('div', 'mg-flood');
    this.root.appendChild(this.grid);
    this.bar = this.el('div', 'mg-flood-bar');
    this.root.appendChild(this.bar);
    this.newLevel();
  }

  newLevel() {
    this.clearTimers();
    this.n = Math.min(14, 8 + Math.floor((this.level - 1) / 3));
    this.colors = Math.min(6, 4 + Math.floor((this.level - 1) / 4));
    const rng = new SeededRandom('flood-' + this.level + '-' + (this.tries = (this.tries || 0) + 1));
    this.cells = Array.from({ length: this.n * this.n }, () => rng.int(0, this.colors - 1));
    this.first = this.cells.slice();
    this.limit = this.solve(this.cells.slice()) + Math.max(1, 4 - Math.floor(this.level / 6));
    this.begin();
  }

  begin() {
    this.used = 0;
    this.done = false;
    UIController.clear(this.grid);
    this.grid.style.gridTemplateColumns = 'repeat(' + this.n + ', 1fr)';
    this.nodes = this.cells.map(() => this.grid.appendChild(this.el('i')));
    UIController.clear(this.bar);
    for (let c = 0; c < this.colors; c++) {
      const b = this.el('button', 'mg-flood-color');
      b.type = 'button';
      b.style.background = MiniFlood.PALETTE[c];
      b.setAttribute('aria-label', String(c + 1));
      /* Номер на кнопке и в клетках — для тех, кто плохо различает цвета */
      b.textContent = String(c + 1);
      b.addEventListener('click', () => this.paint(c));
      this.bar.appendChild(b);
    }
    this.render();
  }

  region(cells) {
    const n = this.n;
    const color = cells[0];
    const seen = { 0: true };
    const queue = [0];
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q];
      const near = [i - n, i + n, i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1];
      for (let k = 0; k < 4; k++) {
        const j = near[k];
        if (j >= 0 && j < cells.length && !seen[j] && cells[j] === color) {
          seen[j] = true;
          queue.push(j);
        }
      }
    }
    return queue;
  }

  /* Жадный проход: каждый раз цвет, который прибавляет больше клеток */
  solve(cells) {
    let steps = 0;
    while (this.region(cells).length < cells.length && steps < 200) {
      const area = this.region(cells);
      let best = null;
      for (let c = 0; c < this.colors; c++) {
        if (c === cells[0]) {
          continue;
        }
        const next = cells.slice();
        area.forEach((i) => {
          next[i] = c;
        });
        const size = this.region(next).length;
        if (!best || size > best.size) {
          best = { size: size, cells: next };
        }
      }
      cells = best.cells;
      steps++;
    }
    return steps;
  }

  paint(c) {
    if (this.done || c === this.cells[0]) {
      return;
    }
    this.region(this.cells).forEach((i) => {
      this.cells[i] = c;
    });
    this.used += 1;
    this.sound('place');
    this.vibrate('tap');
    this.render();
    if (this.region(this.cells).length === this.cells.length) {
      this.done = true;
      this.level += 1;
      this.store.flood = Math.max(this.store.flood || 1, this.level);
      this.save();
      this.sound('win');
      this.vibrate('reward');
      this.later(() => this.overlay(I18N.t('mg_level_done'), I18N.t('mg_moves', { n: this.used }), I18N.t('mg_next_level'), () => this.newLevel()), 450);
    } else if (this.used >= this.limit) {
      this.done = true;
      this.sound('gameover');
      this.later(() => this.overlay(I18N.t('flood_lose'), '', I18N.t('retry'), () => {
        this.cells = this.first.slice();
        this.begin();
      }), 450);
    }
  }

  render() {
    for (let i = 0; i < this.cells.length; i++) {
      this.nodes[i].style.background = MiniFlood.PALETTE[this.cells[i]];
    }
    const kids = this.bar.children;
    for (let i = 0; i < kids.length; i++) {
      kids[i].classList.toggle('now', i === this.cells[0]);
    }
    this.setStat(I18N.t('mg_level_n', { n: this.level }) + ' · ' + I18N.t('flood_left', { n: this.limit - this.used }));
  }
}

/* ---------------------------------------------------------
   Кирпичи: мяч и ракетка. Физика идёт шагами по 1/120 с, поэтому
   скорость одинакова на любом телефоне. Цикл кадров работает
   только пока мяч летит.
   --------------------------------------------------------- */
class MiniBricks extends MiniGameBase {
  start() {
    this.W = 100;
    this.H = 130;
    const wrap = this.el('div', 'mg-center');
    this.canvas = this.el('canvas', 'mg-canvas mg-touch');
    wrap.appendChild(this.canvas);
    this.root.appendChild(wrap);
    const w = this.root.clientWidth - 24;
    const h = this.root.clientHeight - 24;
    this.px = Math.max(1.8, Math.min(w / this.W, h / this.H, 4.6));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.W * this.px * dpr);
    this.canvas.height = Math.round(this.H * this.px * dpr);
    this.canvas.style.width = this.W * this.px + 'px';
    this.canvas.style.height = this.H * this.px + 'px';
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(dpr * this.px, 0, 0, dpr * this.px, 0, 0);
    const skin = this.app.profile.getSelectedSkin();
    const theme = this.app.profile.getSetting('theme');
    this.sprites = [0, 1, 2, 3, 4, 5].map((c) => SpriteCache.renderCell({ k: 'b', c: c }, skin, 64, theme));
    this.stone = SpriteCache.renderCell({ k: 's' }, skin, 64, theme);
    const aim = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pad = Math.max(10, Math.min(this.W - 10, (e.clientX - rect.left) / rect.width * this.W));
      if (!this.running) {
        this.draw();
      }
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      aim(e);
      if (!this.overlayNode) {
        this.go();
      }
    });
    this.canvas.addEventListener('pointermove', aim);
    this.reset();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    super.stop();
  }

  pause() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  reset() {
    this.clearTimers();
    this.level = 1;
    this.score = 0;
    this.lives = 3;
    this.build();
  }

  build() {
    this.bricks = [];
    const rows = Math.min(7, 3 + this.level);
    const rng = new SeededRandom('bricks-' + this.level);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 10; c++) {
        /* Узор симметричный: дырки одинаковые слева и справа */
        const gap = this.level > 1 && new SeededRandom('b' + this.level + '-' + r + '-' + Math.min(c, 9 - c)).next() < 0.18;
        if (!gap) {
          this.bricks.push({ x: c * 10, y: 10 + r * 6, c: r % 6, hp: this.level > 2 && rng.next() < 0.12 ? 2 : 1 });
        }
      }
    }
    this.serve();
  }

  serve() {
    this.running = false;
    this.pad = this.W / 2;
    this.ball = { x: this.W / 2, y: this.H - 14, vx: 0, vy: 0 };
    this.updateStat();
    this.draw();
  }

  updateStat() {
    this.setStat(I18N.t('mg_level_n', { n: this.level }) + ' · ' + I18N.t('mg_score_best', { n: this.score, b: Math.max(this.score, this.store.bricks || 0) }) + ' · ' + I18N.t('bricks_lives', { n: this.lives }));
  }

  go() {
    if (this.running) {
      return;
    }
    const b = this.ball;
    if (!b.vx && !b.vy) {
      const speed = Math.min(100, 72 + this.level * 5);
      const a = (Math.random() < 0.5 ? -1 : 1) * 0.45;
      b.vx = Math.sin(a) * speed;
      b.vy = -Math.cos(a) * speed;
      this.sound('place');
    }
    this.running = true;
    this.last = performance.now();
    this.rest = 0;
    const loop = (now) => {
      if (!this.running) {
        return;
      }
      this.rest += Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      while (this.rest >= 1 / 120 && this.running) {
        this.rest -= 1 / 120;
        this.step(1 / 120);
      }
      this.draw();
      if (this.running) {
        this.frame = requestAnimationFrame(loop);
      }
    };
    this.frame = requestAnimationFrame(loop);
  }

  step(dt) {
    const b = this.ball;
    const R = 1.9;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < R) {
      b.x = R;
      b.vx = Math.abs(b.vx);
    } else if (b.x > this.W - R) {
      b.x = this.W - R;
      b.vx = -Math.abs(b.vx);
    }
    if (b.y < R) {
      b.y = R;
      b.vy = Math.abs(b.vy);
    }
    /* Ракетка: чем дальше от середины, тем острее угол */
    const top = this.H - 11;
    if (b.vy > 0 && b.y + R >= top && b.y < top + 3 && Math.abs(b.x - this.pad) < 10 + R) {
      const speed = Math.hypot(b.vx, b.vy);
      const a = Math.max(-1, Math.min(1, (b.x - this.pad) / 10)) * 1.05;
      b.vx = Math.sin(a) * speed;
      b.vy = -Math.cos(a) * speed;
      b.y = top - R;
      this.sound('place');
    }
    for (let i = 0; i < this.bricks.length; i++) {
      const q = this.bricks[i];
      const nx = Math.max(q.x, Math.min(b.x, q.x + 10));
      const ny = Math.max(q.y, Math.min(b.y, q.y + 6));
      if ((b.x - nx) * (b.x - nx) + (b.y - ny) * (b.y - ny) < R * R) {
        const dx = b.x - (q.x + 5);
        const dy = b.y - (q.y + 3);
        if (Math.abs(dx) / 5 > Math.abs(dy) / 3) {
          b.vx = Math.sign(dx || 1) * Math.abs(b.vx);
        } else {
          b.vy = Math.sign(dy || 1) * Math.abs(b.vy);
        }
        this.hit(i);
        break;
      }
    }
    if (b.y > this.H + 4) {
      this.miss();
    }
  }

  hit(i) {
    const q = this.bricks[i];
    q.hp -= 1;
    this.score += 10;
    if (q.hp <= 0) {
      this.bricks.splice(i, 1);
    }
    this.sound('note', 1 + (this.score / 10) % 6);
    this.updateStat();
    if (this.bricks.length === 0) {
      this.running = false;
      this.level += 1;
      this.keep();
      this.sound('win');
      this.vibrate('reward');
      this.later(() => this.overlay(I18N.t('mg_level_done'), I18N.t('mg_score_best', { n: this.score, b: this.store.bricks || 0 }), I18N.t('mg_next_level'), () => this.build()), 350);
    }
  }

  keep() {
    if (this.score > (this.store.bricks || 0)) {
      this.store.bricks = this.score;
      this.save();
    }
  }

  miss() {
    this.running = false;
    this.lives -= 1;
    this.vibrate('fail');
    if (this.lives > 0) {
      this.sound('bomb_fail');
      this.serve();
      return;
    }
    const record = this.score > (this.store.bricks || 0);
    this.keep();
    this.updateStat();
    this.sound(record ? 'record' : 'gameover');
    this.later(() => this.overlay(I18N.t(record ? 'new_record' : 'game_over'), I18N.t('mg_score_best', { n: this.score, b: this.store.bricks || 0 }), I18N.t('play_again'), () => this.reset()), 350);
  }

  draw() {
    const ctx = this.ctx;
    const light = this.app.profile.getSetting('theme') === 'light';
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = light ? '#c9d4f0' : '#0a0e20';
    SpriteCache.roundRect(ctx, 0, 0, this.W, this.H, 3.5);
    ctx.fill();
    for (let i = 0; i < this.bricks.length; i++) {
      const q = this.bricks[i];
      ctx.drawImage(q.hp > 1 ? this.stone : this.sprites[q.c], q.x + 0.3, q.y + 0.3, 9.4, 5.4);
    }
    ctx.fillStyle = '#ffcf2e';
    SpriteCache.roundRect(ctx, this.pad - 10, this.H - 11, 20, 3, 1.5);
    ctx.fill();
    ctx.fillStyle = light ? '#22306e' : '#ffffff';
    ctx.beginPath();
    ctx.arc(this.ball.x, this.ball.y, 1.9, 0, Math.PI * 2);
    ctx.fill();
    if (!this.running && !this.ball.vx && !this.ball.vy && !this.overlayNode) {
      ctx.fillStyle = light ? '#22306e' : '#ffffff';
      ctx.font = '900 5px Rubik, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(I18N.t('bricks_hint'), this.W / 2, this.H * 0.68);
    }
  }
}

/* ---------------------------------------------------------
   Дуэль: два игрока, один телефон, одно поле. Ходят по очереди,
   по одной фигуре. Телефон лежит между игроками: лоток и счёт
   верхнего игрока повёрнуты к нему. Когда ходить некуда, побеждает
   тот, у кого больше очков.
   --------------------------------------------------------- */
class MiniDuel extends MiniGameBase {
  start() {
    const wrap = this.el('div', 'mg-center');
    this.canvas = this.el('canvas', 'mg-canvas mg-touch');
    wrap.appendChild(this.canvas);
    this.root.appendChild(wrap);
    const w = Math.max(220, this.root.clientWidth - 26);
    const h = Math.max(320, this.root.clientHeight - 16);
    /* Поле 8 клеток + два лотка по 2.6 клетки */
    this.cell = Math.floor(Math.min(w / 8.3, h / 13.8, 52));
    this.w = this.cell * 8.3;
    this.h = this.cell * 13.8;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const skin = this.app.profile.getSelectedSkin();
    const theme = this.app.profile.getSetting('theme');
    /* Синий — нижний игрок, красный — верхний */
    this.sprites = [4, 0].map((c) => SpriteCache.renderCell({ k: 'b', c: c }, skin, Math.round(this.cell * dpr), theme));
    this.bx = this.cell * 0.15;
    this.by = this.cell * 2.9;
    this.bind();
    this.reset();
  }

  reset() {
    this.clearTimers();
    this.board = new Board(8);
    this.rng = new MathRandom();
    this.score = [0, 0];
    this.trays = [null, null];
    this.turn = Math.random() < 0.5 ? 0 : 1;
    this.done = false;
    this.drag = null;
    this.flash = null;
    this.trays[0] = this.newTray();
    this.trays[1] = this.newTray();
    this.setStat(I18N.t('duel_help'));
    this.draw();
  }

  newTray() {
    return this.app.session.generator.generate(this.board, 20, this.rng, 0);
  }

  slot(p, i) {
    return { x: this.w * (i * 2 + 1) / 6, y: p === 0 ? this.h - this.cell * 1.25 : this.cell * 1.25 };
  }

  bind() {
    const at = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / rect.width * this.w, y: (e.clientY - rect.top) / rect.height * this.h };
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.done || this.drag) {
        return;
      }
      const p = at(e);
      for (let i = 0; i < 3; i++) {
        const s = this.slot(this.turn, i);
        if (!this.trays[this.turn][i].used && Math.abs(p.x - s.x) < this.w / 6 && Math.abs(p.y - s.y) < this.cell * 1.4) {
          this.drag = { id: e.pointerId, i: i, x: p.x, y: p.y };
          try {
            this.canvas.setPointerCapture(e.pointerId);
          } catch (err) {
            /* указатель уже отпущен */
          }
          this.vibrate('tap');
          this.draw();
          return;
        }
      }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.drag && this.drag.id === e.pointerId) {
        const p = at(e);
        this.drag.x = p.x;
        this.drag.y = p.y;
        this.draw();
      }
    });
    const end = (e) => {
      if (this.drag && this.drag.id === e.pointerId) {
        const t = e.type === 'pointerup' ? this.target() : null;
        const i = this.drag.i;
        this.drag = null;
        if (t) {
          this.place(i, t);
        } else {
          this.sound('return');
          this.draw();
        }
      }
    };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  /* Куда встанет фигура в руке: поднята над пальцем в сторону от игрока */
  dragPos() {
    const shape = SHAPES.get(this.trays[this.turn][this.drag.i].shapeId);
    const lift = (this.turn === 0 ? -1 : 1) * (shape.h / 2 + 0.9) * this.cell;
    return { shape: shape, x: this.drag.x - shape.w * this.cell / 2, y: this.drag.y + lift - shape.h * this.cell / 2 };
  }

  target() {
    const d = this.dragPos();
    const c = Math.round((d.x - this.bx) / this.cell);
    const r = Math.round((d.y - this.by) / this.cell);
    if (r < 0 || c < 0 || r + d.shape.h > 8 || c + d.shape.w > 8 || !this.board.canPlace(d.shape, r, c)) {
      return null;
    }
    return { r: r, c: c, shape: d.shape };
  }

  place(i, t) {
    const me = this.turn;
    this.trays[me][i].used = true;
    this.board.place(t.shape, t.r, t.c, me === 0 ? 4 : 0, null);
    this.score[me] += t.shape.size;
    const lines = this.board.findFullLines();
    if (lines.count > 0) {
      this.board.clearLines(lines);
      /* 1 линия — 10, 2 — 30, 3 — 60: выгодно копить */
      this.score[me] += 5 * lines.count * (lines.count + 1);
      this.sound('clear', lines.count, 1);
      this.vibrate('line');
      this.flash = lines;
      this.later(() => {
        this.flash = null;
        this.draw();
      }, 220);
    } else {
      this.sound('place');
    }
    if (this.trays[me].every((p) => p.used)) {
      this.trays[me] = this.newTray();
    }
    this.turn = 1 - me;
    this.draw();
    const fits = this.trays[this.turn].some((p) => !p.used && this.board.hasPlacement(SHAPES.get(p.shapeId)));
    if (!fits) {
      this.finish();
    }
  }

  finish() {
    this.done = true;
    const a = this.score[0];
    const b = this.score[1];
    const s = this.store.duel;
    if (a !== b) {
      s[a > b ? 'a' : 'b'] += 1;
    }
    this.save();
    this.sound('win');
    this.vibrate('reward');
    const title = a === b ? I18N.t('duel_draw') : I18N.t(a > b ? 'duel_blue' : 'duel_red');
    this.later(() => this.overlay(title, I18N.t('duel_score', { a: a, b: b }) + ' · ' + I18N.t('duel_total', { a: s.a, b: s.b }), I18N.t('play_again'), () => this.reset()), 700);
  }

  drawPiece(sprite, shape, x, y, size, alpha) {
    this.ctx.globalAlpha = alpha;
    for (let i = 0; i < shape.cells.length; i++) {
      this.ctx.drawImage(sprite, x + shape.cells[i][1] * size, y + shape.cells[i][0] * size, size, size);
    }
    this.ctx.globalAlpha = 1;
  }

  draw() {
    const ctx = this.ctx;
    const c = this.cell;
    const light = this.app.profile.getSetting('theme') === 'light';
    ctx.clearRect(0, 0, this.w, this.h);
    for (let p = 0; p < 2; p++) {
      /* Полоса лотка: у того, кто ходит, — яркая рамка */
      const y = p === 0 ? this.h - c * 2.55 : 0;
      const mine = p === this.turn && !this.done;
      ctx.fillStyle = p === 0 ? 'rgba(38, 166, 218, ' + (mine ? 0.34 : 0.12) + ')' : 'rgba(229, 57, 53, ' + (mine ? 0.34 : 0.12) + ')';
      SpriteCache.roundRect(ctx, 1.5, y + 1.5, this.w - 3, c * 2.55 - 3, c * 0.3);
      ctx.fill();
      if (mine) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffcf2e';
        ctx.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const piece = this.trays[p][i];
        if (piece.used || (this.drag && p === this.turn && this.drag.i === i)) {
          continue;
        }
        const shape = SHAPES.get(piece.shapeId);
        const size = Math.min(c * 0.62, c * 2.1 / Math.max(shape.w, shape.h));
        const s = this.slot(p, i);
        this.drawPiece(this.sprites[p], shape, s.x - shape.w * size / 2, s.y - shape.h * size / 2, size, mine ? 1 : 0.45);
      }
      /* Счёт — в промежутке между лотком и полем, лицом к игроку */
      ctx.save();
      ctx.translate(this.w / 2, p === 0 ? this.h - c * 2.72 : c * 2.72);
      if (p === 1) {
        ctx.rotate(Math.PI);
      }
      ctx.restore();
    }
    ctx.fillStyle = light ? '#c9d4f0' : '#0a0e20';
    SpriteCache.roundRect(ctx, this.bx - c * 0.1, this.by - c * 0.1, c * 8.2, c * 8.2, c * 0.25);
    ctx.fill();
    for (let i = 0; i < 64; i++) {
      const x = this.bx + (i % 8) * c;
      const y = this.by + Math.floor(i / 8) * c;
      const cell = this.board.cells[i];
      if (cell) {
        ctx.drawImage(this.sprites[cell.c === 4 ? 0 : 1], x, y, c, c);
      } else {
        ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.06)';
        SpriteCache.roundRect(ctx, x + c * 0.05, y + c * 0.05, c * 0.9, c * 0.9, c * 0.14);
        ctx.fill();
      }
    }
    if (this.flash) {
      ctx.fillStyle = 'rgba(255, 235, 150, 0.75)';
      this.flash.rows.forEach((r) => ctx.fillRect(this.bx, this.by + r * c, c * 8, c));
      this.flash.cols.forEach((k) => ctx.fillRect(this.bx + k * c, this.by, c, c * 8));
    }
    /* Счёт каждого — в углу поля, на стороне игрока */
    const chip = (p) => {
      ctx.save();
      ctx.translate(this.w / 2, p === 0 ? this.by + c * 8 : this.by);
      if (p === 1) {
        ctx.rotate(Math.PI);
      }
      ctx.fillStyle = p === 0 ? '#1b86b8' : '#c62828';
      SpriteCache.roundRect(ctx, -c * 0.8, -c * 0.27, c * 1.6, c * 0.54, c * 0.27);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 ' + Math.round(c * 0.42) + 'px Rubik, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(this.score[p]), 0, 1);
      ctx.restore();
    };
    chip(0);
    chip(1);
    if (this.drag) {
      const d = this.dragPos();
      const t = this.target();
      if (t) {
        this.drawPiece(this.sprites[this.turn], t.shape, this.bx + t.c * c, this.by + t.r * c, c, 0.4);
      }
      this.drawPiece(this.sprites[this.turn], d.shape, d.x, d.y, c, 1);
    }
  }
}

/* ---------------------------------------------------------
   LevelCode — свой этап в виде короткого кода, без сервера.
   PB1- + 36 знаков: правила и цель (2), поле 64 клетки по 3 бита
   (32), контрольная сумма (2). Текста в коде нет, поэтому через
   него нельзя передать ничего плохого.
   --------------------------------------------------------- */
class LevelCode {
  static get ABC() {
    return 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  }

  static get GOALS() {
    return ['score', 'crystals', 'ice'];
  }

  /* Номер вида клетки → клетка поля */
  static cellOf(v) {
    switch (v) {
      case 1: return { k: 's' };
      case 2: return { k: 'g', g: 'ruby' };
      case 3: return { k: 'g', g: 'emerald' };
      case 4: return { k: 'g', g: 'blue' };
      case 5: return { k: 'g', g: 'gold' };
      case 6: return { k: 'b', c: 0, x: 1 };
      case 7: return { k: 'b', c: 4, i: 1 };
      default: return null;
    }
  }

  static sum(body) {
    let h = 7;
    for (let i = 0; i < body.length; i++) {
      h = (h * 31 + body.charCodeAt(i)) % 4096;
    }
    return LevelCode.ABC[h >> 6] + LevelCode.ABC[h & 63];
  }

  static encode(level) {
    const abc = LevelCode.ABC;
    const type = Math.max(0, LevelCode.GOALS.indexOf(level.type));
    let body = abc[type | (level.fog ? 4 : 0) | (level.gravity ? 8 : 0)] + abc[Math.max(1, Math.min(63, Math.round(level.target / 100)))];
    for (let i = 0; i < 64; i += 2) {
      body += abc[(level.map[i] << 3) | level.map[i + 1]];
    }
    return 'PB1-' + body + LevelCode.sum(body);
  }

  /* null — код испорчен или этап нельзя играть */
  static decode(text) {
    const m = /PB1-([A-Za-z0-9_-]{36})/.exec(String(text || ''));
    if (!m) {
      return null;
    }
    const body = m[1].slice(0, 34);
    if (LevelCode.sum(body) !== m[1].slice(34)) {
      return null;
    }
    const abc = LevelCode.ABC;
    const head = abc.indexOf(body[0]);
    const map = [];
    for (let i = 2; i < 34; i++) {
      const v = abc.indexOf(body[i]);
      map.push(v >> 3, v & 7);
    }
    const level = { type: LevelCode.GOALS[head & 3] || 'score', fog: !!(head & 4), gravity: !!(head & 8), target: Math.max(1, abc.indexOf(body[1])) * 100, map: map };
    return LevelCode.problem(level) ? null : level;
  }

  /* Почему этап нельзя играть ('' — всё в порядке) */
  static problem(level) {
    const has = (from, to) => level.map.some((v) => v >= from && v <= to);
    if (level.map.filter((v) => v === 0).length < 20) {
      return 'editor_err_full';
    }
    if (level.type === 'crystals' && !has(2, 5)) {
      return 'editor_err_gems';
    }
    if (level.type === 'ice' && !has(7, 7)) {
      return 'editor_err_ice';
    }
    const board = new Board(8);
    board.cells = level.map.map((v) => LevelCode.cellOf(v));
    return board.findFullLines().count > 0 ? 'editor_err_line' : '';
  }

  /* Готовое описание для GameSession.start('custom', { level }) */
  static build(level) {
    const names = ['', '', 'ruby', 'emerald', 'blue', 'gold'];
    let goal = { type: 'score', target: level.target };
    if (level.type === 'ice') {
      goal = { type: 'ice', target: level.map.filter((v) => v === 7).length };
    } else if (level.type === 'crystals') {
      const targets = {};
      level.map.forEach((v) => {
        if (v >= 2 && v <= 5) {
          targets[names[v]] = (targets[names[v]] || 0) + 1;
        }
      });
      goal = { type: 'crystals', targets: targets };
    }
    return { cells: level.map.map((v) => LevelCode.cellOf(v)), goal: goal, fog: level.fog, gravity: level.gravity, code: LevelCode.encode(level) };
  }
}

/* ---------------------------------------------------------
   LevelEditor — экран «Мои этапы»: рисуешь поле пальцем,
   выбираешь цель и правила, проходишь сам — и только после
   этого можно отправить код (значит, этап точно проходим).
   --------------------------------------------------------- */
class LevelEditor {
  constructor(app) {
    this.app = app;
    this.root = document.getElementById('editor-root');
    this.draft = { type: 'score', fog: false, gravity: false, target: 500, map: Array(64).fill(0) };
    this.tool = 1;
    this.canvas = null;
  }

  codes() {
    const d = this.app.profile.data;
    if (!Array.isArray(d.levels)) {
      d.levels = [];
    }
    return d.levels;
  }

  /* Этап пройден автором — код попадает в «Мои этапы» */
  passed(code) {
    const list = this.codes();
    if (list.indexOf(code) === -1) {
      list.unshift(code);
      list.length = Math.min(20, list.length);
      this.app.profile.saveNow();
    }
  }

  button(cls, text, fn) {
    const b = UIController.make('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', () => {
      this.app.audio.play('ui');
      fn();
    });
    return b;
  }

  open() {
    this.app.ui.showScreen('editor');
    this.render();
  }

  render() {
    const root = this.root;
    const make = UIController.make;
    UIController.clear(root);
    root.appendChild(make('p', 'mg-help', I18N.t('editor_help')));

    const tools = make('div', 'ed-tools');
    const skin = this.app.profile.getSelectedSkin();
    const theme = this.app.profile.getSetting('theme');
    this.sprites = [null];
    for (let v = 1; v <= 7; v++) {
      const cv = SpriteCache.createCanvas(64, 64);
      const x = cv.getContext('2d');
      const cell = LevelCode.cellOf(v);
      x.drawImage(SpriteCache.renderCell(cell, skin, 64, theme), 0, 0, 64, 64);
      if (cell.i) {
        x.drawImage(this.iceSprite(skin, theme), 0, 0, 64, 64);
      }
      this.sprites.push(cv);
    }
    for (let v = 0; v <= 7; v++) {
      const b = this.button('ed-tool' + (v === this.tool ? ' on' : ''), v === 0 ? '✕' : '', () => {
        this.tool = v;
        tools.childNodes.forEach((n, k) => n.classList.toggle('on', k === v));
      });
      b.setAttribute('aria-label', I18N.t('editor_tool_' + v));
      if (v > 0) {
        const cv = document.createElement('canvas');
        cv.width = 64;
        cv.height = 64;
        cv.getContext('2d').drawImage(this.sprites[v], 0, 0);
        b.appendChild(cv);
      }
      tools.appendChild(b);
    }
    root.appendChild(tools);

    this.canvas = make('canvas', 'ed-board');
    this.canvas.width = 512;
    this.canvas.height = 512;
    root.appendChild(this.canvas);
    this.bindPaint();
    this.drawBoard();

    const goals = make('div', 'segmented ed-seg');
    LevelCode.GOALS.forEach((g) => {
      goals.appendChild(this.button('seg-btn' + (this.draft.type === g ? ' active' : ''), I18N.t('editor_goal_' + g), () => {
        this.draft.type = g;
        this.render();
      }));
    });
    root.appendChild(goals);

    if (this.draft.type === 'score') {
      const row = make('div', 'ed-step');
      const val = make('b', '', String(this.draft.target));
      const step = (d) => {
        this.draft.target = Math.max(100, Math.min(6300, this.draft.target + d));
        val.textContent = String(this.draft.target);
        this.syncShare();
      };
      row.appendChild(this.button('icon-btn', '−', () => step(-100)));
      row.appendChild(val);
      row.appendChild(this.button('icon-btn', '+', () => step(100)));
      root.appendChild(row);
    }

    const rules = make('div', 'ed-rules');
    ['fog', 'gravity'].forEach((k) => {
      const b = this.button('menu-btn' + (this.draft[k] ? ' primary' : ''), I18N.t('rule_short_' + k), () => {
        this.draft[k] = !this.draft[k];
        b.classList.toggle('primary', this.draft[k]);
        b.setAttribute('aria-pressed', String(this.draft[k]));
        this.syncShare();
      });
      b.setAttribute('aria-pressed', String(this.draft[k]));
      rules.appendChild(b);
    });
    rules.appendChild(this.button('menu-btn', I18N.t('editor_clear'), () => {
      this.draft.map = Array(64).fill(0);
      this.drawBoard();
      this.syncShare();
    }));
    root.appendChild(rules);

    root.appendChild(this.button('menu-btn primary', I18N.t('editor_play'), () => this.play(this.draft)));
    this.shareBtn = this.button('menu-btn', I18N.t('editor_share'), () => this.share(LevelCode.encode(this.draft)));
    root.appendChild(this.shareBtn);
    this.shareHint = make('p', 'mg-help', I18N.t('editor_share_hint'));
    root.appendChild(this.shareHint);
    this.syncShare();

    root.appendChild(make('h3', 'stats-heading', I18N.t('editor_open_title')));
    const row = make('div', 'ed-open');
    const input = make('input', 'pf-name');
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = 'PB1-…';
    input.setAttribute('aria-label', I18N.t('editor_open_title'));
    row.appendChild(input);
    row.appendChild(this.button('small-btn', I18N.t('play'), () => {
      const level = LevelCode.decode(input.value);
      if (!level) {
        this.app.ui.toast('!', I18N.t('editor_bad_code'), '', 0);
        return;
      }
      this.play(level);
    }));
    root.appendChild(row);

    const list = this.codes();
    if (list.length > 0) {
      root.appendChild(make('h3', 'stats-heading', I18N.t('editor_mine')));
      list.forEach((code, i) => {
        const level = LevelCode.decode(code);
        if (!level) {
          return;
        }
        const item = make('div', 'ed-item');
        item.appendChild(make('span', 'ed-item-name', I18N.t('editor_level_n', { n: list.length - i }) + ' · ' + I18N.t('editor_goal_' + level.type)));
        item.appendChild(this.button('small-btn', I18N.t('play'), () => this.play(level)));
        item.appendChild(this.button('small-btn', I18N.t('editor_send'), () => this.share(code)));
        const del = this.button('icon-btn', '✕', () => this.app.ui.confirm(I18N.t('editor_delete'), () => {
          const k = this.codes().indexOf(code);
          if (k !== -1) {
            this.codes().splice(k, 1);
            this.app.profile.saveNow();
          }
          this.render();
        }));
        del.setAttribute('aria-label', I18N.t('editor_delete'));
        item.appendChild(del);
        root.appendChild(item);
      });
    }
  }

  iceSprite(skin, theme) {
    const cache = new SpriteCache();
    cache.build(skin, 64, theme);
    return cache.get('ice') || SpriteCache.createCanvas(64, 64);
  }

  /* Отправить можно только этап, который ты сам прошёл */
  syncShare() {
    const ok = !LevelCode.problem(this.draft) && this.codes().indexOf(LevelCode.encode(this.draft)) !== -1;
    this.shareBtn.disabled = !ok;
    this.shareHint.hidden = ok;
  }

  bindPaint() {
    let erase = null;
    const paint = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const c = Math.floor((e.clientX - rect.left) / rect.width * 8);
      const r = Math.floor((e.clientY - rect.top) / rect.height * 8);
      if (r < 0 || c < 0 || r > 7 || c > 7) {
        return;
      }
      const i = r * 8 + c;
      /* Нажал на такую же клетку — стираем */
      if (erase === null) {
        erase = this.tool === 0 || this.draft.map[i] === this.tool;
      }
      const v = erase ? 0 : this.tool;
      if (this.draft.map[i] !== v) {
        this.draft.map[i] = v;
        this.app.haptics.vibrate('tap');
        this.drawBoard();
        this.syncShare();
      }
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      erase = null;
      this.painting = true;
      paint(e);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.painting) {
        paint(e);
      }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => this.canvas.addEventListener(n, () => {
      this.painting = false;
    }));
  }

  drawBoard() {
    const ctx = this.canvas.getContext('2d');
    const light = this.app.profile.getSetting('theme') === 'light';
    ctx.fillStyle = light ? '#c9d4f0' : '#0a0e20';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 64; i++) {
      const x = (i % 8) * 64;
      const y = Math.floor(i / 8) * 64;
      ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.07)';
      SpriteCache.roundRect(ctx, x + 3, y + 3, 58, 58, 9);
      ctx.fill();
      if (this.draft.map[i]) {
        ctx.drawImage(this.sprites[this.draft.map[i]], x, y, 64, 64);
      }
    }
  }

  play(level) {
    const bad = LevelCode.problem(level);
    if (bad) {
      this.app.ui.toast('!', I18N.t(bad), '', 0);
      return;
    }
    this.app.startCustom(level);
  }

  share(code) {
    const text = I18N.t('editor_share_text') + ' ' + code;
    const done = () => this.app.ui.toast('✓', I18N.t('editor_copied'), '', 0);
    if (navigator.share) {
      navigator.share({ text: text }).catch(() => {
        /* игрок закрыл окно «Поделиться» */
      });
      return;
    }
    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = code;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
      } catch (e) {
        /* копирование недоступно */
      }
      area.remove();
      done();
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code).then(done, fallback);
    } else {
      fallback();
    }
  }
}

/* =========================================================
   Put Block — game.js — ЧАСТЬ 2г (обновление 4.0)
   Новые картинки раскраски, питомец-кубик с гардеробом,
   рейтинг с лигами, объяснения к мини-играм.
   ========================================================= */

/* ---------------------------------------------------------
   Новые картинки раскраски. Все симметричны: записана левая
   половина, правая получается зеркально.
   --------------------------------------------------------- */
const PIXEL_HALVES = [
  { id: 'cat', ru: 'Кот', en: 'Cat', palette: ['#cfe8ff', '#f59331', '#3b2415', '#ff8fa3', '#fff4e0'], rows: ['0110000', '0131000', '0133111', '0111111', '1111111', '1122111', '1122111', '1111113', '1114444', '0114442', '0011444', '0000111'] },
  { id: 'dog', ru: 'Пёс', en: 'Dog', palette: ['#d8f3dc', '#c98b4b', '#6b3f1d', '#1f1510', '#fff4e0', '#ff7a8a'], rows: ['0000111', '0221111', '2221111', '2221331', '2221331', '2221111', '2221144', '0221433', '0001443', '0001444', '0000145', '0000045', '0000005'] },
  { id: 'panda', ru: 'Панда', en: 'Panda', palette: ['#bfe8c5', '#fbfbfb', '#22242b', '#ff9db0'], rows: ['0220000', '2222111', '2221111', '0111111', '0112211', '1122111', '1122111', '1311112', '0111111', '0111122', '0011111', '0000111'] },
  { id: 'frog', ru: 'Лягушка', en: 'Frog', palette: ['#ffeeb8', '#4cb75a', '#ffffff', '#1c2b1f', '#ff8a9a'], rows: ['0011100', '0122210', '0123211', '0122211', '1111111', '1111111', '1411111', '1133333', '0111111', '0011111', '0110011', '1110000'] },
  { id: 'owl', ru: 'Сова', en: 'Owl', palette: ['#28325c', '#9a6a3f', '#fff2d0', '#1a1a22', '#ffb32c', '#6f4624'], rows: ['0500000', '0555000', '0111555', '0122211', '0123321', '0123324', '0112214', '5111111', '5512121', '5511212', '0511121', '0051111', '0000440'] },
  { id: 'penguin', ru: 'Пингвин', en: 'Penguin', palette: ['#9fd8f5', '#20263a', '#ffffff', '#ff9d2e'], rows: ['0000111', '0001111', '0011122', '0011212', '0011222', '0011223', '0111222', '1112222', '1112222', '1012222', '0012222', '0011222', '0033310'] },
  { id: 'butterfly', ru: 'Бабочка', en: 'Butterfly', palette: ['#d9f2ff', '#7a4de0', '#ff7ac0', '#ffd84d', '#2a1c3f'], rows: ['0000040', '1110004', '1221004', '1232104', '1222214', '0122214', '0011114', '0012214', '0123214', '0122104', '0011004', '0000004'] },
  { id: 'bee', ru: 'Пчела', en: 'Bee', palette: ['#c9f0d0', '#ffc928', '#2b2118', '#eaf8ff'], rows: ['0000200', '0000020', '0000111', '0330121', '3333111', '3333222', '0333111', '0033222', '0000111', '0000222', '0000011', '0000002'] },
  { id: 'ladybug', ru: 'Божья коровка', en: 'Ladybug', palette: ['#c4ecb0', '#e53b3b', '#20202a', '#ffffff'], rows: ['0002000', '0000222', '0002322', '0011222', '0111112', '1122112', '1122112', '1111112', '1112212', '0112212', '0111112', '0001112'] },
  { id: 'crab', ru: 'Краб', en: 'Crab', palette: ['#bfe9f5', '#e8542f', '#ffffff', '#231c1c', '#ffb08a'], rows: ['1100000', '1010020', '1110030', '0110010', '0011111', '0111111', '0111111', '1011441', '0011114', '1111111', '0100111', '1001000'] },
  { id: 'octopus', ru: 'Осьминог', en: 'Octopus', palette: ['#123f63', '#b061e0', '#ffffff', '#1d1430', '#dba6ff'], rows: ['0000111', '0001111', '0011411', '0011111', '0012211', '0012311', '0011111', '0011113', '0111111', '1111111', '1011011', '1010010', '0110110'] },
  { id: 'robot', ru: 'Робот', en: 'Robot', palette: ['#2a2f55', '#9fb2c8', '#3fd0e8', '#ff5d6c', '#5f7288'], rows: ['0000003', '0000004', '0111111', '0111111', '4112211', '4112211', '0111111', '0114141', '0011111', '0000044', '0111111', '4111313', '4111111', '0011011'] },
  { id: 'crown', ru: 'Корона', en: 'Crown', palette: ['#3c1f5c', '#ffc02e', '#e23b5a', '#3aa7ff', '#fff0b0'], rows: ['0000002', '2000001', '1000011', '1100111', '1110111', '1111111', '1411111', '1413112', '1411112', '1111111', '4444444', '1111111'] },
  { id: 'gem', ru: 'Алмаз', en: 'Diamond', palette: ['#1d1a40', '#4fc9ff', '#a8ecff', '#2487d8', '#ffffff'], rows: ['0000000', '0012222', '0142221', '1422211', '3333333', '1123111', '0112311', '0011231', '0001123', '0000112', '0000011', '0000001'] },
  { id: 'cup', ru: 'Кубок', en: 'Trophy', palette: ['#17324f', '#ffc02e', '#fff0a8', '#c98414', '#7a4a22'], rows: ['0111111', '1112111', '1012111', '1012111', '1012111', '0112111', '0011111', '0001111', '0000311', '0000031', '0000031', '0000333', '0004444', '0044444'] },
  { id: 'cake', ru: 'Торт', en: 'Cake', palette: ['#d6f0ff', '#ff8fb8', '#fff6e6', '#8a4b2a', '#ffb62e', '#e23b4f'], rows: ['0000004', '0000004', '0000005', '0000555', '0222222', '0212221', '0311131', '0333333', '2222222', '2122212', '1311131', '3333333', '3333333'] },
  { id: 'icecream', ru: 'Мороженое', en: 'Ice cream', palette: ['#fff0c4', '#ff9ec4', '#ffffff', '#c98647', '#8a5527', '#e23b4f'], rows: ['0000005', '0000055', '0000111', '0001111', '0012111', '0012111', '0011111', '0122222', '0334343', '0043434', '0003343', '0000434', '0000034', '0000003'] },
  { id: 'pumpkin', ru: 'Тыква', en: 'Pumpkin', palette: ['#251a3a', '#ff8a1f', '#ffd23e', '#3f8f3f', '#d8640c'], rows: ['0000003', '0000033', '0011411', '0111411', '1114111', '1124111', '1222111', '1114112', '1214111', '1222222', '0112212', '0111411', '0011411'] },
  { id: 'snowman', ru: 'Снеговик', en: 'Snowman', palette: ['#4a8fd0', '#ffffff', '#1f2430', '#ff8a2a', '#e23b4f'], rows: ['0000222', '0000222', '0002222', '0000111', '0001121', '0001113', '0000111', '0004444', '0011111', '0111112', '0111111', '0111112', '0011111'] },
  { id: 'fir', ru: 'Ёлка', en: 'Fir tree', palette: ['#1b2a55', '#2fa05a', '#ffd23e', '#e23b4f', '#7a4a22', '#ffffff'], rows: ['0000002', '0000022', '0000011', '0000111', '0001131', '0000111', '0001111', '0011211', '0000111', '0011113', '0113111', '1111111', '0000004', '5555544'] },
  { id: 'gift', ru: 'Подарок', en: 'Gift', palette: ['#fff0d0', '#d6335a', '#ffd23e', '#a81f42'], rows: ['0002200', '0020020', '0020002', '0002222', '2222222', '1111122', '1111122', '3333322', '1111122', '1111122', '1111122', '1111122'] },
  { id: 'balloon', ru: 'Воздушный шар', en: 'Hot-air balloon', palette: ['#8fd3ff', '#e5484d', '#ffd23e', '#8a5527', '#ffffff'], rows: ['0000112', '0011122', '0111122', '1111222', '1111222', '1111222', '0111122', '0011122', '0001112', '0000112', '0000300', '0000333', '4400333', '4440033'] },
  { id: 'sun', ru: 'Солнце', en: 'Sun', palette: ['#6fc3ff', '#ffc62e', '#fff0a0', '#c26a0a', '#ff8fa3'], rows: ['0000001', '0100000', '0010111', '0001111', '0011222', '0112322', '1012322', '0114222', '0112232', '0011223', '0001122', '0010111', '0100000', '0000001'] },
  { id: 'flower', ru: 'Цветок', en: 'Flower', palette: ['#dff5d0', '#ff6fa8', '#ffcf3a', '#3f9a4a', '#ffb3d1'], rows: ['0000111', '0001411', '0111411', '1144112', '1411122', '1111122', '0111112', '0001111', '0001100', '0000003', '0330003', '0333003', '0033333', '0000003'] },
  { id: 'cactus', ru: 'Кактус', en: 'Cactus', palette: ['#ffe2a8', '#3fa35c', '#2a7a42', '#ff6fa8', '#c8683a'], rows: ['0000033', '0000111', '0000121', '0100121', '1210111', '1210121', '1211121', '0111111', '0000121', '0000111', '0044444', '0044444', '0004444', '0004444'] },
  { id: 'castle', ru: 'Замок', en: 'Castle', palette: ['#8cc9f0', '#a7adc0', '#5a6078', '#e23b4f', '#3a2a22', '#ffd23e'], rows: ['0300000', '0330000', '0200003', '1010003', '1110002', '1511010', '1111111', '1111111', '1211515', '1111111', '1121114', '1111144', '1211144', '1111144'] },
  { id: 'ufo', ru: 'Тарелка', en: 'UFO', palette: ['#171a3d', '#a9e8ff', '#8f9bb8', '#ffd23e', '#6fe08a', '#5b6688'], rows: ['0000000', '0000111', '0001144', '0001143', '0011144', '0222222', '2232232', '5555555', '0055555', '0000033', '0000333', '0003333', '0033333', '0333333'] },
  { id: 'anchor', ru: 'Якорь', en: 'Anchor', palette: ['#bfe6f5', '#2b3f63', '#e0a030', '#5f7aa8'], rows: ['0000011', '0000110', '0000110', '0000011', '0002222', '0000013', '0000013', '1000013', '1100013', '1110013', '0111013', '0011111', '0000111', '0000001'] }
];
PIXEL_HALVES.forEach((p) => {
  PIXEL_PICTURES.push({ id: p.id, ru: p.ru, en: p.en, palette: p.palette, rows: p.rows.map((r) => r + r.split('').reverse().join('')) });
});
deepFreeze(PIXEL_PICTURES);

/* ---------------------------------------------------------
   Mascot — питомец-кубик в меню. Только SVG и CSS: ни одной
   картинки. Моргает и дышит через CSS, поэтому скрипт в меню
   не работает и телефон не греется.
   --------------------------------------------------------- */
class Mascot {
  constructor(app) {
    this.app = app;
    this.timer = 0;
    this.root = document.getElementById('mascot');
    if (this.root) {
      this.root.addEventListener('click', () => this.cheer(true));
    }
    /* радуется монетам и наградам, но только когда его видно */
    app.bus.on('coins_changed', (d) => {
      if (d && d.delta > 0 && app.ui.current === 'menu') {
        this.cheer(false);
      }
    });
  }

  static get ITEMS() {
    return [
      { id: 'bow', slot: 'neck', price: 50 },
      { id: 'glasses', slot: 'eyes', price: 120 },
      { id: 'cap', slot: 'head', price: 200 },
      { id: 'phones', slot: 'head', price: 350 },
      { id: 'winter', slot: 'head', price: 500 },
      { id: 'crown', slot: 'head', price: 1200 }
    ];
  }

  static part(id) {
    const line = 'stroke="#0b1024" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    switch (id) {
      case 'bow': return '<g ' + line + ' fill="#ff5470"><path d="M46 99 25 88v22z"/><path d="M46 99l21-11v22z"/><circle cx="46" cy="99" r="5.500" fill="#ffc23d"/></g>';
      case 'glasses': return '<g ' + line + ' fill="#0b1024"><rect x="17" y="58" width="26" height="19" rx="7"/><rect x="50" y="58" width="26" height="19" rx="7"/><path d="M43 65q3.500-3 7 0" fill="none"/><path d="M23 71l8-9M56 71l8-9" stroke="#fff" stroke-width="2.500" opacity=".6"/></g>';
      case 'cap': return '<g ' + line + '><path d="M18 34q2-24 30-24t32 21l-2 5z" fill="#ff7a2f"/><path d="M10 36q34-9 60-1l-2 6q-28-6-55 1-6-1-3-6z" fill="#d9531a"/><circle cx="49" cy="10" r="3.500" fill="#ffd05c"/></g>';
      case 'phones': return '<g ' + line + ' fill="none"><path d="M12 60V46Q14 14 49 13t37 31v12" stroke-width="9"/><path d="M12 60V46Q14 14 49 13t37 31v12" stroke="#32d3c4" stroke-width="4"/><rect x="3" y="54" width="14" height="24" rx="6" fill="#32d3c4"/><rect x="80" y="48" width="13" height="24" rx="6" fill="#23a89c"/></g>';
      case 'winter': return Mascot.seasonHat(line) || '<g ' + line + '><path d="M17 33q4-25 32-25t31 22z" fill="#3f7be0"/><path d="M30 14l5 9M47 9v11M64 12l-5 10" stroke="#fff" fill="none"/><rect x="11" y="28" width="74" height="12" rx="6" fill="#f3f7ff"/><circle cx="50" cy="6" r="6" fill="#f3f7ff"/></g>';
      case 'crown': return '<g ' + line + '><path d="M19 34l-4-25 17 11L48 3l16 16 17-12-4 25z" fill="#ffc23d"/><path d="M19 34q29 6 58-2" fill="none"/><circle cx="48" cy="24" r="4" fill="#ff5470"/><circle cx="31" cy="26" r="2.800" fill="#43c9ff"/><circle cx="65" cy="25" r="2.800" fill="#43c9ff"/></g>';
      default: return '';
    }
  }

  /* Сезонная шапка: одна вещь, а вид зависит от времени года.
     Зима и «Выкл» — вязаная шапка из part('winter') */
  static seasonHat(line) {
    const flower = (x, y, k, c) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><g stroke="#0b1024" stroke-width="5" stroke-linejoin="round"><circle cy="-6" r="5.500"/><circle cx="6" cy="-1.500" r="5.500"/><circle cx="3.700" cy="5.500" r="5.500"/><circle cx="-3.700" cy="5.500" r="5.500"/><circle cx="-6" cy="-1.500" r="5.500"/></g><g fill="' + c + '"><circle cy="-6" r="5.500"/><circle cx="6" cy="-1.500" r="5.500"/><circle cx="3.700" cy="5.500" r="5.500"/><circle cx="-3.700" cy="5.500" r="5.500"/><circle cx="-6" cy="-1.500" r="5.500"/></g><circle r="4.200" fill="#ffd64f"/></g>';
    switch (document.body ? document.body.getAttribute('data-season') : '') {
      case 'spring': return '<g ' + line + '><path d="M11 36q37 9 74-1" fill="none" stroke-width="11"/><path d="M11 36q37 9 74-1" fill="none" stroke="#3fa65d" stroke-width="5.500"/><path d="M20 30q-5-9-13-7 1 9 13 7zM76 29q4-9 12-8 0 9-12 8zM38 31q-2-10 5-14 5 8-5 14z" fill="#6cc65a"/></g>' + flower(27, 32, 1, '#ff9ec4') + flower(48, 33, 1.25, '#ffffff') + flower(69, 32, 1, '#b79bff');
      case 'summer': return '<g ' + line + '><ellipse cx="48" cy="34" rx="47" ry="8.500" fill="#f4cf72"/><path d="M23 33q1-26 26-26t26 25q-26 7-52 1z" fill="#ffdf8c"/><path d="M23.500 27q25 6 51-1l.6 7q-26 7-52 1z" fill="#ff5e57"/></g><path d="M33 13q6-5 14-5M8 35q8 4 18 5" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".65"/>';
      case 'autumn': return '<g ' + line + '><path d="M46 12q-1-6 5-9" fill="none" stroke-width="5"/><path d="M13 30q3-20 36-20 36 0 37 15 0 10-17 11H24q-11 0-11-6z" fill="#c2562b"/><path d="M19 32q29 6 58-1l1 7q-30 7-59 1z" fill="#8f3a1c"/><path d="M71 30l-9-3 3-5-5-6 7 0 1-6 6 4 5-5 2 7 7 0-3 6 4 5-8 2-2 7z" fill="#ffb52e"/><path d="M78 27l-7 9" stroke-width="2.200"/></g><path d="M24 21q8-7 20-7" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".45"/>';
      default: return '';
    }
  }

  /* Живое лицо для меню: глаза моргают, радость включается классом joy */
  static liveFace() {
    return '<g class="mc-face"><g class="mc-eyes"><g class="mc-pupils"><rect x="26" y="60" width="11" height="17" rx="5" fill="#eafaff"/><rect x="54" y="60" width="11" height="17" rx="5" fill="#eafaff"/></g></g>' +
      '<g class="mc-joy" fill="none" stroke="#eafaff" stroke-width="4.500" stroke-linecap="round"><path d="M24 71q7.500-10 15 0M52 71q7.500-10 15 0"/></g>' +
      '<path class="mc-smile" d="M39 86q6.500 4.500 13 0" fill="none" stroke="#eafaff" stroke-width="3.400" stroke-linecap="round"/><path class="mc-laugh" d="M36 83h19q-1 10-9.500 10T36 83z" fill="#eafaff"/></g>';
  }

  /* Застывшее лицо для картинок: happy, star, sad, surprised */
  static face(mood) {
    const ink = 'fill="none" stroke="#eafaff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"';
    const eyes = (h, y) => '<rect x="26" y="' + y + '" width="11" height="' + h + '" rx="5" fill="#eafaff"/><rect x="54" y="' + y + '" width="11" height="' + h + '" rx="5" fill="#eafaff"/>';
    const laugh = '<path d="M35 82h21q-1 12-10.500 12T35 82z" fill="#eafaff"/>';
    const star = (x) => '<path transform="translate(' + x + ' 67)" d="M0-11 3.200-3.800 11-3 5 2.200 6.800 10 0 5.900-6.800 10-5 2.200-11-3-3.200-3.800z" fill="#ffc93c"/>';
    switch (mood) {
      case 'star': return star(31.5) + star(59.5) + laugh;
      case 'sad': return eyes(12, 68) + '<path d="M23 63l14-5M68 63l-14-5" ' + ink + '/><path d="M37 92q8.500-7 17 0" ' + ink + '/>';
      case 'surprised': return eyes(21, 55) + '<circle cx="45.500" cy="89" r="5.500" fill="#eafaff"/>';
      default: return '<path d="M24 71q7.500-10 15 0M52 71q7.500-10 15 0" ' + ink + '/>' + laugh;
    }
  }

  /* Кубик как картинка (для <img>, фона в CSS и карточки «Поделиться»):
     рисуется кодом, файлов и загрузки нет */
  static picture(mood, on) {
    return 'data:image/svg+xml,' + encodeURIComponent(Mascot.svg(on, mood).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="416" height="488" '));
  }

  /* Кубик: лицо, верх и бок. on — что надето, mood — застывшее лицо */
  static svg(on, mood) {
    const wear = on || {};
    const line = 'stroke="#17122e" stroke-width="3.500" stroke-linejoin="round"';
    return '<svg viewBox="-2 -4 104 122" aria-hidden="true"><ellipse class="mc-shadow" cx="50" cy="113" rx="36" ry="4.500" fill="#000" opacity=".28"/><g class="mc-body">' +
      '<g ' + line + '><path d="M12 40 26 26q3-3 7-3h48q7 0 9 2L77 40z" fill="#3a4790"/><path d="M77 40 91 26q2 3 2 7v52q0 4-3 7L77 105z" fill="#141b40"/><rect x="10" y="38" width="70" height="70" rx="12" fill="#222c62"/></g>' +
      /* неоновый контур: широкая бледная линия и тонкая яркая — без тяжёлых фильтров */
      '<g fill="none"><rect x="16" y="44" width="58" height="58" rx="8" stroke="#46d9ff" stroke-width="7" opacity=".2"/><rect x="16" y="44" width="58" height="58" rx="8" stroke="#46d9ff" stroke-width="2.600"/><path d="M24 33l7-5h46" stroke="#a98bff" stroke-width="2.400" stroke-linecap="round" opacity=".9"/><path d="M86 42v40l-4 6" stroke="#a98bff" stroke-width="2.400" stroke-linecap="round" opacity=".6"/></g>' +
      (mood ? Mascot.face(mood) : Mascot.liveFace()) +
      Mascot.part(wear.neck) + Mascot.part(wear.eyes) + Mascot.part(wear.head) + '</g></svg>';
  }

  data() {
    return this.app.profile.section('mascot');
  }

  render() {
    const on = this.data().on;
    if (this.root) {
      this.root.innerHTML = Mascot.svg(on);
    }
    /* тот же кубик в тех же вещах — в окнах и на пустых экранах */
    document.querySelectorAll('img[data-cube]').forEach((img) => {
      img.src = Mascot.picture(img.getAttribute('data-cube'), on);
    });
    document.documentElement.style.setProperty('--cube-happy', 'url("' + Mascot.picture('happy', on) + '")');
  }

  cheer(tap) {
    if (!this.root) {
      return;
    }
    clearTimeout(this.timer);
    this.root.classList.remove('joy');
    void this.root.offsetWidth;
    this.root.classList.add('joy');
    if (tap) {
      this.app.audio.play('press');
      this.app.haptics.vibrate('tap');
    }
    this.timer = setTimeout(() => this.root.classList.remove('joy'), 1100);
  }

  owned(id) {
    return this.data().owned.indexOf(id) !== -1;
  }

  /* Нажали на вещь: куплена — надеть или снять, нет — купить */
  use(id) {
    const item = Mascot.ITEMS.find((x) => x.id === id);
    if (!item) {
      return;
    }
    const d = this.data();
    if (this.owned(id)) {
      this.trial = '';
      d.on[item.slot] = d.on[item.slot] === id ? '' : id;
      this.app.profile.save();
      this.app.audio.play('ui');
      this.changed();
      return;
    }
    if (!this.app.profile.canAfford(item.price)) {
      this.app.audio.play('bomb_fail');
      return;
    }
    this.app.ui.confirm(I18N.t('acc_confirm', { name: I18N.t('acc_' + id), price: item.price }), () => {
      if (this.owned(id) || !this.app.profile.spendCoins(item.price)) {
        return;
      }
      this.trial = '';
      d.owned.push(id);
      d.on[item.slot] = id;
      this.app.profile.saveNow();
      this.app.audio.play('coin');
      this.app.haptics.vibrate('reward');
      this.changed();
      const stage = document.getElementById('acc-stage');
      if (stage) {
        this.app.ui.confetti(stage.getBoundingClientRect());
        this.pet.cheer();
      }
    });
  }

  /* примерка до покупки: ещё одно нажатие снимает */
  tryOn(item) {
    this.app.audio.play('ui');
    this.app.haptics.vibrate('tap');
    if (this.owned(item.id)) {
      this.use(item.id);
    } else {
      this.trial = this.trial === item.id ? '' : item.id;
      this.renderShop();
    }
    this.pet.face(-0.5);
    this.pet.cheer();
    document.querySelector('#shop .scroll-area').scrollTo({ top: 0, behavior: Renderer.reducedMotion ? 'auto' : 'smooth' });
  }

  changed() {
    this.render();
    this.renderShop();
  }

  renderShop() {
    const box = document.getElementById('shop-acc-list');
    if (!box) {
      return;
    }
    const d = this.data();
    UIController.clear(box);
    const stage = UIController.make('div', 'acc-stage');
    stage.id = 'acc-stage';
    /* 5.6: объёмный кубик, его крутят пальцем; примерка — вещь надета, но не куплена */
    if (!this.pet) {
      this.pet = new Pet3D(this.app);
    }
    if (this.trial && this.owned(this.trial)) {
      this.trial = '';
    }
    const fit = this.trial && Mascot.ITEMS.find((x) => x.id === this.trial);
    this.pet.show(fit ? Object.assign({}, d.on, { [fit.slot]: fit.id }) : d.on);
    stage.appendChild(this.pet.canvas);
    stage.appendChild(UIController.make('p', 'acc-hint' + (fit ? ' trying' : ''), fit ? I18N.t('pet_try', { name: I18N.t('acc_' + fit.id) }) : I18N.t('pet_hint')));
    box.appendChild(stage);
    const grid = UIController.make('div', 'skin-grid acc-grid');
    Mascot.ITEMS.forEach((item) => {
      const own = this.owned(item.id);
      const on = d.on[item.slot] === item.id;
      const card = UIController.make('div', 'skin-card acc-card' + (on ? ' selected' : ''));
      const pic = UIController.make('div', 'acc-pic mascot');
      card.classList.toggle('trying', this.trial === item.id);
      card.addEventListener('click', (e) => { if (!e.target.closest('button')) this.tryOn(item); });
      const wear = {};
      wear[item.slot] = item.id;
      pic.innerHTML = Mascot.svg(wear);
      card.appendChild(pic);
      card.appendChild(UIController.make('div', 'skin-name', I18N.t('acc_' + item.id)));
      const button = UIController.make('button', 'small-btn');
      button.type = 'button';
      button.setAttribute('data-acc', item.id);
      if (on) {
        button.textContent = I18N.t('acc_off');
        button.classList.add('done');
      } else if (own) {
        button.textContent = I18N.t('acc_on');
        button.classList.add('secondary');
      } else {
        button.appendChild(UIController.coinIcon('mini'));
        button.appendChild(document.createTextNode(String(item.price)));
        button.disabled = !this.app.profile.canAfford(item.price);
      }
      card.appendChild(button);
      grid.appendChild(card);
    });
    box.appendChild(grid);
  }
}

/* ---------------------------------------------------------
   Leaderboard — рейтинг без сервера. Соперники виртуальные,
   их очки постоянны, и окно прямо об этом говорит.
   --------------------------------------------------------- */
class Leaderboard {
  constructor(app) {
    this.app = app;
  }

  best() {
    return this.app.profile.data.records.classic || 0;
  }

  /* Место игрока: 1 — первый, 21 — ниже всех соперников */
  static placeOf(score) {
    return RIVALS.filter((r) => r.score > score).length + 1;
  }

  static leagueOf(score) {
    let n = 0;
    LEAGUES.forEach((l, i) => {
      if (score >= l.from) {
        n = i;
      }
    });
    return n;
  }

  updateBadge() {
    const node = document.getElementById('rating-place');
    if (node) {
      node.textContent = I18N.t('rating_place', { n: Leaderboard.placeOf(this.best()) });
    }
    const button = document.getElementById('btn-rating');
    if (button) {
      button.setAttribute('data-league', String(Leaderboard.leagueOf(this.best())));
    }
  }

  /* После партии: новая лига — поздравляем один раз */
  check() {
    const d = this.app.profile.section('rating');
    const now = Leaderboard.leagueOf(this.best());
    this.updateBadge();
    if (now > d.league) {
      d.league = now;
      this.app.profile.save();
      this.app.ui.toast('🏆', I18N.t('rating_up'), I18N.t('league_' + LEAGUES[now].id), 0, 4500);
    }
  }

  render() {
    const box = document.getElementById('rating-root');
    if (!box) {
      return;
    }
    UIController.clear(box);
    const score = this.best();
    const lang = I18N.lang === 'en' ? 'en' : 'ru';
    const league = Leaderboard.leagueOf(score);
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const head = UIController.make('section', 'rt-head');
    head.setAttribute('data-league', String(league));
    head.appendChild(UIController.make('span', 'rt-shield', String(Leaderboard.placeOf(score))));
    const text = UIController.make('div', 'rt-text');
    text.appendChild(UIController.make('b', 'rt-league', I18N.t('league_' + LEAGUES[league].id)));
    const next = LEAGUES[league + 1];
    text.appendChild(UIController.make('span', 'rt-next', next ? I18N.t('rating_next', { name: I18N.t('league_' + next.id), n: fmt(next.from - score) }) : I18N.t('rating_top')));
    const from = LEAGUES[league].from;
    const bar = UIController.make('span', 'rt-bar');
    const fill = UIController.make('i');
    fill.style.transform = 'scaleX(' + (next ? Math.min(1, (score - from) / (next.from - from)) : 1).toFixed(3) + ')';
    bar.appendChild(fill);
    text.appendChild(bar);
    head.appendChild(text);
    box.appendChild(head);
    const rows = RIVALS.map((r) => ({ name: r[lang], score: r.score }));
    rows.push({ name: this.app.identity ? this.app.identity.data().name : I18N.t('rating_you'), score: score, me: true });
    /* при равных очках игрок выше соперника */
    rows.sort((a, b) => b.score - a.score || (a.me ? -1 : 1));
    const list = UIController.make('ol', 'rt-list');
    let mine = null;
    let last = -1;
    rows.forEach((r, i) => {
      const l = Leaderboard.leagueOf(r.score);
      if (l !== last) {
        last = l;
        const mark = UIController.make('li', 'rt-mark', I18N.t('league_' + LEAGUES[l].id));
        mark.setAttribute('data-league', String(l));
        list.appendChild(mark);
      }
      const li = UIController.make('li', 'rt-row' + (r.me ? ' me' : ''));
      li.appendChild(UIController.make('span', 'rt-num' + (i < 3 ? ' top' : ''), String(i + 1)));
      li.appendChild(UIController.make('span', 'rt-name', r.name));
      if (r.me) {
        li.appendChild(UIController.make('span', 'rt-you', I18N.t('rating_you')));
        mine = li;
      }
      li.appendChild(UIController.make('b', 'rt-score', fmt(r.score)));
      list.appendChild(li);
    });
    box.appendChild(list);
    box.appendChild(UIController.make('p', 'rt-note', I18N.t('rating_note')));
    if (mine) {
      const area = box.closest('.scroll-area') || box;
      requestAnimationFrame(() => {
        area.scrollTop = Math.max(0, mine.offsetTop - area.clientHeight / 2);
      });
    }
  }
}

/* ---------------------------------------------------------
   MiniHelp — «как играть» в каждой мини-игре. Само
   открывается при первом заходе, потом — кнопкой «?».
   --------------------------------------------------------- */
class MiniHelp {
  /* Пример для судоку: одна строка с пропуском и ответом */
  static sudokuExample() {
    const box = UIController.make('div', 'mh-sudoku');
    ['3', '5', '?', '1', '6', '2'].forEach((v) => box.appendChild(UIController.make('span', v === '?' ? 'ask' : '', v)));
    const wrap = UIController.make('div', 'mh-example');
    wrap.appendChild(box);
    wrap.appendChild(UIController.make('p', 'mh-say', I18N.t('mh_sudoku_say')));
    return wrap;
  }

  static show(games, id, done) {
    MiniHelp.hide();
    const parts = I18N.t('mh_' + id).split('|');
    const app = games.app;
    const box = UIController.make('div', 'mini-help');
    box.id = 'mini-help';
    const card = UIController.make('div', 'mh-card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    if (id === 'sudoku') {
      card.appendChild(UIController.make('h3', 'mh-title', I18N.t('mg_' + id)));
    } else {
      const head = UIController.make('div', 'mh-head');
      const art = UIController.make('canvas', 'mh-art');
      MiniGames.drawIcon(art, id, app.profile.getSelectedSkin(), app.profile.getSetting('theme'));
      head.appendChild(art);
      head.appendChild(UIController.make('h3', 'mh-title', I18N.t('mg_' + id)));
      card.appendChild(head);
    }
    card.appendChild(UIController.make('p', 'mh-goal', parts[0]));
    if (id === 'sudoku') {
      card.appendChild(MiniHelp.sudokuExample());
    }
    const list = UIController.make('ul', 'mh-rules');
    parts.slice(1).forEach((t) => list.appendChild(UIController.make('li', '', t)));
    card.appendChild(list);
    const ok = UIController.make('button', 'menu-btn primary', I18N.t('mh_ok'));
    ok.type = 'button';
    ok.addEventListener('click', () => {
      app.audio.play('ui');
      MiniHelp.hide();
      const h = games.store().help;
      if (!h[id]) {
        h[id] = 1;
        app.profile.save();
      }
      if (done) {
        done();
      }
    });
    card.appendChild(ok);
    box.appendChild(card);
    document.getElementById('mini').appendChild(box);
  }

  static hide() {
    const old = document.getElementById('mini-help');
    if (old) {
      old.remove();
      return true;
    }
    return false;
  }
}

/* ---------------------------------------------------------
   SkinTry — проба стиля в магазине (4.7)
   Маленькое поле и три фигуры: переставь их, сожги ряды и посмотри,
   как стиль выглядит в игре. Это витрина, а не режим: очков, монет и
   опыта нет, каждый стиль — одна проба в день, всего не больше трёх
   проб в день. Проба считается с первой поставленной фигуры.
   --------------------------------------------------------- */
class SkinTry {
  static get PER_DAY() {
    return 3;
  }

  /* Сколько проб осталось сегодня; часы назад новый день не дают */
  static left(profile) {
    const t = SkinTry.data(profile);
    return Math.max(0, SkinTry.PER_DAY - t.ids.length);
  }

  static data(profile) {
    const skins = profile.section('skins');
    const today = DateUtil.localKey();
    if (!skins.trial || typeof skins.trial.day !== 'string' || !Array.isArray(skins.trial.ids)) {
      skins.trial = { day: today, ids: [] };
    }
    if (skins.trial.day < today) {
      skins.trial = { day: today, ids: [] };
    }
    return skins.trial;
  }

  static can(profile, id) {
    return !profile.isSkinOwned(id) && SkinTry.left(profile) > 0 && SkinTry.data(profile).ids.indexOf(id) === -1;
  }

  constructor(app, id, theme, onEnd) {
    this.app = app;
    this.id = id;
    this.theme = theme;
    this.onEnd = onEnd;
    this.counted = false;
    this.anim = 0;
    this.fading = [];
    this.drag = null;
    this.sprites = {};
    /* У каждого второго стиля поле зеркальное — не одно и то же */
    const flip = CONFIG.SKINS.findIndex((s) => s.id === id) % 2 === 1;
    const rows = ['........', '........', '........', '4.......', '22.33355', '11...335', '1144..55', '6644..77'];
    this.cells = rows.map((r) => (flip ? r.split('').reverse().join('') : r)).join('').split('').map((ch) => (ch === '.' ? -1 : Number(ch) - 1));
    this.pieces = [
      { cells: [[0, 0], [0, 1], [0, 2]], w: 3, h: 1, c: 4 },
      { cells: [[0, 0], [0, 1], [1, 0], [1, 1]], w: 2, h: 2, c: 2 },
      { cells: [[0, 0], [1, 0]], w: 1, h: 2, c: 0 }
    ];
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'skin-try-board no-fx';
    this.W = 320;
    this.H = 408;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.W * this.dpr;
    this.canvas.height = this.H * this.dpr;
    this.ctx = this.canvas.getContext('2d');
    this.canvas.addEventListener('click', (e) => e.stopPropagation());
    this.canvas.addEventListener('pointerdown', (e) => this.down(e));
    this.canvas.addEventListener('pointermove', (e) => this.move(e));
    this.canvas.addEventListener('pointerup', (e) => this.up(e));
    this.canvas.addEventListener('pointercancel', () => {
      this.drag = null;
      this.draw();
    });
    this.draw();
  }

  point(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * this.W / r.width, y: (e.clientY - r.top) * this.H / r.height };
  }

  down(e) {
    if (this.drag) {
      return;
    }
    const p = this.point(e);
    const i = Math.floor(p.x / (this.W / 3));
    if (p.y < this.W || !this.pieces[i] || this.pieces[i].used) {
      return;
    }
    e.preventDefault();
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* старый WebView — фигура всё равно тянется, пока палец на поле */
    }
    this.drag = { i: i, id: e.pointerId, x: p.x, y: p.y };
    this.app.audio.play('pick');
    this.draw();
  }

  move(e) {
    if (!this.drag || e.pointerId !== this.drag.id) {
      return;
    }
    const p = this.point(e);
    this.drag.x = p.x;
    this.drag.y = p.y;
    this.draw();
  }

  /* Верхний левый угол фигуры: она выше пальца, как в игре */
  corner() {
    const p = this.pieces[this.drag.i];
    const s = this.W / 8;
    return { x: this.drag.x - p.w * s / 2, y: this.drag.y - (p.h + 0.8) * s };
  }

  target() {
    const s = this.W / 8;
    const at = this.corner();
    const p = this.pieces[this.drag.i];
    const col = Math.round(at.x / s);
    const row = Math.round(at.y / s);
    const ok = p.cells.every((q) => {
      const r = row + q[0];
      const c = col + q[1];
      return r >= 0 && c >= 0 && r < 8 && c < 8 && this.cells[r * 8 + c] === -1;
    });
    return ok ? { row: row, col: col } : null;
  }

  up(e) {
    if (!this.drag || e.pointerId !== this.drag.id) {
      return;
    }
    const p = this.pieces[this.drag.i];
    const t = this.target();
    this.drag = null;
    if (!t) {
      this.app.audio.play('return');
      this.draw();
      return;
    }
    if (!this.counted) {
      this.counted = true;
      const d = SkinTry.data(this.app.profile);
      if (d.ids.indexOf(this.id) === -1) {
        d.ids.push(this.id);
      }
      this.app.profile.saveNow();
    }
    p.cells.forEach((q) => {
      this.cells[(t.row + q[0]) * 8 + t.col + q[1]] = p.c;
    });
    p.used = true;
    this.app.audio.play('place');
    this.app.haptics.vibrate('tap');
    this.clearLines();
    this.draw();
    if (this.pieces.every((x) => x.used)) {
      setTimeout(() => this.onEnd(), 450);
    }
  }

  clearLines() {
    const gone = new Set();
    let lines = 0;
    for (let i = 0; i < 8; i++) {
      const row = [];
      const col = [];
      for (let j = 0; j < 8; j++) {
        row.push(i * 8 + j);
        col.push(j * 8 + i);
      }
      [row, col].forEach((line) => {
        if (line.every((k) => this.cells[k] !== -1)) {
          lines += 1;
          line.forEach((k) => gone.add(k));
        }
      });
    }
    if (!lines) {
      return;
    }
    this.app.audio.play('clear', lines);
    this.fading = Array.from(gone).map((k) => ({ k: k, c: this.cells[k] }));
    gone.forEach((k) => {
      this.cells[k] = -1;
    });
    this.fadeT0 = performance.now();
    const step = () => {
      this.draw();
      if (performance.now() - this.fadeT0 < 320 && this.canvas.isConnected) {
        requestAnimationFrame(step);
      } else {
        this.fading = [];
        this.draw();
      }
    };
    requestAnimationFrame(step);
  }

  sprite(c) {
    if (!this.sprites[c]) {
      this.sprites[c] = SpriteCache.renderCell({ k: 'b', c: c }, this.id, 80, this.theme);
    }
    return this.sprites[c];
  }

  shape(p, x, y, s, alpha) {
    this.ctx.globalAlpha = alpha;
    p.cells.forEach((q) => this.ctx.drawImage(this.sprite(p.c), x + q[1] * s, y + q[0] * s, s, s));
    this.ctx.globalAlpha = 1;
  }

  draw() {
    const ctx = this.ctx;
    const s = this.W / 8;
    const own = CONFIG.SKIN_BOARDS[this.id];
    const light = this.theme === 'light';
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = own ? own.bg : light ? '#c4b8ee' : 'rgba(20, 16, 60, 0.9)';
    SpriteCache.roundRect(ctx, 0, 0, this.W, this.W, 14);
    ctx.fill();
    ctx.fillStyle = own ? own.cell : light ? '#e6e0f6' : 'rgba(44, 38, 112, 0.62)';
    for (let k = 0; k < 64; k++) {
      SpriteCache.roundRect(ctx, (k % 8) * s + 2, Math.floor(k / 8) * s + 2, s - 4, s - 4, 6);
      ctx.fill();
    }
    for (let k = 0; k < 64; k++) {
      if (this.cells[k] !== -1) {
        ctx.drawImage(this.sprite(this.cells[k]), (k % 8) * s, Math.floor(k / 8) * s, s, s);
      }
    }
    if (this.fading.length) {
      const t = Math.min(1, (performance.now() - this.fadeT0) / 300);
      ctx.globalAlpha = 1 - t;
      this.fading.forEach((f) => {
        const z = s * (1 - t * 0.5);
        ctx.drawImage(this.sprite(f.c), (f.k % 8) * s + (s - z) / 2, Math.floor(f.k / 8) * s + (s - z) / 2, z, z);
      });
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 3; i++) {
      const p = this.pieces[i];
      if (p.used || (this.drag && this.drag.i === i)) {
        continue;
      }
      const z = 30;
      this.shape(p, this.W / 6 * (i * 2 + 1) - p.w * z / 2, this.W + 46 - p.h * z / 2, z, 1);
    }
    if (this.drag) {
      const p = this.pieces[this.drag.i];
      const t = this.target();
      if (t) {
        this.shape(p, t.col * s, t.row * s, s, 0.4);
      }
      const at = this.corner();
      this.shape(p, at.x, at.y, s, 0.95);
    }
  }
}
/* =========================================================
   Put Block 5.0 — game_part2e_season.js
   Времена года, загадка «Один ход», вызов другу кодом и
   картинка лучшего хода. Без сервера: всё считается на телефоне.
   ========================================================= */

Object.assign(I18N.ru, {
  season_title: 'Время года', season_hint: 'Меняет цвета, то, что летает в меню, и сезонную шапку кубика',
  season_pick: 'Выбрать', season_auto: 'Само', season_auto_d: 'по календарю', season_winter: 'Зима', season_winter_d: 'снег', season_spring: 'Весна', season_spring_d: 'цветы',
  season_summer: 'Лето', season_summer_d: 'светлячки', season_autumn: 'Осень', season_autumn_d: 'листья', season_off: 'Выкл', season_off_d: 'обычный вид',
  gift_title: 'Новогодний подарок', gift_text: 'Стиль «Снежный» и шапка для кубика: она меняется вместе с временем года. До 10 января.', gift_take: 'Забрать подарок', gift_done: 'С Новым годом!', gift_done_text: 'Снежные блоки и шапка уже надеты',
  skin_snow: 'Снежный',
  helpers_none: 'Здесь без помощников', helpers_none_d: 'Так у всех одинаковые условия',
  one_chip: 'Один ход', one_chip_d: 'загадка дня', one_task: 'Поставь одну фигуру и сожги {n} линии сразу', one_task4: 'Поставь одну фигуру и сожги {n} линий сразу',
  one_stat: 'Загадка дня · Серия: {s}', one_stat_free: 'Решено загадок: {n}', one_miss0: 'Ни одной линии. Попробуй ещё', one_miss1: 'Сгорит только 1 линия. Нужно {n}', one_miss: 'Сгорят только {k} линии. Нужно {n}',
  one_hint: 'Подсказка', one_win: 'Партия спасена!', one_win_day: 'Загадка дня решена. Серия: {s}. +{c} монет', one_win_free: 'Решено загадок: {n}', one_more: 'Ещё загадка',
  mg_onemove: 'Один ход', mg_onemove_desc: 'Спаси партию одной фигурой', mg_onemove_best: 'Решено: {n}',
  mh_onemove: 'Спаси партию одним ходом.|Внизу три фигуры, но поставить можно только одну|Найди место, где сгорит сразу несколько линий|Ошибся? Ход вернётся, думай дальше',
  friend_title: 'Вызов другу', friend_tile: 'Одинаковые фигуры', friend_text: 'Вы играете одними и теми же фигурами. У кого больше очков, тот и победил.',
  friend_new: 'Начать новый вызов', friend_or: 'Друг прислал код?', friend_join: 'Играть по коду', friend_ph: 'PB2-…', friend_bad: 'Код не подошёл. Проверь буквы',
  friend_hud: 'Вызов', friend_hud_rival: 'Друг: {n}', friend_yours: 'Твой результат', friend_send: 'Отправить другу', friend_copied: 'Код скопирован', friend_code: 'Код: {c}',
  friend_win: 'Ты победил!', friend_lose: 'Друг пока впереди', friend_draw: 'Ничья!', friend_vs: 'Ты {a}, друг {b}',
  friend_msg: 'Обгони меня в Put Block! У меня {n}. Открой игру: Ещё → Вызов другу, код {c} https://gamingrustudio.github.io',
  best_btn: 'Лучший ход', best_card: 'Мой лучший ход', best_lines: '{n} линии сразу!', best_lines1: 'Комбо ×{n}!', best_lines4: '{n} линий сразу!', best_msg: 'Мой лучший ход в Put Block! https://gamingrustudio.github.io',
  world: 'Мир {n}', world_1: 'Луг', world_2: 'Река', world_3: 'Лес', world_4: 'Каньон', world_5: 'Ледник', world_6: 'Вулкан', world_shut: 'Откроется после этапа {n}',
  duel_help: 'Ходит тот, у кого рамка жёлтая'
});
Object.assign(I18N.en, {
  season_title: 'Season', season_hint: 'Changes colours, what drifts in the menu and the season hat',
  season_pick: 'Choose', season_auto: 'Auto', season_auto_d: 'by calendar', season_winter: 'Winter', season_winter_d: 'snow', season_spring: 'Spring', season_spring_d: 'flowers',
  season_summer: 'Summer', season_summer_d: 'fireflies', season_autumn: 'Autumn', season_autumn_d: 'leaves', season_off: 'Off', season_off_d: 'plain look',
  gift_title: 'New Year gift', gift_text: 'The Snowy style and a hat for the cube that changes with the season. Until January 10.', gift_take: 'Take the gift', gift_done: 'Happy New Year!', gift_done_text: 'Snowy blocks and the hat are on',
  skin_snow: 'Snowy',
  helpers_none: 'No helpers here', helpers_none_d: 'So everyone plays on equal terms',
  one_chip: 'One move', one_chip_d: 'daily puzzle', one_task: 'Place one piece and clear {n} lines at once', one_task4: 'Place one piece and clear {n} lines at once',
  one_stat: 'Daily puzzle · Streak: {s}', one_stat_free: 'Puzzles solved: {n}', one_miss0: 'No lines. Try again', one_miss1: 'Only 1 line clears. You need {n}', one_miss: 'Only {k} lines clear. You need {n}',
  one_hint: 'Hint', one_win: 'Game saved!', one_win_day: 'Daily puzzle solved. Streak: {s}. +{c} coins', one_win_free: 'Puzzles solved: {n}', one_more: 'Another puzzle',
  mg_onemove: 'One move', mg_onemove_desc: 'Save the game with one piece', mg_onemove_best: 'Solved: {n}',
  mh_onemove: 'Save the game with one move.|There are three pieces, but you can place only one|Find the spot that clears several lines at once|Wrong spot? The piece comes back, think again',
  friend_title: 'Challenge a friend', friend_tile: 'Same pieces for both', friend_text: 'You both play with the same pieces. The higher score wins.',
  friend_new: 'Start a new challenge', friend_or: 'Got a code from a friend?', friend_join: 'Play this code', friend_ph: 'PB2-…', friend_bad: 'This code does not work. Check the letters',
  friend_hud: 'Challenge', friend_hud_rival: 'Friend: {n}', friend_yours: 'Your result', friend_send: 'Send to a friend', friend_copied: 'Code copied', friend_code: 'Code: {c}',
  friend_win: 'You win!', friend_lose: 'Your friend is ahead', friend_draw: 'A draw!', friend_vs: 'You {a}, friend {b}',
  friend_msg: 'Beat me in Put Block! I have {n}. Open the game: More → Challenge a friend, code {c} https://gamingrustudio.github.io',
  best_btn: 'Best move', best_card: 'My best move', best_lines: '{n} lines at once!', best_lines1: 'Combo ×{n}!', best_lines4: '{n} lines at once!', best_msg: 'My best move in Put Block! https://gamingrustudio.github.io',
  world: 'World {n}', world_1: 'Meadow', world_2: 'River', world_3: 'Forest', world_4: 'Canyon', world_5: 'Glacier', world_6: 'Volcano', world_shut: 'Opens after stage {n}',
  duel_help: 'The yellow frame shows whose turn it is'
});

/* ---------------------------------------------------------
   Seasons — время года: само по календарю или по выбору.
   Цвета меняет CSS (body[data-season]), летает не больше
   14 картинок, только в меню и только через transform.
   --------------------------------------------------------- */
class Seasons {
  constructor(app) {
    this.app = app;
    this.list = ['auto', 'winter', 'spring', 'summer', 'autumn', 'off'];
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-season-choice]');
      if (b) {
        app.audio.play('ui');
        app.profile.setSetting('season', b.getAttribute('data-season-choice'));
        this.apply();
        this.render();
      }
    });
  }

  /* По календарю: декабрь–февраль зима, март–май весна и так далее */
  static byMonth(month) {
    return ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][month];
  }

  get choice() {
    const v = this.app.profile.getSetting('season');
    return this.list.indexOf(v) === -1 ? 'auto' : v;
  }

  get now() {
    return this.choice === 'auto' ? Seasons.byMonth(new Date().getMonth()) : this.choice;
  }

  static icon(id) {
    const s = (body) => '<svg viewBox="0 0 32 32" aria-hidden="true">' + body + '</svg>';
    switch (id) {
      case 'winter': return s('<g stroke="#bfe8ff" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M16 3v26M4.7 9.5l22.6 13M27.3 9.5l-22.6 13"/><path d="M12.5 5.5 16 9l3.5-3.5M12.5 26.5 16 23l3.5 3.5M5 14.5l4.5-1.3L8 8.5M27 17.5l-4.5 1.3L24 23.5M27 14.5l-4.5-1.3L24 8.5M5 17.5l4.5 1.3L8 23.5"/></g>');
      case 'spring': return s('<g fill="#ff9ec4"><circle cx="16" cy="8" r="5.5"/><circle cx="24" cy="14" r="5.5"/><circle cx="21" cy="23.5" r="5.5"/><circle cx="11" cy="23.5" r="5.5"/><circle cx="8" cy="14" r="5.5"/></g><circle cx="16" cy="16.5" r="4.5" fill="#ffd64f"/>');
      case 'summer': return s('<circle cx="16" cy="16" r="7" fill="#ffd64f"/><g stroke="#ffb52e" stroke-width="2.8" stroke-linecap="round"><path d="M16 2.5v3.5M16 26v3.5M2.5 16H6M26 16h3.5M6.5 6.5 9 9M23 23l2.5 2.5M25.5 6.5 23 9M9 23l-2.5 2.5"/></g>');
      case 'autumn': return s('<path d="M27 4C12 4 5 11 5 20c0 3 1 5 2 6 2-7 7-12 13-14-5 4-9 9-11 16 11 1 19-7 18-24z" fill="#f08a34"/><path d="M7 28c2-7 7-12.5 13-16" stroke="#a3471a" stroke-width="1.8" fill="none" stroke-linecap="round"/>');
      case 'off': return s('<circle cx="16" cy="16" r="11" fill="none" stroke="#8fa0d6" stroke-width="2.6"/><path d="M8.5 8.5l15 15" stroke="#8fa0d6" stroke-width="2.6"/>');
      default: return s('<rect x="4" y="6" width="24" height="22" rx="5" fill="#e9efff"/><path d="M4 11a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v2H4z" fill="#ff6b5e"/><path d="M10 3.5v5M22 3.5v5" stroke="#1b2452" stroke-width="2.6" stroke-linecap="round"/><g fill="#1b2452"><circle cx="11" cy="18" r="1.8"/><circle cx="16" cy="18" r="1.8"/><circle cx="21" cy="18" r="1.8"/><circle cx="11" cy="23" r="1.8"/><circle cx="16" cy="23" r="1.8"/></g>');
    }
  }

  apply() {
    const now = this.now;
    document.body.setAttribute('data-season', now);
    /* сезонная шапка кубика переодевается вместе с меню */
    if (this.app.mascot) {
      this.app.mascot.changed();
    }
    const fall = document.getElementById('season-fall');
    if (fall) {
      fall.textContent = '';
      const n = now === 'off' || Renderer.reducedMotion ? 0 : this.app.weakDevice ? 7 : 14;
      for (let i = 0; i < n; i++) {
        const el = document.createElement('i');
        /* места и скорости разложены ровно, без кучи в одном углу */
        const size = 12 + (i * 7) % 15;
        el.style.cssText = 'left:' + ((i * 61 + 7) % 97) + '%;width:' + size + 'px;height:' + size + 'px;--sway:' + (i % 2 ? 1 : -1) * (16 + (i * 11) % 30) + 'px;animation-duration:' + (9 + (i * 5) % 8) + 's;animation-delay:-' + ((i * 37) % 130) / 10 + 's;opacity:' + (0.55 + (i % 4) * 0.13).toFixed(2);
        fall.appendChild(el);
      }
    }
    const chip = document.getElementById('season-chip-icon');
    if (chip) {
      chip.innerHTML = Seasons.icon(now === 'off' ? 'auto' : now);
    }
    this.dot();
  }

  /* Новогодний подарок: с 20 декабря по 10 января, один раз */
  get giftOpen() {
    const d = new Date();
    const day = (d.getMonth() + 1) * 100 + d.getDate();
    return (day >= 1220 || day <= 110) && !this.app.profile.section('season').gift;
  }

  dot() {
    const dot = document.getElementById('season-dot');
    if (dot) {
      dot.hidden = !this.giftOpen;
    }
  }

  takeGift() {
    if (!this.giftOpen) {
      return;
    }
    const p = this.app.profile;
    p.section('season').gift = String(new Date().getFullYear());
    const skins = p.section('skins');
    if (skins.owned.indexOf('snow') === -1) {
      skins.owned.push('snow');
    }
    skins.selected = 'snow';
    const cube = p.section('mascot');
    if (cube.owned.indexOf('winter') === -1) {
      cube.owned.push('winter');
    }
    cube.on.head = 'winter';
    p.saveNow();
    this.app.audio.play('reward');
    this.app.renderer.setStyle('snow', p.getSetting('theme'));
    this.app.ui.closeModal('modal-season');
    this.app.refreshMenu();
    this.dot();
    this.app.mascot.cheer(true);
    this.app.ui.toast('🎁', I18N.t('gift_done'), I18N.t('gift_done_text'), 0, 3500);
  }

  render() {
    const box = document.getElementById('season-list');
    box.textContent = '';
    this.list.forEach((id) => {
      const b = UIController.make('button', 'season-card' + (id === this.choice ? ' active' : ''));
      b.type = 'button';
      b.setAttribute('data-season-choice', id);
      b.setAttribute('aria-pressed', id === this.choice ? 'true' : 'false');
      const pic = UIController.make('span', 'season-pic s-' + id);
      pic.innerHTML = Seasons.icon(id);
      b.appendChild(pic);
      b.appendChild(UIController.make('b', '', I18N.t('season_' + id)));
      b.appendChild(UIController.make('small', '', I18N.t('season_' + id + '_d')));
      box.appendChild(b);
    });
    document.getElementById('season-gift').hidden = !this.giftOpen;
  }

  open() {
    this.render();
    this.app.ui.openModal('modal-season');
  }
}

/* ---------------------------------------------------------
   OnePuzzle — загадка «Один ход». Поле строится от ответа:
   сначала место фигуры и линии, которые она закроет, потом
   случайные блоки вокруг. Перебор проверяет, что лучшее место одно.
   --------------------------------------------------------- */
class OnePuzzle {
  static lines(occ, shape, r, c) {
    const own = {};
    for (let i = 0; i < shape.cells.length; i++) {
      const k = (r + shape.cells[i][0]) * 8 + c + shape.cells[i][1];
      if (occ[k]) {
        return -1;
      }
      own[k] = 1;
    }
    let n = 0;
    for (let a = 0; a < 8; a++) {
      let row = true;
      let col = true;
      for (let b = 0; b < 8; b++) {
        row = row && !!(occ[a * 8 + b] || own[a * 8 + b]);
        col = col && !!(occ[b * 8 + a] || own[b * 8 + a]);
      }
      n += (row ? 1 : 0) + (col ? 1 : 0);
    }
    return n;
  }

  static full(occ) {
    for (let a = 0; a < 8; a++) {
      let row = true;
      let col = true;
      for (let b = 0; b < 8; b++) {
        row = row && !!occ[a * 8 + b];
        col = col && !!occ[b * 8 + a];
      }
      if (row || col) {
        return true;
      }
    }
    return false;
  }

  static make(seed) {
    const rng = new SeededRandom('one-' + seed);
    const pool = SHAPES.all.filter((s) => s.size >= 3 && s.size <= 5);
    let last = null;
    for (let t = 0; t < 400; t++) {
      const shape = rng.pick(pool);
      const r0 = rng.int(0, 8 - shape.h);
      const c0 = rng.int(0, 8 - shape.w);
      const mine = {};
      shape.cells.forEach((p) => { mine[(r0 + p[0]) * 8 + c0 + p[1]] = 1; });
      /* линии, которые закроет фигура */
      const rows = shape.cells.map((p) => r0 + p[0]).filter((v, i, a) => a.indexOf(v) === i);
      const cols = shape.cells.map((p) => c0 + p[1]).filter((v, i, a) => a.indexOf(v) === i);
      const lines = rng.shuffle(rows.map((v) => ['r', v]).concat(cols.map((v) => ['c', v]))).slice(0, rng.int(2, 4));
      if (lines.length < 2) {
        continue;
      }
      const occ = new Array(64).fill(0);
      lines.forEach((l) => {
        for (let k = 0; k < 8; k++) {
          const i = l[0] === 'r' ? l[1] * 8 + k : k * 8 + l[1];
          if (!mine[i]) {
            occ[i] = 1;
          }
        }
      });
      for (let i = 0; i < 64; i++) {
        if (!occ[i] && !mine[i] && rng.next() < 0.42) {
          occ[i] = 1;
          if (OnePuzzle.full(occ)) {
            occ[i] = 0;
          }
        }
      }
      if (OnePuzzle.full(occ)) {
        continue;
      }
      const others = rng.shuffle(pool.filter((s) => s.id !== shape.id)).slice(0, 2);
      const tray = rng.shuffle([shape].concat(others));
      let best = 0;
      let count = 0;
      tray.forEach((s) => {
        for (let r = 0; r <= 8 - s.h; r++) {
          for (let c = 0; c <= 8 - s.w; c++) {
            const n = OnePuzzle.lines(occ, s, r, c);
            if (n > best) {
              best = n;
              count = 1;
            } else if (n === best) {
              count++;
            }
          }
        }
      });
      if (best < 2) {
        continue;
      }
      const goal = OnePuzzle.lines(occ, shape, r0, c0);
      if (goal !== best) {
        continue;
      }
      last = { cells: occ.map((v) => (v ? rng.int(0, 6) : -1)), occ: occ, tray: tray.map((s) => ({ shape: s, color: rng.int(0, 6) })), goal: best, answer: { i: tray.indexOf(shape), r: r0, c: c0 } };
      if (count === 1) {
        return last;
      }
    }
    return last;
  }
}

class MiniOneMove extends MiniGameBase {
  start() {
    if (!Profile.isPlainObject(this.store.onemove)) {
      this.store.onemove = { date: '', streak: 0, total: 0 };
    }
    this.data = this.store.onemove;
    this.task = this.el('p', 'one-task', '');
    this.root.appendChild(this.task);
    const wrap = this.el('div', 'mg-center one-wrap');
    this.canvas = this.el('canvas', 'mg-canvas mg-touch');
    wrap.appendChild(this.canvas);
    this.root.appendChild(wrap);
    this.note = this.el('p', 'one-note', '');
    this.root.appendChild(this.note);
    this.hintBtn = this.el('button', 'menu-btn one-hint', I18N.t('one_hint'));
    this.hintBtn.type = 'button';
    this.hintBtn.addEventListener('click', () => {
      this.sound('ui');
      this.hint = true;
      this.draw();
    });
    this.root.appendChild(this.hintBtn);
    const w = Math.max(220, this.root.clientWidth - 24);
    const h = Math.max(260, this.root.clientHeight - 150);
    this.cell = Math.floor(Math.min(w / 8.2, h / 11.2, 54));
    this.w = this.cell * 8.2;
    this.h = this.cell * 11.2;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const skin = this.app.profile.getSelectedSkin();
    const theme = this.app.profile.getSetting('theme');
    this.sprites = CONFIG.COLORS.map((x, i) => SpriteCache.renderCell({ k: 'b', c: i }, skin, Math.round(this.cell * dpr), theme));
    this.bind();
    this.next();
  }

  get dayOpen() {
    /* часы перевели назад: вчерашняя загадка второй раз монет не даёт */
    return String(this.data.date) < DateUtil.localKey();
  }

  next() {
    this.clearTimers();
    this.day = this.dayOpen;
    this.puzzle = OnePuzzle.make(this.day ? 'day-' + DateUtil.localKey() : 'free-' + this.data.total);
    this.cells = this.puzzle.cells.slice();
    this.drag = null;
    this.done = false;
    this.hint = false;
    this.fails = 0;
    this.flash = null;
    this.hintBtn.style.visibility = 'hidden';
    this.note.textContent = '';
    this.setStat(this.day ? I18N.t('one_stat', { s: this.data.streak }) : I18N.t('one_stat_free', { n: this.data.total }));
    this.task.textContent = I18N.t(this.puzzle.goal > 4 ? 'one_task4' : 'one_task', { n: this.puzzle.goal });
    this.draw();
  }

  slot(i) {
    return { x: this.w * (i * 2 + 1) / 6, y: this.cell * 9.8 };
  }

  bind() {
    const at = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / rect.width * this.w, y: (e.clientY - rect.top) / rect.height * this.h };
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      const p = at(e);
      if (this.done || this.drag || p.y < this.cell * 8.4) {
        return;
      }
      const i = Math.max(0, Math.min(2, Math.floor(p.x / (this.w / 3))));
      this.drag = { id: e.pointerId, i: i, x: p.x, y: p.y };
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (err) {
        /* указатель уже отпущен */
      }
      this.sound('pick');
      this.vibrate('tap');
      this.draw();
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.drag && this.drag.id === e.pointerId) {
        const p = at(e);
        this.drag.x = p.x;
        this.drag.y = p.y;
        this.draw();
      }
    });
    const end = (e) => {
      if (this.drag && this.drag.id === e.pointerId) {
        const t = e.type === 'pointerup' ? this.target() : null;
        const i = this.drag.i;
        this.drag = null;
        if (t) {
          this.place(i, t);
        } else {
          this.sound('return');
          this.draw();
        }
      }
    };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  dragPos() {
    const s = this.puzzle.tray[this.drag.i].shape;
    return { shape: s, x: this.drag.x - s.w * this.cell / 2, y: this.drag.y - (s.h + 1) * this.cell };
  }

  target() {
    const d = this.dragPos();
    const c = Math.round((d.x - this.cell * 0.1) / this.cell);
    const r = Math.round((d.y - this.cell * 0.1) / this.cell);
    if (r < 0 || c < 0 || r + d.shape.h > 8 || c + d.shape.w > 8 || OnePuzzle.lines(this.puzzle.occ, d.shape, r, c) < 0) {
      return null;
    }
    return { r: r, c: c, shape: d.shape };
  }

  place(i, t) {
    const n = OnePuzzle.lines(this.puzzle.occ, t.shape, t.r, t.c);
    const color = this.puzzle.tray[i].color;
    t.shape.cells.forEach((p) => { this.cells[(t.r + p[0]) * 8 + t.c + p[1]] = color; });
    this.used = i;
    this.done = true;
    this.sound('place');
    if (n < this.puzzle.goal) {
      /* мимо: показываем, где стояла, и возвращаем фигуру */
      this.fails += 1;
      this.note.textContent = I18N.t(n === 0 ? 'one_miss0' : n === 1 ? 'one_miss1' : 'one_miss', { k: n, n: this.puzzle.goal });
      this.vibrate('gameover');
      this.draw();
      this.later(() => {
        this.cells = this.puzzle.cells.slice();
        this.used = -1;
        this.done = false;
        this.sound('return');
        if (this.fails >= 2) {
          this.hintBtn.style.visibility = 'visible';
        }
        this.draw();
      }, 900);
      return;
    }
    this.note.textContent = '';
    this.hintBtn.style.visibility = 'hidden';
    const lit = {};
    for (let a = 0; a < 8; a++) {
      let row = true;
      let col = true;
      for (let b = 0; b < 8; b++) {
        row = row && this.cells[a * 8 + b] >= 0;
        col = col && this.cells[b * 8 + a] >= 0;
      }
      for (let b = 0; b < 8; b++) {
        if (row) { lit[a * 8 + b] = 1; }
        if (col) { lit[b * 8 + a] = 1; }
      }
    }
    this.flash = lit;
    this.draw();
    this.sound('clear', n, 3);
    this.vibrate('reward');
    this.later(() => {
      Object.keys(lit).forEach((k) => { this.cells[k] = -1; });
      this.flash = null;
      this.draw();
    }, 420);
    let text;
    this.data.total += 1;
    if (this.day) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      this.data.streak = this.data.date === DateUtil.localKey(y) ? this.data.streak + 1 : 1;
      this.data.date = DateUtil.localKey();
      const coins = 10 + 5 * Math.min(4, this.data.streak - 1);
      this.app.profile.addCoins(coins, 'minigame');
      text = I18N.t('one_win_day', { s: this.data.streak, c: coins });
    } else {
      text = I18N.t('one_win_free', { n: this.data.total });
    }
    this.save();
    this.app.extras.dots();
    this.later(() => {
      this.sound('win');
      this.overlay(I18N.t('one_win'), text, I18N.t('one_more'), () => this.next(), I18N.t('to_menu'), () => this.app.goMenu());
    }, 1000);
  }

  piece(sprite, s, x, y, size, alpha) {
    this.ctx.globalAlpha = alpha;
    s.cells.forEach((p) => this.ctx.drawImage(sprite, x + p[1] * size, y + p[0] * size, size, size));
    this.ctx.globalAlpha = 1;
  }

  draw() {
    const ctx = this.ctx;
    const c = this.cell;
    const o = c * 0.1;
    const light = this.app.profile.getSetting('theme') === 'light';
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.fillStyle = light ? '#c9d4f0' : '#0a0e20';
    SpriteCache.roundRect(ctx, 0, 0, c * 8.2, c * 8.2, c * 0.25);
    ctx.fill();
    for (let i = 0; i < 64; i++) {
      const x = o + (i % 8) * c;
      const y = o + Math.floor(i / 8) * c;
      if (this.cells[i] >= 0) {
        ctx.drawImage(this.sprites[this.cells[i]], x, y, c, c);
      } else {
        ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.06)';
        SpriteCache.roundRect(ctx, x + c * 0.05, y + c * 0.05, c * 0.9, c * 0.9, c * 0.14);
        ctx.fill();
      }
      if (this.flash && this.flash[i]) {
        ctx.fillStyle = 'rgba(255, 240, 180, 0.8)';
        ctx.fillRect(x, y, c, c);
      }
    }
    const a = this.puzzle.answer;
    if (this.hint && !this.done) {
      ctx.strokeStyle = '#ffd15c';
      ctx.lineWidth = 3;
      this.puzzle.tray[a.i].shape.cells.forEach((p) => {
        SpriteCache.roundRect(ctx, o + (a.c + p[1]) * c + 3, o + (a.r + p[0]) * c + 3, c - 6, c - 6, c * 0.14);
        ctx.stroke();
      });
    }
    this.puzzle.tray.forEach((p, i) => {
      const s = this.slot(i);
      ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.75)' : 'rgba(150, 175, 255, 0.09)';
      SpriteCache.roundRect(ctx, s.x - this.w / 6 + 4, c * 8.55, this.w / 3 - 8, c * 2.5, c * 0.3);
      ctx.fill();
      if ((this.drag && this.drag.i === i) || (this.done && this.used === i)) {
        return;
      }
      const size = Math.min(c * 0.6, c * 2.1 / Math.max(p.shape.w, p.shape.h));
      this.piece(this.sprites[p.color], p.shape, s.x - p.shape.w * size / 2, s.y - p.shape.h * size / 2, size, 1);
    });
    if (this.drag) {
      const d = this.dragPos();
      const t = this.target();
      const sprite = this.sprites[this.puzzle.tray[this.drag.i].color];
      if (t) {
        this.piece(sprite, t.shape, o + t.c * c, o + t.r * c, c, 0.4);
      }
      this.piece(sprite, d.shape, d.x, d.y, c, 1);
    }
  }
}

/* ---------------------------------------------------------
   FriendCode — вызов другу. PB2- + 4 знака (какие фигуры) +
   4 знака (очки) + 2 знака проверки. Фигуры зависят только от
   кода, а не от поля, поэтому у обоих они одинаковые.
   --------------------------------------------------------- */
class FriendCode {
  static encode(seed, score) {
    const abc = LevelCode.ABC;
    let v = Math.max(0, Math.min(16777215, Math.round(score)));
    let tail = '';
    for (let i = 0; i < 4; i++) {
      tail = abc[v & 63] + tail;
      v = Math.floor(v / 64);
    }
    return 'PB2-' + seed + tail + LevelCode.sum(seed + tail);
  }

  static decode(text) {
    const m = /pb2\s*[-–—]\s*([A-Za-z0-9_-]{10})/i.exec(String(text || ''));
    if (!m || LevelCode.sum(m[1].slice(0, 8)) !== m[1].slice(8)) {
      return null;
    }
    let score = 0;
    for (let i = 4; i < 8; i++) {
      score = score * 64 + LevelCode.ABC.indexOf(m[1][i]);
    }
    return { seed: m[1].slice(0, 4), score: score };
  }

  static newSeed() {
    let s = '';
    for (let i = 0; i < 4; i++) {
      s += LevelCode.ABC[Math.floor(Math.random() * 62)];
    }
    return s;
  }

  static tray(session) {
    const n = session.custom.trays = (session.custom.trays || 0) + 1;
    const rng = new SeededRandom('friend-' + session.custom.friend + '-' + n);
    const out = [];
    for (let i = 0; i < CONFIG.TRAY_SIZE; i++) {
      out.push({ shapeId: SHAPES.pick(rng, Math.min(38, 6 + n * 2)).id, color: rng.int(0, CONFIG.COLORS.length - 1), used: false });
    }
    return out;
  }
}

/* ---------------------------------------------------------
   BestMove — самый большой ход партии: поле в миг перед тем,
   как линии сгорели. Из него делаем картинку для друзей.
   --------------------------------------------------------- */
class BestMove {
  static note(old, board, removal, lines, combo) {
    if (!lines || lines.count < 1 || board.size !== 8) {
      return old;
    }
    const rank = lines.count * 10 + Math.min(9, combo);
    if (rank < 13 || (old && old.rank >= rank)) {
      return old;
    }
    const cells = board.cells.map((c) => (c ? { k: c.k, c: c.c, g: c.g } : null));
    removal.removed.forEach((x) => { cells[x.r * 8 + x.c] = { k: x.cell.k, c: x.cell.c, g: x.cell.g }; });
    return { rank: rank, n: lines.count, combo: combo, cells: cells, rows: lines.rows.slice(), cols: lines.cols.slice() };
  }

  static async share(app) {
    if (!app.bestMove) {
      return;
    }
    /* файл открыт двойным кликом — картинку логотипа сохранить нельзя,
       тогда рисуем без неё */
    const logo = await ResultShare.loadImage('assets/img/logo.webp');
    const blob = (await BestMove.card(app, logo)) || (await BestMove.card(app, null));
    await Extras.send(blob, 'putblock-best-move.png', I18N.t('best_msg'));
  }

  static async card(app, logo) {
    const m = app.bestMove;
    const W = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    const bg = ctx.createRadialGradient(W / 2, 640, 60, W / 2, 640, 1000);
    bg.addColorStop(0, '#2b4a86');
    bg.addColorStop(0.5, '#162350');
    bg.addColorStop(1, '#0a1022');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, 1350);
    if (logo) {
      ctx.drawImage(logo, (W - 360) / 2, 34, 360, 360 * logo.height / logo.width);
    }
    const text = (str, y, size, fill) => {
      ctx.font = '900 ' + size + 'px Rubik, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.14;
      ctx.strokeStyle = '#0a1022';
      ctx.strokeText(str, W / 2, y);
      ctx.fillStyle = fill;
      ctx.fillText(str, W / 2, y);
    };
    text(I18N.t('best_card'), 272, 50, '#dbe4ff');
    text(m.n > 1 ? I18N.t(m.n > 4 ? 'best_lines4' : 'best_lines', { n: m.n }) : I18N.t('best_lines1', { n: m.combo }), 352, 84, '#ffd15c');
    const c = 98;
    const x0 = (W - c * 8) / 2;
    const y0 = 440;
    ctx.fillStyle = '#0a0e20';
    SpriteCache.roundRect(ctx, x0 - 14, y0 - 14, c * 8 + 28, c * 8 + 28, 26);
    ctx.fill();
    const skin = app.profile.getSelectedSkin();
    const cache = {};
    m.cells.forEach((cell, i) => {
      const x = x0 + (i % 8) * c;
      const y = y0 + Math.floor(i / 8) * c;
      if (!cell) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        SpriteCache.roundRect(ctx, x + 4, y + 4, c - 8, c - 8, 14);
        ctx.fill();
        return;
      }
      const key = cell.k + cell.c + cell.g;
      cache[key] = cache[key] || SpriteCache.renderCell(cell, skin, c, 'dark');
      ctx.drawImage(cache[key], x, y, c, c);
    });
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#ffd15c';
    ctx.fillStyle = 'rgba(255, 230, 150, 0.22)';
    const mark = (x, y, w, h) => {
      SpriteCache.roundRect(ctx, x, y, w, h, 16);
      ctx.fill();
      ctx.stroke();
    };
    m.rows.forEach((r) => mark(x0 - 4, y0 + r * c, c * 8 + 8, c));
    m.cols.forEach((k) => mark(x0 + k * c, y0 - 4, c, c * 8 + 8));
    text('gamingrustudio.github.io', 1290, 46, '#ffffff');
    try {
      return await ResultShare.toBlob(canvas);
    } catch (err) {
      return null;
    }
  }
}

/* ---------------------------------------------------------
   Extras — кнопки новых разделов: одно место для нажатий
   --------------------------------------------------------- */
class Extras {
  constructor(app) {
    this.app = app;
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-extra]');
      if (!b || b.disabled) {
        return;
      }
      app.audio.play('ui');
      this.run(b.getAttribute('data-extra'), b);
    });
  }

  run(what, button) {
    const app = this.app;
    switch (what) {
      case 'season-tile':
        app.ui.closeAllModals();
        app.seasons.open();
        break;
      case 'season': app.seasons.open(); break;
      case 'gift': app.seasons.takeGift(); break;
      case 'one':
        this.fromMenu = true;
        app.minigames.open('onemove');
        break;
      case 'friend':
        app.ui.closeAllModals();
        document.getElementById('friend-code').value = '';
        document.getElementById('friend-error').hidden = true;
        app.ui.openModal('modal-friend');
        break;
      case 'friend-new': app.startFriend(FriendCode.newSeed(), null); break;
      case 'friend-join': {
        const c = FriendCode.decode(document.getElementById('friend-code').value);
        document.getElementById('friend-error').hidden = !!c;
        if (c) {
          app.startFriend(c.seed, c.score);
        }
        break;
      }
      case 'friend-send': {
        const r = app.lastResult;
        const code = FriendCode.encode(app.friend.seed, r.score);
        this.sendText(I18N.t('friend_msg', { n: UIController.num(r.score), c: code }), button);
        break;
      }
      case 'best':
        button.disabled = true;
        BestMove.share(app).then(() => { button.disabled = false; }, () => { button.disabled = false; });
        break;
      default: break;
    }
  }

  async sendText(text, button) {
    try {
      if (navigator.share) {
        await navigator.share({ text: text });
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    button.textContent = I18N.t('friend_copied');
    setTimeout(() => { button.textContent = I18N.t('friend_send'); }, 2200);
  }

  static async send(blob, name, text) {
    if (!blob) {
      return;
    }
    try {
      const file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: text });
        return;
      }
    } catch (err) {
      /* закрыл меню «Поделиться» — это не ошибка */
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /* Экран итога: сравнение с другом, код и кнопка «Лучший ход» */
  result(result) {
    const app = this.app;
    const friend = result.mode === 'custom' && app.friend;
    const get = (id, extra, cls) => {
      let b = document.getElementById(id);
      if (!b) {
        b = UIController.make('button', 'menu-btn ' + cls);
        b.type = 'button';
        b.id = id;
        b.setAttribute('data-extra', extra);
        const box = document.querySelector('#modal-result .result-buttons');
        box.insertBefore(b, box.querySelector('.result-share-row'));
      }
      return b;
    };
    const send = get('btn-friend-send', 'friend-send', 'primary');
    send.textContent = I18N.t('friend_send');
    send.hidden = !friend;
    const best = get('btn-best-move', 'best', 'ghost best-btn');
    best.textContent = I18N.t('best_btn');
    best.hidden = !app.bestMove;
    const row = document.querySelector('#modal-result .result-share-row');
    if (friend) {
      row.appendChild(best);
    } else {
      row.parentNode.insertBefore(best, row);
    }
    document.getElementById('modal-result').classList.toggle('is-friend', !!friend);
    if (!friend) {
      return;
    }
    const rival = app.friend.rival;
    const win = rival === null ? 0 : Math.sign(result.score - rival);
    document.getElementById('result-title').textContent = I18N.t(rival === null ? 'friend_yours' : win > 0 ? 'friend_win' : win < 0 ? 'friend_lose' : 'friend_draw');
    const sub = document.getElementById('result-subtitle');
    sub.hidden = false;
    sub.textContent = (rival === null ? '' : I18N.t('friend_vs', { a: UIController.num(result.score), b: UIController.num(rival) }) + ' · ') + I18N.t('friend_code', { c: FriendCode.encode(app.friend.seed, result.score) });
    document.getElementById('btn-retry').classList.remove('primary');
    if (win >= 0) {
      document.getElementById('result-cube').src = Mascot.picture(win > 0 ? 'star' : 'happy', app.profile.section('mascot').on);
    }
    if (win > 0) {
      app.audio.play('win');
    }
  }

  dots() {
    const s = this.app.profile.section('minigames').onemove;
    const dot = document.getElementById('one-dot');
    if (dot) {
      dot.hidden = !!s && s.date === DateUtil.localKey();
    }
  }
}
/* =========================================================
   Put Block 5.5 — game_part2f_week.js
   Цель недели, переход по нажатию на задание, своё фото на фон.
   Без сервера: всё хранится только на телефоне.
   ========================================================= */

Object.assign(I18N.ru, {
  week_title: 'Цель недели', week_text: 'Сожги {n} линий', week_left: 'Осталось дней: {n}', week_last_day: 'Последний день',
  week_now: 'Эта неделя', week_was: 'Прошлая', week_lines: 'линии', week_best: 'лучший счёт', week_more: 'Ты обогнал себя на {n}!', week_less: 'До прошлой недели: {n}', week_same: 'Ровно как на прошлой неделе', week_first: 'Со следующей недели сможешь сравнить',
  week_done: 'Цель недели готова!', week_done_d: 'Забери награду в «Заданиях»', week_owed: 'Награда за прошлую неделю',
  way_go: 'Перейти', way_claim: 'Награда готова: нажми на неё', way_none: 'Помощников нет. Их можно купить здесь', way_helpers: 'Помощники под этой кнопкой', way_gems: 'На этом этапе есть кристаллы', way_coins: 'Монеты дают за задания и подарки', way_style: 'Выбери и купи любой стиль',
photo_title: 'Своё фото на блоках', photo_text: 'Фото хранится только на этом телефоне и никуда не отправляется.', photo_pick: 'Выбрать фото', photo_change: 'Другое фото', photo_off: 'Убрать фото', photo_hint: 'Подвинь фото пальцем и приблизь лицо', photo_zoom: 'Приблизить', photo_done: 'Готово', photo_each: 'На каждом блоке', photo_part: 'Одна картинка', photo_card: 'Своё фото', photo_bad: 'Это фото не открылось', photo_bad_d: 'Попробуй другое', photo_full: 'Не хватило памяти телефона'
});
Object.assign(I18N.en, {
  week_title: 'Goal of the week', week_text: 'Clear {n} lines', week_left: 'Days left: {n}', week_last_day: 'Last day',
  week_now: 'This week', week_was: 'Last week', week_lines: 'lines', week_best: 'best score', week_more: 'You beat yourself by {n}!', week_less: 'To match last week: {n}', week_same: 'Same as last week', week_first: 'You can compare from next week',
  week_done: 'Weekly goal complete!', week_done_d: 'Take the reward in Quests', week_owed: 'Reward for last week',
  way_go: 'Go', way_claim: 'The reward is ready: tap it', way_none: 'No helpers left. You can buy them here', way_helpers: 'Helpers are under this button', way_gems: 'This stage has crystals', way_coins: 'Quests and gifts give coins', way_style: 'Pick and buy any style',
photo_title: 'Your photo on the blocks', photo_text: 'The photo stays only on this phone and is never sent anywhere.', photo_pick: 'Choose a photo', photo_change: 'Another photo', photo_off: 'Remove photo', photo_hint: 'Drag the photo and zoom in on the face', photo_zoom: 'Zoom', photo_done: 'Done', photo_each: 'On every block', photo_part: 'One big picture', photo_card: 'Your photo', photo_bad: 'This photo did not open', photo_bad_d: 'Try another one', photo_full: 'Not enough phone storage'
});

/* ---------------------------------------------------------
   WeekCard — карточка «Цель недели» во вкладке «Задания».
   Счёт и награду ведёт WeekGoal из storage.js.
   --------------------------------------------------------- */
class WeekCard {
  constructor(app) {
    this.app = app;
    app.bus.on('week_done', () => {
      app.ui.toast('🎯', I18N.t('week_done'), I18N.t('week_done_d'), 0);
      app.refreshDots();
      app.refreshOpenLists();
    });
  }

  static row(name, lines, score, max, cls) {
    const row = UIController.make('div', 'week-row ' + cls);
    row.appendChild(UIController.make('span', 'week-name', name));
    const bar = UIController.make('span', 'week-bar');
    const fill = UIController.make('i');
    fill.style.transform = 'scaleX(' + (max > 0 ? lines / max : 0).toFixed(3) + ')';
    bar.appendChild(fill);
    row.appendChild(bar);
    row.appendChild(UIController.make('b', 'week-num', UIController.num(lines)));
    row.appendChild(UIController.make('small', 'week-score', I18N.t('week_best') + ': ' + UIController.num(score)));
    return row;
  }

  button(done) {
    const b = UIController.make('button', 'small-btn');
    b.type = 'button';
    b.setAttribute('data-week-claim', '');
    b.appendChild(document.createTextNode('+' + WEEK_REWARD + ' '));
    b.appendChild(UIController.coinIcon('mini'));
    b.disabled = !done;
    return b;
  }

  render() {
    const w = this.app.week.info();
    const box = document.getElementById('week-card');
    UIController.clear(box);
    box.className = 'week-card' + (w.owed || (w.done && !w.claimed) ? ' ready' : '') + (w.claimed && !w.owed ? ' claimed' : '');
    /* не готова или готова: сверху; награда получена: вниз, под задания дня */
    const list = document.getElementById('quest-list');
    const note = list.parentNode.querySelector('.panel-note');
    if (w.claimed && !w.owed) {
      list.after(box);
    } else {
      note.before(box);
    }
    const head = UIController.make('div', 'week-head');
    const names = UIController.make('div', 'week-names');
    names.appendChild(UIController.make('small', '', I18N.t('week_title') + ' · ' + (w.daysLeft > 1 ? I18N.t('week_left', { n: w.daysLeft }) : I18N.t('week_last_day'))));
    names.appendChild(UIController.make('b', '', I18N.t(w.owed ? 'week_owed' : 'week_text', { n: w.target })));
    head.appendChild(names);
    if (w.claimed && !w.owed) {
      head.appendChild(UIController.make('span', 'small-btn done', I18N.t('claimed')));
    } else {
      head.appendChild(this.button(w.owed || w.done));
    }
    box.appendChild(head);
    if (!w.claimed && !w.owed) {
      box.appendChild(UIController.progressBlock(w.lines, w.target));
      box.appendChild(UIController.make('div', 'progress-text', I18N.t('progress', { cur: Math.min(w.lines, w.target), target: w.target })));
    }
    const max = Math.max(w.lines, w.prev.lines);
    box.appendChild(WeekCard.row(I18N.t('week_now'), w.lines, w.score, max, 'now'));
    if (w.prev.lines > 0) {
      box.appendChild(WeekCard.row(I18N.t('week_was'), w.prev.lines, w.prev.score, max, 'was'));
    }
    const diff = w.lines - w.prev.lines;
    const text = w.prev.lines === 0 ? I18N.t('week_first') : diff > 0 ? I18N.t('week_more', { n: diff }) : diff < 0 ? I18N.t('week_less', { n: -diff }) : I18N.t('week_same');
    box.appendChild(UIController.make('p', 'week-note', text));
  }

  claim() {
    const app = this.app;
    if (app.week.claim()) {
      app.audio.play('coin');
      app.haptics.vibrate('reward');
      app.ui.flyCoins(app.clickRect);
      app.ui.confetti(app.clickRect);
    }
    app.refreshOpenLists();
    app.refreshDots();
  }
}

/* ---------------------------------------------------------
   QuestWay — нажал на задание, и игра сама открывает нужное
   место и подсвечивает кнопку. Работает для заданий дня,
   достижений, цели недели и цели мини-игр.
   --------------------------------------------------------- */
class QuestWay {
  constructor(app) {
    this.app = app;
    document.addEventListener('click', (e) => this.click(e));
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-way],[data-way-mini]')) {
        e.preventDefault();
        e.target.click();
      }
    });
  }

  /* помечает строку списка: её можно нажать */
  static mark(item, def, state) {
    if (!def || state.claimed) {
      return;
    }
    item.setAttribute('data-way', def.id);
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    if (!state.done) {
      const go = UIController.make('span', 'way-go', I18N.t('way_go'));
      item.querySelector('.item-body').appendChild(go);
    }
  }

  click(e) {
    if (!e.target.closest) {
      return;
    }
    document.querySelectorAll('.here').forEach((x) => x.classList.remove('here'));
    const claim = e.target.closest('[data-week-claim]');
    if (claim) {
      if (!claim.disabled) {
        this.app.clickRect = claim.getBoundingClientRect();
        this.app.weekCard.claim();
      }
      return;
    }
    if (e.target.closest('button:not([disabled])')) {
      return;
    }
    const mini = e.target.closest('[data-way-mini]');
    const item = e.target.closest('[data-way]') || (e.target.closest('.week-card') ? { getAttribute: () => 'week' } : null);
    if (!mini && !item) {
      return;
    }
    this.app.audio.play('ui');
    this.app.haptics.vibrate('tap');
    if (mini) {
      this.app.minigames.open(mini.getAttribute('data-way-mini'));
      return;
    }
    const id = item.getAttribute('data-way');
    if (id === 'week') {
      const w = this.app.week.info();
      if (w.owed || (w.done && !w.claimed)) {
        this.light('[data-week-claim]', 'way_claim');
      } else {
        this.app.startOrResume('classic');
      }
      return;
    }
    const ready = item.querySelector('.small-btn:not([disabled])');
    if (ready) {
      this.light(ready, 'way_claim');
      return;
    }
    this.go(this.app.quests.findDef(id) || this.app.achievements.findDef(id));
  }

  go(def) {
    const app = this.app;
    if (!def) {
      return;
    }
    switch (def.event) {
      case 'stage_passed':
        app.onAction('open-adventure');
        this.light('.stage-btn.current');
        break;
      case 'crystals_collected':
        app.onAction('open-adventure');
        this.light('.stage-btn[data-stage="' + QuestWay.gemStage(app.profile.getMaxPassedStage()) + '"]', 'way_gems');
        break;
      case 'booster_used':
        if (BOOSTER_TYPES.some((t) => app.profile.getBoosterCount(t) > 0)) {
          app.startOrResume('classic');
          this.light('#btn-helpers', 'way_helpers');
        } else {
          this.shop('shop-boosters', '#shop-boosters .small-btn', 'way_none');
        }
        break;
      case 'skin_bought':
        {
        const own = app.profile.section('skins').owned;
        const next = CONFIG.SKINS.find((sk) => own.indexOf(sk.id) === -1);
        this.shop('shop-skins', next ? '#shop-skins .skin-card[data-skin="' + next.id + '"]' : '#shop-skins .skin-card', 'way_style');
      }
        break;
      case 'coins_changed':
        this.tab('rewards-quests');
        this.app.ui.toast('🪙', I18N.t('way_coins'), '', 0);
        break;
      default:
        app.startOrResume(def.gameMode || 'classic');
    }
  }

  /* самый дальний открытый этап, где цель — кристаллы; первый такой этап второй */
  static gemStage(maxPassed) {
    for (let n = Math.min(maxPassed + 1, CONFIG.STAGE_COUNT); n > 1; n--) {
      if (LevelFactory.stageSpec(n).goal.type === 'crystals') {
        return n;
      }
    }
    return 1;
  }

  tab(id) {
    const b = document.querySelector('[data-tab="' + id + '"]');
    if (b) {
      this.app.ui.setActiveTab(b);
      this.app.refreshOpenLists();
      document.querySelector('.screen.active .scroll-area').scrollTop = 0;
    }
  }

  shop(tab, target, text) {
    this.app.onAction('open-shop');
    this.tab(tab);
    this.light(target, text);
  }

  /* подсветка нужной кнопки на 4 секунды или до касания */
  light(target, text) {
    clearTimeout(this.timer);
    document.querySelectorAll('.here').forEach((x) => x.classList.remove('here'));
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) {
      return;
    }
    el.classList.add('here');
    const area = el.closest('.scroll-area, #stage-scroll');
    if (area) {
      const a = area.getBoundingClientRect(), r = el.getBoundingClientRect();
      area.scrollTop += r.top - a.top - (a.height - r.height) / 2;
    }
    if (text) {
      this.app.ui.toast('🎯', I18N.t(text), '', 0, 2600);
    }
    this.timer = setTimeout(() => el.classList.remove('here'), 4000);
  }
}

/* ---------------------------------------------------------
   BlockPhoto — своё фото на блоках (5.7; раньше было фоном и
   спорило с рисунком игры). Два вида: лицо на каждом блоке или
   одна большая картинка, которая собирается на поле по кусочкам.
   Фото — квадрат 512×512 в памяти телефона, отдельно от профиля:
   в код переноса, в «Поделиться» и на сервер оно не попадает.
   --------------------------------------------------------- */
class BlockPhoto {
  constructor(app) {
    this.app = app;
    this.pic = null;
    this.crop = null;
    this.touches = new Map();
    const input = this.input = document.getElementById('photo-file');
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      input.value = '';
      if (file) {
        this.take(file);
      }
    });
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-photo]');
      if (b) {
        app.audio.play('ui');
        this.run(b.getAttribute('data-photo'));
      }
    });
    const view = this.view = document.getElementById('photo-crop');
    view.addEventListener('pointerdown', (e) => this.down(e));
    view.addEventListener('pointermove', (e) => this.move(e));
    ['pointerup', 'pointercancel'].forEach((n) => view.addEventListener(n, (e) => this.touches.delete(e.pointerId)));
    document.getElementById('photo-zoom').addEventListener('input', (e) => {
      if (this.crop) {
        this.zoom(Number(e.target.value) / 100);
      }
    });
    app.renderer.photoOf = (px) => (this.pic ? { px: px, each: this.look === 'each', sheet: BlockPhoto.sheet(this.pic, this.look, px) } : null);
    this.load();
  }

  get data() {
    const s = this.app.storage.getRaw('photo');
    return typeof s === 'string' && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';
  }

  get look() {
    return this.app.storage.getRaw('photo-look') === 'part' ? 'part' : 'each';
  }

  run(what) {
    const app = this.app;
    if (what === 'open') {
      this.crop = null;
      this.render();
      app.ui.openModal('modal-photo');
    } else if (what === 'pick') {
      this.input.click();
    } else if (what === 'done') {
      this.save();
    } else if (what === 'off') {
      app.storage.remove('photo');
      this.load();
    } else if (what === 'each' || what === 'part') {
      app.storage.setRaw('photo-look', what);
      app.haptics.vibrate('tap');
      app.renderer.rebuild();
      this.render();
    }
  }

  /* сохранённое фото → квадратный холст; снимок старой версии обрезается по центру */
  load() {
    const src = this.data;
    const ready = (pic) => {
      this.pic = pic;
      this.app.renderer.rebuild();
      this.render();
      this.app.refreshOpenLists();
    };
    if (!src) {
      ready(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight, side = Math.min(w, h);
      const c = SpriteCache.createCanvas(512, 512);
      c.getContext('2d').drawImage(img, (w - side) / 2, (h - side) * 0.4, side, side, 0, 0, 512, 512);
      ready(c);
    };
    img.onerror = () => ready(null);
    img.src = src;
  }

  /* ---------- Окно ---------- */
  render() {
    const step = this.crop ? 'crop' : this.pic ? 'ready' : 'empty';
    document.getElementById('photo-body').setAttribute('data-step', step);
    document.getElementById('photo-pick').textContent = I18N.t(this.pic || this.crop ? 'photo_change' : 'photo_pick');
    if (this.crop) {
      this.drawCrop();
      return;
    }
    const theme = this.app.profile.getSetting('theme'), skin = this.app.profile.getSelectedSkin();
    ['each', 'part'].forEach((look) => {
      const b = document.querySelector('[data-photo="' + look + '"]');
      b.classList.toggle('active', !!this.pic && this.look === look);
      b.setAttribute('aria-pressed', this.look === look ? 'true' : 'false');
      BlockPhoto.sample(b.querySelector('canvas'), this.pic || BlockPhoto.demo(), look, skin, theme);
    });
  }

  note(title, text) {
    this.app.ui.closeModal('modal-photo');
    this.app.ui.closeModal('modal-settings');
    this.app.ui.toast('🖼', I18N.t(title), text ? I18N.t(text) : '', 0, 3200);
  }

  take(file) {
    const bad = () => this.note('photo_bad', 'photo_bad_d');
    if (file.type && file.type.indexOf('image/') !== 0) {
      bad();
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) {
        URL.revokeObjectURL(url);
        bad();
        return;
      }
      /* большое фото сразу уменьшаем: двигать его должно быть легко */
      const k = Math.min(1, 1400 / Math.max(w, h));
      const pic = SpriteCache.createCanvas(w * k, h * k);
      pic.getContext('2d').drawImage(img, 0, 0, pic.width, pic.height);
      URL.revokeObjectURL(url);
      const side = Math.min(pic.width, pic.height);
      this.crop = { pic: pic, side: side, k: 1, x: pic.width / 2, y: pic.height > pic.width ? side / 2 + (pic.height - side) * 0.35 : pic.height / 2 };
      this.touches.clear();
      document.getElementById('photo-zoom').value = '100';
      this.render();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      bad();
    };
    img.src = url;
  }

  /* ---------- Подвинуть и приблизить ---------- */
  fit() {
    const c = this.crop, half = c.side / c.k / 2;
    c.x = Math.max(half, Math.min(c.pic.width - half, c.x));
    c.y = Math.max(half, Math.min(c.pic.height - half, c.y));
  }

  zoom(k) {
    this.crop.k = Math.max(1, Math.min(4, k));
    this.fit();
    this.drawCrop();
  }

  down(e) {
    if (!this.crop) {
      return;
    }
    e.preventDefault();
    this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      this.view.setPointerCapture(e.pointerId);
    } catch (err) {
      /* без захвата тоже работает */
    }
  }

  move(e) {
    const c = this.crop, t = this.touches.get(e.pointerId);
    if (!c || !t) {
      return;
    }
    const other = [...this.touches.entries()].find((x) => x[0] !== e.pointerId);
    const unit = c.side / c.k / (this.view.clientWidth || 1);
    if (other) {
      const o = other[1], was = Math.hypot(t.x - o.x, t.y - o.y), now = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      if (was > 10) {
        c.k = Math.max(1, Math.min(4, c.k * now / was));
        document.getElementById('photo-zoom').value = String(Math.round(c.k * 100));
      }
    }
    const part = other ? 0.5 : 1;
    c.x -= (e.clientX - t.x) * unit * part;
    c.y -= (e.clientY - t.y) * unit * part;
    t.x = e.clientX;
    t.y = e.clientY;
    this.fit();
    this.drawCrop();
  }

  cut(ctx, size) {
    const c = this.crop, s = c.side / c.k;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(c.pic, c.x - s / 2, c.y - s / 2, s, s, 0, 0, size, size);
  }

  drawCrop() {
    const v = this.view, S = 480;
    if (v.width !== S) {
      v.width = v.height = S;
    }
    const ctx = v.getContext('2d');
    this.cut(ctx, S);
    /* сетка поля: видно, как фото ляжет на блоки */
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 1; i < 8; i++) {
      ctx.moveTo(i * S / 8, 0);
      ctx.lineTo(i * S / 8, S);
      ctx.moveTo(0, i * S / 8);
      ctx.lineTo(S, i * S / 8);
    }
    ctx.stroke();
  }

  save() {
    if (!this.crop) {
      return;
    }
    const c = SpriteCache.createCanvas(512, 512), app = this.app, old = this.data;
    this.cut(c.getContext('2d'), 512);
    let out = '';
    for (const q of [0.86, 0.7, 0.5]) {
      out = c.toDataURL('image/jpeg', q);
      if (out.length < 200000) {
        break;
      }
    }
    /* памяти нет: возвращаем прежнее фото, прогресс важнее */
    const fail = app.storage.onFail;
    app.storage.onFail = null;
    const saved = app.storage.setRaw('photo', out);
    app.storage.onFail = fail;
    this.crop = null;
    if (!saved) {
      app.storage.remove('photo');
      if (old) {
        app.storage.setRaw('photo', old);
      }
      this.render();
      this.note('photo_full');
      return;
    }
    this.pic = c;
    app.renderer.rebuild();
    this.render();
    app.refreshOpenLists();
    app.audio.play('reward');
    app.haptics.vibrate('reward');
  }

  /* ---------- Рисунок ---------- */
  /* Прозрачный лист клеток: в каждой фото внутри рамки блока, со светом сверху
     и тенью снизу, чтобы оно выглядело частью блока. Цвет фигуры остаётся рамкой */
  static sheet(pic, look, px) {
    const n = look === 'each' ? 1 : CONFIG.BOARD_SIZE, W = pic.width / n;
    const out = SpriteCache.createCanvas(px * n, px * n), ctx = out.getContext('2d');
    const x0 = px * 0.115, y0 = px * 0.105, w = px * 0.77, h = px * 0.71, r = px * 0.1;
    for (let i = 0; i < n * n; i++) {
      const cx = (i % n) * px, cy = Math.floor(i / n) * px;
      ctx.save();
      SpriteCache.roundRect(ctx, cx + x0, cy + y0, w, h, r);
      ctx.clip();
      if (look === 'each') {
        /* лицо обычно в середине: края чуть подрезаем, чтобы его было видно на маленьком блоке */
        ctx.drawImage(pic, W * 0.04, W * 0.075, W * 0.92, W * 0.85, cx + x0, cy + y0, w, h);
      } else {
        ctx.drawImage(pic, (i % n) * W, Math.floor(i / n) * W, W, W, cx + x0, cy + y0, w, h);
      }
      const light = ctx.createLinearGradient(0, cy + y0, 0, cy + y0 + h);
      light.addColorStop(0, 'rgba(255,255,255,0.26)');
      light.addColorStop(0.28, 'rgba(255,255,255,0)');
      light.addColorStop(0.72, 'rgba(20,10,50,0)');
      light.addColorStop(1, 'rgba(20,10,50,0.3)');
      ctx.fillStyle = light;
      ctx.fillRect(cx + x0, cy + y0, w, h);
      ctx.restore();
      SpriteCache.roundRect(ctx, cx + x0, cy + y0, w, h, r);
      ctx.lineWidth = Math.max(1, px * 0.03);
      ctx.strokeStyle = 'rgba(20, 12, 46, 0.5)';
      ctx.stroke();
    }
    return out;
  }

  /* маленькое поле для выбора вида */
  static sample(canvas, pic, look, skin, theme) {
    const px = 40, rows = look === 'each' ? ['....', '.33.', '1355', '1155'] : ['44441177', '64411772', '66335522', '66335522', '11335544', '11722544', '77722366', '77111366'];
    const n = rows.length, S = 320, k = S / n;
    canvas.width = canvas.height = S;
    const ctx = canvas.getContext('2d'), own = CONFIG.SKIN_BOARDS[skin];
    ctx.fillStyle = own ? own.bg : theme === 'light' ? '#c4b8ee' : '#14122e';
    ctx.fillRect(0, 0, S, S);
    const size = look === 'each' ? 80 : px, sheet = BlockPhoto.sheet(pic, look, size), blocks = {};
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const ch = rows[r][c];
        ctx.fillStyle = own ? own.cell : theme === 'light' ? '#e6e0f6' : '#1b1d42';
        SpriteCache.roundRect(ctx, c * k + 2, r * k + 2, k - 4, k - 4, 5);
        ctx.fill();
        if (ch === '.') {
          continue;
        }
        blocks[ch] = blocks[ch] || SpriteCache.renderCell({ k: 'b', c: Number(ch) - 1 }, skin, size, theme);
        ctx.drawImage(blocks[ch], c * k, r * k, k, k);
        ctx.drawImage(sheet, look === 'each' ? 0 : c * size, look === 'each' ? 0 : r * size, size, size, c * k, r * k, k, k);
      }
    }
  }

  /* пока своего фото нет, в примере показываем наш кубик */
  static demo() {
    const c = SpriteCache.createCanvas(512, 512), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#6fc3ff');
    g.addColorStop(1, '#7ee0a0');
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#17122e';
    SpriteCache.roundRect(x, 96, 96, 320, 320, 60);
    x.fill();
    x.fillStyle = '#222c62';
    SpriteCache.roundRect(x, 110, 110, 292, 292, 50);
    x.fill();
    x.strokeStyle = '#46d9ff';
    x.lineWidth = 14;
    SpriteCache.roundRect(x, 136, 136, 240, 240, 34);
    x.stroke();
    x.translate(256, 262);
    x.scale(4, 4);
    Pet3D.mug(x, 'happy');
    return c;
  }
}

/* =========================================================
   Put Block 5.6 — game_part2g_pet.js
   Кубик-питомец: в магазине его можно крутить пальцем и
   примерять вещи, а на нажатие он отзывается везде.
   ========================================================= */

Object.assign(I18N.ru, { pet_hint: 'Покрути кубик пальцем. Нажми на вещь, чтобы примерить', pet_try: 'Примерка: {name}', pet_aria: 'Кубик: проведи пальцем, чтобы повернуть' });
Object.assign(I18N.en, { pet_hint: 'Drag the cube to turn it. Tap an item to try it on', pet_try: 'Trying on: {name}', pet_aria: 'Cube: drag to turn it around' });

/* ---------------------------------------------------------
   Pet3D — объёмный кубик на обычном холсте, без библиотек.
   Рисует только когда его крутят или он меняется: в покое
   кадров нет, телефон не греется.
   Оси: x вправо, y вверх, z к зрителю; половина кубика — 35.
   --------------------------------------------------------- */
class Pet3D {
  constructor(app) {
    this.app = app;
    this.yaw = -0.5;
    this.pitch = 0.24;
    this.spin = 0;
    this.hop = 0;
    this.mood = '';
    this.wear = {};
    this.frame = 0;
    this.last = 0;
    this.W = 230;
    this.H = 214;
    const canvas = this.canvas = document.createElement('canvas');
    canvas.className = 'pet3d no-fx';
    canvas.setAttribute('role', 'img');
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(this.W * this.dpr);
    canvas.height = Math.round(this.H * this.dpr);
    this.ctx = canvas.getContext('2d');
    /* палец на кубике крутит его, а не листает вкладки магазина */
    ['touchstart', 'touchmove', 'touchend'].forEach((n) => canvas.addEventListener(n, (e) => e.stopPropagation(), { passive: true }));
    canvas.addEventListener('pointerdown', (e) => this.down(e));
    canvas.addEventListener('pointermove', (e) => this.move(e));
    canvas.addEventListener('pointerup', (e) => this.up(e));
    canvas.addEventListener('pointercancel', () => { this.drag = null; });
  }

  down(e) {
    e.stopPropagation();
    if (this.drag) {
      return;
    }
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, t: e.timeStamp };
    this.spin = 0;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* старый браузер: обойдёмся без захвата */
    }
  }

  move(e) {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) {
      return;
    }
    e.stopPropagation();
    const dx = e.clientX - d.x, dy = e.clientY - d.y, dt = Math.max(1, e.timeStamp - d.t);
    d.far += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = e.timeStamp;
    if (d.far < 6) {
      return;
    }
    this.yaw += dx * 0.014;
    this.pitch = Math.max(-0.75, Math.min(1.1, this.pitch + dy * 0.01));
    this.spin = 0.6 * this.spin + 0.4 * (dx * 0.014) / dt;
    this.ask();
  }

  up(e) {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) {
      return;
    }
    e.stopPropagation();
    this.drag = null;
    if (d.far < 8) {
      this.cheer();
      this.app.audio.play('press');
      this.app.haptics.vibrate('tap');
    } else if (e.timeStamp - d.t > 80 || Renderer.reducedMotion) {
      this.spin = 0;
    }
    this.ask();
  }

  cheer() {
    this.hop = 1;
    this.mood = Pet3D.nextMood(this.mood);
    clearTimeout(this.calm);
    this.calm = setTimeout(() => {
      this.mood = '';
      this.ask();
    }, 1200);
    this.ask();
  }

  static nextMood(mood) {
    return { happy: 'star', star: 'surprised' }[mood] || 'happy';
  }

  show(wear) {
    this.wear = Object.assign({}, wear);
    this.canvas.setAttribute('aria-label', I18N.t('pet_aria'));
    this.ask();
  }

  /* повернуться так, чтобы вещь было видно */
  face(yaw) {
    const turn = Math.round((this.yaw - yaw) / (Math.PI * 2)) * Math.PI * 2;
    this.goal = yaw + turn;
    this.ask();
  }

  ask() {
    if (!this.frame) {
      this.last = 0;
      this.frame = requestAnimationFrame((t) => this.tick(t));
    }
  }

  tick(t) {
    this.frame = 0;
    const dt = Math.min(40, this.last ? t - this.last : 16);
    this.last = t;
    let more = false;
    if (!this.drag && Math.abs(this.spin) > 0.0003) {
      this.goal = undefined;
      this.yaw += this.spin * dt;
      this.spin *= Math.pow(0.996, dt);
      more = true;
    }
    if (this.drag) {
      this.goal = undefined;
    } else if (this.goal !== undefined) {
      this.yaw += (this.goal - this.yaw) * Math.min(1, dt * 0.012);
      more = Math.abs(this.goal - this.yaw) > 0.005;
      if (!more) {
        this.goal = undefined;
      }
    }
    if (this.hop > 0) {
      this.hop = Renderer.reducedMotion ? 0 : Math.max(0, this.hop - dt / 620);
      more = more || this.hop > 0;
    }
    this.draw();
    if (more && this.canvas.isConnected) {
      this.frame = requestAnimationFrame((n) => this.tick(n));
    }
  }

  /* ---------- Проекция ---------- */
  p(x, y, z) {
    const x1 = x * this.cy + z * this.sy;
    const z1 = z * this.cy - x * this.sy;
    return [this.ox + this.k * x1, this.oy - this.k * (y * this.cp - z1 * this.sp), y * this.sp + z1 * this.cp];
  }

  /* рисовать на плоскости: точка o и два направления u и v (единица — единица рисунка) */
  plane(o, u, v, fn) {
    const c = this.ctx, a = this.p(o[0], o[1], o[2]);
    const b = this.p(o[0] + u[0], o[1] + u[1], o[2] + u[2]), d = this.p(o[0] + v[0], o[1] + v[1], o[2] + v[2]);
    c.save();
    c.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], a[0], a[1]);
    fn(c);
    c.restore();
  }

  draw() {
    const c = this.ctx, w = this.wear;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    c.lineJoin = c.lineCap = 'round';
    const up = Math.sin((1 - this.hop) * Math.PI) * (this.hop > 0 ? 20 : 0);
    this.k = 1.3;
    this.ox = this.W / 2;
    this.oy = 134 - up;
    this.cy = Math.cos(this.yaw);
    this.sy = Math.sin(this.yaw);
    this.cp = Math.cos(this.pitch);
    this.sp = Math.sin(this.pitch);
    if (!this.bare) {
      c.fillStyle = 'rgba(0,0,0,' + (0.28 - up * 0.006) + ')';
      c.beginPath();
      c.ellipse(this.W / 2, 199, 54 - up * 0.7, 7, 0, 0, 7);
      c.fill();
    }
    const S = Pet3D.parts(w);
    /* что по эту сторону грани — рисуется после кубика, остальное до него */
    const seen = { top: this.sp > 0, front: this.cy * this.cp > 0, left: this.sy * this.cp > 0, right: -this.sy * this.cp > 0 };
    Object.keys(seen).forEach((s) => { if (!seen[s]) this.solid(S[s]); });
    this.cube(seen);
    ['left', 'right', 'front', 'top'].forEach((s) => { if (seen[s]) this.solid(S[s]); });
  }

  cube(seen) {
    const c = this.ctx, h = 35;
    /* общий тёмный контур */
    const pts = [];
    for (let i = 0; i < 8; i++) {
      pts.push(this.p(i & 1 ? h : -h, i & 2 ? h : -h, i & 4 ? h : -h));
    }
    const hull = Pet3D.hull(pts);
    c.beginPath();
    hull.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.closePath();
    c.fillStyle = c.strokeStyle = '#17122e';
    c.lineWidth = 7;
    c.stroke();
    c.fill();
    const side = (color, neon, alpha, more) => (g) => {
      SpriteCache.roundRect(g, -34, -34, 68, 68, 9);
      g.fillStyle = color;
      g.fill();
      SpriteCache.roundRect(g, -29, -29, 58, 58, 8);
      g.strokeStyle = neon;
      g.globalAlpha = 0.2 * alpha;
      g.lineWidth = 7;
      g.stroke();
      g.globalAlpha = alpha;
      g.lineWidth = 2.6;
      g.stroke();
      g.globalAlpha = 1;
      if (more) {
        more(g);
      }
    };
    if (this.sp > 0) {
      this.plane([0, h, 0], [1, 0, 0], [0, 0, 1], side('#3a4790', '#a98bff', 0.9));
    } else {
      this.plane([0, -h, 0], [1, 0, 0], [0, 0, -1], side('#0f1533', '#a98bff', 0.35));
    }
    if (seen.right) {
      this.plane([h, 0, 0], [0, 0, -1], [0, -1, 0], side('#18204a', '#a98bff', 0.6));
    }
    if (seen.left) {
      this.plane([-h, 0, 0], [0, 0, 1], [0, -1, 0], side('#1c2554', '#a98bff', 0.6));
    }
    if (seen.front) {
      this.plane([0, 0, h], [1, 0, 0], [0, -1, 0], side('#222c62', '#46d9ff', 1, (g) => Pet3D.mug(g, this.mood)));
    } else {
      /* сзади — фигура из трёх блоков */
      this.plane([0, 0, -h], [-1, 0, 0], [0, -1, 0], side('#202a5c', '#46d9ff', 0.8, (g) => {
        [['#ffc93c', -15, -15], ['#ffc93c', -15, 1], ['#ffc93c', 1, 1]].forEach((b) => {
          SpriteCache.roundRect(g, b[1], b[2], 14, 14, 3.5);
          g.fillStyle = b[0];
          g.fill();
        });
      }));
    }
  }

  /* лицо: числа те же, что в Mascot.face, центр лица — ноль */
  static mug(g, mood) {
    g.translate(-45, -73);
    g.fillStyle = g.strokeStyle = '#eafaff';
    const eye = (x, y, hh) => { SpriteCache.roundRect(g, x, y, 11, hh, 5); g.fill(); };
    const laugh = () => { g.beginPath(); g.moveTo(35, 82); g.lineTo(56, 82); g.quadraticCurveTo(55, 94, 45.5, 94); g.quadraticCurveTo(36, 94, 35, 82); g.fill(); };
    if (mood === 'happy') {
      g.lineWidth = 4.5;
      [24, 52].forEach((x) => { g.beginPath(); g.moveTo(x, 71); g.quadraticCurveTo(x + 7.5, 61, x + 15, 71); g.stroke(); });
      laugh();
    } else if (mood === 'star') {
      laugh();
      g.fillStyle = '#ffc93c';
      [31.5, 59.5].forEach((x) => {
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 5 : 11, a = i * Math.PI / 5;
          g.lineTo(x + Math.sin(a) * r, 67 - Math.cos(a) * r);
        }
        g.fill();
      });
    } else if (mood === 'surprised') {
      eye(26, 55, 21);
      eye(54, 55, 21);
      g.beginPath();
      g.arc(45.5, 89, 5.5, 0, 7);
      g.fill();
    } else {
      eye(26, 60, 17);
      eye(54, 60, 17);
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(39, 86);
      g.quadraticCurveTo(45.5, 90.5, 52, 86);
      g.stroke();
    }
  }

  static hull(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = (list) => {
      const out = [];
      list.forEach((q) => {
        while (out.length > 1) {
          const a = out[out.length - 2], b = out[out.length - 1];
          if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) {
            break;
          }
          out.pop();
        }
        out.push(q);
      });
      out.pop();
      return out;
    };
    return half(P).concat(half(P.reverse()));
  }

  /* ---------- Вещи ---------- */
  /* грани одной группы: сначала общий тёмный контур, потом цвет от дальних к ближним */
  solid(list) {
    if (!list || !list.length) {
      return;
    }
    const c = this.ctx;
    const F = list.map((f) => {
      const q = f.v.map((a) => this.p(a[0], a[1], a[2]));
      let area = 0, z = 0;
      for (let i = 0; i < q.length; i++) {
        const n = q[(i + 1) % q.length];
        area += q[i][0] * n[1] - n[0] * q[i][1];
        z += q[i][2];
      }
      return { q: q, z: z / q.length + (f.lift || 0), c: f.c, area: area, two: f.two, flat: f.flat };
    }).filter((f) => Math.abs(f.area) > 0.4 && (f.two || f.area > 0));
    const path = (f) => {
      c.beginPath();
      f.q.forEach((a, i) => (i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])));
      c.closePath();
    };
    c.strokeStyle = '#0b1024';
    c.lineWidth = 6.4;
    F.forEach((f) => { path(f); c.stroke(); });
    F.sort((a, b) => a.z - b.z);
    F.forEach((f) => {
      /* свет сверху спереди */
      const lit = f.flat ? 1 : Pet3D.light(f.q, this.k, f.area < 0);
      c.fillStyle = c.strokeStyle = Pet3D.tone(f.c, lit);
      c.lineWidth = 0.9;
      path(f);
      c.fill();
      c.stroke();
    });
  }

  static light(q, k, back) {
    const a = q[0], b = q[1], d = q[q.length - 1];
    const u = [b[0] - a[0], a[1] - b[1], (b[2] - a[2]) * k], v = [d[0] - a[0], a[1] - d[1], (d[2] - a[2]) * k];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    if (n[2] < 0) {
      n = n.map((x) => -x);
    }
    return (back ? 0.66 : 0.8) + 0.32 * Math.max(0, (n[0] * -0.35 + n[1] * 0.75 + n[2] * 0.56) / l);
  }

  static tone(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
    return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')';
  }

  /* тело вращения вокруг оси y: профиль [радиус, высота] снизу вверх */
  static lathe(prof, color, o) {
    const opt = o || {}, N = opt.n || 20, cx = opt.x || 0, cy = opt.y || 0, cz = opt.z || 0, out = [];
    const at = (i, r, h) => {
      const a = i / N * Math.PI * 2;
      return [cx + Math.sin(a) * r, cy + h + (opt.tilt || 0) * Math.sin(a) * r, cz + Math.cos(a) * r];
    };
    for (let j = 0; j < prof.length - 1; j++) {
      for (let i = 0; i < N; i++) {
        const a = at(i, prof[j][0], prof[j][1]), b = at(i + 1, prof[j][0], prof[j][1]);
        const d = at(i + 1, prof[j + 1][0], prof[j + 1][1]), e = at(i, prof[j + 1][0], prof[j + 1][1]);
        const v = prof[j][0] < 0.01 ? [a, d, e] : prof[j + 1][0] < 0.01 ? [a, b, d] : [a, b, d, e];
        out.push({ v: v.slice().reverse(), c: typeof color === 'function' ? color(i, j) : color, two: opt.two, lift: opt.lift });
      }
    }
    return out;
  }

  static ball(x, y, z, r, color, lift) {
    const prof = [];
    for (let i = 0; i <= 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      prof.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r]);
    }
    prof[0][0] = prof[5][0] = 0;
    return Pet3D.lathe(prof, color, { n: 9, x: x, y: y, z: z, lift: lift });
  }

  /* пластина: контур, толщина и направление, куда она толстая */
  static slab(outline, push, color) {
    const out = [], n = outline.length, far = outline.map((a) => [a[0] + push[0], a[1] + push[1], a[2] + push[2]]);
    out.push({ v: far, c: color, two: true, lift: 0.5 }, { v: outline, c: color, two: true });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      out.push({ v: [outline[i], outline[j], far[j], far[i]], c: color, two: true });
    }
    return out;
  }

  static tube(points, r, color) {
    const out = [], N = 8;
    const ring = (i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
      const t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(t[0], t[1]) || 1, q = points[i], R = [];
      for (let k = 0; k < N; k++) {
        const an = k / N * Math.PI * 2;
        R.push([q[0] - t[1] / l * Math.cos(an) * r, q[1] + t[0] / l * Math.cos(an) * r, (q[2] || 0) + Math.sin(an) * r]);
      }
      return R;
    };
    for (let i = 0; i < points.length - 1; i++) {
      const A = ring(i), B = ring(i + 1);
      for (let k = 0; k < N; k++) {
        const m = (k + 1) % N;
        out.push({ v: [A[k], A[m], B[m], B[k]], c: color, two: true });
      }
    }
    return out;
  }

  /* вещи разложены по сторонам кубика; считаются один раз для каждого набора */
  static parts(wear) {
    const season = document.body.getAttribute('data-season') || '';
    const key = [wear.head, wear.eyes, wear.neck, season].join();
    if (Pet3D.memo && Pet3D.memo.key === key) {
      return Pet3D.memo.S;
    }
    const S = { top: [], front: [], left: [], right: [] };
    const T = 35.5;
    const top = (list) => { S.top = S.top.concat(list); };
    switch (wear.head === 'winter' ? 'hat-' + season : wear.head) {
      case 'cap': {
        const rim = [];
        for (let i = 0; i <= 12; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 12;
          rim.push([Math.sin(a) * 31, T + 3 - Math.cos(a) * 1.5, 14 + Math.cos(a) * 46]);
        }
        top(Pet3D.lathe([[33, T], [33, T + 7], [29, T + 16], [20, T + 24], [9, T + 28], [0, T + 29]], (i) => (i % 5 === 0 ? '#f06a1f' : '#ff7a2f')));
        top(Pet3D.slab(rim, [0, 3.4, 0], '#d9531a'));
        top(Pet3D.ball(0, T + 30, 0, 4, '#ffd05c', 6));
        break;
      }
      case 'crown': {
        const N = 20, H = (i) => T + (i % 4 === 0 ? 29 : i % 2 === 0 ? 13 : 19), R = (i) => 29 + (H(i) - T) * 0.12;
        const list = [];
        for (let i = 0; i < N; i++) {
          const P = (j, r, y) => [Math.sin(j / N * Math.PI * 2) * r, y, Math.cos(j / N * Math.PI * 2) * r];
          list.push({ v: [P(i + 1, 29, T), P(i + 1, R(i + 1), H((i + 1) % N)), P(i, R(i), H(i % N)), P(i, 29, T)], c: '#ffc23d', two: true });
        }
        top(list);
        top(Pet3D.lathe([[30, T], [31, T + 1.5], [31, T + 5], [30, T + 6.5]], '#f0a91f', { two: true, lift: 0.6 }));
        for (let i = 0; i < N; i += 4) {
          const a = i / N * Math.PI * 2;
          top(Pet3D.ball(Math.sin(a) * 30.5, T + 14, Math.cos(a) * 30.5, 3.8, i % 8 ? '#43c9ff' : '#ff5470', 3));
          top(Pet3D.ball(Math.sin(a) * 32.5, T + 30, Math.cos(a) * 32.5, 3, '#ffe08a', 3));
        }
        break;
      }
      case 'phones': {
        const arc = [[-42, 6], [-42, 20], [-41, 34.9]], over = [[-41, 34.9], [-37, 45], [-27, 53], [-14, 57.5], [0, 59], [14, 57.5], [27, 53], [37, 45], [41, 34.9]];
        S.left = S.left.concat(Pet3D.tube(arc, 3.6, '#32d3c4'));
        S.right = S.right.concat(Pet3D.tube(arc.map((a) => [-a[0], a[1]]).reverse(), 3.6, '#32d3c4'));
        top(Pet3D.tube(over, 3.8, '#32d3c4'));
        [-1, 1].forEach((s) => {
          const cup = Pet3D.lathe([[0, 0], [15, 0], [16, 3], [16, 8], [12, 12], [0, 13]], (i, j) => (j < 2 ? '#1b2452' : j > 3 ? '#8ff0e6' : '#32d3c4'), { n: 16, two: true });
          const turned = cup.map((f) => ({ v: f.v.map((a) => [s * (36 + a[1]), a[0] - 4, a[2]]), c: f.c, two: true }));
          S[s < 0 ? 'left' : 'right'] = S[s < 0 ? 'left' : 'right'].concat(turned);
        });
        break;
      }
      case 'hat-spring': {
        top(Pet3D.lathe([[31, T], [35, T + 3], [35, T + 6], [31, T + 9], [27, T + 6], [27, T + 3], [31, T]], (i) => (i % 2 ? '#3fa65d' : '#58bd5f'), { two: true }));
        for (let i = 0; i < 9; i++) {
          const a = i / 9 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), color = ['#ff9ec4', '#ffffff', '#b79bff'][i % 3];
          for (let k = 0; k < 5; k++) {
            const b = k / 5 * Math.PI * 2;
            top(Pet3D.ball(x * 34 + z * Math.sin(b) * 5, T + 8 + Math.cos(b) * 5, z * 34 - x * Math.sin(b) * 5, 3.6, color, 2));
          }
          top(Pet3D.ball(x * 37, T + 8, z * 37, 3, '#ffd64f', 3));
        }
        break;
      }
      case 'hat-summer':
        top(Pet3D.lathe([[0, T], [50, T + 1], [51, T + 3], [27, T + 5]], '#f4cf72', { n: 24 }));
        top(Pet3D.lathe([[27.5, T + 4], [27, T + 12]], '#ff5e57', { n: 24, lift: 1 }));
        top(Pet3D.lathe([[26.5, T + 12], [25, T + 21], [18, T + 27], [0, T + 29]], '#ffdf8c', { n: 24, lift: 1 }));
        break;
      case 'hat-autumn': {
        const leaf = [];
        for (let i = 0; i < 14; i++) {
          const r = i % 2 ? 4.5 : 11, a = i / 14 * Math.PI * 2;
          leaf.push([22 + Math.sin(a) * r, T + 15 + Math.cos(a) * r, 34]);
        }
        top(Pet3D.lathe([[29, T], [30, T + 6]], '#8f3a1c'));
        top(Pet3D.lathe([[30, T + 6], [41, T + 11], [40, T + 17], [27, T + 23], [0, T + 25]], '#c2562b', { tilt: -0.08 }));
        top(Pet3D.tube([[0, T + 24], [1, T + 29], [4, T + 33]], 1.8, '#c2562b'));
        top(Pet3D.slab(leaf, [0, 0, 3], '#ffb52e').map((f) => Object.assign(f, { lift: 9 })));
        break;
      }
      case 'hat-winter':
      case 'hat-off':
      case 'hat-':
        top(Pet3D.lathe([[33, T], [36, T + 3], [36, T + 9], [33, T + 12]], (i) => (i % 2 ? '#f3f7ff' : '#dfe8fb'), { n: 28 }));
        top(Pet3D.lathe([[32, T + 11], [30, T + 21], [22, T + 31], [10, T + 36], [0, T + 37]], (i) => (i % 4 ? '#3f7be0' : '#ffffff'), { n: 28 }));
        top(Pet3D.ball(0, T + 41, 0, 8, '#f3f7ff', 8));
        break;
      default:
        break;
    }
    if (wear.eyes === 'glasses') {
      const lens = (x) => {
        const out = [];
        for (let i = 0; i < 20; i++) {
          const a = i / 20 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = (n) => Math.sign(n) * Math.pow(Math.abs(n), 0.55);
          out.push([x + e(s) * 13, 5.5 + e(c) * 9.5, 36.5]);
        }
        return out;
      };
      const glare = (x) => ({ v: [[x - 7, -0.5, 41.2], [x + 1, 10, 41.2], [x + 4, 10, 41.2], [x - 4, -0.5, 41.2]], c: '#7d88b8', two: true, flat: true, lift: 6 });
      S.front = S.front.concat(Pet3D.slab(lens(-15), [0, 0, 4], '#1a2145'), Pet3D.slab(lens(18), [0, 0, 4], '#1a2145'), Pet3D.slab([[-3, 6, 37], [6, 6, 37], [6, 9, 37], [-3, 9, 37]], [0, 0, 3], '#1a2145'), [glare(-15), glare(18)]);
      [-1, 1].forEach((s) => {
        const x = s * 36.5, arm = Pet3D.slab([[x, 6, 40], [x, 9.5, 40], [x, 9.5, -12], [x, 2, -18], [x, -1, -15], [x, 6, -10]], [s * 2, 0, 0], '#1a2145');
        S[s < 0 ? 'left' : 'right'] = S[s < 0 ? 'left' : 'right'].concat(arm);
      });
    }
    if (wear.neck === 'bow') {
      const wing = (s) => Pet3D.slab([[0, -26, 38], [s * 21, -15, 38], [s * 21, -37, 38]], [0, 0, 5], '#ff5470');
      S.front = S.front.concat(wing(-1), wing(1), Pet3D.ball(0, -26, 41, 6, '#ffc23d', 8));
    }
    Pet3D.memo = { key: key, S: S };
    return S;
  }
}

/* ---------------------------------------------------------
   PetTouch — нажали на кубик где угодно (обучение, награды,
   итог партии, окна): он радуется. Фигуру под ним при этом
   по-прежнему можно взять: касание не перехватывается.
   --------------------------------------------------------- */
class PetTouch {
  constructor(app) {
    this.app = app;
    this.start = null;
    document.addEventListener('pointerdown', (e) => {
      const el = e.isPrimary === false ? null : PetTouch.find(e.clientX, e.clientY, e.target);
      this.start = el ? { el: el, x: e.clientX, y: e.clientY, id: e.pointerId } : null;
    }, true);
    document.addEventListener('pointerup', (e) => {
      const s = this.start;
      this.start = null;
      if (s && s.id === e.pointerId && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 12) {
        this.poke(s.el);
      }
    }, true);
    document.addEventListener('pointercancel', () => { this.start = null; }, true);
  }

  static find(x, y, target) {
    const modal = target.closest && target.closest('.modal-overlay');
    const list = document.querySelectorAll('img[data-cube], .tut-layer.drag .tut-cube, .tut-layer.bomb .tut-pointer');
    for (let i = 0; i < list.length; i++) {
      const el = list[i], r = el.getBoundingClientRect();
      if (!r.width || x < r.left || x > r.right || y < r.top || y > r.bottom) {
        continue;
      }
      /* кубик под открытым окном не считается */
      if (el.closest('.modal-overlay') !== (modal || null) || (!modal && !el.closest('.screen.active'))) {
        continue;
      }
      if (el.closest('.tut-layer') && Number(getComputedStyle(el).opacity) < 0.3) {
        continue;
      }
      return el;
    }
    return null;
  }

  poke(el) {
    const app = this.app;
    const on = app.profile.section('mascot').on;
    const tut = !!el.closest('.tut-layer');
    if (el._home === undefined) {
      el._home = el.src;
    }
    el._mood = Pet3D.nextMood(el._mood);
    el.src = Mascot.picture(el._mood, tut ? null : on);
    app.audio.play('press');
    app.haptics.vibrate('tap');
    if (el.animate && !Renderer.reducedMotion) {
      /* composite: прыжок складывается с движением кубика в обучении */
      el.animate([
        { transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-14px) scale(1.12, 0.96)' },
        { transform: 'translateY(-20px) scale(0.96, 1.1)' }, { transform: 'translateY(0) scale(1.1, 0.9)' }, { transform: 'translateY(0) scale(1)' }
      ], { duration: 520, easing: 'ease-out', composite: 'add' });
    }
    clearTimeout(el._calm);
    el._calm = setTimeout(() => {
      /* экран мог сменить картинку сам: тогда её не трогаем */
      if (el._mood && el.src === Mascot.picture(el._mood, tut ? null : on)) {
        el.src = el._home;
      }
      el._home = undefined;
      el._mood = '';
    }, 1300);
  }
}

/* =========================================================
   Put Block 5.8 — game_part2h_cross.js
   «Кубик в пути»: кубик прыгает через дороги, реки и рельсы.
   Вид 2.5D: камера под одним углом, поэтому все предметы один
   раз рисуются в картинки, а в кадре только drawImage.
   ========================================================= */

Object.assign(I18N.ru, {
  mg_cross: 'Кубик в пути', mg_cross_desc: 'Прыгай через дорогу и реку',
  mh_cross: 'Уйди как можно дальше.|Нажми: кубик прыгнет вперёд. Проведи пальцем: вбок или назад|Не попади под машину и поезд. На реке прыгай на плывущие блоки|Не стой долго: дорога сама уезжает назад',
  cross_stat: 'Пройдено: {n} · Рекорд: {b}', cross_go: 'Нажми, чтобы прыгнуть', cross_on: 'Нажми, чтобы продолжить', cross_best: 'Рекорд',
  cross_hit: 'Осторожно, машина!', cross_train: 'Это был поезд!', cross_wet: 'Плюх!', cross_late: 'Кубик отстал', cross_take: 'Забрать +{n}'
});
Object.assign(I18N.en, {
  mg_cross: 'Cube on the Go', mg_cross_desc: 'Hop across roads and rivers',
  mh_cross: 'Get as far as you can.|Tap to hop forward. Swipe to hop sideways or back|Watch out for cars and trains. On a river, hop onto the floating blocks|Do not wait too long: the road keeps moving back',
  cross_stat: 'Distance: {n} · Best: {b}', cross_go: 'Tap to hop', cross_on: 'Tap to continue', cross_best: 'Best',
  cross_hit: 'Watch out, a car!', cross_train: 'That was a train!', cross_wet: 'Splash!', cross_late: 'The cube fell behind', cross_take: 'Collect +{n}'
});

/* ---------------------------------------------------------
   CrossArt — объёмные предметы из коробок. Камера не крутится,
   поэтому каждая коробка — это верх, перед и правый бок.
   Оси: x вправо, y вверх, z к зрителю; единица — одна клетка.
   --------------------------------------------------------- */
class CrossArt {
  /* yaw и pitch — свой угол камеры для других мини-игр */
  constructor(cell, dpr, season, yaw, pitch) {
    const Y = yaw === undefined ? CrossArt.YAW : yaw, P = pitch === undefined ? CrossArt.PITCH : pitch;
    this.k = cell;
    this.dpr = dpr;
    this.season = season;
    this.memo = {};
    this.cy = Math.cos(Y);
    this.sy = Math.sin(Y);
    this.cp = Math.cos(P);
    this.sp = Math.sin(P);
  }

  static get YAW() { return -0.3; }
  static get PITCH() { return 0.82; }

  /* точка мира → сдвиг на экране */
  px(x, z) { return this.k * (x * this.cy + z * this.sy); }
  py(x, y, z) { return -this.k * (y * this.cp - (z * this.cy - x * this.sy) * this.sp); }

  static get COLORS() { return ['#f2574d', '#ffc23d', '#3cc26c', '#3f8df0', '#a77bf0', '#ff8a3d', '#ff7eb0']; }

  /* коробки → картинка. b: [x, y, z, ширина, высота, глубина, цвет, цвет верха] */
  make(key, boxes, shadow) {
    if (this.memo[key]) {
      return this.memo[key];
    }
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    const eat = (x, y, z) => {
      const X = this.px(x, z), Y = this.py(x, y, z);
      l = Math.min(l, X);
      r = Math.max(r, X);
      t = Math.min(t, Y);
      b = Math.max(b, Y);
    };
    boxes.concat(shadow ? [[shadow[0] + 0.12, 0, shadow[1], shadow[2], 0, shadow[3]]] : []).forEach((q) => {
      for (let i = 0; i < 8; i++) {
        eat(q[0] + (i & 1 ? q[3] : 0), q[1] + (i & 2 ? q[4] : 0), q[2] + (i & 4 ? q[5] : 0));
      }
    });
    const pad = 2, w = r - l + pad * 2, h = b - t + pad * 2;
    const c = SpriteCache.createCanvas(w * this.dpr, h * this.dpr), g = c.getContext('2d');
    g.scale(this.dpr, this.dpr);
    g.translate(pad - l, pad - t);
    g.lineJoin = 'round';
    if (shadow) {
      g.fillStyle = 'rgba(18, 12, 48, 0.26)';
      this.quad(g, [[shadow[0] + 0.12, 0, shadow[1]], [shadow[0] + 0.12 + shadow[2], 0, shadow[1]], [shadow[0] + 0.12 + shadow[2], 0, shadow[1] + shadow[3]], [shadow[0] + 0.12, 0, shadow[1] + shadow[3]]]);
    }
    boxes.forEach((q) => this.box(g, q));
    return (this.memo[key] = { c: c, x: l - pad, y: t - pad, w: w, h: h });
  }

  quad(g, P) {
    g.beginPath();
    P.forEach((q, i) => {
      const X = this.px(q[0], q[2]), Y = this.py(q[0], q[1], q[2]);
      if (i) {
        g.lineTo(X, Y);
      } else {
        g.moveTo(X, Y);
      }
    });
    g.closePath();
    g.fill();
  }

  box(g, q) {
    const [x, y, z, w, h, d, color, top] = q, X = x + w, Y = y + h, Z = z + d;
    const face = (P, c) => {
      g.fillStyle = g.strokeStyle = c;
      g.lineWidth = 0.6;
      this.quad(g, P);
      g.stroke();
    };
    face([[X, y, z], [X, y, Z], [X, Y, Z], [X, Y, z]], ColorUtil.shade(color, -0.3));
    face([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], ColorUtil.shade(color, -0.1));
    face([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], top || ColorUtil.shade(color, 0.16));
  }

  /* ---------- Предметы ---------- */
  /* дерево: ствол и крона из игровых блоков */
  tree(kind) {
    const snow = this.season === 'winter' ? '#ffffff' : 0;
    const leaf = { winter: ['#2f9e7a', '#3aa88a'], spring: ['#ff9ec4', '#6cc65a'], summer: ['#3fae55', '#58bd5f'], autumn: ['#f08a34', '#e0653a'] }[this.season] || ['#3fae7a', '#58bd8f'];
    const c = leaf[kind % 2], B = [[-0.12, 0, -0.12, 0.24, 0.3, 0.24, '#7a4b32']];
    if (kind < 2) {
      B.push([-0.36, 0.28, -0.36, 0.72, 0.5, 0.72, c], [-0.25, 0.78, -0.25, 0.5, 0.42, 0.5, c, snow]);
    } else if (kind === 2) {
      B.push([-0.34, 0.28, -0.34, 0.68, 0.46, 0.68, c, snow]);
    } else {
      /* камень */
      return this.make('stone', [[-0.36, 0, -0.32, 0.72, 0.34, 0.64, '#8c90b8', snow], [-0.2, 0.34, -0.2, 0.42, 0.2, 0.4, '#a2a6cc', snow]], [-0.36, -0.32, 0.72, 0.64]);
    }
    return this.make('tree' + kind, B, [-0.36, -0.36, 0.72, 0.72]);
  }

  /* машина: dir — куда едет, len 1 или 2 */
  car(color, len, dir) {
    const L = len === 1 ? 1.24 : 2.2, x = -L / 2, glass = '#cfe6ff', B = [];
    const at = (from, w) => (dir > 0 ? x + from : x + L - from - w);
    [[0.16, 0.26], [L - 0.42, 0.26]].forEach((w) => B.push([at(w[0], w[1]), 0, -0.4, w[1], 0.2, 0.8, '#1c1a38']));
    if (len === 1) {
      B.push([x, 0.13, -0.35, L, 0.27, 0.7, color]);
      B.push([at(0.2, 0.62), 0.4, -0.29, 0.62, 0.25, 0.58, glass, ColorUtil.shade(color, 0.16)]);
    } else {
      B.push([at(L - 0.6, 0.6), 0.13, -0.35, 0.6, 0.62, 0.7, '#f3f1ff']);
      B.push([at(L - 0.16, 0.17), 0.44, -0.29, 0.17, 0.24, 0.58, '#3a3f78']);
      B.push([at(0, L - 0.66), 0.13, -0.38, L - 0.66, 0.86, 0.76, color]);
    }
    /* фары и стоп-сигналы */
    B.push([at(L - 0.03, 0.05), 0.2, 0.12, 0.05, 0.12, 0.18, '#fff3b0'], [at(-0.02, 0.05), 0.2, 0.12, 0.05, 0.12, 0.18, '#ff5470']);
    if (dir < 0) {
      B.reverse();
      const glassy = B.filter((q) => q[1] >= 0.4), low = B.filter((q) => q[1] < 0.4);
      return this.make('car' + color + len + dir, low.sort((a, b) => a[1] - b[1] || a[0] - b[0]).concat(glassy), [x, -0.36, L, 0.72]);
    }
    return this.make('car' + color + len + dir, B, [x, -0.36, L, 0.72]);
  }

  /* плывущая фигура: блоки в ряд */
  log(len, color) {
    const B = [];
    for (let i = 0; i < len; i++) {
      B.push([-len / 2 + i + 0.03, 0, -0.38, 0.94, 0.24, 0.76, color], [-len / 2 + i + 0.24, 0.24, -0.17, 0.52, 0.03, 0.34, color, ColorUtil.shade(color, 0.42)]);
    }
    return this.make('log' + len + color, B);
  }

  wagon(first) {
    const B = [[-1.45, 0.1, -0.4, 2.9, 0.86, 0.8, '#5a55d6'], [-1.45, 0.34, 0.4, 2.9, 0.16, 0.02, '#ffc23d']];
    for (let i = 0; i < 4; i++) {
      B.push([-1.24 + i * 0.68, 0.58, 0.4, 0.44, 0.24, 0.02, first ? '#fff3b0' : '#cfe6ff']);
    }
    return this.make('wagon' + first, B, [-1.45, -0.4, 2.9, 0.8]);
  }

  signal(on) {
    return this.make('signal' + on, [[-0.05, 0, -0.05, 0.1, 0.9, 0.1, '#d8d6f0'], [-0.2, 0.86, -0.06, 0.4, 0.28, 0.12, '#2a2850'], [-0.1, 0.92, 0.06, 0.2, 0.16, 0.03, on ? '#ff3d4f' : '#6a3a5a']]);
  }

  coin() {
    return this.make('coin', [[-0.17, 0.12, -0.05, 0.34, 0.36, 0.1, '#ffc23d'], [-0.08, 0.21, 0.05, 0.16, 0.18, 0.015, '#fff0a8']], [-0.17, -0.08, 0.34, 0.16]);
  }

  ground() {
    const grass = { winter: ['#dbe6fa', '#cad8f3'], spring: ['#86d077', '#78c46a'], summer: ['#6cc65a', '#5fb84f'], autumn: ['#d9b25a', '#cda44d'] }[this.season] || ['#7ac6a0', '#6cba93'];
    return { grass: grass, road: '#3d3a68', line: '#8380bd', river: '#3f8df0', foam: '#8cc4ff', rail: '#6a5f96', steel: '#cfd2f0', wood: '#4a4274' };
  }
}

/* ---------------------------------------------------------
   MiniCross — сама игра. Ряд 0 — старт, дальше ряды придумываются
   по ходу: трава, дороги, реки, рельсы. Машины и блоки на реке
   едут по формуле от времени, поэтому ничего не накапливается.
   --------------------------------------------------------- */
class MiniCross extends MiniGameBase {
  static get COLS() { return 9; }
  static get HOP() { return 0.13; }
  static get SPAN() { return 34; }
  static get DAY_MAX() { return 20; }

  start() {
    const wrap = this.wrap = this.el('div', 'cross-wrap');
    this.canvas = this.el('canvas', 'mg-canvas mg-touch cross-canvas');
    wrap.appendChild(this.canvas);
    this.bagButton = this.el('button', 'small-btn cross-bag');
    this.bagButton.type = 'button';
    this.bagButton.addEventListener('click', () => this.takeBag());
    wrap.appendChild(this.bagButton);
    this.root.appendChild(wrap);
    this.root.classList.add('is-cross');
    if (!Profile.isPlainObject(this.store.cross)) {
      this.store.cross = { best: 0, day: '', got: 0, bag: 0 };
    }
    this.w = Math.max(200, this.root.clientWidth - 16);
    this.h = Math.max(240, this.root.clientHeight - 12);
    this.cell = Math.max(38, Math.min(this.w / 6.8, this.h / 11.5, 92));
    /* планшет: точек много, хватит меньшей чёткости */
    const dpr = Math.min(this.app.weakDevice ? 1.25 : 2, window.devicePixelRatio || 1, 1500 / this.h);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.dpr = dpr;
    this.art = new CrossArt(this.cell, dpr, document.body.getAttribute('data-season') || 'summer');
    this.paint = this.art.ground();
    this.pet = new Pet3D(this.app);
    this.pet.bare = true;
    this.pet.wear = Object.assign({}, this.app.profile.section('mascot').on);
    this.listen();
    this.reset();
  }

  /* ---------- Управление: нажал — вперёд, провёл — в сторону ---------- */
  listen() {
    const c = this.canvas;
    let from = null;
    c.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      from = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    c.addEventListener('pointermove', (e) => {
      if (!from || from.id !== e.pointerId) {
        return;
      }
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) {
        from = null;
        this.press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
      }
    });
    c.addEventListener('pointerup', (e) => {
      if (from && from.id === e.pointerId) {
        from = null;
        this.press('up');
      }
    });
    c.addEventListener('pointercancel', () => { from = null; });
    this.keys = (e) => {
      const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ' ': 'up' }[e.key];
      if (d && !this.overlayNode && !document.getElementById('mini-help')) {
        e.preventDefault();
        this.press(d);
      }
    };
    window.addEventListener('keydown', this.keys);
  }

  press(dir) {
    if (this.overlayNode || this.dead) {
      return;
    }
    if (!this.running) {
      this.go();
      if (this.paused) {
        this.paused = false;
        return;
      }
    }
    if (this.hop) {
      this.next = dir;
    } else {
      this.move(dir);
    }
  }

  stop() {
    this.halt();
    window.removeEventListener('keydown', this.keys);
    this.root.classList.remove('is-cross');
    super.stop();
  }

  pause() {
    if (this.running) {
      this.halt();
      this.paused = true;
      this.draw();
    }
  }

  halt() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  reset() {
    this.clearTimers();
    this.halt();
    this.rows = new Map();
    this.made = -9;
    this.plan = [];
    this.kind = 'grass';
    this.time = 0;
    this.me = { x: 4, row: 0 };
    this.look = 0;
    this.turn = 0;
    this.hop = null;
    this.next = '';
    this.dead = null;
    this.far = 0;
    this.still = 0;
    this.paused = false;
    this.cam = { x: 4, row: 0, push: 0 };
    this.petKey = '';
    this.bag();
    this.showStat();
    this.draw();
  }

  showStat() {
    this.setStat(I18N.t('cross_stat', { n: this.far, b: Math.max(this.far, this.store.cross.best) }));
  }

  go() {
    if (this.running) {
      return;
    }
    this.running = true;
    this.last = performance.now();
    this.bag();
    const loop = (now) => {
      if (!this.running) {
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
      this.last = now;
      this.watch(dt);
      this.step(dt);
      this.draw();
      if (this.running) {
        this.frame = requestAnimationFrame(loop);
      }
    };
    this.frame = requestAnimationFrame(loop);
  }

  /* телефон не успевает (полсекунды подряд ниже 40 кадров) — рисуем чуть менее чётко */
  watch(dt) {
    this.slow = dt > 0.025 ? (this.slow || 0) + dt : Math.max(0, (this.slow || 0) - dt * 2);
    if (this.slow > 0.5 && this.dpr > 1) {
      this.slow = 0;
      this.dpr = Math.max(1, this.dpr * 0.7);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.art.dpr = this.dpr;
      this.art.memo = {};
    }
  }

  /* ---------- Дорога ---------- */
  row(n) {
    while (this.made < n + 1) {
      this.made += 1;
      this.rows.set(this.made, this.build(this.made));
    }
    return this.rows.get(n);
  }

  static pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  build(n) {
    if (!this.plan.length) {
      /* до двадцатого ряда просто, потом полос подряд больше */
      const hard = Math.min(1, n / 90), many = (a, b) => a + Math.floor(Math.random() * (b - a + 1 + hard * 2));
      let kind = 'grass';
      if (n > 3 && this.kind === 'grass') {
        const r = Math.random();
        kind = n < 7 ? 'road' : r < 0.52 ? 'road' : r < 0.82 ? 'river' : 'rail';
      }
      this.kind = kind;
      const len = kind === 'grass' ? (n > 3 ? 1 + Math.floor(Math.random() * 2) : 1) : kind === 'road' ? many(1, 3) : kind === 'river' ? many(1, 2) : 1;
      this.plan = new Array(len).fill(kind);
    }
    const kind = this.plan.pop(), row = { kind: kind, n: n, trees: [], tone: ((n % 2) + 2) % 2 };
    const prev = this.rows.get(n - 1), fast = 0.78 + Math.min(1, Math.max(0, n) / 120);
    if (kind === 'grass') {
      /* за краем поля всегда лес; внутри не больше трёх препятствий на ряд */
      for (let x = -8; x < 18; x++) {
        const inside = x >= 0 && x < MiniCross.COLS;
        if (!inside ? x === -1 || x === MiniCross.COLS || Math.random() < 0.45 : n < -2 || (n > 0 && !(x === 4 && n < 3) && row.trees.filter((t) => t.x >= 0).length < 3 && Math.random() < 0.24)) {
          row.trees.push({ x: x, kind: Math.floor(Math.random() * 4) });
        }
      }
    } else if (kind === 'rail') {
      row.dir = Math.random() < 0.5 ? -1 : 1;
      row.every = 5.5 + Math.random() * 3.5;
      row.shift = Math.random() * row.every;
      row.wagons = 4 + Math.floor(Math.random() * 3);
    } else {
      row.dir = prev && prev.kind === kind && kind === 'river' ? -prev.dir : Math.random() < 0.5 ? -1 : 1;
      row.speed = (kind === 'road' ? 1.5 + Math.random() * 1.7 : 0.9 + Math.random() * 0.8) * fast;
      row.items = [];
      let x = Math.random() * 3;
      while (x < MiniCross.SPAN - 4) {
        if (kind === 'road') {
          const len = Math.random() < 0.28 ? 2 : 1, L = len === 1 ? 1.24 : 2.2;
          row.items.push({ at: x + L / 2, len: len, half: L / 2, color: MiniCross.pick(CrossArt.COLORS) });
          x += L + 3.5 - Math.min(1, n / 60) + Math.random() * 3.8;
        } else {
          const len = 2 + Math.floor(Math.random() * 3);
          row.items.push({ at: x + len / 2, len: len, half: len / 2, color: MiniCross.pick(CrossArt.COLORS) });
          x += len + 1.1 + Math.random() * 1.1;
        }
      }
    }
    if (n > 2 && kind !== 'river' && Math.random() < 0.24) {
      const free = [];
      for (let x = 0; x < MiniCross.COLS; x++) {
        if (!row.trees.some((t) => t.x === x)) {
          free.push(x);
        }
      }
      row.coin = MiniCross.pick(free);
    }
    return row;
  }

  /* где сейчас середина машины или блока: лента шириной SPAN ездит по кругу */
  at(row, item) {
    const S = MiniCross.SPAN, v = item.at + row.dir * row.speed * this.time;
    return ((v % S) + S) % S - 12;
  }

  /* поезд: x носа или null, warn — пора мигать */
  train(row) {
    const t = (this.time + row.shift) % row.every, start = row.every - 1.5, long = row.wagons * 2.9;
    const run = t - (start + 0.0);
    const go = t < 1.4 ? t : -1;
    return { warn: run > 0, x: go < 0 ? null : (row.dir > 0 ? -11 + go * 30 : 19 - go * 30), long: long };
  }

  /* ---------- Прыжок ---------- */
  move(dir) {
    const v = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[dir];
    this.look = { up: Math.PI, down: 0, left: -Math.PI / 2, right: Math.PI / 2 }[dir];
    this.still = 0;
    const to = this.row(this.me.row + v[1]), river = to.kind === 'river';
    /* на реке остаёмся там, куда прыгнули; на твёрдой земле встаём ровно в клетку */
    let x = this.me.x + v[0];
    if (!river) {
      x = Math.max(0, Math.min(MiniCross.COLS - 1, Math.round(x)));
    }
    const wall = !river && to.trees.some((t) => t.x === x);
    if (wall || (dir === 'down' && this.me.row <= -1) || (!river && Math.abs(x - this.me.x) < 0.3 && v[0])) {
      this.hop = { t: 0, x0: this.me.x, r0: this.me.row, x1: this.me.x, r1: this.me.row, low: true };
      this.sound('return');
      return;
    }
    this.hop = { t: 0, x0: this.me.x, r0: this.me.row, x1: x, r1: this.me.row + v[1] };
    this.me.row += v[1];
    this.sound('place');
    if (this.me.row > this.far) {
      this.far = this.me.row;
      this.showStat();
      if (this.far === this.store.cross.best + 1 && this.store.cross.best > 4) {
        this.sound('record');
        this.vibrate('reward');
      }
    }
  }

  step(dt) {
    this.time += dt;
    const d = (((this.look - this.turn) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    this.turn += d * Math.min(1, dt * 18);
    if (this.dead) {
      this.dead.t += dt;
      if (this.dead.t > 0.75) {
        this.halt();
        this.finish();
      }
      return;
    }
    const row = this.row(this.me.row), hop = this.hop;
    if (hop) {
      hop.t += dt / MiniCross.HOP;
      this.me.x = hop.x0 + (hop.x1 - hop.x0) * Math.min(1, hop.t);
      if (hop.t >= 1) {
        this.hop = null;
        this.land(row);
        if (this.dead) {
          return;
        }
        if (this.next) {
          const dir = this.next;
          this.next = '';
          this.move(dir);
        }
      }
    } else {
      this.still += dt;
      /* постоял — повернулся лицом к игроку */
      if (this.still > 1.6) {
        this.look = 0.25;
      }
      if (row.kind === 'river') {
        this.me.x += row.dir * row.speed * dt;
        if (!this.onLog(row)) {
          this.die('wet');
          return;
        }
        if (this.me.x < -1.6 || this.me.x > MiniCross.COLS + 0.6) {
          this.die('late');
          return;
        }
      }
    }
    if (row.kind === 'road' && row.items.some((q) => Math.abs(this.at(row, q) - this.me.x) < q.half + 0.2)) {
      this.die('hit');
      return;
    }
    if (row.kind === 'rail') {
      const T = this.train(row);
      if (T.x !== null) {
        const tail = T.x - row.dir * T.long, a = Math.min(T.x, tail), b = Math.max(T.x, tail);
        if (this.me.x > a - 0.3 && this.me.x < b + 0.3) {
          this.die('train');
          return;
        }
      }
    }
    /* дорога сама уезжает назад, чем дальше, тем быстрее */
    if (this.far > 0) {
      this.cam.push += dt * (0.24 + Math.min(0.56, this.far / 150));
    }
    this.cam.push = Math.max(this.cam.push, this.me.row - 1.5);
    const goal = Math.max(this.cam.push, this.me.row - 0.5);
    this.cam.row += (goal - this.cam.row) * Math.min(1, dt * 5);
    this.cam.x += (Math.max(2.4, Math.min(5.6, this.me.x)) - this.cam.x) * Math.min(1, dt * 4);
    if (this.me.row < this.cam.push - 4.3) {
      this.die('late');
    }
    /* звоночек у рельсов, если они рядом */
    const beat = Math.floor(this.time * 4);
    if (beat !== this.beat) {
      this.beat = beat;
      for (let n = this.me.row - 1; n < this.me.row + 5; n++) {
        const q = this.row(n);
        if (q.kind === 'rail' && this.train(q).warn) {
          this.sound('tick');
          break;
        }
      }
    }
    this.rows.forEach((q, n) => {
      if (n < this.cam.row - 14) {
        this.rows.delete(n);
      }
    });
  }

  onLog(row) {
    return row.items.some((q) => Math.abs(this.at(row, q) - this.me.x) < q.half + 0.12);
  }

  land(row) {
    if (row.kind === 'river') {
      if (!this.onLog(row)) {
        this.die('wet');
      }
      return;
    }
    if (row.coin !== undefined && Math.abs(row.coin - this.me.x) < 0.5) {
      row.coin = undefined;
      this.sound('coin');
      this.vibrate('tap');
      this.earn();
    }
  }

  /* ---------- Монеты: копятся в мешочке, забирает их игрок ---------- */
  earn() {
    const s = this.store.cross, today = DateUtil.localKey();
    /* часы назад: дневной предел не обнуляется */
    if (today > s.day) {
      s.day = today;
      s.got = 0;
    }
    this.plus = { t: this.time, n: s.got < MiniCross.DAY_MAX ? 1 : 0, x: this.me.x, row: this.me.row };
    if (s.got < MiniCross.DAY_MAX) {
      s.got += 1;
      s.bag += 1;
      this.save();
    }
  }

  bag() {
    const n = this.store.cross.bag;
    this.bagButton.hidden = this.running || !n;
    this.bagButton.textContent = I18N.t('cross_take', { n: n }) + ' ';
    this.bagButton.appendChild(UIController.coinIcon('mini'));
    this.host.updateDot();
  }

  takeBag() {
    const s = this.store.cross, n = s.bag;
    if (!n || this.running) {
      return;
    }
    s.bag = 0;
    this.app.profile.addCoins(n, 'minigame');
    this.app.profile.saveNow();
    this.sound('coin');
    this.vibrate('reward');
    this.app.ui.flyCoins(this.bagButton.getBoundingClientRect());
    this.bag();
  }

  die(how) {
    this.dead = { how: how, t: 0 };
    this.hop = null;
    this.next = '';
    this.sound(how === 'wet' ? 'stash' : 'bomb');
    this.vibrate('fail');
  }

  finish() {
    const s = this.store.cross, record = this.far > s.best;
    if (record) {
      s.best = this.far;
      this.save();
    }
    this.showStat();
    this.sound(record ? 'record' : 'gameover');
    this.overlay(I18N.t(record && this.far > 3 ? 'new_record' : 'cross_' + this.dead.how), I18N.t('cross_stat', { n: this.far, b: s.best }), I18N.t('play_again'), () => this.reset());
    this.bag();
    /* мешочек остаётся доступным поверх окна */
    this.wrap.classList.toggle('over', true);
  }

  closeOverlay() {
    super.closeOverlay();
    if (this.wrap) {
      this.wrap.classList.remove('over');
    }
  }

  /* ---------- Рисование ---------- */
  sx(x, row) { return this.w / 2 + this.art.px(x - this.cam.x, this.cam.row - row); }
  sy(x, y, row) { return this.h * 0.68 + this.art.py(x - this.cam.x, y, this.cam.row - row); }

  put(sprite, x, y, row) {
    const X = this.sx(x, row) + sprite.x, Y = this.sy(x, y, row) + sprite.y;
    if (X < this.w && X + sprite.w > 0 && Y < this.h && Y + sprite.h > 0) {
      this.ctx.drawImage(sprite.c, X, Y, sprite.w, sprite.h);
    }
  }

  static level(kind) {
    return kind === 'grass' ? 0.16 : kind === 'river' ? -0.14 : 0;
  }

  /* полоса земли во всю ширину экрана на высоте y */
  band(r0, r1, y, color) {
    const c = this.ctx, a = this.cam.x - 12, b = this.cam.x + 12;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(this.sx(a, r0), this.sy(a, y, r0));
    c.lineTo(this.sx(b, r0), this.sy(b, y, r0));
    c.lineTo(this.sx(b, r1), this.sy(b, y, r1));
    c.lineTo(this.sx(a, r1), this.sy(a, y, r1));
    c.closePath();
    c.fill();
  }

  /* куски полосы через равные промежутки: разметка, шпалы, блики. Рисуются одной заливкой,
     те, что за краем экрана, пропускаются */
  tiles(from, to, gap, len, r0, r1, y, color) {
    const c = this.ctx;
    c.fillStyle = color;
    c.beginPath();
    for (let x = from; x < to; x += gap) {
      const X = this.sx(x, r0);
      if (X > this.w + this.cell || X < -this.cell * 2) {
        continue;
      }
      c.moveTo(X, this.sy(x, y, r0));
      c.lineTo(this.sx(x + len, r0), this.sy(x + len, y, r0));
      c.lineTo(this.sx(x + len, r1), this.sy(x + len, y, r1));
      c.lineTo(this.sx(x, r1), this.sy(x, y, r1));
      c.closePath();
    }
    c.fill();
  }

  groundRow(q, below) {
    const P = this.paint, n = q.n, y = MiniCross.level(q.kind), a = Math.floor(this.cam.x) - 9, b = a + 19;
    const color = q.kind === 'grass' ? P.grass[q.tone] : P[q.kind];
    this.band(n - 0.51, n + 0.51, y, color);
    /* край берега или травы, если ряд ближе к нам ниже */
    const low = below ? MiniCross.level(below.kind) : y;
    if (low < y) {
      const c = this.ctx, l = this.cam.x - 12, r = this.cam.x + 12;
      c.fillStyle = ColorUtil.shade(color, -0.24);
      c.beginPath();
      c.moveTo(this.sx(l, n - 0.5), this.sy(l, y, n - 0.5));
      c.lineTo(this.sx(r, n - 0.5), this.sy(r, y, n - 0.5));
      c.lineTo(this.sx(r, n - 0.5), this.sy(r, low, n - 0.5));
      c.lineTo(this.sx(l, n - 0.5), this.sy(l, low, n - 0.5));
      c.closePath();
      c.fill();
    }
    if (q.kind === 'road') {
      if (below && below.kind === 'road') {
        this.tiles(a, b, 2, 0.9, n - 0.54, n - 0.46, y, P.line);
      }
    } else if (q.kind === 'rail') {
      this.tiles(a, b, 1, 0.4, n - 0.42, n + 0.42, y, P.wood);
      this.band(n - 0.3, n - 0.21, y + 0.05, P.steel);
      this.band(n + 0.21, n + 0.3, y + 0.05, P.steel);
    } else if (q.kind === 'river') {
      const drift = (q.dir * q.speed * this.time * 0.6) % 3;
      this.tiles(a - 3 + drift, b + 3, 3, 0.7, n + 0.1, n + 0.16, y, P.foam);
      this.tiles(a - 1.5 + drift, b + 3, 3, 0.4, n - 0.26, n - 0.2, y, P.foam);
    }
  }

  drawMe() {
    const c = this.ctx, hop = this.hop, dead = this.dead, k = this.cell, me = this.me;
    const t = hop ? Math.min(1, hop.t) : 1, row = hop ? hop.r0 + (hop.r1 - hop.r0) * t : me.row;
    const base = (n) => { const q = this.row(n); return q.kind === 'river' ? 0.1 : MiniCross.level(q.kind); };
    const floor = hop ? base(hop.r0) + (base(hop.r1) - base(hop.r0)) * t : base(me.row);
    let up = hop ? Math.sin(t * Math.PI) * (hop.low ? 0.16 : 0.42) : 0, wide = 1, tall = 1, fade = 1;
    if (dead && dead.how === 'wet') {
      up = -Math.min(1, dead.t * 2.6);
      fade = Math.max(0, 1 - dead.t * 2);
    } else if (dead && dead.how !== 'late') {
      const q = Math.min(1, dead.t * 9);
      wide = 1 + 0.35 * q;
      tall = 1 - 0.76 * q;
    } else if (hop) {
      tall = 1 + 0.1 * Math.sin(t * Math.PI);
    }
    const X = this.sx(me.x, row), Y = this.sy(me.x, floor, row);
    if (!dead || dead.how !== 'wet') {
      c.fillStyle = 'rgba(18, 12, 48, 0.3)';
      c.beginPath();
      c.ellipse(X + k * 0.05, Y, k * 0.4 * (1 - up * 0.3), k * 0.25 * (1 - up * 0.3), -0.1, 0, 7);
      c.fill();
    } else {
      const r = 0.25 + dead.t * 1.1;
      c.strokeStyle = 'rgba(255, 255, 255, ' + Math.max(0, 0.9 - dead.t * 1.3).toFixed(2) + ')';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(X, Y, k * r, k * r * 0.62, 0, 0, 7);
      c.stroke();
    }
    /* кубик перерисовывается, только когда повернулся */
    const p = this.pet, yaw = CrossArt.YAW + this.turn, mood = dead ? 'surprised' : '';
    const key = yaw.toFixed(2) + mood;
    if (key !== this.petKey) {
      this.petKey = key;
      p.yaw = yaw;
      p.pitch = CrossArt.PITCH;
      p.mood = mood;
      p.draw();
    }
    const s = k * 0.7 / 91, W = p.W * s * wide, H = p.H * s * tall;
    /* низ кубика стоит на земле: центр холста питомца — середина кубика */
    const foot = 0.35 * k * this.art.cp;
    c.globalAlpha = fade;
    c.drawImage(p.canvas, X - W / 2, Y - (up * k * this.art.cp) - foot * tall - 134 * s * tall, W, H);
    c.globalAlpha = 1;
  }

  draw() {
    const c = this.ctx, art = this.art;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.lineJoin = 'round';
    const step = this.cell * art.cy * art.sp, side = Math.abs(art.sy * art.sp) * this.cell * 5;
    const top = Math.ceil(this.cam.row + (this.h * 0.68 + side) / step) + 1, bottom = Math.floor(this.cam.row - (this.h * 0.32 + side) / step) - 2;
    for (let n = Math.max(-9, bottom); n <= top; n++) {
      this.row(n);
    }
    const get = (n) => this.rows.get(n) || this.edge || (this.edge = { kind: 'grass', n: n, tone: 0, trees: [] });
    c.fillStyle = this.paint.grass[0];
    c.fillRect(0, 0, this.w, this.h);
    for (let n = top; n >= bottom; n--) {
      const q = this.rows.get(n);
      if (q) {
        this.groundRow(q, get(n - 1));
      }
    }
    const best = this.store.cross.best;
    if (best > 3 && best + 1 <= top && best + 1 >= bottom) {
      this.bestLine(best);
    }
    const mine = this.hop ? Math.min(this.hop.r0, this.hop.r1) : this.me.row;
    for (let n = top; n >= bottom; n--) {
      const q = this.rows.get(n);
      if (q) {
        this.objects(q, n === mine);
      }
    }
    this.labels();
  }

  /* предметы ряда слева направо: правый ближе к нам */
  objects(q, withMe) {
    const y = MiniCross.level(q.kind), art = this.art, L = [];
    q.trees.forEach((t) => L.push([t.x, () => this.put(art.tree(t.kind), t.x, y, q.n)]));
    if (q.coin !== undefined) {
      L.push([q.coin, () => this.put(art.coin(), q.coin, y + 0.05 + 0.05 * Math.sin(this.time * 4), q.n)]);
    }
    if (q.kind === 'road') {
      q.items.forEach((i) => { const x = this.at(q, i); L.push([x, () => this.put(art.car(i.color, i.len, q.dir), x, y, q.n)]); });
    } else if (q.kind === 'river') {
      q.items.forEach((i) => { const x = this.at(q, i); L.push([x - 40, () => this.put(art.log(i.len, i.color), x, y, q.n)]); });
    } else if (q.kind === 'rail') {
      const T = this.train(q);
      [-0.75, MiniCross.COLS - 0.25].forEach((x) => L.push([x, () => this.put(art.signal(T.warn && Math.floor(this.time * 8) % 2 ? 1 : 0), x, y, q.n - 0.55)]));
      if (T.x !== null) {
        for (let i = 0; i < q.wagons; i++) {
          const x = T.x - q.dir * (i + 0.5) * 2.9;
          L.push([x, () => this.put(art.wagon(i === 0), x, y, q.n)]);
        }
      }
    }
    if (withMe) {
      /* сбитый кубик лежит под машиной, на реке он всегда над блоком */
      L.push([this.dead && this.dead.how !== 'late' ? this.me.x - 3 : this.me.x, () => this.drawMe()]);
    }
    L.sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
  }

  bestLine(best) {
    const c = this.ctx, n = best + 0.5, y = 0.17;
    this.tiles(-4, 14, 1, 0.55, n - 0.05, n + 0.05, y, '#ffc23d');
    c.font = '800 ' + Math.round(this.cell * 0.27) + 'px Rubik, system-ui, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    const text = I18N.t('cross_best') + ' ' + best, W = c.measureText(text).width + this.cell * 0.3, H = this.cell * 0.42;
    const X = Math.max(8, Math.min(this.w - W - 8, this.sx(-0.4, n))), Y = this.sy(-0.4, y, n) - H * 0.5;
    c.fillStyle = '#ffc23d';
    SpriteCache.roundRect(c, X, Y, W, H, H / 2);
    c.fill();
    c.fillStyle = '#3a1d00';
    c.fillText(text, X + this.cell * 0.15, Y + H / 2 + 1);
  }

  labels() {
    const c = this.ctx, write = (text, x, y, size, color) => {
      c.font = '900 ' + size + 'px Rubik, system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = Math.max(4, size * 0.16);
      c.strokeStyle = 'rgba(23, 18, 46, 0.85)';
      c.strokeText(text, x, y);
      c.fillStyle = color;
      c.fillText(text, x, y);
    };
    if (this.running || this.dead) {
      write(String(this.far), this.w / 2, 40, 46, '#ffffff');
    }
    const p = this.plus;
    if (p && this.time - p.t < 0.8 && this.time >= p.t) {
      write(p.n ? '+1' : '+0', this.sx(p.x, p.row), this.sy(p.x, 1.1 + (this.time - p.t), p.row), 22, '#ffd15c');
    }
    if (!this.running && !this.dead) {
      let size = 24;
      const text = I18N.t(this.paused ? 'cross_on' : 'cross_go');
      c.font = '900 ' + size + 'px Rubik, system-ui, sans-serif';
      size = Math.min(size, size * (this.w - 40) / Math.max(1, c.measureText(text).width));
      write(text, this.w / 2, this.h * 0.36, size, '#ffffff');
    }
  }

  /* картинка для списка мини-игр: тот же рисунок в маленьком окне */
  static icon(g, S) {
    const a = new CrossArt(S * 0.36, 1, 'summer'), P = a.ground();
    const X = (x, z) => S * 0.44 + a.px(x, z), Y = (x, y, z) => S * 0.56 + a.py(x, y, z);
    const strip = (z0, z1, y, color) => {
      g.fillStyle = color;
      g.beginPath();
      [[-5, z0], [5, z0], [5, z1], [-5, z1]].forEach((q, i) => (i ? g.lineTo(X(q[0], q[1]), Y(q[0], y, q[1])) : g.moveTo(X(q[0], q[1]), Y(q[0], y, q[1]))));
      g.fill();
    };
    const put = (s, x, y, z) => g.drawImage(s.c, X(x, z) + s.x, Y(x, y, z) + s.y, s.w, s.h);
    strip(-6, -1.5, 0, P.grass[0]);
    strip(-1.5, 0.5, 0, P.road);
    strip(0.5, 4, 0, P.grass[1]);
    for (let x = -4; x < 4; x += 1.4) {
      g.fillStyle = P.line;
      g.fillRect(X(x, -0.5), Y(x, 0, -0.5), S * 0.2, S * 0.025);
    }
    put(a.tree(0), -0.5, 0, -2);
    put(a.tree(2), 1.1, 0, -2);
    put(a.car('#f2574d', 1, 1), 0.75, 0, -1);
    put(a.car('#ffc23d', 1, -1), -0.95, 0, 0);
    const pet = new Pet3D({ audio: null, haptics: null });
    pet.bare = true;
    pet.yaw = CrossArt.YAW + 0.1;
    pet.pitch = 0.6;
    pet.mood = 'happy';
    pet.draw();
    const s = S * 0.4 / 91;
    g.drawImage(pet.canvas, S * 0.6 - pet.W * s / 2, S * 0.7 - 134 * s, pet.W * s, pet.H * s);
  }
}

/* =========================================================
   Put Block 5.9 — game_part2i_farm.js
   Новые мини-игры, часть 1: общая сцена MiniStage,
   «Загони куриц», «Лабиринт», «Реакция».
   ========================================================= */

Object.assign(I18N.ru, {
  st_level: 'Уровень {n}', st_stars: 'Звёзды: {n}', st_resume: 'Нажми, чтобы продолжить', st_done: 'Уровень пройден!', st_next: 'Дальше', st_again: 'Ещё раз', st_time: 'Время: {t}',
  mg_hens: 'Загони куриц', mg_hens_desc: 'Все курицы должны попасть в загон',
  mh_hens: 'Загони всех куриц в загон наверху.|Веди пальцем: кубик бежит за ним|Курицы убегают от кубика. Подойди к ним снизу, и они побегут к воротам|Чем быстрее справишься, тем больше звёзд',
  hens_hint: 'Веди кубик пальцем', hens_left: 'Осталось: {n}',
  mg_maze: 'Лабиринт', mg_maze_desc: 'Найди выход и собери кристаллы',
  mh_maze: 'Выведи кубик из лабиринта к жёлтому выходу.|Проведи пальцем: кубик побежит до поворота|Три кристалла по пути дают три звезды|Можно выйти и без них, но звёзд будет меньше',
  maze_hint: 'Проведи пальцем, куда бежать', maze_gems: 'Кристаллы: {n} из 3', maze_zero: 'Выход найден. Попробуй собрать кристаллы!',
  mg_react: 'Реакция', mg_react_desc: 'Успей нажать на кубик',
  mh_react: 'Проверь, насколько ты быстрый.|Жди. Когда на поле появится кубик, сразу нажми на него|Красные блоки не трогай|Нажал рано или мимо: плюс 300 мс',
  react_wait: 'Жди кубик…', react_now: 'Жми!', react_go: 'Начать', react_early: 'Рано! +300 мс', react_miss: 'Мимо! +300 мс', react_bad: 'Красный нельзя! +300 мс', react_ms: '{n} мс', react_avg: 'В среднем {n} мс', react_best: 'Рекорд: {n} мс', react_round: '{a} из {b}',
  react_r1: 'Молния!', react_r2: 'Очень быстро!', react_r3: 'Хорошо!', react_r4: 'Можно быстрее'
});
Object.assign(I18N.en, {
  st_level: 'Level {n}', st_stars: 'Stars: {n}', st_resume: 'Tap to continue', st_done: 'Level complete!', st_next: 'Next', st_again: 'Again', st_time: 'Time: {t}',
  mg_hens: 'Herd the Hens', mg_hens_desc: 'Get every hen into the pen',
  mh_hens: 'Herd all the hens into the pen at the top.|Drag your finger: the cube runs after it|Hens run away from the cube. Come from below and they will run to the gate|The faster you are, the more stars you get',
  hens_hint: 'Drag to move the cube', hens_left: 'Left: {n}',
  mg_maze: 'Maze', mg_maze_desc: 'Find the exit and the crystals',
  mh_maze: 'Lead the cube to the yellow exit.|Swipe: the cube runs to the next turn|Three crystals on the way give three stars|You can leave without them, but you get fewer stars',
  maze_hint: 'Swipe to run', maze_gems: 'Crystals: {n} of 3', maze_zero: 'You found the exit. Try to collect the crystals!',
  mg_react: 'Reaction', mg_react_desc: 'Tap the cube in time',
  mh_react: 'See how fast you are.|Wait. When the cube appears, tap it at once|Do not touch the red blocks|Too early or a miss: plus 300 ms',
  react_wait: 'Wait for the cube…', react_now: 'Tap!', react_go: 'Start', react_early: 'Too early! +300 ms', react_miss: 'Missed! +300 ms', react_bad: 'Not the red one! +300 ms', react_ms: '{n} ms', react_avg: '{n} ms on average', react_best: 'Best: {n} ms', react_round: '{a} of {b}',
  react_r1: 'Lightning!', react_r2: 'Very fast!', react_r3: 'Good!', react_r4: 'You can be faster'
});

/* ---------------------------------------------------------
   MiniStage — общая основа новых мини-игр: холст во весь экран,
   игровой цикл с паузой, палец, крупные надписи, звёзды за уровень.
   Наследник пишет tick(dt), draw() и, если надо, down/move/up(x, y).
   --------------------------------------------------------- */
class MiniStage extends MiniGameBase {
  /* id — раздел в сохранении; reserve — место снизу под кнопки */
  open(id, reserve) {
    this.id = id;
    this.data = MiniStage.box(this.store, id);
    this.root.classList.add('is-cross');
    const wrap = this.wrap = this.el('div', 'cross-wrap');
    this.canvas = this.el('canvas', 'mg-canvas mg-touch cross-canvas');
    wrap.appendChild(this.canvas);
    this.root.appendChild(wrap);
    this.w = Math.min(760, Math.max(200, this.root.clientWidth - 16));
    this.h = Math.max(220, this.root.clientHeight - 12 - (reserve || 0));
    this.dpr = Math.min(this.app.weakDevice ? 1.25 : 2, window.devicePixelRatio || 1, 1500 / this.h);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx = this.canvas.getContext('2d');
    this.season = document.body.getAttribute('data-season') || 'summer';
    this.finger = null;
    const at = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * this.w / r.width, (e.clientY - r.top) * this.h / r.height];
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.finger !== null || this.overlayNode) {
        return;
      }
      if (this.paused) {
        this.paused = false;
        this.run();
        return;
      }
      this.finger = e.pointerId;
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (err) {
        /* старый браузер */
      }
      if (this.down) {
        this.down(...at(e));
      }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.finger === e.pointerId && this.move) {
        this.move(...at(e));
      }
    });
    const end = (e) => {
      if (this.finger === e.pointerId) {
        this.finger = null;
        if (this.up) {
          this.up(...at(e));
        }
      }
    };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  /* { level, best, stars: '312' } — звёзды по уровням цифрами подряд */
  static box(store, id) {
    if (!Profile.isPlainObject(store.fresh)) {
      store.fresh = {};
    }
    if (!Profile.isPlainObject(store.fresh[id])) {
      store.fresh[id] = { level: 1, best: 0, stars: '' };
    }
    return store.fresh[id];
  }

  static total(text) {
    return [...String(text || '')].reduce((a, b) => a + (Number(b) || 0), 0);
  }

  run() {
    if (this.running) {
      return;
    }
    this.running = true;
    this.last = performance.now();
    const loop = (now) => {
      if (!this.running) {
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
      this.last = now;
      this.tick(dt);
      this.paint();
      if (this.running) {
        this.frame = requestAnimationFrame(loop);
      }
    };
    this.frame = requestAnimationFrame(loop);
  }

  halt() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  pause() {
    if (this.running) {
      this.halt();
      this.paused = true;
      this.finger = null;
      this.paint();
    }
  }

  stop() {
    this.halt();
    this.root.classList.remove('is-cross');
    super.stop();
  }

  paint() {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.lineJoin = c.lineCap = 'round';
    this.draw(c);
    if (this.paused) {
      c.fillStyle = 'rgba(12, 9, 36, 0.45)';
      c.fillRect(0, 0, this.w, this.h);
      this.write(I18N.t('st_resume'), this.w / 2, this.h / 2, 24);
    }
  }

  write(text, x, y, size, color, align) {
    const c = this.ctx;
    c.font = '900 ' + size + 'px Rubik, system-ui, sans-serif';
    const wide = c.measureText(text).width, room = this.w - 24;
    if (wide > room) {
      c.font = '900 ' + Math.floor(size * room / wide) + 'px Rubik, system-ui, sans-serif';
    }
    c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = Math.max(4, size * 0.18);
    c.strokeStyle = 'rgba(23, 18, 46, 0.85)';
    c.strokeText(text, x, y);
    c.fillStyle = color || '#ffffff';
    c.fillText(text, x, y);
  }

  levelStat(extra) {
    this.setStat(I18N.t('st_level', { n: this.level }) + (extra ? ' · ' + extra : '') + ' · ' + I18N.t('st_stars', { n: MiniStage.total(this.data.stars) }));
  }

  /* уровень пройден: звёзды, «Дальше» и «Ещё раз» */
  won(stars, text, next, again) {
    const d = this.data, i = Math.min(this.level, 200) - 1, S = [...String(d.stars).padEnd(i + 1, '0')];
    S[i] = String(Math.max(Number(S[i]) || 0, stars));
    d.stars = S.join('');
    d.level = Math.min(999, Math.max(d.level, this.level + 1));
    this.save();
    this.sound('win');
    this.vibrate('reward');
    this.overlay(I18N.t('st_done'), text, I18N.t('st_next'), next, I18N.t('st_again'), again);
    const row = this.el('div', 'mg-stars');
    for (let k = 0; k < 3; k++) {
      const im = document.createElement('img');
      im.src = 'assets/img/icon-star.webp';
      im.alt = '';
      im.className = k < stars ? 'on' : '';
      row.appendChild(im);
    }
    this.overlayNode.querySelector('.mg-overlay-title').after(row);
  }

  /* питомец в нужном повороте: каждый поворот рисуется один раз */
  petPic(yaw, pitch, mood) {
    const turn = Math.round(((yaw % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 8)) % 16, key = turn + (mood || '');
    this.pets = this.pets || {};
    if (!this.pets[key]) {
      const p = this.pet || (this.pet = new Pet3D(this.app));
      p.bare = true;
      p.wear = Object.assign({}, this.app.profile.section('mascot').on);
      p.yaw = turn * Math.PI / 8;
      p.pitch = pitch;
      p.mood = mood || '';
      p.draw();
      const c = SpriteCache.createCanvas(p.canvas.width, p.canvas.height);
      c.getContext('2d').drawImage(p.canvas, 0, 0);
      this.pets[key] = c;
    }
    return this.pets[key];
  }

  /* кубик ростом size точек, низом в точке x, y */
  drawPet(x, y, size, yaw, pitch, mood) {
    const s = size / 91, foot = size * 0.5 * Math.cos(pitch);
    this.ctx.drawImage(this.petPic(yaw, pitch, mood), x - 115 * s, y - foot - 134 * s, 230 * s, 214 * s);
  }

  /* картинки CrossArt на холст сцены: ox, oy — где на экране начало мира */
  put(sprite, x, y, z) {
    this.ctx.drawImage(sprite.c, this.ox + this.art.px(x, z) + sprite.x, this.oy + this.art.py(x, y, z) + sprite.y, sprite.w, sprite.h);
  }

  flat(P, color) {
    const c = this.ctx;
    c.fillStyle = color;
    c.beginPath();
    P.forEach((q, i) => {
      const X = this.ox + this.art.px(q[0], q[2]), Y = this.oy + this.art.py(q[0], q[1], q[2]);
      if (i) {
        c.lineTo(X, Y);
      } else {
        c.moveTo(X, Y);
      }
    });
    c.closePath();
    c.fill();
  }

  rect(x0, z0, x1, z1, y, color) {
    this.flat([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], color);
  }
}

/* ---------------------------------------------------------
   MiniHens — «Загони куриц». Мир: x от 0 до 8, z к зрителю;
   загон за верхним забором, ворота в заборе.
   --------------------------------------------------------- */
class MiniHens extends MiniStage {
  static get W() { return 8; }

  start() {
    this.open('hens');
    const yaw = 0, pitch = 0.92;
    this.pitch = pitch;
    const k = Math.min((this.w - 6) / 8.5, this.h / 10.6);
    this.art = new CrossArt(k, this.dpr, this.season, yaw, pitch);
    this.D = Math.floor(Math.max(7, Math.min(14, this.h / (k * this.art.sp) - 3.3)));
    this.ox = this.w / 2 - this.art.px(MiniHens.W / 2, this.D / 2 - 1.2);
    this.oy = this.h / 2 - this.art.py(MiniHens.W / 2, 0, this.D / 2 - 1.2) + k * 0.12;
    this.play(Math.min(this.data.level, 200));
  }

  /* точка экрана → земля */
  ground(X, Y) {
    const a = (X - this.ox) / this.art.k, b = (Y - this.oy) / (this.art.k * this.art.sp);
    return { x: a * this.art.cy - b * this.art.sy, z: a * this.art.sy + b * this.art.cy };
  }

  play(level) {
    this.clearTimers();
    this.halt();
    this.level = level;
    this.paused = false;
    const rng = new SeededRandom('hens-' + level), R = (a, b) => a + rng.next() * (b - a);
    this.total = Math.min(14, 2 + level);
    this.gate = { x: level === 1 ? 4 : R(2.2, 5.8), half: Math.max(0.85, 1.35 - level * 0.03) };
    this.things = [];
    const free = (x, z, far) => this.things.every((t) => Math.hypot(t.x - x, t.z - z) > far) && Math.hypot(x - this.gate.x, z) > 2.2;
    for (let i = 0; i < Math.min(6, Math.floor(level / 2)); i++) {
      for (let k = 0; k < 20; k++) {
        const x = R(1, 7), z = R(2, this.D - 3);
        if (free(x, z, 1.8)) {
          this.things.push({ x: x, z: z, kind: rng.next() < 0.5 ? 'hay' : 'tree', n: Math.floor(R(0, 3)) });
          break;
        }
      }
    }
    this.hens = [];
    for (let i = 0; i < this.total; i++) {
      let x = 4, z = 4;
      for (let k = 0; k < 40; k++) {
        x = R(0.8, 7.2);
        z = R(1.6, this.D - 3);
        if (free(x, z, 1) && this.hens.every((h) => Math.hypot(h.x - x, h.z - z) > 0.8)) {
          break;
        }
      }
      const fast = level > 3 && rng.next() < 0.25;
      this.hens.push({ x: x, z: z, vx: 0, vz: 0, dir: i % 4, step: R(0, 9), rest: R(0, 2), fast: fast, tone: fast ? 1 : i % 5 === 4 ? 2 : 0, inside: false, fear: 0 });
    }
    this.me = { x: 4, z: this.D - 1, vx: 0, vz: 0, yaw: Math.PI, step: 0 };
    this.goal = null;
    this.time = 0;
    this.touched = false;
    this.pops = [];
    this.bg = null;
    this.stat();
    this.run();
  }

  stat() {
    this.left = this.hens.filter((h) => !h.inside).length;
    this.levelStat(I18N.t('hens_left', { n: this.left }));
  }

  down(x, y) {
    this.touched = true;
    this.move(x, y);
  }

  move(x, y) {
    /* цель чуть выше пальца, чтобы кубик было видно */
    this.goal = this.ground(x, y - this.art.k * 0.9);
  }

  up() {
    this.goal = null;
  }

  bump(o, r) {
    this.things.forEach((t) => {
      const dx = o.x - t.x, dz = o.z - t.z, d = Math.hypot(dx, dz) || 0.01, need = 0.46 + r;
      if (d < need) {
        o.x = t.x + dx / d * need;
        o.z = t.z + dz / d * need;
      }
    });
  }

  tick(dt) {
    const W = MiniHens.W, D = this.D, me = this.me, G = this.gate;
    if (this.touched && this.left) {
      this.time += dt;
    }
    /* кубик */
    let tx = 0, tz = 0;
    if (this.goal) {
      const dx = this.goal.x - me.x, dz = this.goal.z - me.z, d = Math.hypot(dx, dz);
      if (d > 0.08) {
        const v = Math.min(4.6, d * 7);
        tx = dx / d * v;
        tz = dz / d * v;
      }
    }
    const ease = Math.min(1, dt * 14);
    me.vx += (tx - me.vx) * ease;
    me.vz += (tz - me.vz) * ease;
    me.x = Math.max(0.45, Math.min(W - 0.45, me.x + me.vx * dt));
    me.z = Math.max(0.5, Math.min(D - 0.45, me.z + me.vz * dt));
    this.bump(me, 0.36);
    const speed = Math.hypot(me.vx, me.vz);
    if (speed > 0.4) {
      me.yaw = Math.atan2(me.vx, me.vz);
      me.step += dt * (5 + speed * 2);
    } else {
      me.step = 0;
    }
    /* курицы */
    this.hens.forEach((h) => {
      let ax = 0, az = 0;
      if (h.inside) {
        h.rest -= dt;
        if (h.rest < 0) {
          h.rest = 0.8 + Math.random() * 2;
          h.tx = G.x + (Math.random() - 0.5) * 2.6;
          h.tz = -0.5 - Math.random() * 1.1;
        }
        ax = ((h.tx === undefined ? G.x : h.tx) - h.x) * 2.4;
        az = ((h.tz === undefined ? -1 : h.tz) - h.z) * 2.4;
      } else {
        const dx = h.x - me.x, dz = h.z - me.z, d = Math.hypot(dx, dz) || 0.01, far = h.fast ? 2.1 : 2.4;
        h.fear = Math.max(0, h.fear - dt);
        if (d < far) {
          const f = (1 - d / far) * (h.fast ? 34 : 26);
          ax += dx / d * f;
          az += dz / d * f;
          h.fear = 0.6;
        }
        /* у забора не застревает, а бежит вдоль него к середине и к воротам */
        const wall = (v, a, b) => (v < a ? (a - v) * 16 : v > b ? (b - v) * 16 : 0);
        ax += wall(h.x, 0.9, W - 0.9);
        az += wall(h.z, 0, D - 0.9);
        if (h.fear) {
          const gx = G.x - h.x, gz = -0.6 - h.z, gd = Math.hypot(gx, gz);
          if (gd < 3 || h.z < 0.9) {
            ax += gx / gd * 7;
            az += gd < 1.8 ? gz / gd * 7 : 0;
          }
        } else {
          h.rest -= dt;
          if (h.rest < 0) {
            h.rest = 0.7 + Math.random() * 2.2;
            const a = Math.random() * 7, go = Math.random() < 0.6 ? 2.2 : 0;
            h.wx = Math.cos(a) * go;
            h.wz = Math.sin(a) * go;
          }
          ax += h.wx || 0;
          az += h.wz || 0;
        }
      }
      this.hens.forEach((o) => {
        if (o === h || o.inside !== h.inside) {
          return;
        }
        const dx = h.x - o.x, dz = h.z - o.z, d = Math.hypot(dx, dz) || 0.01;
        if (d < 0.7) {
          ax += dx / d * (0.7 - d) * 30;
          az += dz / d * (0.7 - d) * 30;
        } else if (h.fear && d < 2) {
          ax -= dx / d * 1.6;
          az -= dz / d * 1.6;
        }
      });
      h.vx = (h.vx + ax * dt) * Math.exp(-3.4 * dt);
      h.vz = (h.vz + az * dt) * Math.exp(-3.4 * dt);
      const v = Math.hypot(h.vx, h.vz), top = h.inside ? 1.2 : h.fear ? (h.fast ? 3.7 : 3) : 0.7;
      if (v > top) {
        h.vx *= top / v;
        h.vz *= top / v;
      }
      h.x += h.vx * dt;
      h.z += h.vz * dt;
      if (!h.inside) {
        this.bump(h, 0.24);
        h.x = Math.max(0.3, Math.min(W - 0.3, h.x));
        h.z = Math.min(D - 0.3, h.z);
        if (h.z < 0.32) {
          if (Math.abs(h.x - G.x) < G.half - 0.12) {
            if (h.z < -0.3) {
              this.enter(h);
            }
          } else if (h.z < 0) {
            h.x = Math.max(G.x - G.half + 0.13, Math.min(G.x + G.half - 0.13, h.x));
          } else {
            h.z = 0.32;
          }
        }
      }
      if (v > 0.25) {
        h.dir = Math.abs(h.vx) > Math.abs(h.vz) ? (h.vx > 0 ? 0 : 1) : h.vz > 0 ? 3 : 2;
        h.step += dt * (4 + v * 5);
      }
    });
    this.pops = this.pops.filter((p) => (p.t += dt) < 0.7);
  }

  enter(h) {
    h.inside = true;
    h.rest = 0;
    this.pops.push({ x: h.x, t: 0 });
    this.stat();
    this.sound('note', this.total - this.left);
    this.vibrate('tap');
    if (!this.left) {
      const par = 7 + this.total * 2.4, stars = this.time <= par ? 3 : this.time <= par * 1.8 ? 2 : 1;
      this.later(() => {
        this.halt();
        this.won(stars, I18N.t('st_time', { t: DateUtil.formatMS(this.time) }), () => this.play(this.level + 1), () => this.play(this.level));
      }, 700);
    }
  }

  /* ---------- Рисунок ---------- */
  static hen(art, dir, step, tone) {
    const S = 1.5, white = ['#ffffff', '#c8743a', '#f7d98a'][tone], wing = ['#e6e4f5', '#a85a28', '#e8c264'][tone], B = [];
    /* f — вперёд, s — вбок, y — вверх */
    const add = (f, s, y, fl, sl, h, color) => {
      const q = dir === 0 ? [f, s, fl, sl] : dir === 1 ? [-f - fl, s, fl, sl] : dir === 3 ? [s, f, sl, fl] : [s, -f - fl, sl, fl];
      B.push([q[0] * S, y * S, q[1] * S, q[2] * S, h * S, q[3] * S, color]);
    };
    add(-0.05 + (step ? 0.09 : -0.02), -0.12, 0, 0.06, 0.05, 0.13, '#ff9a2e');
    add(-0.05 + (step ? -0.05 : 0.05), 0.07, 0, 0.06, 0.05, 0.13, '#ff9a2e');
    add(-0.36, -0.09, 0.28, 0.16, 0.18, 0.2, wing);
    add(-0.23, -0.17, 0.12, 0.44, 0.34, 0.28, white);
    add(-0.14, -0.2, 0.18, 0.24, 0.03, 0.14, wing);
    add(-0.14, 0.17, 0.18, 0.24, 0.03, 0.14, wing);
    add(0.08, -0.11, 0.34, 0.2, 0.22, 0.26, white);
    add(0.27, -0.05, 0.42, 0.1, 0.1, 0.07, '#ff9a2e');
    add(0.18, -0.125, 0.47, 0.06, 0.02, 0.06, '#1c1a38');
    add(0.18, 0.105, 0.47, 0.06, 0.02, 0.06, '#1c1a38');
    add(0.1, -0.035, 0.6, 0.15, 0.07, 0.08, '#f2404f');
    B.sort((a, b) => a[2] + a[5] / 2 + a[1] * 0.7 + a[0] * 0.15 - (b[2] + b[5] / 2 + b[1] * 0.7 + b[0] * 0.15));
    return art.make('hen' + dir + step + tone, B, dir < 2 ? [-0.36, -0.24, 0.7, 0.48] : [-0.24, -0.36, 0.48, 0.7]);
  }

  static rail(art, gold) {
    const c = gold ? '#ffc23d' : '#f3efe2';
    return art.make('rail' + (gold ? 1 : 0), gold ? [[-0.1, 0, -0.1, 0.2, 0.86, 0.2, c]] : [[-0.06, 0, -0.06, 0.12, 0.52, 0.12, c], [0, 0.16, -0.03, 1, 0.08, 0.06, c], [0, 0.35, -0.03, 1, 0.08, 0.06, c]]);
  }

  static hay(art) {
    return art.make('hay', [[-0.45, 0, -0.34, 0.9, 0.52, 0.68, '#e8b84a'], [-0.2, 0, 0.34, 0.07, 0.52, 0.02, '#b0762a'], [0.14, 0, 0.34, 0.07, 0.52, 0.02, '#b0762a']], [-0.45, -0.34, 0.9, 0.68]);
  }

  draw(c) {
    const art = this.art, W = MiniHens.W, D = this.D, P = art.ground().grass, G = this.gate;
    c.fillStyle = ColorUtil.shade(P[1], -0.12);
    c.fillRect(0, 0, this.w, this.h);
    for (let z = 0; z < D; z += 1) {
      this.rect(0, z, W, Math.min(D, z + 1), 0, P[Math.floor(z) % 2]);
    }
    const p0 = Math.max(0, G.x - 1.9), p1 = Math.min(W, G.x + 1.9);
    this.rect(p0, -2, p1, 0, 0, '#e9c97c');
    this.rect(p0, -1.2, p1, -0.6, 0, '#dfbb68');
    this.rect(G.x - G.half, -0.1, G.x + G.half, 0.5, 0, 'rgba(255, 194, 61, 0.55)');
    const L = [];
    const line = (from, to, z) => {
      for (let x = from; x < to - 0.05; x += 1) {
        L.push([z, x, () => {
          c.save();
          if (x + 1 > to) {
            c.beginPath();
            c.rect(0, 0, this.ox + art.px(to, z), this.h);
            c.clip();
          }
          this.put(MiniHens.rail(art), x, 0, z);
          c.restore();
        }]);
      }
    };
    line(0, G.x - G.half, 0);
    line(G.x + G.half, W, 0);
    line(p0, p1, -2);
    [G.x - G.half, G.x + G.half].forEach((x) => L.push([0.02, x, () => this.put(MiniHens.rail(art, true), x, 0, 0)]));
    line(0, W, D);
    [0, W].forEach((x) => {
      for (let z = 0; z < D; z += 1) {
        L.push([z, x, () => this.put(MiniHens.rail2(art), x, 0, z)]);
      }
    });
    [p0, p1].forEach((x) => [-2, -1].forEach((z) => L.push([z, x, () => this.put(MiniHens.rail2(art), x, 0, z)])));
    this.things.forEach((t) => L.push([t.z, t.x, () => this.put(t.kind === 'hay' ? MiniHens.hay(art) : art.tree(t.n), t.x, 0, t.z)]));
    this.hens.forEach((h) => L.push([h.z, h.x, () => {
      const hop = h.fear && !h.inside ? Math.abs(Math.sin(h.step)) * 0.12 : 0;
      this.put(MiniHens.hen(art, h.dir, Math.floor(h.step) % 2, h.tone), h.x, hop, h.z);
    }]));
    L.push([this.me.z, this.me.x, () => {
      const X = this.ox + art.px(this.me.x, this.me.z), Y = this.oy + art.py(this.me.x, 0, this.me.z), up = Math.abs(Math.sin(this.me.step)) * art.k * 0.16;
      c.fillStyle = 'rgba(18, 12, 48, 0.28)';
      c.beginPath();
      c.ellipse(X, Y, art.k * 0.44, art.k * 0.32, 0, 0, 7);
      c.fill();
      this.drawPet(X, Y - up, art.k * 0.76, this.me.yaw, this.pitch, this.left ? '' : 'happy');
    }]);
    L.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((q) => q[2]());
    this.pops.forEach((p) => this.write('+1', this.ox + art.px(p.x, -0.6), this.oy + art.py(p.x, 0.9 + p.t, -0.6), 24, '#ffd15c'));
    if (!this.touched) {
      this.write(I18N.t('hens_hint'), this.w / 2, this.h * 0.6, 24);
    }
  }

  static rail2(art) {
    const c = '#f3efe2';
    return art.make('railz', [[-0.03, 0.16, 0, 0.06, 0.08, 1, c], [-0.03, 0.35, 0, 0.06, 0.08, 1, c], [-0.06, 0, -0.06, 0.12, 0.52, 0.12, c]]);
  }

  static icon(g, S) {
    const a = new CrossArt(S * 0.6, 1, 'summer', -0.3, 0.7), put = (s, x, y, z) => g.drawImage(s.c, S * 0.5 + a.px(x, z) + s.x, S * 0.62 + a.py(x, y, z) + s.y, s.w, s.h);
    g.fillStyle = '#6cc65a';
    g.fillRect(0, 0, S, S);
    [-1.6, -0.6, 0.4].forEach((x) => put(MiniHens.rail(a), x, 0, -0.95));
    put(MiniHens.hen(a, 0, 0, 1), -0.45, 0, -0.35);
    put(MiniHens.hen(a, 3, 1, 0), 0.2, 0, 0.25);
  }
}

/* ---------------------------------------------------------
   MiniMaze — «Лабиринт»: стены — ряды блоков, кубик бежит до
   поворота. Ряды стен рисуются один раз и лежат картинками.
   --------------------------------------------------------- */
class MiniMaze extends MiniStage {
  start() {
    this.open('maze');
    this.play(Math.min(this.data.level, 200));
  }

  /* tall — насколько экран выше, чем шире: на телефоне лабиринт длиннее */
  static make(level, tall) {
    const rng = new SeededRandom('maze-' + level), cw = Math.min(8, 4 + Math.floor(level / 2)), ch = Math.min(15, Math.round(cw * Math.max(1, Math.min(1.9, tall || 1.4))));
    const W = cw * 2 + 1, H = ch * 2 + 1, wall = new Uint8Array(W * H).fill(1), at = (x, y) => y * W + x;
    const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], start = [1, H - 2], todo = [start];
    wall[at(1, H - 2)] = 0;
    while (todo.length) {
      const [x, y] = todo[todo.length - 1];
      const next = rng.shuffle(D).find((d) => { const X = x + d[0] * 2, Y = y + d[1] * 2; return X > 0 && Y > 0 && X < W && Y < H && wall[at(X, Y)]; });
      if (!next) {
        todo.pop();
        continue;
      }
      wall[at(x + next[0], y + next[1])] = 0;
      wall[at(x + next[0] * 2, y + next[1] * 2)] = 0;
      todo.push([x + next[0] * 2, y + next[1] * 2]);
    }
    /* пара лишних проходов: можно ходить по кругу */
    for (let i = 0; i < Math.floor(cw / 2); i++) {
      const x = 1 + Math.floor(rng.next() * (W - 2)), y = 1 + Math.floor(rng.next() * (H - 2));
      if (wall[at(x, y)] && (x + y) % 2 === 1 && ((!wall[at(x - 1, y)] && !wall[at(x + 1, y)]) || (!wall[at(x, y - 1)] && !wall[at(x, y + 1)]))) {
        wall[at(x, y)] = 0;
      }
    }
    const far = MiniMaze.walk({ W: W, H: H, wall: wall }, start);
    const ends = [];
    for (let y = 1; y < H; y += 2) {
      for (let x = 1; x < W; x += 2) {
        ends.push({ x: x, y: y, d: far[at(x, y)], open: D.filter((d) => !wall[at(x + d[0], y + d[1])]).length });
      }
    }
    const exit = ends.filter((e) => e.y === 1).sort((a, b) => (a.open > 1) - (b.open > 1) || b.d - a.d)[0];
    /* кристаллы лежат только там, куда можно дойти, не наступая на выход */
    wall[at(exit.x, exit.y)] = 1;
    const near = MiniMaze.walk({ W: W, H: H, wall: wall }, start);
    wall[at(exit.x, exit.y)] = 0;
    ends.forEach((e) => { e.d = near[at(e.x, e.y)]; });
    const gems = [];
    ends.filter((e) => e !== exit && e.d > 1).sort((a, b) => a.open - b.open || b.d - a.d).forEach((e) => {
      if (gems.length < 3 && gems.every((g) => Math.abs(g.x - e.x) + Math.abs(g.y - e.y) > cw)) {
        gems.push({ x: e.x, y: e.y });
      }
    });
    ends.sort((a, b) => b.d - a.d).forEach((e) => {
      if (gems.length < 3 && e !== exit && e.d > 1 && !gems.some((g) => g.x === e.x && g.y === e.y)) {
        gems.push({ x: e.x, y: e.y });
      }
    });
    return { W: W, H: H, wall: wall, start: start, exit: exit, gems: gems };
  }

  /* расстояния от точки до всех клеток; -1 — не дойти */
  static walk(m, from) {
    const far = new Int16Array(m.W * m.H).fill(-1), q = [from];
    far[from[1] * m.W + from[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach((d) => {
        const k = (y + d[1]) * m.W + x + d[0];
        if (!m.wall[k] && far[k] < 0) {
          far[k] = far[y * m.W + x] + 1;
          q.push([x + d[0], y + d[1]]);
        }
      });
    }
    return far;
  }

  play(level) {
    this.clearTimers();
    this.halt();
    this.level = level;
    this.paused = false;
    const m = this.m = MiniMaze.make(level, this.h / this.w * 1.1), yaw = 0, pitch = 0.95;
    const k = Math.min((this.w - 8) / (m.W + 0.1), (this.h - 8) / ((m.H + 0.2) * Math.sin(pitch) + 0.5));
    this.pitch = pitch;
    this.art = new CrossArt(k, this.dpr, this.season, yaw, pitch);
    this.ox = this.w / 2 - this.art.px(m.W / 2, m.H / 2);
    this.oy = this.h / 2 - this.art.py(m.W / 2, 0, m.H / 2) + k * 0.15;
    this.color = CrossArt.COLORS[(level * 3 + 1) % CrossArt.COLORS.length];
    this.me = { x: m.start[0], y: m.start[1], yaw: 0, step: 0 };
    this.dir = null;
    this.want = null;
    this.part = 0;
    this.got = 0;
    this.time = 0;
    this.fresh = false;
    this.moved = false;
    this.done = false;
    m.gems.forEach((g) => { g.taken = false; });
    this.build();
    this.stat();
    this.run();
  }

  stat() {
    this.levelStat(I18N.t('maze_gems', { n: this.got }));
  }

  build() {
    const m = this.m, art = this.art, pad = art.k * 1.6;
    const wall = art.make('wall', [[-0.5, 0, -0.5, 1, 0.4, 1, this.color]]);
    this.lines = [];
    for (let y = 0; y < m.H; y++) {
      const c = SpriteCache.createCanvas(this.w * this.dpr, pad * 2.4 * this.dpr), g = c.getContext('2d');
      const top = this.oy + art.py(m.W / 2, 0, y) - pad * 1.3;
      g.scale(this.dpr, this.dpr);
      for (let x = 0; x < m.W; x++) {
        if (m.wall[y * m.W + x]) {
          g.drawImage(wall.c, this.ox + art.px(x + 0.5, y + 0.5) + wall.x, this.oy + art.py(x + 0.5, 0, y + 0.5) + wall.y - top, wall.w, wall.h);
        }
      }
      this.lines.push({ c: c, y: top, h: pad * 2.4 });
    }
  }

  down(x, y) {
    this.from = [x, y];
  }

  move(x, y) {
    if (!this.from) {
      return;
    }
    const dx = x - this.from[0], dy = y - this.from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) {
      this.want = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      this.fresh = true;
      this.moved = true;
      this.from = [x, y];
      /* назад можно повернуть сразу, не дожидаясь клетки */
      if (this.dir && this.want[0] === -this.dir[0] && this.want[1] === -this.dir[1]) {
        this.me.x += this.dir[0];
        this.me.y += this.dir[1];
        this.dir = this.want;
        this.part = 1 - this.part;
      }
    }
  }

  up() {
    this.from = null;
  }

  isOpen(d) {
    const m = this.m, x = this.me.x + d[0], y = this.me.y + d[1];
    return x >= 0 && y >= 0 && x < m.W && y < m.H && !m.wall[y * m.W + x];
  }

  /* кубик стоит ровно в клетке: куда дальше */
  decide() {
    const all = [[0, -1], [1, 0], [0, 1], [-1, 0]].filter((d) => this.isOpen(d));
    if (this.want && this.fresh && this.isOpen(this.want)) {
      this.dir = this.want;
      this.fresh = this.finger !== null;
      return;
    }
    if (!this.dir) {
      return;
    }
    const on = all.filter((d) => !(d[0] === -this.dir[0] && d[1] === -this.dir[1]));
    this.dir = on.length === 1 ? on[0] : null;
  }

  tick(dt) {
    this.time += dt;
    if (this.done) {
      return;
    }
    if (!this.dir) {
      this.decide();
    }
    if (this.dir) {
      const me = this.me;
      me.yaw = Math.atan2(this.dir[0], this.dir[1]);
      me.step += dt * 13;
      this.part += dt * 8.5;
      while (this.part >= 1 && this.dir) {
        this.part -= 1;
        me.x += this.dir[0];
        me.y += this.dir[1];
        this.arrive();
        if (this.done) {
          this.part = 0;
          return;
        }
        this.decide();
      }
      if (!this.dir) {
        this.part = 0;
        me.step = 0;
      }
    }
  }

  arrive() {
    const me = this.me, g = this.m.gems.find((q) => !q.taken && q.x === me.x && q.y === me.y);
    if (g) {
      g.taken = true;
      this.got += 1;
      this.sound('note', this.got * 2);
      this.vibrate('tap');
      this.stat();
    }
    if (me.x === this.m.exit.x && me.y === this.m.exit.y) {
      this.done = true;
      this.dir = null;
      this.later(() => {
        this.halt();
        this.won(this.got, this.got ? I18N.t('maze_gems', { n: this.got }) : I18N.t('maze_zero'), () => this.play(this.level + 1), () => this.play(this.level));
      }, 450);
    }
  }

  static gem(art) {
    return art.make('gem', [[-0.2, 0.1, -0.2, 0.4, 0.22, 0.4, '#3fd0e8'], [-0.12, 0.32, -0.12, 0.24, 0.12, 0.24, '#8ff0ff']], [-0.2, -0.2, 0.4, 0.4]);
  }

  draw(c) {
    const m = this.m, art = this.art, light = this.app.profile.getSetting('theme') === 'light', me = this.me;
    c.fillStyle = light ? '#e4dcfa' : '#120e2c';
    c.fillRect(0, 0, this.w, this.h);
    this.rect(0, 0, m.W, m.H, 0, light ? '#cfc4f2' : '#241d52');
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 4), e = m.exit;
    this.rect(e.x + 0.04, e.y + 0.04, e.x + 0.96, e.y + 0.96, 0, '#ffc23d');
    this.rect(e.x + 0.2, e.y + 0.2, e.x + 0.8, e.y + 0.8, 0, 'rgba(255, 255, 255, ' + (0.25 + pulse * 0.45).toFixed(2) + ')');
    const px = me.x + (this.dir ? this.dir[0] * this.part : 0), py = me.y + (this.dir ? this.dir[1] * this.part : 0), row = Math.min(m.H - 1, Math.ceil(py - 0.001));
    for (let y = 0; y < m.H; y++) {
      m.gems.forEach((g) => {
        if (g.y === y && !g.taken) {
          this.put(MiniMaze.gem(art), g.x + 0.5, 0.06 + 0.06 * Math.sin(this.time * 3 + g.x), g.y + 0.5);
        }
      });
      if (y === row) {
        const X = this.ox + art.px(px + 0.5, py + 0.5), Y = this.oy + art.py(px + 0.5, 0, py + 0.5);
        c.fillStyle = 'rgba(8, 5, 26, 0.35)';
        c.beginPath();
        c.ellipse(X, Y, art.k * 0.42, art.k * 0.34, 0, 0, 7);
        c.fill();
        this.drawPet(X, Y - Math.abs(Math.sin(me.step)) * art.k * 0.12, art.k * 0.74, me.yaw, this.pitch, this.done ? 'star' : '');
      }
      const l = this.lines[y];
      c.drawImage(l.c, 0, l.y, this.w, l.h);
    }
    if (!this.moved) {
      this.write(I18N.t('maze_hint'), this.w / 2, this.h * 0.42, 24);
    }
  }

  static icon(g, S) {
    const a = new CrossArt(S * 0.25, 1, 'summer', -0.2, 0.9), put = (s, x, y, z) => g.drawImage(s.c, S * 0.5 + a.px(x, z) + s.x, S * 0.56 + a.py(x, y, z) + s.y, s.w, s.h);
    const wall = a.make('wall', [[-0.5, 0, -0.5, 1, 0.5, 1, '#a77bf0']]);
    ['11111', '10001', '10110', '10010', '11110'].forEach((r, z) => [...r].forEach((v, x) => { if (v === '1') put(wall, x - 2, 0, z - 2); else if (x === 3 && z === 1) put(MiniMaze.gem(a), x - 2, 0, z - 2); }));
  }
}

/* ---------------------------------------------------------
   MiniReact — «Реакция»: поле 3×3, появился кубик — жми.
   --------------------------------------------------------- */
class MiniReact extends MiniGameBase {
  static get ROUNDS() { return 8; }

  start() {
    this.data = MiniStage.box(this.store, 'react');
    const box = this.el('div', 'react-box');
    this.msg = this.el('p', 'react-msg');
    this.grid = this.el('div', 'react-grid');
    this.cells = [];
    for (let i = 0; i < 9; i++) {
      const b = this.el('button', 'react-cell');
      b.type = 'button';
      b.setAttribute('aria-label', String(i + 1));
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.tap(i, e);
      });
      this.cells.push(b);
      this.grid.appendChild(b);
    }
    this.go = this.el('button', 'menu-btn primary', I18N.t('react_go'));
    this.go.type = 'button';
    this.go.addEventListener('click', () => this.begin());
    box.appendChild(this.msg);
    box.appendChild(this.grid);
    box.appendChild(this.go);
    this.root.appendChild(box);
    this.grid.style.setProperty('--cube', 'url("' + Mascot.picture('happy', this.app.profile.section('mascot').on) + '")');
    this.idle();
  }

  stat(text) {
    this.setStat((text ? text + ' · ' : '') + (this.data.best ? I18N.t('react_best', { n: this.data.best }) : I18N.t('mg_new')));
  }

  say(text, cls) {
    this.msg.textContent = text;
    this.msg.className = 'react-msg ' + (cls || '');
  }

  idle() {
    this.live = false;
    this.clear();
    this.go.hidden = false;
    this.say(I18N.t('react_wait'));
    this.stat();
  }

  clear() {
    this.hot = -1;
    this.bad = -1;
    this.cells.forEach((c) => c.classList.remove('hot', 'bad'));
  }

  begin() {
    this.clearTimers();
    this.go.hidden = true;
    this.live = true;
    this.round = 0;
    this.sum = 0;
    this.sound('ui');
    this.wait();
  }

  wait() {
    this.clear();
    if (this.round >= MiniReact.ROUNDS) {
      this.finish();
      return;
    }
    this.stat(I18N.t('react_round', { a: this.round + 1, b: MiniReact.ROUNDS }));
    this.say(I18N.t('react_wait'));
    const decoy = this.round > 2 && Math.random() < 0.45;
    this.later(() => (decoy ? this.trap() : this.light()), 800 + Math.random() * 1700);
  }

  trap() {
    this.bad = Math.floor(Math.random() * 9);
    this.cells[this.bad].classList.add('bad');
    this.later(() => {
      this.clear();
      this.later(() => this.light(), 300 + Math.random() * 1100);
    }, 750);
  }

  light() {
    const i = Math.floor(Math.random() * 9);
    this.cells[i].classList.add('hot');
    this.say(I18N.t('react_now'), 'now');
    this.hot = i;
    /* отсчёт с кадра, в котором кубик появился на экране */
    this.t0 = performance.now();
    requestAnimationFrame((t) => { this.t0 = Math.max(this.t0, t); });
  }

  tap(i, e) {
    if (!this.live || this.busy) {
      return;
    }
    if (this.hot === i) {
      const at = e.timeStamp > 0 && Math.abs(e.timeStamp - performance.now()) < 1000 ? e.timeStamp : performance.now();
      const ms = Math.max(60, Math.round(at - this.t0));
      this.sum += ms;
      this.round += 1;
      this.sound('note', Math.max(1, 7 - Math.floor(ms / 100)));
      this.vibrate('tap');
      this.clear();
      this.say(I18N.t('react_ms', { n: ms }), 'good');
      this.next(650);
      return;
    }
    this.sum += 300;
    this.sound('bomb_fail');
    this.vibrate('fail');
    this.say(I18N.t(this.bad >= 0 ? 'react_bad' : this.hot >= 0 ? 'react_miss' : 'react_early'), 'fail');
    if (this.hot < 0) {
      this.next(900);
    }
  }

  next(ms) {
    this.busy = true;
    this.clearTimers();
    this.later(() => {
      this.busy = false;
      this.wait();
    }, ms);
  }

  finish() {
    this.live = false;
    const avg = Math.round(this.sum / MiniReact.ROUNDS), d = this.data, record = !d.best || avg < d.best;
    if (record) {
      d.best = avg;
      this.save();
    }
    this.stat();
    this.sound(record ? 'record' : 'win');
    this.vibrate('reward');
    this.overlay(I18N.t(avg < 280 ? 'react_r1' : avg < 360 ? 'react_r2' : avg < 480 ? 'react_r3' : 'react_r4'), I18N.t('react_avg', { n: avg }) + '. ' + I18N.t('react_best', { n: d.best }), I18N.t('play_again'), () => this.begin());
  }

  pause() {
    if (this.live) {
      this.clearTimers();
      this.busy = false;
      this.idle();
    }
  }

  static icon(g, S) {
    const b = S * 0.27;
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i === 2 ? '#f2404f' : '#2c376f';
      SpriteCache.roundRect(g, S * 0.08 + (i % 3) * S * 0.29, S * 0.08 + Math.floor(i / 3) * S * 0.29, b, b, 10);
      g.fill();
    }
    const p = new Pet3D({});
    p.bare = true;
    p.yaw = -0.3;
    p.pitch = 0.3;
    p.mood = 'happy';
    p.draw();
    const s = S * 0.46 / 91;
    g.drawImage(p.canvas, S * 0.46 - 115 * s, S * 0.56 - 134 * s, 230 * s, 214 * s);
  }
}
/* =========================================================
   Put Block 6.0 — game_part2j_craft.js
   Новые мини-игры, часть 2: «Паркинг» и «Ваза».
   ========================================================= */

Object.assign(I18N.ru, {
  mg_park: 'Паркинг', mg_park_desc: 'Выведи красную машину со стоянки',
  mh_park: 'Выведи красную машину через ворота справа.|Тяни машину пальцем: она ездит только вперёд и назад|Освободи дорогу красной машине|Чем меньше ходов, тем больше звёзд',
  park_hint: 'Тяни машины пальцем', park_moves: 'Ходы: {n}', park_best: 'Ходы: {n}. Можно за {m}',
  mg_vase: 'Ваза', mg_vase_desc: 'Вылепи вазу из глины',
  mh_vase: 'Вылепи вазу по белому контуру.|Нажми на край глины и веди пальцем: внутрь станет уже, наружу шире|Когда форма похожа, нажми «Готово»|Похоже на 90% и больше: три звезды',
  vase_hint: 'Тяни края глины к контуру', vase_like: 'Похоже на {n}%', vase_ready: 'Готово', vase_more: 'Пока похоже на {n}%. Подправь до 80%'
});
Object.assign(I18N.en, {
  mg_park: 'Parking', mg_park_desc: 'Get the red car out',
  mh_park: 'Drive the red car out through the gate on the right.|Drag a car: it only moves forward and back|Clear the way for the red car|Fewer moves give more stars',
  park_hint: 'Drag the cars', park_moves: 'Moves: {n}', park_best: 'Moves: {n}. Possible in {m}',
  mg_vase: 'Vase', mg_vase_desc: 'Shape a vase out of clay',
  mh_vase: 'Shape the vase to fit the white outline.|Press the edge of the clay and drag: inward makes it thinner, outward wider|When the shape looks right, tap Done|A match of 90% or more gives three stars',
  vase_hint: 'Drag the clay to the outline', vase_like: 'Match: {n}%', vase_ready: 'Done', vase_more: 'Match is {n}% so far. Get it to 80%'
});

/* ---------------------------------------------------------
   MiniPark — «Паркинг». Поле 6×6, выезд справа в третьем ряду.
   Уровень строкой: первый знак — меньше скольких ходов не бывает
   (от 2 до i = 18), дальше по три знака на машину: x, y, вид
   (2, 3 — лежит; 4, 5 — стоит, длина 2 или 3). Первая — наша.
   --------------------------------------------------------- */
class MiniPark extends MiniStage {
  static get LEVELS() {
    return [
      '2322104144024302444514 2122112102424404042053 3022224004524352142 3022353135314232414432',
      '3122442233412524014 3022035514134225544 4022325414514034304112134 4222124415524452',
      '4022344514333013444224303312032 5122112412332252303014524314452134002 5122043033412524014112202335314052424 5022142412205232053',
      '5022214233032452104343144202412524 6122103353432405514314 6022415524144203212324344 6222024524544412332304',
      '6222235112203312032452425 7222334113452442405034 7122442012352402042424325304 7222435524414114402204',
      '8122035505014432353112152002 8122525044104315024342234504424 8122243452404044314135424024505232 8122303424444204104315',
      '9222235015402112102424444304412 9122253234324414052402304434204 9022052252514012405332214234 a122144404242132424442204024514044104',
      'a022113404004442232344424134202 a022205412002535012132143 a222335515452012415144235204 b222405042124244002342332514535',
      'b222024344424232404505044452142442 b022202153004434242314224042412402 c022035442224505404242324202104 c022405352134324442224242104432505034',
      'c022215102414152344303004332 c022412324212235342134034302004104424 d022004315252104402242444412202144214 d122135412104303444014315204252035242',
      'd122052402112544252042242024313004324 d022134035452525405224003013504344332 e122244104315515343202405015052 e222415033244343515452203',
      'e222213302343114514134052024235424 f222204303544243424412012524125 f022212034525144004224203415244504452 f222134233052414244304013402102524342',
      'f022534033514144004214404444252102332 g022032515103343402044004232424452144 g222125344524212442104202053415 g022414434205144242252452044',
      'h122424524412232352135204305 h122113014235324352302415504032003524 h122244033402342212324415004104 h022305232252444135412102544044004402',
      'i222152104204424143025402444 i022112003342244224525305504352332 i022514534202035142214324344132312 i022243424032205252525002452144412324',
    ].join(' ').split(' ');
  }

  static parse(text) {
    const cars = [];
    for (let i = 1; i < text.length; i += 3) {
      const v = Number(text[i + 2]);
      cars.push({ x: Number(text[i]), y: Number(text[i + 1]), len: v > 3 ? v - 2 : v, up: v > 3 });
    }
    return { least: parseInt(text[0], 36), cars: cars };
  }

  start() {
    this.open('park');
    this.pitch = 0.92;
    const k = Math.min((this.w - 8) / 7.3, (this.h - 90) / 6.4);
    this.art = new CrossArt(k, this.dpr, this.season, 0, this.pitch);
    this.ox = this.w / 2 - this.art.px(3.35, 3);
    this.oy = this.h / 2 - this.art.py(3.35, 0, 3);
    this.play(this.data.level);
  }

  play(level) {
    this.clearTimers();
    this.halt();
    this.level = level;
    this.paused = false;
    const all = MiniPark.LEVELS, q = MiniPark.parse(all[(level - 1) % all.length]);
    this.least = q.least;
    this.cars = q.cars;
    const paint = ['#3f8df0', '#ffc23d', '#3cc26c', '#a77bf0', '#ff8a3d', '#ff7eb0', '#35c3d6', '#e9ecff'];
    this.cars.forEach((c, i) => { c.color = i ? paint[(i * 3 + level) % paint.length] : '#f2404f'; c.look = (i + level) % 2 ? 1 : -1; });
    this.moves = 0;
    this.grab = null;
    this.leave = 0;
    this.touched = false;
    this.stat();
    this.run();
  }

  stat() {
    this.levelStat(I18N.t('park_moves', { n: this.moves }));
  }

  /* свободное место для машины: [от, до] вдоль её линии */
  room(c) {
    const busy = new Set();
    this.cars.forEach((o) => {
      if (o !== c) {
        for (let i = 0; i < o.len; i++) {
          busy.add((o.up ? o.y + i : o.y) * 6 + (o.up ? o.x : o.x + i));
        }
      }
    });
    const at = (v) => busy.has(c.up ? v * 6 + c.x : c.y * 6 + v), now = c.up ? c.y : c.x;
    let a = now, b = now;
    while (a > 0 && !at(a - 1)) {
      a--;
    }
    while (b + c.len < 6 && !at(b + c.len)) {
      b++;
    }
    return [a, b];
  }

  down(x, y) {
    if (this.leave) {
      return;
    }
    const X = (x - this.ox) / this.art.k, Z = (y - this.oy) / (this.art.k * this.art.sp) + 0.2;
    const hit = (c) => { const w = c.up ? 1 : c.len, h = c.up ? c.len : 1; return Math.hypot(Math.max(c.x - X, 0, X - c.x - w), Math.max(c.y - Z, 0, Z - c.y - h)); };
    const c = this.cars.slice().sort((a, b) => hit(a) - hit(b))[0];
    if (hit(c) < 0.3) {
      const r = this.room(c), first = c.up ? c.y : c.x;
      this.grab = { c: c, from: c.up ? y : x, a: r[0], b: r[1], first: first, v: first, way: c === this.cars[0] && r[1] === 4 };
      this.touched = true;
      this.sound('pick');
    }
  }

  move(x, y) {
    const g = this.grab;
    if (g) {
      const d = ((g.c.up ? y : x) - g.from) / (this.art.k * (g.c.up ? this.art.sp : 1));
      g.v = Math.max(g.a, Math.min(g.b + (g.way ? 1.2 : 0), g.first + d));
    }
  }

  up() {
    const g = this.grab;
    this.grab = null;
    if (!g) {
      return;
    }
    const v = Math.max(g.a, Math.min(g.b, Math.round(g.v))), c = g.c;
    if (g.way && (g.v > 4.25 || v === 4)) {
      c.x = 4;
      this.moves += 1;
      this.leave = Math.max(0.01, g.v - 4);
      this.stat();
      this.sound('win');
      this.vibrate('reward');
      const over = this.moves - this.least, stars = over <= 1 ? 3 : over <= Math.max(4, this.least * 0.6) ? 2 : 1;
      this.later(() => {
        this.halt();
        this.won(stars, I18N.t('park_best', { n: this.moves, m: this.least }), () => this.play(this.level + 1), () => this.play(this.level));
      }, 750);
      return;
    }
    if (v !== g.first) {
      c[c.up ? 'y' : 'x'] = v;
      this.moves += 1;
      this.stat();
      this.sound('place');
      this.vibrate('tap');
    }
  }

  tick(dt) {
    if (this.leave) {
      this.leave += dt * (2 + this.leave * 4);
    }
  }

  /* машина вдоль x или вдоль z (к зрителю), нарисована от своего угла клетки */
  static auto(art, len, up, color, look, mine) {
    const L = len - 0.16, B = [];
    const add = (f, s, y, fl, sl, h, c, top) => {
      const F = look > 0 ? f : L - f - fl, p = 0.08;
      B.push(up ? [s + p, y, F + p, sl, h, fl, c, top] : [F + p, y, s + p, fl, h, sl, c, top]);
    };
    const dark = '#1c1a38', glass = '#bfe0ff';
    [0.22, L - 0.5].forEach((f) => { add(f, 0.02, 0, 0.28, 0.8, 0.2, dark); });
    add(0, 0.07, 0.1, L, 0.7, 0.26, color);
    if (len === 3 && !mine) {
      add(0.05, 0.05, 0.36, L - 0.75, 0.74, 0.34, color);
      add(L - 0.62, 0.12, 0.36, 0.4, 0.6, 0.22, glass, '#f3f1ff');
    } else {
      add(L * 0.18, 0.13, 0.36, L * 0.5, 0.58, 0.2, glass, color);
    }
    add(L - 0.03, 0.12, 0.2, 0.05, 0.14, 0.09, '#fff3b0');
    add(L - 0.03, 0.58, 0.2, 0.05, 0.14, 0.09, '#fff3b0');
    add(-0.02, 0.12, 0.2, 0.05, 0.14, 0.09, '#c22840');
    add(-0.02, 0.58, 0.2, 0.05, 0.14, 0.09, '#c22840');
    B.sort((a, b) => a[1] - b[1] || a[2] + a[5] - (b[2] + b[5]) || a[0] - b[0]);
    return art.make('auto' + len + (up ? 'z' : 'x') + color + look, B, up ? [0.12, 0.08, 0.7, L] : [0.08, 0.12, L, 0.7]);
  }

  draw(c) {
    const art = this.art, P = art.ground().grass, wall = '#8f8bd0';
    c.fillStyle = P[1];
    c.fillRect(0, 0, this.w, this.h);
    this.rect(-0.12, -0.12, 6.12, 6.12, 0, '#3d3a68');
    this.rect(6, 2, 9, 3, 0, '#3d3a68');
    for (let i = 1; i < 6; i++) {
      this.rect(i - 0.012, 0.1, i + 0.012, 5.9, 0, 'rgba(255, 255, 255, 0.13)');
      this.rect(0.1, i - 0.016, 5.9, i + 0.016, 0, 'rgba(255, 255, 255, 0.13)');
    }
    [6.15, 6.6, 7.05].forEach((x) => this.rect(x, 2.46, x + 0.25, 2.54, 0, '#ffc23d'));
    this.put(art.make('wt', [[-0.24, 0, -0.24, 6.48, 0.26, 0.14, wall]]), 0, 0, 0);
    this.put(art.make('wl', [[-0.24, 0, -0.1, 0.14, 0.26, 6.2, wall]]), 0, 0, 0);
    const L = this.cars.map((q) => {
      const v = this.grab && this.grab.c === q ? this.grab.v : null, x = (!q.up && v !== null ? v : q.x) + (q === this.cars[0] ? this.leave : 0), y = q.up && v !== null ? v : q.y;
      return [y + (q.up ? q.len : 1), x, () => this.put(MiniPark.auto(art, q.len, q.up, q.color, q === this.cars[0] ? 1 : q.look, q === this.cars[0]), x, v === null ? 0 : 0.05, y)];
    });
    L.push([2, 6, () => this.put(art.make('wr1', [[6.1, 0, -0.1, 0.14, 0.26, 2.04, wall]]), 0, 0, 0)]);
    L.push([6, 6, () => this.put(art.make('wr2', [[6.1, 0, 3.06, 0.14, 0.26, 3.04, wall]]), 0, 0, 0)]);
    L.push([2.01, 7, () => this.put(art.make('gp', [[6.08, 0, 1.86, 0.18, 0.5, 0.18, '#ffc23d']]), 0, 0, 0)]);
    L.push([3.2, 7, () => this.put(art.make('gp2', [[6.08, 0, 3, 0.18, 0.5, 0.18, '#ffc23d']]), 0, 0, 0)]);
    L.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((q) => q[2]());
    this.put(art.make('wb', [[-0.24, 0, 6.1, 6.48, 0.26, 0.14, wall]]), 0, 0, 0);
    if (!this.touched) {
      this.write(I18N.t('park_hint'), this.w / 2, this.oy + art.py(0, 0, 6) + Math.min(56, (this.h - this.oy - art.py(0, 0, 6)) / 2 + 10), 24);
    }
  }

  static icon(g, S) {
    const a = new CrossArt(S * 0.4, 1, 'summer', -0.25, 0.8), put = (s, x, z) => g.drawImage(s.c, S * 0.5 + a.px(x, z) + s.x, S * 0.5 + a.py(x, 0, z) + s.y, s.w, s.h);
    g.fillStyle = '#3d3a68';
    g.fillRect(0, 0, S, S);
    put(MiniPark.auto(a, 2, false, '#3f8df0', -1), -1.5, -1.3);
    put(MiniPark.auto(a, 2, false, '#f2404f', 1, true), -0.75, -0.25);
    put(MiniPark.auto(a, 2, false, '#ffc23d', 1), -1.4, 0.85);
  }
}

/* ---------------------------------------------------------
   MiniVase — «Ваза»: глина крутится на круге. Форма — радиусы
   по высоте (снизу вверх), палец двигает ближайшие радиусы.
   --------------------------------------------------------- */
class MiniVase extends MiniStage {
  static get N() { return 40; }

  start() {
    this.open('vase', 76);
    const b = this.go = this.el('button', 'menu-btn primary vase-go', I18N.t('vase_ready'));
    b.type = 'button';
    b.addEventListener('click', () => this.done());
    this.root.appendChild(b);
    this.H = Math.min(this.h * 0.66, this.w * 1.05);
    this.top = (this.h - this.H) * 0.46;
    this.cx = this.w / 2;
    this.R = Math.min(this.w * 0.42, this.H * 0.44);
    this.play(Math.min(this.data.level, 999));
  }

  /* форма-образец: гладкая линия через 6 случайных точек */
  static shape(level) {
    const N = MiniVase.N, rng = new SeededRandom('vase-' + level), wild = Math.min(1, 0.35 + level * 0.05), P = [];
    const base = [[0.5, 0.72, 0.9, 0.7, 0.42, 0.55], [0.42, 0.8, 0.95, 0.6, 0.3, 0.4], [0.6, 0.62, 0.5, 0.45, 0.6, 0.85], [0.35, 0.45, 0.75, 0.95, 0.75, 0.6], [0.7, 0.9, 0.62, 0.36, 0.34, 0.6], [0.5, 0.35, 0.6, 0.9, 0.55, 0.7]][(level - 1) % 6];
    base.forEach((v) => P.push(Math.max(0.24, Math.min(0.98, v + (rng.next() - 0.5) * 0.36 * wild))));
    const out = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1) * 5, k = Math.min(4, Math.floor(t)), f = t - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(5, k + 2)];
      out.push(Math.max(0.2, Math.min(1, 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f))));
    }
    return out;
  }

  play(level) {
    this.clearTimers();
    this.halt();
    this.level = level;
    this.paused = false;
    this.goalShape = MiniVase.shape(level);
    this.clay = this.goalShape.map(() => 0.62);
    this.spin = 0;
    this.time = 0;
    this.baked = 0;
    this.touched = false;
    this.hold = null;
    this.say = null;
    this.go.disabled = false;
    this.skin();
    this.stat();
    this.run();
  }

  /* похоже в процентах: средняя ошибка против плохой заготовки */
  match() {
    const err = this.clay.reduce((s, r, i) => s + Math.abs(r - this.goalShape[i]), 0) / MiniVase.N;
    return Math.max(0, Math.min(100, Math.round(100 - err * 200)));
  }

  stat() {
    this.levelStat(I18N.t('vase_like', { n: this.match() }));
  }

  down(x, y) {
    if (this.baked) {
      return;
    }
    this.touched = true;
    this.say = null;
    this.hold = { x: x, y: y, side: x < this.cx ? -1 : 1 };
  }

  move(x, y) {
    if (this.hold) {
      this.hold.x = x;
      this.hold.y = y;
    }
  }

  up() {
    this.hold = null;
    this.stat();
  }

  tick(dt) {
    this.time += dt;
    this.spin += dt * (this.baked ? 1.6 : 5);
    if (this.baked) {
      this.baked = Math.min(1, this.baked + dt * 1.6);
      return;
    }
    const h = this.hold, N = MiniVase.N;
    if (!h) {
      return;
    }
    const at = (1 - (h.y - this.top) / this.H) * (N - 1), want = Math.max(0.2, Math.min(1, (h.x - this.cx) * h.side / this.R));
    if (at < -4 || at > N + 3) {
      return;
    }
    const pull = 1 - Math.exp(-dt * 14);
    for (let i = 0; i < N; i++) {
      const d = (i - at) / 1.9, w = Math.exp(-d * d / 2);
      this.clay[i] += (want - this.clay[i]) * pull * w;
    }
    this.tock = (this.tock || 0) + dt;
    if (this.tock > 0.15) {
      this.tock = 0;
      this.stat();
    }
  }

  done() {
    if (this.baked || this.overlayNode || !this.running) {
      return;
    }
    const m = this.match();
    this.touched = true;
    if (m < 80) {
      this.say = I18N.t('vase_more', { n: m });
      this.sound('almost');
      return;
    }
    this.hold = null;
    this.baked = 0.01;
    this.go.disabled = true;
    this.sound('reward');
    this.skin(true);
    this.later(() => {
      this.halt();
      this.won(m >= 90 ? 3 : m >= 85 ? 2 : 1, I18N.t('vase_like', { n: m }), () => this.play(this.level + 1), () => this.play(this.level));
    }, 1900);
  }

  /* полоска света и тени на круглом боку; у готовой вазы ещё и узор */
  skin(ready) {
    const make = (color) => {
      const c = SpriteCache.createCanvas(256, 1), g = c.getContext('2d'), G = g.createLinearGradient(0, 0, 256, 0);
      [[0, -0.42], [0.1, -0.22], [0.3, 0.3], [0.42, 0.12], [0.68, -0.08], [0.9, -0.36], [1, -0.5]].forEach((q) => G.addColorStop(q[0], ColorUtil.shade(color, q[1])));
      g.fillStyle = G;
      g.fillRect(0, 0, 256, 1);
      return c;
    };
    if (!ready) {
      this.mud = make('#c4764a');
      return;
    }
    const sets = [['#2f6fd6', '#f3f1ff', '#ffc23d'], ['#23936b', '#ffe59a', '#f3f1ff'], ['#c93a4b', '#ffc23d', '#f3f1ff'], ['#6a4bd0', '#8fe6ff', '#ffc23d'], ['#e2742e', '#fff0d0', '#7a2e4d'], ['#1f7f95', '#ffd0dd', '#fff3b0']][(this.level * 5) % 6];
    this.glaze = sets.map(make);
    this.dots = sets[2];
  }

  draw(c) {
    const N = MiniVase.N, cx = this.cx, R = this.R, light = this.app.profile.getSetting('theme') === 'light', S = 0.2;
    const Y = (i) => this.top + this.H * (1 - i / (N - 1));
    c.fillStyle = light ? '#e4dcfa' : '#1d1846';
    c.fillRect(0, 0, this.w, this.h);
    c.fillStyle = light ? '#cfc4f2' : '#272058';
    c.fillRect(0, Y(0) - 6, this.w, this.h);
    const oval = (x, y, rx, ry, color) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, 7);
      c.fill();
    };
    /* гончарный круг */
    const wy = Y(0) + 6;
    c.fillStyle = '#4a4274';
    c.fillRect(cx - R * 0.2, wy, R * 0.4, this.h - wy);
    oval(cx, wy + 16, R * 1.12, R * 0.27, '#4e4887');
    c.fillStyle = '#4e4887';
    c.fillRect(cx - R * 1.12, wy, R * 2.24, 16);
    oval(cx, wy, R * 1.12, R * 0.27, '#7d77bd');
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(cx, wy, R * 0.98, R * 0.23, 0, this.spin, this.spin + 0.9);
    c.stroke();
    /* бок: тонкие дуги снизу вверх, поэтому видно, что ваза круглая */
    const steps = Math.min(150, Math.round(this.H / 2.4)), radius = (t) => { const q = t * (N - 1), i = Math.min(N - 2, Math.floor(q)); return this.clay[i] + (this.clay[i + 1] - this.clay[i]) * (q - i); };
    const strip = (t) => (this.baked ? this.glaze[t < 0.1 || t > 0.93 ? 2 : (t > 0.4 && t < 0.62) || (t > 0.8 && t < 0.84) || (t > 0.2 && t < 0.24) ? 1 : 0] : this.mud);
    const bottom = radius(0) * R;
    oval(cx, Y(0), bottom, bottom * S, ColorUtil.shade('#c4764a', -0.3));
    const dy = this.H / steps;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, r = radius(t) * R, y = this.top + this.H * (1 - t);
      c.drawImage(this.mud, 0, 0, 256, 1, cx - r, y - dy, r * 2, dy + 1.5);
      if (this.baked) {
        c.globalAlpha = this.baked;
        c.drawImage(strip(t), 0, 0, 256, 1, cx - r, y - dy, r * 2, dy + 1.5);
        c.globalAlpha = 1;
      }
    }
    /* низ закругляем, чтобы ваза стояла, а не висела */
    c.save();
    c.beginPath();
    c.ellipse(cx, Y(0), bottom, bottom * S, 0, 0, Math.PI);
    c.clip();
    c.drawImage(this.mud, 0, 0, 256, 1, cx - bottom, Y(0) - 1, bottom * 2, bottom * S + 2);
    if (this.baked) {
      c.globalAlpha = this.baked;
      c.drawImage(this.glaze[2], 0, 0, 256, 1, cx - bottom, Y(0) - 1, bottom * 2, bottom * S + 2);
      c.globalAlpha = 1;
    }
    c.restore();
    /* следы пальцев на глине, у готовой вазы — горошины: они едут по кругу */
    for (let n = 0; n < (this.baked ? 12 : 9); n++) {
      const a = this.spin + n * (this.baked ? Math.PI / 6 : 2.4), s = Math.sin(a), z = Math.cos(a), t = this.baked ? 0.51 : 0.08 + n * 0.1;
      if (z > 0.05) {
        const r = radius(t) * R, y = this.top + this.H * (1 - t) + r * S * z * 0.6;
        if (this.baked) {
          c.globalAlpha = this.baked;
          oval(cx + r * s * 0.97, y, R * 0.085 * z, R * 0.085, this.dots);
          c.globalAlpha = 1;
        } else {
          c.strokeStyle = 'rgba(92, 44, 22, ' + (z * 0.4).toFixed(2) + ')';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(cx, this.top + this.H * (1 - t), r * 0.985, r * S * 0.6, 0, Math.PI / 2 - a - 0.25, Math.PI / 2 - a + 0.25);
          c.stroke();
        }
      }
    }
    const rim = radius(1) * R;
    oval(cx, this.top - dy, rim, rim * S, this.baked > 0.5 ? this.dots : '#dd9468');
    oval(cx, this.top - dy + 2, rim * 0.82, rim * S * 0.74, '#4a2418');
    /* образец */
    if (!this.baked) {
      c.setLineDash([9, 8]);
      [['rgba(20, 14, 50, 0.55)', 6], ['#ffffff', 3]].forEach((q) => {
        c.strokeStyle = q[0];
        c.lineWidth = q[1];
        [-1, 1].forEach((side) => {
          c.beginPath();
          this.goalShape.forEach((r, i) => c[i ? 'lineTo' : 'moveTo'](cx + side * r * R, Y(i)));
          c.stroke();
        });
      });
      c.setLineDash([]);
    }
    const note = this.say || (!this.touched ? I18N.t('vase_hint') : '');
    if (note) {
      this.write(note, cx, Math.max(24, (this.top - rim * S) / 2), 21);
    }
  }

  static icon(g, S) {
    g.fillStyle = '#3f8df0';
    g.fillRect(0, 0, S, S);
    const shape = MiniVase.shape(1), N = shape.length, col = ['#c93a4b', '#ffc23d', '#f3f1ff'];
    for (let y = 0; y < 100; y++) {
      const t = 1 - y / 99, r = shape[Math.round(t * (N - 1))] * S * 0.31, G = g.createLinearGradient(S / 2 - r, 0, S / 2 + r, 0), k = col[t < 0.1 || t > 0.92 ? 1 : t > 0.42 && t < 0.62 ? 2 : 0];
      [[0, -0.35], [0.3, 0.25], [1, -0.4]].forEach((q) => G.addColorStop(q[0], ColorUtil.shade(k, q[1])));
      g.fillStyle = G;
      g.fillRect(S / 2 - r, S * 0.16 + y * S * 0.0068, r * 2, S * 0.0068 + 1);
    }
    const r = shape[N - 1] * S * 0.31;
    [[1, '#ffd77a'], [0.78, '#4a1420']].forEach((q) => { g.fillStyle = q[1]; g.beginPath(); g.ellipse(S / 2, S * 0.16, r * q[0], r * 0.24 * q[0], 0, 0, 7); g.fill(); });
  }
}

/* =========================================================
   Put Block 6.1 — game_part2k_pics.js
   Мини-игры с картинками автора: «Чистка», «Найди отличия», «Рыбалка».
   Картинки лежат в assets/img/mini.
   ========================================================= */

Object.assign(I18N.ru, {
  pic_wait: 'Загрузка…', pic_fail: 'Картинка не загрузилась. Проверь интернет и зайди ещё раз',
  mg_clean: 'Чистка', mg_clean_desc: 'Отмой грязную вещь до блеска',
  mh_clean: 'Отмой вещь до блеска.|Веди губкой по грязи, пока вся не станет пеной|Потом смой пену душем|Чем быстрее, тем больше звёзд',
  clean_scrub: 'Три губкой', clean_rinse: 'Смой пену', clean_left: 'Чисто: {n}%',
  mg_diff: 'Найди отличия', mg_diff_desc: 'Две картинки, пять отличий',
  mh_diff: 'Найди пять отличий между картинками.|Нажми на отличие на любой из двух картинок|Две ошибки и больше забирают звезду|Подсказка покажет одно отличие, но считается за две ошибки',
  diff_left: 'Найдено: {n} из 5', diff_hint: 'Подсказка', diff_miss: 'Ошибок: {n}',
  mg_fish: 'Рыбалка', mg_fish_desc: 'Опусти крючок и вытащи улов',
  mh_fish: 'Поймай как можно больше рыбы.|Нажми на воду: крючок пойдёт вниз. Веди пальцем и обходи рыб|Коснулся рыбы или дна: крючок идёт вверх. Теперь лови всех подряд|За очки удлиняй леску и бери больше рыбы. Сапог только занимает место',
  fish_go: 'Нажми, чтобы забросить', fish_line: 'Леска {n} м', fish_hook: 'Рыб: {n}', fish_cash: 'Очки: {n}', fish_best: 'Лучший улов: {n}', fish_m: '{n} м', fish_dodge: 'Обходи рыб!', fish_catch: 'Лови!', fish_got: 'Улов: +{n}', fish_none: 'Пусто. Попробуй ещё!', fish_max: 'Максимум'
});
Object.assign(I18N.en, {
  pic_wait: 'Loading…', pic_fail: 'The picture did not load. Check the internet and try again',
  mg_clean: 'Clean Up', mg_clean_desc: 'Wash the dirty thing until it shines',
  mh_clean: 'Wash the thing until it shines.|Rub the dirt with the sponge until it turns to foam|Then rinse the foam off|The faster you are, the more stars you get',
  clean_scrub: 'Rub with the sponge', clean_rinse: 'Rinse the foam', clean_left: 'Clean: {n}%',
  mg_diff: 'Spot the Difference', mg_diff_desc: 'Two pictures, five differences',
  mh_diff: 'Find five differences between the pictures.|Tap a difference on either picture|Two or more mistakes take a star away|A hint shows one difference but counts as two mistakes',
  diff_left: 'Found: {n} of 5', diff_hint: 'Hint', diff_miss: 'Mistakes: {n}',
  mg_fish: 'Fishing', mg_fish_desc: 'Drop the hook and pull up a catch',
  mh_fish: 'Catch as many fish as you can.|Tap the water to drop the hook. Drag and dodge the fish|Touch a fish or the bottom and the hook goes up. Now catch them all|Spend points on a longer line and more fish. The boot only takes up space',
  fish_go: 'Tap to cast', fish_line: 'Line {n} m', fish_hook: 'Fish: {n}', fish_cash: 'Points: {n}', fish_best: 'Best catch: {n}', fish_m: '{n} m', fish_dodge: 'Dodge the fish!', fish_catch: 'Catch!', fish_got: 'Catch: +{n}', fish_none: 'Nothing. Try again!', fish_max: 'Maximum'
});

/* картинки мини-игр: каждая загружается один раз */
class MiniPics {
  static load(names) {
    MiniPics.all = MiniPics.all || {};
    return Promise.all(names.map((n) => MiniPics.all[n] || (MiniPics.all[n] = new Promise((ok, no) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => {
        delete MiniPics.all[n];
        no(new Error(n));
      };
      im.src = 'assets/img/mini/' + n + '.webp';
    }))));
  }
}

/* сцена, которой нужны картинки: ждёт их и только потом зовёт ready() */
class MiniPicStage extends MiniStage {
  need(names, ready) {
    const turn = this.turn = (this.turn || 0) + 1;
    this.pics = null;
    this.halt();
    this.paint();
    MiniPics.load(names).then((L) => {
      if (turn === this.turn && !this.closed) {
        this.pics = {};
        names.forEach((n, i) => { this.pics[n] = L[i]; });
        ready();
      }
    }).catch(() => {
      if (turn === this.turn && !this.closed) {
        this.trouble = true;
        this.paint();
      }
    });
  }

  draw(c) {
    if (this.pics) {
      this.scene(c);
      return;
    }
    c.fillStyle = '#1d1846';
    c.fillRect(0, 0, this.w, this.h);
    this.write(I18N.t(this.trouble ? 'pic_fail' : 'pic_wait'), this.w / 2, this.h / 2, 20);
  }

  stop() {
    this.closed = true;
    super.stop();
  }
}

/* ---------------------------------------------------------
   MiniClean — «Чистка»: губка стирает слой грязи и оставляет пену,
   потом душ смывает пену. Слои — отдельные холсты.
   --------------------------------------------------------- */
class MiniClean extends MiniPicStage {
  /* имя, ширина, высота, где на сетке 26×26 есть предмет (ряд — 7 знаков) */
  static get ITEMS() {
    return [
      ['shoe', 520, 380, '0000e0c0000f0e0001fbe0003ffc0007ffc0007ffe000fffe001fffe001fffe003fffe007fffe007fffe00ffffe01fffff03fffff0ffffff1ffffff1ffffff1ffffff3fffffe3fffffc3fffff03ffff800ffff0003ffc00007e000'],
      ['car', 520, 355, '0003e00000ffc0001ffe0001ffe0003fff0003fff0007fff000ffff8007fff803ffffc0fffffe1fffffe1fffffe3fffffe1ffffff1ffffff1fffffe1fffffe3fffffe3fffffe1fffffe0fffff81ffff0000fff00003fe000003c00'],
      ['kettle', 464, 520, '0001f80000fff0001fff8003c038006000c006000c00e0f0c00e0e0c0067fdc007fffc1c7fff83e7fffc0e7fffc0fffffe07ffffe07fffff07fffff07fffff03fffff03fffff01fffff01fffff00ffffe00ffffe003fffc0007fc0'],
      ['crown', 520, 390, '00030000003000060301807030180603018164301a3bc78f73bc78f31bcfcf61befdfe0fffffc0fffffc0fffffc0fffffc0fffffc0fffffc0fffffc07ffff807ffff807ffff807ffff807ffff807ffff807ffff803ffff0003ff80'],
      ['bear', 437, 520, '01c7ce003ffff007ffff807ffff807ffff803ffff001fffe001fffe001fffe001fffe000fffc0007ff8001fffe007ffff80fffffc1fffffe1fffffe3ffffff3ffffff1fffffe1fffffe1fffffe1fffffe0fffffc0fffffc07c01f8'],
      ['bag', 423, 520, '00038000006400001f7f8003fffc00fff9c03fffde07ffffe0ffffee0ffffee0fffffe0ffffff1ffffff1ffffff1fffff71fffff73fffff33fffffe3fffffe3fffffe3fffffe3fffffe1fffffa1fffff80fffff003fffc00007f00'],
      ['scooter', 420, 520, '000c0001e0fc001fffc0000e0000004000000c000000c000000c000000c0000008000001800000180000018000003800000380000038000003c000003e001e077003e0fb807f1ffffff3ffffff3fdfe1e3f800001f800000e00000'],
      ['guitar', 209, 520, '000f800001fc00001fc00001fe000003c000003c000003c000003c000003c000003c000003e000003e000007e0001fffe007ffff807ffff803ffff003ffff007ffff80fffffc1fffffe3ffffff3fffffe1fffffe0fffff8007ff80'],
      ['clock', 368, 520, '000c00000ffc0001fffc003fffe007ffff83ffffff1fffffe0fffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc07ffffc0fffffc1fffffe1fffffe1fffffc00000f0'],
      ['vase', 322, 520, '000038000f23c000fffc00fffffc1fffffe1ffbffe3ffffff18fffca07ffff0007ff8000fff80007ff80007ff8000fffc003ffff007ffff807ffff80fffff807ffff807ffff807ffff003ffff001fffe000fffc0007ff80003ff00'],
      ['bike', 520, 420, '00000c00003ce00003fe00000380000020000f830000f830000707000023f00003f38003387800ff05f01ff0dfc1df9bfc3dff3ce3bff7e63ffe6e737fe6e33ffc67338fc6631d687071ddc3070fc038e07801fe00000fc0000070'],
      ['helmet', 297, 520, '00007c00003ff80007ffc0007ffe000fffe0007efe001f87c007fc1801fff8007fffc00ffffe00fffff01fffff03fffff01ffffe01ffffe00ffffc00ffffc007fffc003ffff01fffffe1fffffe1fffffc1ffffe007ff80001f8000']
    ];
  }

  static get DIRT() { return [['#5b3f22', '#6e4d2a', '#453018'], ['#5f6b2a', '#75823a', '#48521f'], ['#4a4650', '#5d5865', '#38343e'], ['#7a5a36', '#8c6a42', '#5d4327']]; }

  start() {
    this.open('clean');
    this.play(this.data.level);
  }

  play(level) {
    this.clearTimers();
    this.halt();
    this.level = level;
    this.paused = false;
    this.time = 0;
    this.phase = 0;
    this.shine = 0;
    this.touched = false;
    this.pct = 0;
    this.tool = null;
    this.drops = [];
    this.item = MiniClean.ITEMS[(level - 1) % MiniClean.ITEMS.length];
    this.levelStat(I18N.t('clean_left', { n: 0 }));
    this.need([this.item[0]], () => this.dirty());
  }

  dirty() {
    const q = this.item, s = Math.min((this.w - 44) / q[1], (this.h - 150) / q[2], 1.1), W = this.iw = q[1] * s, H = this.ih = q[2] * s;
    this.ix = (this.w - W) / 2;
    this.iy = (this.h - H) / 2 + 8;
    this.r = Math.max(26, Math.min(44, (W + H) * 0.055));
    /* сколько раз провести по месту: на первых уровнях меньше */
    this.hits = Math.min(4, 2 + Math.floor(this.level / 3));
    const k = this.lk = Math.min(1.5, this.dpr), layer = (p) => { const c = SpriteCache.createCanvas(Math.round((W + p * 2) * k), Math.round((H + p * 2) * k)), t = c.getContext('2d'); t.scale(k, k); t.translate(p, p); return c; };
    this.mud = layer(0);
    /* пена вылезает за края предмета */
    this.foam = layer(this.r);
    const g = this.mud.getContext('2d'), rng = new SeededRandom('clean-' + this.level), tone = MiniClean.DIRT[(this.level - 1) % 4], R = (a, b) => a + rng.next() * (b - a);
    g.globalAlpha = 0.86;
    g.fillStyle = tone[0];
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = R(0.25, 0.75);
      g.fillStyle = tone[1 + (i % 2)];
      const x = R(0, W), y = R(0, H), r = R(4, this.r * 0.9);
      g.beginPath();
      for (let a = 0; a < 7; a++) {
        const d = r * R(0.65, 1.2), t = a / 7 * Math.PI * 2;
        g[a ? 'lineTo' : 'moveTo'](x + Math.cos(t) * d, y + Math.sin(t) * d);
      }
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
    /* грязь только на самом предмете */
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(this.pics[q[0]], 0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    this.cells = [];
    for (let y = 0; y < 26; y++) {
      const row = parseInt(q[3].substr(y * 7, 7), 16);
      for (let x = 0; x < 26; x++) {
        if (row & (1 << (25 - x))) {
          this.cells.push({ x: (x + 0.5) / 26 * W, y: (y + 0.5) / 26 * H, n: 0 });
        }
      }
    }
    this.run();
  }

  share() {
    return this.cells.filter((c) => c.n >= (this.phase ? 2 : this.hits)).length / this.cells.length;
  }

  down(x, y) {
    if (!this.pics || this.phase > 1) {
      return;
    }
    this.touched = true;
    this.tool = [x, y];
    this.rub(x, y);
  }

  move(x, y) {
    if (!this.tool || this.phase > 1) {
      return;
    }
    const a = this.tool, d = Math.hypot(x - a[0], y - a[1]), step = this.r * 0.4, n = Math.min(40, Math.floor(d / step));
    if (!n) {
      return;
    }
    for (let i = 1; i <= n; i++) {
      this.rub(a[0] + (x - a[0]) * i / n, a[1] + (y - a[1]) * i / n);
    }
    this.tool = [x, y];
  }

  up() {
    this.tool = null;
  }

  rub(X, Y) {
    if (this.phase > 1) {
      return;
    }
    const x = X - this.ix, y = Y - this.iy, r = this.r * (this.phase ? 1.25 : 1), c = (this.phase ? this.foam : this.mud).getContext('2d');
    c.globalCompositeOperation = 'destination-out';
    c.globalAlpha = this.phase ? 0.75 : 1 - Math.pow(0.1, 1 / this.hits);
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    let near = 0;
    this.cells.forEach((q) => {
      if (Math.hypot(q.x - x, q.y - y) < r) {
        q.n += 1;
        near += 1;
      }
    });
    if (!this.phase && near) {
      const f = this.foam.getContext('2d');
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * 7, d = Math.random() * r * 0.85, b = 3 + Math.random() * r * 0.26, bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d;
        f.fillStyle = 'rgba(255, 255, 255, 0.62)';
        f.beginPath();
        f.arc(bx, by, b, 0, 7);
        f.fill();
        f.fillStyle = 'rgba(160, 205, 255, 0.55)';
        f.beginPath();
        f.arc(bx + b * 0.2, by + b * 0.2, b * 0.62, 0, 7);
        f.fill();
        f.fillStyle = '#ffffff';
        f.beginPath();
        f.arc(bx - b * 0.3, by - b * 0.35, b * 0.24, 0, 7);
        f.fill();
      }
    }
    if (this.phase) {
      for (let i = 0; i < 2 && this.drops.length < 60; i++) {
        this.drops.push({ x: X + (Math.random() - 0.5) * r * 1.4, y: Y + r * 0.3, v: 120 + Math.random() * 160, t: 0 });
      }
    }
    this.swish = (this.swish || 0) + 1;
    if (this.swish % 14 === 1) {
      this.sound(this.phase ? 'tick' : 'preview');
    }
    const done = this.share(), pct = Math.min(100, Math.round((this.phase ? 50 + done * 50 : done * 50) / 0.97));
    if (pct !== this.pct) {
      this.pct = pct;
      this.levelStat(I18N.t('clean_left', { n: pct }));
    }
    if (done >= 0.95) {
      this.next();
    }
  }

  next() {
    this.phase += 1;
    this.fade = 1;
    this.tool = null;
    this.vibrate('reward');
    this.cells.forEach((q) => { q.n = 0; });
    if (this.phase === 1) {
      this.sound('clear', 1);
      return;
    }
    this.levelStat(I18N.t('clean_left', { n: 100 }));
    this.sound('reward');
    const t = this.time, stars = t < 26 ? 3 : t < 50 ? 2 : 1;
    this.later(() => {
      this.halt();
      this.won(stars, I18N.t('st_time', { t: DateUtil.formatMS(t) }), () => this.play(this.level + 1), () => this.play(this.level));
    }, 1500);
  }

  tick(dt) {
    if (this.touched && this.phase < 2) {
      this.time += dt;
    }
    if (this.phase > 1) {
      this.shine += dt;
    }
    this.fade = Math.max(0, (this.fade || 0) - dt * 2.5);
    this.drops = this.drops.filter((d) => { d.t += dt; d.y += d.v * dt; d.v += 500 * dt; return d.t < 0.55; });
    this.wave = (this.wave || 0) + dt;
  }

  scene(c) {
    const W = this.w, H = this.h, G = c.createLinearGradient(0, 0, 0, H);
    G.addColorStop(0, '#bfe4fb');
    G.addColorStop(1, '#7fbdf0');
    c.fillStyle = G;
    c.fillRect(0, 0, W, H);
    /* кафель */
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = 2;
    const s = Math.max(52, W / 7);
    c.beginPath();
    for (let x = s / 2; x < W; x += s) {
      c.moveTo(x, 0);
      c.lineTo(x, H);
    }
    for (let y = s / 2; y < H; y += s) {
      c.moveTo(0, y);
      c.lineTo(W, y);
    }
    c.stroke();
    const x = this.ix, y = this.iy, w = this.iw, h = this.ih;
    c.fillStyle = 'rgba(24, 50, 96, 0.25)';
    c.beginPath();
    c.ellipse(W / 2, y + h - 2, w * 0.46, 14, 0, 0, 7);
    c.fill();
    const pop = this.phase > 1 ? 1 + Math.sin(Math.min(1, this.shine * 2.2) * Math.PI) * 0.06 : 1;
    c.save();
    c.translate(W / 2, y + h);
    c.scale(pop, pop);
    c.translate(-W / 2, -y - h);
    c.drawImage(this.pics[this.item[0]], x, y, w, h);
    if (!this.phase || (this.phase === 1 && this.fade)) {
      c.globalAlpha = this.phase ? this.fade : 1;
      c.drawImage(this.mud, x, y, w, h);
      c.globalAlpha = 1;
    }
    if (this.phase < 2 || this.fade) {
      c.globalAlpha = this.phase > 1 ? this.fade : 1;
      c.drawImage(this.foam, x - this.r, y - this.r, w + this.r * 2, h + this.r * 2);
      c.globalAlpha = 1;
    }
    c.restore();
    c.fillStyle = 'rgba(40, 120, 230, 0.8)';
    this.drops.forEach((d) => {
      c.beginPath();
      c.ellipse(d.x, d.y, 2.5, 6, 0, 0, 7);
      c.fill();
    });
    if (this.phase > 1) {
      for (let i = 0; i < 7; i++) {
        const t = this.shine * 1.6 - i * 0.16, a = Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * 22;
        const px = x + w * (0.12 + (i * 0.37) % 0.8), py = y + h * (0.1 + (i * 0.53) % 0.78);
        c.fillStyle = '#ffffff';
        c.beginPath();
        [[0, -a], [a * 0.2, -a * 0.2], [a, 0], [a * 0.2, a * 0.2], [0, a], [-a * 0.2, a * 0.2], [-a, 0], [-a * 0.2, -a * 0.2]].forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](px + q[0], py + q[1]));
        c.fill();
      }
    }
    if (this.phase < 2) {
      const bar = Math.min(W - 60, 300), done = (this.pct || 0) / 100;
      c.fillStyle = 'rgba(22, 36, 88, 0.35)';
      SpriteCache.roundRect(c, (W - bar) / 2, 52, bar, 14, 7);
      c.fill();
      c.fillStyle = '#ffc23d';
      SpriteCache.roundRect(c, (W - bar) / 2, 52, Math.max(14, bar * done), 14, 7);
      c.fill();
      this.write(I18N.t(this.phase ? 'clean_rinse' : 'clean_scrub'), W / 2, 28, 24);
    }
    /* инструмент под пальцем; пока не трогали — показывает движение */
    let t = this.tool;
    if (!t && !this.touched) {
      t = [W / 2 + Math.sin(this.wave * 3) * w * 0.22, y + h * 0.45 + Math.sin(this.wave * 6) * 10];
    }
    if (t && this.phase < 2) {
      this.hand(c, t[0], t[1] - 10);
    }
  }

  hand(c, x, y) {
    const r = this.r;
    c.save();
    c.translate(x, y);
    if (this.phase) {
      c.rotate(0.35);
      c.fillStyle = '#dfe7ff';
      SpriteCache.roundRect(c, -7, -r * 2.6, 14, r * 1.7, 7);
      c.fill();
      c.fillStyle = '#6f86d6';
      SpriteCache.roundRect(c, -r * 0.8, -r * 1.05, r * 1.6, r * 0.55, 9);
      c.fill();
      c.fillStyle = '#ffffff';
      for (let i = -2; i < 3; i++) {
        c.fillRect(i * r * 0.28 - 2, -r * 0.5, 4, 5);
      }
    } else {
      c.rotate(-0.14);
      c.fillStyle = '#e0a51f';
      SpriteCache.roundRect(c, -r, -r * 0.62, r * 2, r * 1.3, 12);
      c.fill();
      c.fillStyle = '#ffd24d';
      SpriteCache.roundRect(c, -r, -r * 0.72, r * 2, r * 1.1, 12);
      c.fill();
      c.fillStyle = '#e0a51f';
      [[-0.55, -0.3, 5], [0.1, -0.42, 4], [0.55, -0.1, 6], [-0.15, 0.05, 5], [-0.65, 0.12, 3], [0.38, -0.5, 3]].forEach((q) => {
        c.beginPath();
        c.arc(q[0] * r, q[1] * r, q[2], 0, 7);
        c.fill();
      });
    }
    c.restore();
  }
}

/* ---------------------------------------------------------
   MiniDiff — «Найди отличия»: у каждой сцены два снимка, a и b.
   Прямоугольники — места, где они разные. На уровень берём пять.
   --------------------------------------------------------- */
class MiniDiff extends MiniPicStage {
  static get SCENES() {
    return {
      nursery: [[73,90,153,154],[599,76,143,168],[265,233,183,146],[460,58,74,43],[68,378,133,172],[424,410,104,108],[566,378,192,167],[481,244,108,124],[43,258,193,108]],
      sea: [[233,90,146,112],[406,78,173,124],[582,115,175,123],[59,247,158,142],[425,243,135,108],[229,385,160,156],[559,396,197,135],[56,415,131,123],[411,375,138,192]],
      winter: [[247,154,170,111],[432,136,107,103],[625,290,82,111],[276,268,110,142],[453,251,97,149],[508,501,36,40],[162,157,32,25]],
      garage: [[57,147,188,165],[59,375,106,108],[444,118,119,142],[603,198,128,108],[208,321,103,97],[379,286,112,111],[492,306,101,85],[461,415,140,112],[321,471,58,47]],
      camp: [[58,96,282,207],[342,94,138,103],[643,179,101,97],[517,104,67,88],[512,256,111,125],[72,306,103,101],[660,336,62,62],[428,401,178,143],[607,439,112,88]],
      beach: [[132,68,90,106],[250,133,106,133],[419,143,101,104],[567,144,146,147],[78,289,89,100],[192,318,132,85],[360,283,112,128],[503,311,139,94],[229,417,153,119],[450,432,117,61],[83,411,108,101]],
      farm: [[72,157,135,117],[403,90,133,125],[538,69,210,188],[258,231,176,189],[453,265,126,114],[660,258,94,125],[75,444,126,100],[250,436,117,78],[417,439,122,62]],
      kitchen: [[299,83,114,117],[233,72,51,67],[64,331,178,161],[275,390,106,146],[467,308,62,42],[421,411,182,122],[472,90,126,96],[351,201,157,94]]
    };
  }

  start() {
    this.open('diff', 70);
    const b = this.tip = this.el('button', 'menu-btn vase-go', I18N.t('diff_hint'));
    b.type = 'button';
    b.addEventListener('click', () => this.hint());
    this.root.appendChild(b);
    const wide = this.w > this.h * 1.15, gap = 10, W = wide ? (this.w - gap) / 2 : this.w, H = wide ? this.h : (this.h - gap) / 2;
    this.pw = Math.min(W, H / 0.75);
    this.ph = this.pw * 0.75;
    const px = (this.w - this.pw * (wide ? 2 : 1) - (wide ? gap : 0)) / 2, py = (this.h - this.ph * (wide ? 1 : 2) - (wide ? 0 : gap)) / 2;
    this.at = [[px, py], wide ? [px + this.pw + gap, py] : [px, py + this.ph + gap]];
    this.play(this.data.level);
  }

  static pick(level) {
    const names = Object.keys(MiniDiff.SCENES), rng = new SeededRandom('diff-' + level), name = names[(level - 1) % names.length];
    return { name: name, spots: rng.shuffle(MiniDiff.SCENES[name]).slice(0, 5), flip: rng.next() < 0.5 };
  }

  play(level) {
    this.clearTimers();
    this.halt();
    this.level = level;
    this.paused = false;
    const q = MiniDiff.pick(level);
    this.name = q.name;
    this.flip = q.flip;
    this.spots = q.spots.map((r) => ({ r: r, found: 0 }));
    this.miss = 0;
    this.crosses = [];
    this.clock = 0;
    this.tip.disabled = false;
    this.stat();
    this.need(['d-' + this.name + '-a', 'd-' + this.name + '-b'], () => this.run());
  }

  stat() {
    this.levelStat(I18N.t('diff_left', { n: this.spots.filter((s) => s.found).length }) + (this.miss ? ' · ' + I18N.t('diff_miss', { n: this.miss }) : ''));
  }

  down(x, y) {
    const k = this.at.findIndex((a) => x >= a[0] && x <= a[0] + this.pw && y >= a[1] && y <= a[1] + this.ph);
    if (k < 0 || !this.pics || !this.running) {
      return;
    }
    const s = 800 / this.pw, X = (x - this.at[k][0]) * s, Y = (y - this.at[k][1]) * s;
    /* промах до 14 точек мимо края прощается */
    const pad = 14 * s, out = (r) => Math.hypot(Math.max(r[0] - X, 0, X - r[0] - r[2]), Math.max(r[1] - Y, 0, Y - r[1] - r[3]));
    const hit = this.spots.filter((q) => out(q.r) <= pad).sort((a, b) => out(a.r) - out(b.r))[0];
    if (hit) {
      if (!hit.found) {
        this.find(hit);
      }
      return;
    }
    if (this.spots.every((q) => q.found)) {
      return;
    }
    this.miss += 1;
    this.crosses.push({ x: x, y: y, t: 0 });
    this.sound('bomb_fail');
    this.vibrate('fail');
    this.stat();
  }

  hint() {
    const s = this.running && this.pics && this.spots.find((q) => !q.found);
    if (s) {
      this.miss += 2;
      this.find(s);
    }
  }

  find(s) {
    s.found = 0.01;
    const n = this.spots.filter((q) => q.found).length;
    this.sound('note', n);
    this.vibrate('tap');
    this.stat();
    if (n === 5) {
      this.tip.disabled = true;
      const stars = this.miss < 2 ? 3 : this.miss < 5 ? 2 : 1;
      this.later(() => {
        this.halt();
        this.won(stars, I18N.t('diff_miss', { n: this.miss }), () => this.play(this.level + 1), () => this.play(this.level));
      }, 1000);
    }
  }

  tick(dt) {
    this.clock += dt;
    this.spots.forEach((s) => { s.found = s.found ? Math.min(1, s.found + dt * 4) : 0; });
    this.crosses = this.crosses.filter((q) => (q.t += dt) < 0.8);
  }

  scene(c) {
    const a = this.pics['d-' + this.name + '-a'], b = this.pics['d-' + this.name + '-b'], k = this.pw / 800, light = this.app.profile.getSetting('theme') === 'light';
    c.fillStyle = light ? '#e4dcfa' : '#1d1846';
    c.fillRect(0, 0, this.w, this.h);
    this.at.forEach((o, i) => {
      c.save();
      SpriteCache.roundRect(c, o[0], o[1], this.pw, this.ph, 16);
      c.clip();
      c.drawImage(a, o[0], o[1], this.pw, this.ph);
      if ((i === 1) !== this.flip) {
        this.spots.forEach((s) => {
          const r = s.r;
          c.drawImage(b, r[0], r[1], r[2], r[3], o[0] + r[0] * k, o[1] + r[1] * k, r[2] * k, r[3] * k);
        });
      }
      c.restore();
      this.spots.forEach((s) => {
        if (s.found) {
          const r = s.r, x = o[0] + (r[0] + r[2] / 2) * k, y = o[1] + (r[1] + r[3] / 2) * k, R = Math.max(18, Math.hypot(r[2], r[3]) * k * 0.46);
          [['rgba(20, 14, 50, 0.75)', 8], ['#ffc23d', 4.5]].forEach((q) => {
            c.strokeStyle = q[0];
            c.lineWidth = q[1];
            c.beginPath();
            c.arc(x, y, R, -1.6, -1.6 + Math.PI * 2 * s.found);
            c.stroke();
          });
        }
      });
    });
    this.crosses.forEach((q) => {
      const r = 13;
      c.globalAlpha = Math.min(1, (0.8 - q.t) * 3);
      [['#ffffff', 10], ['#e8364a', 6]].forEach((z) => {
        c.strokeStyle = z[0];
        c.lineWidth = z[1];
        c.beginPath();
        c.moveTo(q.x - r, q.y - r);
        c.lineTo(q.x + r, q.y + r);
        c.moveTo(q.x + r, q.y - r);
        c.lineTo(q.x - r, q.y + r);
        c.stroke();
      });
      c.globalAlpha = 1;
    });
  }
}

/* ---------------------------------------------------------
   MiniFish — «Рыбалка»: вниз крючок обходит рыб, вверх собирает.
   Глубина в метрах, 1 м = this.k точек. Очки тратятся здесь же.
   --------------------------------------------------------- */
class MiniFish extends MiniPicStage {
  /* имя: с какой глубины, до какой, очки, ширина в метрах, скорость, сколько на 10 м, пропорция */
  static get KINDS() {
    return {
      silver: [2, 34, 2, 1.1, 0.8, 3, 0.64], stripe: [5, 44, 4, 1.15, 0.9, 2.2, 0.68], perch: [10, 58, 7, 1.5, 1.1, 2, 0.63], salmon: [18, 72, 11, 1.9, 1.5, 1.8, 0.51],
      puffer: [27, 86, 16, 1.6, 0.7, 1.6, 0.81], ray: [38, 120, 24, 2.3, 1, 1.4, 0.61], tuna: [48, 120, 32, 2.6, 2, 1.3, 0.51], sword: [60, 120, 46, 3.1, 2.4, 1.1, 0.39],
      gold: [70, 120, 75, 1.4, 1.7, 0.6, 0.77], lamp: [80, 120, 100, 2.2, 0.9, 1, 0.74], boot: [3, 120, 0, 1.1, 0.25, 0.55, 0.77], chest: [30, 120, 150, 1.7, 0, 0.16, 1.07]
    };
  }

  static get MAX() { return 12; }

  start() {
    this.open('fish', 74);
    ['line', 'hook', 'cash'].forEach((k) => { this.data[k] = this.data[k] || 0; });
    const row = this.el('div', 'fish-shop');
    this.shop = ['line', 'hook'].map((k) => {
      const b = this.el('button', 'menu-btn');
      b.type = 'button';
      b.addEventListener('click', () => this.buy(k));
      row.appendChild(b);
      return b;
    });
    this.root.appendChild(row);
    this.k = Math.max(24, Math.min(this.w / 9.5, this.h / 13));
    this.W = this.w / this.k;
    this.art = new CrossArt(this.k * 0.9, this.dpr, this.season, 0, 0.35);
    this.clock = 0;
    this.stat();
    this.need(Object.keys(MiniFish.KINDS), () => this.home());
  }

  get depth() { return 14 + this.data.line * 8; }
  get room() { return 3 + this.data.hook; }

  price(k) {
    const n = this.data[k];
    return n >= MiniFish.MAX ? 0 : Math.round((k === 'line' ? 15 : 20) * Math.pow(1.62, n) / 5) * 5;
  }

  stat() {
    const d = this.data;
    this.setStat(I18N.t('fish_cash', { n: d.cash }) + ' · ' + I18N.t('fish_best', { n: d.best }));
    ['line', 'hook'].forEach((k, i) => {
      const b = this.shop[i], p = this.price(k), can = p && d.cash >= p && (!this.mode || this.mode === 'home');
      b.innerHTML = '';
      b.appendChild(this.el('b', '', k === 'line' ? I18N.t('fish_line', { n: this.depth }) : I18N.t('fish_hook', { n: this.room })));
      b.appendChild(this.el('small', '', p ? (k === 'line' ? '+8' : '+1') + ' · ' + I18N.t('fish_cash', { n: p }) : I18N.t('fish_max')));
      b.disabled = !can;
      b.classList.toggle('primary', !!can);
    });
  }

  buy(k) {
    const p = this.price(k);
    if (!p || this.data.cash < p || this.mode !== 'home') {
      return;
    }
    this.data.cash -= p;
    this.data[k] += 1;
    this.save();
    this.sound('coin');
    this.vibrate('reward');
    this.stat();
    this.stock();
  }

  home() {
    this.mode = 'home';
    this.hook = { x: this.W / 2 + 0.9, y: 0.6 };
    this.cam = 0;
    this.caught = [];
    this.stock();
    this.stat();
    this.run();
  }

  /* рыбы на всю длину лески */
  stock() {
    const D = this.depth, L = this.fish = [], K = MiniFish.KINDS;
    Object.keys(K).forEach((n) => {
      const q = K[n], to = Math.min(q[1], D);
      let count = Math.max(0, to - q[0]) / 10 * q[5];
      count = Math.floor(count) + (Math.random() < count % 1 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const side = Math.random() < 0.5 ? -1 : 1;
        L.push({ kind: n, x: 0.6 + Math.random() * (this.W - 1.2), y: q[0] + Math.random() * (to - q[0]), way: side, v: q[4] * (0.75 + Math.random() * 0.5), w: q[3], t: Math.random() * 7 });
      }
    });
  }

  down(x, y) {
    if (!this.pics) {
      return;
    }
    if (this.mode === 'home') {
      this.mode = 'down';
      this.speed = 0;
      this.goal = x / this.k;
      this.say = 1.4;
      this.sound('place');
      this.stat();
      return;
    }
    this.move(x, y);
  }

  move(x) {
    this.goal = x / this.k;
  }

  tick(dt) {
    this.clock += dt;
    this.say = Math.max(0, (this.say || 0) - dt);
    const H = this.hook, D = this.depth;
    this.fish.forEach((f) => {
      f.t += dt;
      f.x += f.way * f.v * dt;
      if (f.x < f.w * 0.4 && f.way < 0) {
        f.way = 1;
      } else if (f.x > this.W - f.w * 0.4 && f.way > 0) {
        f.way = -1;
      }
    });
    if (this.mode === 'down' || this.mode === 'up') {
      const goal = Math.max(0.3, Math.min(this.W - 0.3, this.goal === undefined ? H.x : this.goal));
      H.x += Math.max(-15 * dt, Math.min(15 * dt, (goal - H.x) * Math.min(1, dt * 12)));
      const top = this.mode === 'down' ? 5.2 + D * 0.035 : -(5 + D * 0.03);
      this.speed += Math.max(-26 * dt, Math.min(26 * dt, top - this.speed));
      H.y += this.speed * dt;
      const hit = this.fish.find((f) => Math.abs(f.x - H.x) < f.w * 0.36 + 0.12 && Math.abs(f.y - H.y) < f.w * MiniFish.KINDS[f.kind][6] * 0.34 + 0.12);
      if (this.mode === 'down') {
        if (hit || H.y >= D) {
          H.y = Math.min(D, H.y);
          this.mode = 'up';
          this.say = 1;
          this.sound('almost');
          this.vibrate('tap');
          if (hit) {
            this.take(hit);
          }
        }
      } else {
        if (hit && this.caught.length < this.room) {
          this.take(hit);
        }
        if (H.y <= 0.6) {
          this.land();
        }
      }
    }
    const cam = Math.max(0, H.y - this.h / this.k * (this.mode === 'up' ? 0.62 : 0.4));
    this.cam += (cam - this.cam) * Math.min(1, dt * 7);
  }

  take(f) {
    this.fish.splice(this.fish.indexOf(f), 1);
    this.caught.push(f);
    this.sound(f.kind === 'boot' ? 'bomb_fail' : 'note', Math.min(8, this.caught.length));
    this.vibrate('tap');
  }

  land() {
    const sum = this.caught.reduce((s, f) => s + MiniFish.KINDS[f.kind][2], 0), d = this.data, record = sum > d.best;
    this.mode = 'land';
    this.hook.y = 0.6;
    this.speed = 0;
    d.cash = Math.min(999999, d.cash + sum);
    d.best = Math.max(d.best, sum);
    this.save();
    this.sum = sum;
    this.sound(record ? 'record' : sum ? 'coin' : 'gameover');
    this.vibrate(sum ? 'reward' : 'fail');
    this.stat();
    this.later(() => {
      if (!this.closed) {
        this.home();
      }
    }, 1700);
  }

  pause() {
    super.pause();
    /* пауза на берегу: улов уже посчитан, сразу к новому забросу */
    if (this.mode === 'land') {
      this.clearTimers();
      this.mode = 'home';
      this.caught = [];
      this.stock();
      this.stat();
    }
  }

  pic(c, f, x, y, turn) {
    const w = f.w * this.k, h = w * MiniFish.KINDS[f.kind][6];
    c.save();
    c.translate(x, y);
    if (turn !== undefined) {
      c.rotate(turn);
    } else if (f.way < 0 && f.kind !== 'chest') {
      c.scale(-1, 1);
    }
    c.drawImage(this.pics[f.kind], -w / 2, -h / 2, w, h);
    c.restore();
  }

  scene(c) {
    const k = this.k, W = this.w, H = this.h, sea = 3.6 * k, Y = (m) => sea + (m - this.cam) * k, cam = this.cam;
    /* вода темнеет с глубиной */
    const mix = (m) => { const t = Math.min(1, m / 105), a = [[46, 160, 224], [22, 74, 158], [10, 18, 60]], i = t < 0.5 ? 0 : 1, f = t * 2 - i; return 'rgb(' + a[i].map((v, n) => Math.round(v + (a[i + 1][n] - v) * f)).join(',') + ')'; };
    const G = c.createLinearGradient(0, 0, 0, H);
    G.addColorStop(0, mix(cam));
    G.addColorStop(1, mix(cam + H / k));
    c.fillStyle = G;
    c.fillRect(0, 0, W, H);
    const top = Y(0);
    if (top > 0) {
      const S = c.createLinearGradient(0, 0, 0, top);
      S.addColorStop(0, '#8fd0ff');
      S.addColorStop(1, '#e6f6ff');
      c.fillStyle = S;
      c.fillRect(0, 0, W, top);
      c.fillStyle = 'rgba(255, 255, 255, 0.9)';
      [[0.18, 0.3, 1], [0.74, 0.22, 0.8]].forEach((q) => {
        const x = ((q[0] * W + this.clock * 5) % (W + 120)) - 40, y = top - sea + sea * q[1], r = k * 0.42 * q[2];
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.arc(x + r * 1.1, y - r * 0.5, r * 1.2, 0, 7);
        c.arc(x + r * 2.3, y, r, 0, 7);
        c.fill();
      });
    }
    /* пузыри */
    c.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let i = 0; i < 16; i++) {
      const y = H - ((this.clock * (18 + i * 3) + i * 97 - cam * k * -1) % (H + 40)), x = (i * 137.5) % W + Math.sin(this.clock + i) * 6;
      if (y > top + 6) {
        c.beginPath();
        c.arc(x, y, 2 + i % 5, 0, 7);
        c.fill();
      }
    }
    /* дно лески */
    const bottom = Y(this.depth + 0.9);
    if (bottom < H + 40) {
      c.fillStyle = 'rgba(8, 10, 40, 0.55)';
      c.fillRect(0, bottom, W, H);
      c.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      c.lineWidth = 3;
      c.setLineDash([12, 10]);
      c.beginPath();
      c.moveTo(0, bottom);
      c.lineTo(W, bottom);
      c.stroke();
      c.setLineDash([]);
      if (bottom < H - 24) {
        this.write(I18N.t('fish_m', { n: this.depth }), W / 2, bottom + 22, 18);
      }
    }
    this.fish.forEach((f) => {
      const y = Y(f.y) + Math.sin(f.t * 2) * 3;
      if (y > -90 && y < H + 90) {
        if (f.kind === 'lamp') {
          const g = c.createRadialGradient(f.x * k + f.way * k * 0.85, y - k * 0.45, 2, f.x * k + f.way * k * 0.85, y - k * 0.45, k * 1.5);
          g.addColorStop(0, 'rgba(255, 226, 130, 0.65)');
          g.addColorStop(1, 'rgba(255, 226, 130, 0)');
          c.fillStyle = g;
          c.fillRect(f.x * k - k * 3, y - k * 2.2, k * 6, k * 4);
        }
        this.pic(c, f, f.x * k, y);
      }
    });
    /* лодка: 2.5D-коробки и наш кубик с удочкой */
    const bx = W / 2 - k * 0.5, by = top + Math.sin(this.clock * 1.8) * 3, tipX = bx + k * 1.75, tipY = by - k * 1.75;
    if (by > -k * 3) {
      const boat = this.art.make('boat', [[-1.5, -0.25, -0.5, 3, 0.55, 1, '#b8693a', '#7a4526'], [-1.62, 0.3, -0.56, 3.24, 0.14, 1.12, '#e2a35f', '#8a5230'], [1.5, -0.05, -0.35, 0.34, 0.35, 0.7, '#b8693a']]);
      c.drawImage(boat.c, bx + boat.x, by + boat.y - k * 0.05, boat.w, boat.h);
      this.drawPet(bx - k * 0.35, by - k * 0.32, k * 1.05, 0.45, 0.2, this.mode === 'land' ? (this.sum ? 'star' : 'surprised') : this.mode === 'up' ? 'happy' : '');
      c.strokeStyle = '#6a3f22';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(bx + k * 0.35, by - k * 0.55);
      c.quadraticCurveTo(bx + k * 1.1, by - k * 1.5, tipX, tipY);
      c.stroke();
    }
    /* волна поверх борта */
    if (top > -20) {
      c.fillStyle = 'rgba(46, 160, 224, 0.75)';
      c.beginPath();
      c.moveTo(0, top + 14);
      for (let x = 0; x <= W; x += 12) {
        c.lineTo(x, top + Math.sin(x * 0.035 + this.clock * 2) * 4);
      }
      c.lineTo(W, top + 14);
      c.fill();
    }
    /* леска, крючок и улов на нём */
    const hx = this.hook.x * k, hy = Y(this.hook.y);
    c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(tipX, Math.max(-10, tipY));
    c.quadraticCurveTo((tipX + hx) / 2, Math.max(0, (tipY + hy) / 2 + 20), hx, hy - 12);
    c.stroke();
    this.caught.forEach((f, i) => {
      const a = (i % 2 ? 1 : -1) * (0.2 + (i % 5) * 0.2);
      this.pic(c, f, hx + Math.sin(a) * k * 0.5, hy + k * (0.45 + (i % 3) * 0.22), -Math.PI / 2 + a + Math.sin(this.clock * 9 + i) * 0.08);
    });
    c.lineWidth = 7;
    c.strokeStyle = '#1b2350';
    const hookPath = () => { c.beginPath(); c.moveTo(hx, hy - 13); c.lineTo(hx, hy + 5); c.arc(hx - 7, hy + 5, 7, 0, Math.PI * 0.95); c.lineTo(hx - 13, hy); c.stroke(); };
    hookPath();
    c.lineWidth = 3.5;
    c.strokeStyle = '#ffffff';
    hookPath();
    if (this.mode === 'down' || this.mode === 'up') {
      this.write(I18N.t('fish_m', { n: Math.max(0, Math.round(this.hook.y)) }), W - 14, 28, 24, '#ffffff', 'right');
      this.write(this.caught.length + '/' + this.room, 14, 28, 24, this.caught.length >= this.room ? '#ffc23d' : '#ffffff', 'left');
      if (this.say) {
        this.write(I18N.t(this.mode === 'down' ? 'fish_dodge' : 'fish_catch'), W / 2, H * 0.2, 28, '#ffd15c');
      }
    } else if (this.mode === 'home') {
      this.write(I18N.t('fish_go'), W / 2, Math.min(H - 40, top + k * 2.4), 24);
    } else if (this.mode === 'land') {
      this.write(this.sum ? I18N.t('fish_got', { n: this.sum }) : I18N.t('fish_none'), W / 2, Math.min(H - 40, top + k * 3.4), 30, '#ffd15c');
    }
  }
}

/* =========================================================
   Put Block — game.js — ЧАСТЬ 3/3
   ========================================================= */

/* ---------- 5.4: звук у каждого вида кнопок, подсказка по долгому нажатию, окно закрывается вниз, числа-счётчики ---------- */
class Feel {
  /* o.kinds: [что нажали, имя звука]; o.tips: [кнопка, её подсказка]; o.sheet(): { el, head, close } или пусто; o.buzz(мс) */
  constructor(root, o) {
    this.o = o; this.root = root; this.hold = null; this.pull = null; this.mute = 0; this.kind = ''; this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    root.addEventListener('click', (e) => {
      if (e.isTrusted && performance.now() < this.mute) { this.mute = 0; e.stopPropagation(); e.preventDefault(); return; }
      this.kind = ''; for (const [q, k] of o.kinds || []) if (e.target.closest && e.target.closest(q)) { this.kind = k; break; }
      setTimeout(() => { this.kind = ''; }, 0);
    }, true);
    root.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e), { passive: true }); addEventListener('pointerup', (e) => this.up(e)); addEventListener('pointercancel', (e) => this.up(e, true));
    root.addEventListener('contextmenu', (e) => { if (this.tipOf(e.target)) e.preventDefault(); });
  }
  /* звук нажатия с учётом того, что нажали */
  sound(name) { const k = this.kind; if (name !== 'tap' || !k) return name; this.kind = ''; return k; }
  tipOf(t) { for (const [q, f] of this.o.tips || []) { const b = t.closest && t.closest(q); if (b) return [b, f]; } return null; }
  down(e) {
    if (e.button) return; this.tipOff(); const T = this.tipOf(e.target);
    if (T) { const h = this.hold = { id: e.pointerId, x: e.clientX, y: e.clientY }; h.t = setTimeout(() => { const s = T[1](T[0]); if (!s || !T[0].isConnected) return; h.on = true; this.tipOn(T[0], s); if (this.o.buzz) this.o.buzz(12); }, 430); }
    const S = this.o.sheet && this.o.sheet(); if (S && e.target.closest(S.head) && !e.target.closest('.x,.back,a,input,[data-x],[data-action]')) this.pull = { id: e.pointerId, y: e.clientY, x: e.clientX, d: 0, v: 0, t: e.timeStamp, S, base: getComputedStyle(S.el).transform };
  }
  move(e) {
    const h = this.hold; if (h && h.id === e.pointerId && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10) { clearTimeout(h.t); if (!h.on) this.hold = null; }
    const p = this.pull; if (!p || p.id !== e.pointerId) return; const d = e.clientY - p.y, dt = Math.max(1, e.timeStamp - p.t);
    if (!p.on) { if (Math.abs(d) < 8) return; if (d < 0 || Math.abs(e.clientX - p.x) > d) { this.pull = null; return; } p.on = true; }
    p.v = (d - p.d) / dt; p.t = e.timeStamp; p.d = d; const q = d > 0 ? d : d / 5; p.S.el.style.transform = `translateY(${q}px) ${p.base === 'none' ? '' : p.base}`; p.S.el.style.transition = 'none';
  }
  up(e, off) {
    const h = this.hold; if (h && h.id === e.pointerId) { clearTimeout(h.t); this.hold = null; if (h.on) { this.mute = performance.now() + 350; clearTimeout(this.tt); this.tt = setTimeout(() => this.tipOff(), 1500); } }
    const p = this.pull; if (!p || p.id !== e.pointerId) return; this.pull = null; if (!p.on) return; const el = p.S.el, b = p.base === 'none' ? '' : p.base, H = innerHeight, go = !off && (p.d > Math.min(130, H * 0.28) || (p.d > 30 && p.v > 0.6));
    const from = el.style.transform, end = () => { el.style.transform = el.style.transition = ''; }; this.mute = performance.now() + 60;
    if (!el.animate || this.calm) { end(); if (go) p.S.close(); return; }
    end(); const a = el.animate([{ transform: from }, { transform: `translateY(${go ? H : 0}px) ${b}` }], { duration: go ? 170 : 240, easing: go ? 'ease-in' : 'cubic-bezier(.3,1.35,.5,1)' }); if (go) { a.onfinish = () => p.S.close(); if (this.o.buzz) this.o.buzz(8); }
  }
  tipOn(b, text) {
    const t = this.tip = document.createElement('div'); t.className = 'feel-tip'; t.setAttribute('role', 'status'); t.textContent = text; document.body.append(t);
    const r = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, up = r.top > h + 16; t.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`; t.style.top = `${up ? r.top - h - 10 : r.bottom + 10}px`;
  }
  tipOff() { clearTimeout(this.tt); if (this.tip) { this.tip.remove(); this.tip = null; } }
  /* число едет к новому значению; to всегда ставится в конце */
  static roll(el, from, to, show) {
    const f = show || String; if (el._roll) cancelAnimationFrame(el._roll); if (from === to || !isFinite(from) || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = f(to); return; }
    const t0 = performance.now(), T = 480; el.textContent = f(from); const go = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / T)), q = 1 - (1 - k) ** 3; el.textContent = f(k < 1 ? Math.round(from + (to - from) * q) : to); if (k < 1 && el.isConnected) el._roll = requestAnimationFrame(go); else el._roll = 0; }; el._roll = requestAnimationFrame(go);
  }
}

/* ---------------------------------------------------------
   UIController — только DOM: экраны, модальные окна, HUD,
   магазин, награды, тосты. Игровых правил здесь нет.
   --------------------------------------------------------- */
class UIController {
  /* 2.9.0: значки-картинки вместо эмодзи (эмодзи на разных телефонах
     выглядят по-разному). Нет файла — показывается эмодзи, как раньше */
  static iconNode(icon, cls) {
    const file = UIController.ICON_FILES[icon];
    if (!file) {
      return UIController.make('span', cls, icon);
    }
    const wrap = UIController.make('span', cls + ' has-img');
    const img = document.createElement('img');
    img.src = 'assets/img/' + file;
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.onerror = () => {
      wrap.classList.remove('has-img');
      wrap.textContent = icon;
    };
    wrap.appendChild(img);
    return wrap;
  }

  /* Текст с эмодзи → текст с картинками-значками в строке (2.9.0) */
  static setIconText(el, text) {
    el.textContent = '';
    const files = UIController.ICON_FILES;
    const keys = Object.keys(files).sort((a, b) => b.length - a.length);
    let rest = String(text);
    while (rest.length) {
      let best = -1;
      let key = '';
      for (let i = 0; i < keys.length; i++) {
        const at = rest.indexOf(keys[i]);
        if (at !== -1 && (best === -1 || at < best)) {
          best = at;
          key = keys[i];
        }
      }
      if (best === -1) {
        el.appendChild(document.createTextNode(rest));
        break;
      }
      if (best > 0) {
        el.appendChild(document.createTextNode(rest.slice(0, best)));
      }
      const img = document.createElement('img');
      img.className = 'emo';
      img.src = 'assets/img/' + files[key];
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      el.appendChild(img);
      rest = rest.slice(best + key.length).replace(/^\uFE0F/, '');
    }
  }

  /* Красная точка на кнопке «Ещё», если внутри ждёт подарок */
  watchDots() {
    const ids = ['level-dot'];
    const sync = () => {
      this.el('more-dot').hidden = ids.every((id) => this.el(id).hidden);
    };
    if (window.MutationObserver) {
      const watch = new MutationObserver(sync);
      ids.forEach((id) => watch.observe(this.el(id), { attributes: true, attributeFilter: ['hidden'] }));
    }
    sync();
  }

  constructor() {
    this.current = 'splash';
    this.modalStack = [];
    this.confirmHandler = null;
    this.lastScore = 0;
    this.toastLayer = this.el('toast-layer');
    this.watchDots();
  }

  el(id) {
    return document.getElementById(id);
  }

  static clear(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  static make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      node.textContent = text;
    }
    return node;
  }

  static coinIcon(extra) {
    const icon = UIController.make('span', 'coin-icon' + (extra ? ' ' + extra : ''));
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  /* ---------- Экраны и окна ---------- */
  /* Аппаратная «Назад»: пока мы внутри приложения, сверху истории
     всегда лежит запись 'app' — иначе следующее «Назад» закроет игру */
  static ensureHistory() {
    try {
      if (history.state && history.state.pb === 'root') {
        history.pushState({ pb: 'app' }, '');
      }
    } catch (e) {
      /* история недоступна */
    }
  }

  showScreen(id) {
    UIController.ensureHistory();
    /* Подсказки прошлого экрана не переезжают на новый */
    if (this.toastLayer && (id !== 'game' || this.current !== 'game')) {
      UIController.clear(this.toastLayer);
      this.toastQueue = [];
      this.toastBusy = false;
    }
    const screens = document.querySelectorAll('.screen');
    for (let i = 0; i < screens.length; i++) {
      if (screens[i].id !== 'splash') {
        screens[i].classList.toggle('active', screens[i].id === id);
      }
    }
    const before = this.current;
    this.current = id;
    /* 4.6: нижняя панель видна на главном экране и в трёх разделах */
    const tabs = document.querySelectorAll('.tab-item[data-tab-screen]');
    let onTab = false;
    for (let i = 0; i < tabs.length; i++) {
      const on = tabs[i].getAttribute('data-tab-screen') === id;
      onTab = onTab || on;
      tabs[i].classList.toggle('on', on);
      tabs[i].setAttribute('aria-current', on ? 'page' : 'false');
    }
    document.body.classList.toggle('has-tabbar', onTab);
    /* 2.9.0: вход в меню с любого экрана — анимация и показ режимов */
    if (id === 'menu' && before !== 'menu' && this.app && this.app.splashDone) {
      this.app.menuEnterFx(0);
    }
    /* В игре сообщения показываются внизу, чтобы не закрывать счёт */
    document.body.classList.toggle('in-game', id === 'game');
  }

  openModal(id) {
    UIController.ensureHistory();
    /* Итог открылся — висящие сообщения убираем, новые подождут */
    if (id === 'modal-result' && this.toastLayer) {
      UIController.clear(this.toastLayer);
      if (this.toastQueue && this.toastQueue.length) {
        this.heldToasts = (this.heldToasts || []).concat(this.toastQueue.map((t) => [t.icon, t.title, t.text, t.reward, t.ms, t.onShow]));
      }
      this.toastQueue = [];
      this.toastBusy = false;
      document.getElementById('game').classList.remove('toast-on');
    }
    const node = this.el(id);
    if (!node) {
      return;
    }
    node.hidden = false;
    const index = this.modalStack.indexOf(id);
    if (index !== -1) {
      this.modalStack.splice(index, 1);
    }
    this.modalStack.push(id);
    /* Окно, открытое последним, всегда сверху (например,
       «Настройки» поверх «Паузы»), независимо от порядка в HTML */
    node.style.zIndex = String(50 + this.modalStack.length);
  }

  closeModal(id) {
    if (this.heldToasts && this.heldToasts.length) {
      const held = this.heldToasts;
      this.heldToasts = [];
      /* после окна сундук может открыться через 0,5 с — ждём дольше;
         если новое окно уже открыто, сообщения снова подождут */
      setTimeout(() => held.forEach((t) => this.toast(t[0], t[1], t[2], t[3], t[4], t[5])), 900);
    }
    const node = this.el(id);
    if (node) {
      node.hidden = true;
    }
    const index = this.modalStack.indexOf(id);
    if (index !== -1) {
      this.modalStack.splice(index, 1);
    }
  }

  closeAllModals() {
    const list = this.modalStack.slice();
    for (let i = 0; i < list.length; i++) {
      this.closeModal(list[i]);
    }
  }

  topModal() {
    return this.modalStack.length ? this.modalStack[this.modalStack.length - 1] : '';
  }

  hasModal() {
    return this.modalStack.length > 0;
  }

  isOpen(id) {
    return this.modalStack.indexOf(id) !== -1;
  }

  setActiveTab(button) {
    const nav = button.closest('[data-tabs]');
    if (!nav) {
      return;
    }
    const tabs = nav.querySelectorAll('[data-tab]');
    for (let i = 0; i < tabs.length; i++) {
      const active = tabs[i] === button;
      tabs[i].classList.toggle('active', active);
      const panel = this.el(tabs[i].getAttribute('data-tab'));
      if (panel) {
        panel.classList.toggle('active', active);
      }
    }
  }

  activeTab(group) {
    const nav = document.querySelector('[data-tabs="' + group + '"]');
    const active = nav ? nav.querySelector('.tab.active') : null;
    return active ? active.getAttribute('data-tab') : '';
  }

  confirm(text, onYes) {
    this.el('confirm-text').textContent = text;
    this.confirmHandler = onYes;
    this.openModal('modal-confirm');
  }

  resolveConfirm(yes) {
    const handler = this.confirmHandler;
    this.confirmHandler = null;
    this.closeModal('modal-confirm');
    if (yes && handler) {
      handler();
    }
  }

  /* ---------- Общие элементы ---------- */
  setTitle(title, version) {
    document.title = title;
    const logo = this.el('game-title').querySelector('img');
    if (logo) {
      logo.alt = title;
    } else {
      this.el('game-title').textContent = title;
    }
    this.el('about-game-title').textContent = title;
    this.el('about-version').textContent = 'v' + version;
  }

  setCoins(value, bump) {
    /* Пока летят монетки из сундука, счётчик ждёт и меняется,
       когда они долетят (раньше цифра обгоняла анимацию) */
    const wait = (this.coinHoldUntil || 0) - performance.now();
    if (wait > 0) {
      clearTimeout(this.coinHoldTimer);
      this.coinHoldTimer = setTimeout(() => this.setCoins(value, bump), wait);
      return;
    }
    const nodes = document.querySelectorAll('[data-coins]');
    for (let i = 0; i < nodes.length; i++) {
      const was = parseInt(nodes[i].textContent, 10);
      if (bump && nodes[i].offsetWidth) { Feel.roll(nodes[i], was, value); } else { if (nodes[i]._roll) { cancelAnimationFrame(nodes[i]._roll); nodes[i]._roll = 0; } nodes[i].textContent = String(value); }
      const badge = nodes[i].parentElement;
      if (bump && badge) {
        badge.classList.remove('bump');
        void badge.offsetWidth;
        badge.classList.add('bump');
      }
    }
  }

  applyTheme(theme) {
    document.body.classList.toggle('theme-dark', theme !== 'light');
    document.body.classList.toggle('theme-light', theme === 'light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#f1eefb' : '#120e33');
    }
  }

  syncSettings(profile, vibrationSupported) {
    this.el('set-sound').checked = !!profile.getSetting('sound');
    this.el('set-music').checked = !!profile.getSetting('music');
    /* 2.9.0: переключатели «Голос похвалы» и «Экономия батареи» убраны
       по решению автора. Голос включён, экономия включается сама
       на слабых телефонах */
    /* 2.9.0: настройка «Значки на блоках» убрана по решению автора */
    const vib = this.el('set-vibration');
    vib.checked = vibrationSupported && !!profile.getSetting('vibration');
    vib.disabled = !vibrationSupported;
    this.el('row-vibration').title = vibrationSupported ? '' : I18N.t('vibration_unsupported');

    const theme = profile.data.settings.theme;
    const themeButtons = document.querySelectorAll('[data-theme-choice]');
    for (let i = 0; i < themeButtons.length; i++) {
      themeButtons[i].classList.toggle('active', themeButtons[i].getAttribute('data-theme-choice') === theme);
    }
    const langButtons = document.querySelectorAll('[data-lang-choice]');
    for (let i = 0; i < langButtons.length; i++) {
      langButtons[i].classList.toggle('active', langButtons[i].getAttribute('data-lang-choice') === I18N.lang);
    }
  }

  /* Старая кнопка «Продолжить» в меню-хабе не показывается:
     «Продолжить» уже есть на главной кнопке и значке карточки
     (иначе на экране было три «Продолжить»). Ярлык ?start=continue
     работает по-прежнему через App.continueLatest() */
  setContinueVisible(visible) {
    this.el('btn-continue').hidden = true;
    this.continueAvailable = !!visible;
  }

  setDots(daily, quests, achievements) {
    this.el('daily-dot').hidden = !daily;
    this.el('quests-dot').hidden = !quests;
    this.el('achievements-dot').hidden = !achievements;
    this.el('rewards-dot').hidden = !(daily || quests || achievements);
  }

  setDailyDone(done) {
    this.el('daily-done-mark').hidden = !done;
  }

  /* ---------- Игровой HUD ---------- */
  /* Монеты летят от кнопки «Забрать» к счётчику монет на экране.
     До 6 маленьких монет, только transform/opacity, потом удаляются */
  /* Конфетти: 26 лёгких элементов, только transform/opacity, само
     удаляется через 1,3 с. Для побед, покупок и наград (не в игре) */
  static reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  confetti(rect) {
    if (UIController.reducedMotion()) {
      return;
    }
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    const x0 = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y0 = rect ? rect.top + rect.height / 2 : window.innerHeight / 3;
    const colors = ['#ffd740', '#ff7b1c', '#e53935', '#66d17a', '#26c6da', '#7e57c2', '#f06292'];
    for (let i = 0; i < 26; i++) {
      const bit = document.createElement('i');
      const ang = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.5;
      const dist = 70 + Math.random() * 110;
      bit.style.left = x0 + 'px';
      bit.style.top = y0 + 'px';
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      bit.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 40) + 'px');
      bit.style.setProperty('--rot', Math.round(Math.random() * 720 - 360) + 'deg');
      bit.style.animationDelay = Math.round(Math.random() * 80) + 'ms';
      if (i % 3 === 0) {
        bit.className = 'round';
      }
      layer.appendChild(bit);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 1400);
  }

  /* Короткая «вспышка» на элементе: класс снимается после анимации */
  flash(node, cls) {
    if (!node || UIController.reducedMotion()) {
      return;
    }
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    setTimeout(() => node.classList.remove(cls), 900);
  }

  flyCoins(rect) {
    const dest = document.querySelector('.screen.active .coins-badge .coin-icon');
    if (!rect || !dest || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      return;
    }
    const to = dest.getBoundingClientRect();
    const x0 = rect.left + rect.width / 2;
    const y0 = rect.top + rect.height / 2;
    const coins = [];
    for (let i = 0; i < 6; i++) {
      const coin = UIController.make('span', 'coin-icon fly-coin');
      coin.style.left = Math.round(x0 - 12 + (Math.random() - 0.5) * 30) + 'px';
      coin.style.top = Math.round(y0 - 12 + (Math.random() - 0.5) * 20) + 'px';
      coin.style.transitionDelay = (i * 0.06) + 's';
      document.body.appendChild(coin);
      coins.push(coin);
    }
    void document.body.offsetWidth;
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      const dx = to.left + to.width / 2 - (parseFloat(c.style.left) + 12);
      const dy = to.top + to.height / 2 - (parseFloat(c.style.top) + 12);
      c.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px) scale(0.7)';
      c.style.opacity = '0.2';
    }
    const badge = dest.closest('.coins-badge');
    setTimeout(() => {
      badge.classList.remove('coin-bump');
      void badge.offsetWidth;
      badge.classList.add('coin-bump');
    }, 650);
    setTimeout(() => {
      for (let i = 0; i < coins.length; i++) {
        if (coins[i].parentNode) {
          coins[i].parentNode.removeChild(coins[i]);
        }
      }
    }, 1100);
  }

  /* Счёт «бежит» к новому значению (~0,45 с); меньше — сразу (отмена, новая партия) */
  tweenScore(node, target) {
    const from = typeof this.scoreShown === 'number' ? this.scoreShown : 0;
    if (target <= from || !this.scoreTweenAllowed) {
      this.scoreShown = target;
      cancelAnimationFrame(this.scoreFrame);
      node.textContent = String(target);
      return;
    }
    const start = performance.now();
    cancelAnimationFrame(this.scoreFrame);
    const step = (now) => {
      const k = Math.min(1, (now - start) / 450);
      const value = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      this.scoreShown = value;
      node.textContent = String(value);
      if (k < 1) {
        this.scoreFrame = requestAnimationFrame(step);
      }
    };
    this.scoreFrame = requestAnimationFrame(step);
  }

  updateHud(session, profile) {
    const scoreNode = this.el('hud-score');
    this.tweenScore(scoreNode, session.score);
    if (session.score > this.lastScore) {
      scoreNode.classList.remove('bump');
      void scoreNode.offsetWidth;
      scoreNode.classList.add('bump');
    }
    this.lastScore = session.score;

    const bestNode = this.el('hud-best');
    const record = session.mode === 'adventure' || session.mode === 'custom' ? 0 : profile.getRecord(session.mode);
    bestNode.textContent = session.mode === 'adventure' || session.mode === 'custom' ? '—' : UIController.num(Math.max(record, session.score));
    /* у этапов рекорда нет — корону не показываем */
    bestNode.parentNode.style.visibility = session.mode === 'adventure' || session.mode === 'custom' ? 'hidden' : '';
    this.updateGhost(session, record);

    const stageNode = this.el('hud-stage');
    stageNode.classList.remove('tide-soon');
    if (session.mode === 'adventure') {
      stageNode.textContent = I18N.t('stage', { n: session.stage }) + (session.easy ? ' · ' + I18N.t('easy_chip') : '');
      stageNode.hidden = false;
    } else if (session.mode === 'daily') {
      stageNode.textContent = I18N.t('mode_daily');
      stageNode.hidden = false;
    } else if (session.mode === 'custom') {
      const duel = session.custom && session.custom.friend ? this.app.friend : null;
      stageNode.textContent = !duel ? I18N.t('editor_level') : duel.rival === null ? I18N.t('friend_hud') : I18N.t('friend_hud_rival', { n: UIController.num(duel.rival) });
      stageNode.hidden = false;
    } else if (session.mode === 'grow') {
      const left = session.growLeft();
      stageNode.textContent = left > 0 ? I18N.t('grow_in', { n: UIController.num(left) }) : I18N.t('grow_full');
      stageNode.hidden = false;
    } else if (session.mode === 'tide') {
      stageNode.textContent = I18N.t('tide_in', { n: session.tideLeft });
      stageNode.classList.toggle('tide-soon', session.tideLeft <= 1);
      stageNode.hidden = false;
    } else {
      stageNode.hidden = true;
    }
    const ruleNode = this.el('hud-rule');
    /* Правило этапа (туман, гравитация) показываем той же плашкой */
    const rule = session.dailyRule || (session.gravity ? 'gravity' : (session.fog ? 'fog' : ''));
    ruleNode.hidden = !rule;
    if (rule) {
      /* В игре — только значок (на узком экране плашка сдвигала поле),
         полный текст — на карточке цели и по подсказке */
      ruleNode.textContent = I18N.t('rule_short_' + rule);
      ruleNode.title = I18N.t('rule_' + rule);
    }

    this.el('hud-timer').hidden = session.mode !== 'blitz';
    this.setTimer(session);
    this.renderGoal(session);
    this.updateBoosters(session, profile);

    this.el('daily-claimed-banner').hidden = !(session.mode === 'daily' && profile.isDailyChallengeClaimed());
    this.el('board-wrap').classList.toggle('aiming', session.bombArmed);
  }

  /* Призрак рекорда: полоска заполняется по мере приближения к рекорду.
     Только когда рекорд уже есть (в первой партии сравнивать не с чем) */
  updateGhost(session, record) {
    const bar = this.el('ghost-bar');
    if (!record || session.mode === 'adventure') {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const ratio = Math.min(1, session.score / record);
    this.el('ghost-fill').style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
    bar.classList.toggle('beaten', session.score > record);
  }

  setTimer(session) {
    if (session.mode !== 'blitz') {
      return;
    }
    const node = this.el('hud-timer');
    node.textContent = DateUtil.formatMS(session.timeLeft);
    node.classList.toggle('low', session.timeLeft <= CONFIG.BLITZ_WARNING_SECONDS);
  }

  bumpTimer() {
    const node = this.el('hud-timer');
    node.classList.remove('plus');
    void node.offsetWidth;
    node.classList.add('plus');
  }

  renderGoal(session) {
    const wrap = this.el('hud-goal');
    const items = this.el('goal-items');
    UIController.clear(items);
    const goal = session.goal;
    if (!goal) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    if (goal.type === 'score') {
      const item = UIController.make('span', 'goal-item', I18N.t('goal_score', { cur: Math.min(session.score, goal.target), target: goal.target }));
      item.classList.toggle('done', session.score >= goal.target);
      items.appendChild(item);
      return;
    }
    if (goal.type === 'ice' || goal.type === 'paint') {
      const have = goal.type === 'ice' ? goal.progress : goal.painted.length;
      const need = goal.type === 'ice' ? goal.target : goal.cells.length;
      const item = UIController.make('span', 'goal-item');
      item.appendChild(UIController.make('span', 'goal-gem ' + (goal.type === 'ice' ? 'ice' : 'paint')));
      item.appendChild(document.createTextNode(have + ' / ' + need));
      item.classList.toggle('done', have >= need);
      items.appendChild(item);
      return;
    }
    const gems = Object.keys(goal.targets);
    for (let i = 0; i < gems.length; i++) {
      const gem = gems[i];
      const have = goal.progress[gem] || 0;
      const item = UIController.make('span', 'goal-item');
      item.appendChild(UIController.make('span', 'goal-gem ' + gem));
      item.appendChild(document.createTextNode(have + ' / ' + goal.targets[gem]));
      item.classList.toggle('done', have >= goal.targets[gem]);
      items.appendChild(item);
    }
  }

  updateBoosters(session, profile) {
    for (let i = 0; i < CONFIG.BOOSTER_ORDER.length; i++) {
      const type = CONFIG.BOOSTER_ORDER[i];
      const button = document.querySelector('[data-booster="' + type + '"]');
      if (!button) {
        continue;
      }
      if (type === 'time') {
        button.hidden = session.mode !== 'blitz';
      }
      const count = profile.getBoosterCount(type);
      const countNode = button.querySelector('[data-booster-count]');
      const priceNode = button.querySelector('[data-booster-price]');
      countNode.textContent = String(count);
      priceNode.lastChild.textContent = String(CONFIG.BOOSTERS[type].price);
      button.classList.toggle('no-stock', count === 0);
      const usable = session.boosterUsable(type);
      const armed = (type === 'bomb' && session.bombArmed) || (type === 'rotate' && session.rotateArmed);
      button.classList.toggle('disabled', !usable && !armed);
      button.classList.toggle('armed', armed);
    }
    /* Тесно на поле — кнопка мягко светится; прицел включён — предлагает отменить */
    const aim = session.bombArmed || session.rotateArmed;
    const box = this.el('helpers');
    box.classList.toggle('aim', aim);
    box.classList.toggle('need', !aim && session.board && session.board.fillRatio() > 0.5);
    this.el('helpers-text').textContent = I18N.t(aim ? 'helpers_cancel' : 'helpers');
    box.classList.toggle('none', session.noBoosters());
  }

  shakeBoard() {
    const node = this.el('board-wrap');
    node.classList.remove('shake', 'thump');
    void node.offsetWidth;
    node.classList.add('shake');
  }

  /* Успех (много линий, «Чистое поле», взрыв) — упругий удар */
  thumpBoard() {
    const node = this.el('board-wrap');
    node.classList.remove('shake', 'thump');
    void node.offsetWidth;
    node.classList.add('thump');
  }

  /* ---------- Экран результата (на весь экран) ----------
     Три вида: is-record — новый рекорд (кубик со звёздами, корона,
     лучи, счёт набегает от прошлого рекорда, плашка +N%);
     is-win — этап или вызов пройден (радостный кубик, лучи);
     is-lose — поражение (грустный кубик, спокойный фон). */
  showResult(result, adsAvailable) {
    let title = I18N.t('game_over');
    let subtitle = '';
    if (result.mode === 'blitz') {
      title = result.reason === 'time' ? I18N.t('time_up') : I18N.t('game_over');
      subtitle = result.reason === 'time' ? '' : I18N.t('no_moves');
    } else if (result.mode === 'classic') {
      subtitle = I18N.t('no_moves');
    } else if (result.mode === 'custom') {
      title = I18N.t(result.win ? 'editor_passed' : 'editor_failed');
      subtitle = I18N.t(result.win ? 'editor_passed_text' : 'no_moves');
    } else if (result.mode === 'tide') {
      subtitle = I18N.t(result.reason === 'tide' ? 'tide_over' : 'no_moves');
    } else if (result.mode === 'adventure') {
      title = I18N.t(result.win ? 'stage_complete' : 'stage_failed', { n: result.stage });
      subtitle = result.win ? '' : I18N.t(result.easyOffer ? 'easy_hint' : 'no_moves');
    } else if (result.mode === 'daily') {
      title = I18N.t(result.win ? 'daily_complete' : 'daily_failed');
      if (result.dailyReward) {
        subtitle = I18N.t('daily_reward_received', { n: result.dailyRewardAmount || CONFIG.DAILY_CHALLENGE_REWARD });
        const bonus = result.dailyBonus;
        if (bonus && bonus.streak) {
          subtitle += ' · ' + I18N.t('calendar_bonus_streak', { n: bonus.streak, c: DAILY_STREAK_BONUS });
        }
        if (bonus && bonus.month) {
          subtitle += ' · ' + I18N.t('calendar_bonus_month', { c: DAILY_MONTH_BONUS });
        }
      } else if (result.win && result.dailyAlreadyClaimed) {
        subtitle = I18N.t('daily_already_claimed');
      } else if (!result.win) {
        subtitle = I18N.t('no_moves');
      }
    } else if (result.reason === 'no_moves') {
      subtitle = I18N.t('no_moves');
    }

    let kind = 'is-lose';
    if (result.newRecord) {
      kind = 'is-record';
      /* Пройденный вызов дня называем «пройден», рекорд — плашкой */
      const firstRecord = !result.prevBest;
      title = result.mode === 'daily' && result.win ? I18N.t('daily_complete') : I18N.t(firstRecord ? 'first_record' : 'new_record');
      /* Причина конца партии видна и на экране рекорда (тест №12) */
      if (result.reason === 'tide') {
        subtitle = I18N.t('tide_over');
      } else if (result.reason === 'time') {
        subtitle = I18N.t('time_up');
      } else if (result.reason === 'no_moves') {
        subtitle = I18N.t('no_moves');
      } else if (!subtitle) {
        subtitle = I18N.t('mode_' + result.mode);
      }
    } else if (result.win) {
      kind = 'is-win';
    }
    /* Финал «Приключений» — как рекорд: корона, лучи, кубик со звёздами */
    if (result.finale) {
      kind = 'is-record';
      title = I18N.t('finale_title');
      subtitle = I18N.t('finale_text', { n: CONFIG.FINALE_REWARD });
    }

    /* 4.5: проигрыш зовёт сыграть ещё — пишем, сколько не хватило */
    const gap = (result.best || 0) - result.score;
    const close = kind === 'is-lose' && ['classic', 'blitz', 'tide', 'grow'].indexOf(result.mode) !== -1 && gap > 0 && result.score > 0;
    const almost = close && result.score >= result.best * 0.75;
    if (almost) {
      title = I18N.t('almost_record');
    }
    const gapNode = this.el('result-gap');
    gapNode.hidden = !close;
    gapNode.textContent = close ? I18N.t('to_record', { n: UIController.num(gap) }) : '';

    const screen = this.el('modal-result');
    screen.classList.remove('is-record', 'is-win', 'is-lose');
    screen.classList.add(kind);
    const wear = this.app ? Object.assign({}, this.app.profile.section('mascot').on) : {};
    if (kind === 'is-record') {
      /* сверху падает корона рекорда — шапку на это время снимаем */
      wear.head = '';
    }
    this.el('result-cube').src = Mascot.picture(kind === 'is-record' ? 'star' : (kind === 'is-win' ? 'happy' : (almost ? 'surprised' : 'sad')), wear);
    this.el('result-crown').hidden = kind !== 'is-record';

    this.el('result-title').textContent = title;
    const sub = this.el('result-subtitle');
    UIController.setIconText(sub, subtitle);
    sub.hidden = !subtitle;
    this.el('result-record').hidden = !result.newRecord;

    const prev = Math.max(0, result.prevBest || 0);
    const percent = this.el('result-percent');
    if (kind === 'is-record' && prev > 0) {
      percent.textContent = '+' + Math.round((result.score - prev) / prev * 100) + '%';
      percent.hidden = false;
    } else {
      percent.hidden = true;
    }

    const bestLabel = this.el('result-best-label');
    const bestValue = this.el('result-best');
    /* В приключениях рекорда нет — карточку прячем, остаются монеты */
    bestLabel.parentNode.hidden = result.mode === 'adventure' || result.mode === 'custom';
    if (result.mode === 'adventure') {
      bestLabel.textContent = I18N.t('best');
      bestValue.textContent = '—';
    } else if (kind === 'is-record') {
      bestLabel.textContent = I18N.t('prev_record');
      bestValue.textContent = prev > 0 ? UIController.num(prev) : '—';
    } else {
      bestLabel.textContent = I18N.t('best');
      bestValue.textContent = UIController.num(result.best);
    }
    this.el('result-coins').textContent = String(result.coins);
    /* Совет на пустом месте экрана итога — заодно объясняет слова игры */
    const tips = I18N.t('result_tips').split('|');
    /* 4.5: совет только про то, во что сейчас играли.
       0 линии, 1 «Прилив», 2 «Блиц», 3 звезда, 4 взрыв, 5 помощники, 6 комбо */
    const own = { tide: [0, 1, 4, 6], blitz: [0, 2, 5, 6], adventure: [0, 4, 5, 6], daily: [0, 4, 6], custom: [0, 4, 6] }[result.mode] || [0, 3, 4, 5, 6];
    this.el('result-tip').textContent = this.forcedTip || tips[own[Math.floor(Math.random() * own.length)]];
    this.forcedTip = '';
    const starsNode = this.el('result-stars');
    starsNode.hidden = !(result.stars > 0);
    starsNode.textContent = I18N.t('result_stars', { n: result.stars || 0 });

    const canNext = result.mode === 'adventure' && result.win && result.stage < CONFIG.STAGE_COUNT;
    this.el('btn-next-stage').hidden = !canNext;
    this.el('btn-easy-stage').hidden = !result.easyOffer;
    const retry = this.el('btn-retry');
    retry.textContent = I18N.t(result.mode === 'adventure' && !result.win ? 'retry' : 'play_again');
    retry.classList.toggle('primary', !canNext && !result.easyOffer);

    const adButton = document.querySelector('[data-action="ad-double-coins"]');
    adButton.hidden = !(adsAvailable && result.coins > 0);
    /* «Поделиться» — когда есть чем: очки или пройденный этап */
    let shareButton = document.getElementById('btn-share-result');
    if (!shareButton) {
      shareButton = UIController.make('button', 'menu-btn ghost share-btn');
      shareButton.type = 'button';
      shareButton.id = 'btn-share-result';
      shareButton.setAttribute('data-action', 'share-result');
      /* В одну строку с «В меню»: экран итога не становится выше
         (на низких экранах кнопки не уезжают вниз) */
      const menuButton = document.querySelector('#modal-result [data-action="to-menu"]');
      const row = UIController.make('div', 'buttons-row result-share-row');
      menuButton.parentNode.insertBefore(row, menuButton);
      row.appendChild(menuButton);
      row.appendChild(shareButton);
    }
    UIController.setIconText(shareButton, '📤 ' + I18N.t('share_short'));
    shareButton.disabled = false;
    shareButton.hidden = result.mode === 'custom' ? true : result.mode === 'adventure' ? !result.win : !(result.score > 0);
    /* Вызов дня: «📅 Серия: N» рядом — открывает календарь поверх итога */
    let seriesButton = document.getElementById('btn-result-series');
    if (!seriesButton) {
      seriesButton = UIController.make('button', 'menu-btn ghost share-btn');
      seriesButton.type = 'button';
      seriesButton.id = 'btn-result-series';
      seriesButton.setAttribute('data-action', 'open-calendar');
      shareButton.parentNode.appendChild(seriesButton);
    }
    UIController.setIconText(seriesButton, I18N.t('calendar_series_btn', { n: this.app ? this.app.profile.getDailyStreak() : 0 }));
    seriesButton.hidden = result.mode !== 'daily';
    if (this.app) {
      this.app.extras.result(result);
    }
    this.openModal('modal-result');

    /* Рекорд набегает от прошлого рекорда, остальное — от нуля;
       старт совпадает с появлением счёта в CSS */
    const from = kind === 'is-record' ? prev : 0;
    this.countUp(this.el('result-score'), from, result.score, kind === 'is-lose' ? 1100 : 1200, kind === 'is-record' ? 1200 : 900);
  }

  /* Анимация числа: меняется только текст, раз в кадр, ~1 секунду;
     останавливается, если экран закрыли */
  countUp(node, from, to, delay, duration) {
    if (this.countFrame) {
      cancelAnimationFrame(this.countFrame);
      this.countFrame = 0;
    }
    const target = Math.max(0, Math.floor(to));
    const start = Math.min(Math.max(0, Math.floor(from)), target);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || target === start) {
      node.textContent = UIController.num(target);
      return;
    }
    node.textContent = UIController.num(start);
    const begin = performance.now() + delay;
    let last = -1;
    const step = (now) => {
      if (!this.isOpen('modal-result')) {
        node.textContent = UIController.num(target);
        this.countFrame = 0;
        return;
      }
      const k = Math.min(1, Math.max(0, (now - begin) / duration));
      const eased = 1 - Math.pow(1 - k, 3);
      const value = Math.round(start + (target - start) * eased);
      if (value !== last) {
        last = value;
        node.textContent = UIController.num(value);
      }
      if (k < 1) {
        this.countFrame = requestAnimationFrame(step);
      } else {
        this.countFrame = 0;
      }
    };
    this.countFrame = requestAnimationFrame(step);
  }

  /* ---------- Выбор этапа ---------- */
  renderStageGrid(maxPassed) {
    const grid = this.el('stage-grid');
    UIController.clear(grid);
    let current = null;
    /* 5.0: шесть миров по 30 этапов — свой цвет и название */
    for (let n = 1; n <= CONFIG.STAGE_COUNT; n++) {
      const w = Math.floor((n - 1) / 30) + 1;
      if ((n - 1) % 30 === 0) {
        const done = Math.max(0, Math.min(30, maxPassed - (w - 1) * 30));
        const shut = maxPassed < (w - 1) * 30;
        const head = UIController.make('div', 'world-head w' + w + (shut ? ' shut' : ''));
        const names = UIController.make('div', 'world-names');
        names.appendChild(UIController.make('small', '', I18N.t('world', { n: w })));
        names.appendChild(UIController.make('b', '', I18N.t('world_' + w)));
        head.appendChild(names);
        head.appendChild(UIController.make('span', 'world-count', shut ? I18N.t('world_shut', { n: (w - 1) * 30 }) : done + ' / 30'));
        grid.appendChild(head);
      }
      const button = UIController.make('button', 'stage-btn w' + w, String(n));
      button.type = 'button';
      button.setAttribute('data-stage', String(n));
      button.setAttribute('aria-label', I18N.t('stage', { n: n }));
      if (n <= maxPassed) {
        button.classList.add('passed');
      } else if (n === maxPassed + 1) {
        button.classList.add('current');
        current = button;
      } else {
        button.classList.add('locked');
        button.disabled = true;
      }
      grid.appendChild(button);
    }
    if (current) {
      const scroll = this.el('stage-scroll');
      scroll.scrollTop = Math.max(0, current.offsetTop - scroll.clientHeight / 2);
    }
  }

  /* ---------- Магазин ---------- */
  renderShopBoosters(profile) {
    const list = this.el('shop-booster-list');
    UIController.clear(list);
    for (let i = 0; i < CONFIG.BOOSTER_ORDER.length; i++) {
      const type = CONFIG.BOOSTER_ORDER[i];
      const def = CONFIG.BOOSTERS[type];
      const item = UIController.make('div', 'list-item');
      const icon = UIController.make('div', 'item-icon');
      const img = document.createElement('img');
      img.className = 'item-icon-img';
      img.src = 'assets/img/booster-' + type + '.webp';
      img.alt = '';
      icon.appendChild(img);
      item.appendChild(icon);
      const body = UIController.make('div', 'item-body');
      body.appendChild(UIController.make('div', 'item-title', I18N.t('booster_' + type)));
      body.appendChild(UIController.make('div', 'item-desc', I18N.t('booster_' + type + '_desc')));
      body.appendChild(UIController.make('div', 'item-meta', I18N.t('in_stock', { n: profile.getBoosterCount(type) })));
      item.appendChild(body);
      const button = UIController.make('button', 'small-btn');
      button.type = 'button';
      button.setAttribute('data-buy-booster', type);
      button.appendChild(UIController.coinIcon('mini'));
      button.appendChild(document.createTextNode(String(def.price)));
      button.disabled = !profile.canAfford(def.price);
      item.appendChild(button);
      list.appendChild(item);
    }
  }

  renderShopSkins(profile, theme) {
    const grid = this.el('shop-skin-grid');
    UIController.clear(grid);
    /* 5.7: первая карточка — своё фото на блоках, бесплатно */
    const own = this.app && this.app.photo;
    if (own) {
      const card = UIController.make('div', 'skin-card photo-card' + (own.pic ? ' on' : ''));
      const pic = UIController.make('canvas', 'skin-preview');
      BlockPhoto.sample(pic, own.pic || BlockPhoto.demo(), own.look, profile.getSelectedSkin(), theme);
      card.appendChild(pic);
      card.appendChild(UIController.make('div', 'skin-name', I18N.t('photo_card')));
      const open = UIController.make('button', 'small-btn' + (own.pic ? ' secondary' : ''), I18N.t(own.pic ? 'season_pick' : 'photo_pick'));
      open.type = 'button';
      open.setAttribute('data-photo', 'open');
      card.appendChild(open);
      grid.appendChild(card);
    }
    for (let i = 0; i < CONFIG.SKINS.length; i++) {
      const skin = CONFIG.SKINS[i];
      const owned = profile.isSkinOwned(skin.id);
      const selected = profile.getSelectedSkin() === skin.id;
      const card = UIController.make('div', 'skin-card');
      card.setAttribute('data-skin', skin.id);
      card.classList.toggle('selected', selected);
      const preview = UIController.make('canvas', 'skin-preview');
      SpriteCache.drawPreview(preview, skin.id, theme);
      card.appendChild(preview);
      card.appendChild(UIController.make('div', 'skin-name', I18N.t('skin_' + skin.id)));
      /* «Посмотреть» — бесплатная примерка стиля на целом поле */
      const peek = UIController.make('button', 'skin-peek-btn', I18N.t(SkinTry.can(profile, skin.id) ? 'skin_try' : 'skin_peek'));
      peek.type = 'button';
      peek.setAttribute('data-preview-skin', skin.id);
      card.appendChild(peek);
      const button = UIController.make('button', 'small-btn');
      button.type = 'button';
      button.setAttribute('data-skin', skin.id);
      if (selected) {
        button.textContent = I18N.t('selected');
        button.classList.add('done');
      } else if (owned) {
        button.textContent = I18N.t('select');
        button.classList.add('secondary');
      } else {
        button.appendChild(UIController.coinIcon('mini'));
        button.appendChild(document.createTextNode(String(skin.price)));
        button.disabled = !profile.canAfford(skin.price);
      }
      card.appendChild(button);
      grid.appendChild(card);
    }
  }

  /* Примерка стиля: поле 8×8 с фигурами, кристаллом и камнем */
  showSkinPreview(id, theme) {
    this.closeSkinPreview();
    const box = UIController.make('div', 'skin-peek');
    box.id = 'skin-peek';
    box.setAttribute('data-action', 'close-skin-preview');
    const card = UIController.make('div', 'skin-peek-card');
    card.appendChild(UIController.make('h3', 'skin-peek-title', I18N.t('skin_' + id)));
    const canvas = document.createElement('canvas');
    canvas.className = 'skin-peek-board';
    const S = 320;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = S * dpr;
    canvas.height = S * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const cell = S / 8;
    /* x — бочка, t — звезда: перед покупкой видно и особые блоки */
    const pat = ['00000000', '0000000t', '00110077', '01122370', '00422350', '66455350', '64445333', 'g0x44s77'];
    const own = CONFIG.SKIN_BOARDS[id];
    ctx.fillStyle = own ? own.bg : theme === 'light' ? '#c4b8ee' : 'rgba(20, 16, 60, 0.9)';
    SpriteCache.roundRect(ctx, 0, 0, S, S, 14);
    ctx.fill();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const ch = pat[r][c];
        ctx.fillStyle = own ? own.cell : theme === 'light' ? '#e6e0f6' : 'rgba(44, 38, 112, 0.62)';
        SpriteCache.roundRect(ctx, c * cell + 2, r * cell + 2, cell - 4, cell - 4, 6);
        ctx.fill();
        if (ch === '0') {
          continue;
        }
        let data = { k: 'b', c: Number(ch) - 1 };
        if (ch === 'g') {
          data = { k: 'g', g: 'ruby' };
        } else if (ch === 'x') {
          data = { k: 'b', c: 0, x: 1 };
        } else if (ch === 't') {
          data = { k: 'b', c: 3, st: 1 };
        } else if (ch === 's') {
          data = { k: 's' };
        }
        ctx.drawImage(SpriteCache.renderCell(data, id, 64, theme), c * cell, r * cell, cell, cell);
      }
    }
    const app = this.app;
    /* 4.7: некупленный стиль можно попробовать — три фигуры на поле */
    const hint = UIController.make('p', 'skin-try-hint');
    if (app && SkinTry.can(app.profile, id)) {
      hint.textContent = I18N.t('skin_try_hint');
      const game = new SkinTry(app, id, theme, () => {
        hint.textContent = I18N.t('skin_try_end', { n: SkinTry.left(app.profile) });
        hint.classList.add('end');
        card.classList.add('try-end');
        /* в конце — полное поле в этом стиле, а не пустое */
        game.canvas.replaceWith(canvas);
        app.audio.play('win');
        app.refreshOpenLists();
      });
      card.appendChild(hint);
      card.appendChild(game.canvas);
    } else {
      if (app && !app.profile.isSkinOwned(id)) {
        hint.textContent = I18N.t(SkinTry.left(app.profile) > 0 ? 'skin_try_used' : 'skin_try_none');
        card.appendChild(hint);
      }
      card.appendChild(canvas);
    }
    /* Купить или выбрать прямо из примерки */
    if (app && app.profile.getSelectedSkin() !== id) {
      const skin = CONFIG.SKINS.filter((x) => x.id === id)[0];
      const owned = app.profile.isSkinOwned(id);
      const buy = UIController.make('button', 'menu-btn primary skin-peek-buy');
      buy.type = 'button';
      buy.setAttribute('data-skin', id);
      if (owned) {
        buy.textContent = I18N.t('select');
      } else {
        if (!app.profile.canAfford(skin.price)) {
          buy.classList.add('disabled');
          buy.classList.remove('primary');
        }
        buy.appendChild(document.createTextNode(I18N.t('buy') + ' '));
        buy.appendChild(UIController.coinIcon('mini'));
        buy.appendChild(document.createTextNode(' ' + skin.price));
        const need = skin.price - app.profile.getCoins();
        if (need > 0) {
          card.appendChild(UIController.make('p', 'skin-try-need', I18N.t('skin_try_need', { n: UIController.num(need) })));
        }
      }
      card.appendChild(buy);
    }
    const close = UIController.make('button', 'menu-btn', I18N.t('close'));
    close.type = 'button';
    close.setAttribute('data-action', 'close-skin-preview');
    card.appendChild(close);
    box.appendChild(card);
    document.body.appendChild(box);
  }

  closeSkinPreview() {
    const old = document.getElementById('skin-peek');
    if (old) {
      old.remove();
    }
  }

  /* ---------- Награды ---------- */
  renderDaily(dailyReward) {
    const info = dailyReward.getInfo();
    const can = info.claimable;
    const button = this.el('btn-daily-claim');
    button.disabled = !can;
    button.textContent = I18N.t(can ? 'claim' : 'claimed');
    this.el('daily-amount').textContent = '+' + info.amount;
    this.el('streak-lost').hidden = !info.streakLost;
    this.el('daily-timer-wrap').hidden = can;
    this.el('daily-timer').textContent = DateUtil.formatHMS(dailyReward.msUntilNext());
    this.renderStreak(info);
  }

  /* 7 дней серии: полученные — отмечены, сегодняшний — выделен */
  renderStreak(info) {
    const row = this.el('streak-row');
    const key = info.day + '|' + info.claimedToday + '|' + I18N.lang;
    if (row.getAttribute('data-key') === key) {
      return;
    }
    row.setAttribute('data-key', key);
    UIController.clear(row);
    for (let i = 0; i < info.rewards.length; i++) {
      const day = i + 1;
      const item = UIController.make('div', 'streak-day');
      if (day < info.day || (day === info.day && info.claimedToday)) {
        item.classList.add('done');
      }
      if (day === info.day) {
        item.classList.add('today');
      }
      if (day === info.rewards.length) {
        item.classList.add('last');
      }
      item.setAttribute('aria-label', I18N.t('streak_day', { n: day }) + ': +' + info.rewards[i]);
      item.appendChild(UIController.make('span', 'streak-num', I18N.t('streak_day_short', { n: day })));
      item.appendChild(UIController.make('span', 'streak-amount', (item.classList.contains('done') && day !== info.day ? '✓' : '+' + info.rewards[i])));
      row.appendChild(item);
    }
  }

  renderQuestTimer(quests) {
    this.el('quests-timer').textContent = DateUtil.formatHMS(quests.msUntilRefresh());
  }

  static progressBlock(progress, target) {
    const wrap = UIController.make('div', 'progress');
    const fill = UIController.make('div', 'progress-fill');
    fill.style.transform = 'scaleX(' + Math.min(1, target > 0 ? progress / target : 0) + ')';
    wrap.appendChild(fill);
    return wrap;
  }

  renderQuests(quests) {
    this.renderQuestTimer(quests);
    const list = this.el('quest-list');
    UIController.clear(list);
    /* Готовые к получению — сверху, полученные — вниз */
    const rank = (x) => (x.claimed ? 2 : (x.done ? 0 : 1));
    const items = quests.getList().slice().sort((a, b) => rank(a) - rank(b));
    for (let i = 0; i < items.length; i++) {
      const q = items[i];
      const item = UIController.make('div', 'list-item');
      item.classList.toggle('done', q.claimed);
      item.appendChild(UIController.make('div', 'item-icon', '★'));
      const body = UIController.make('div', 'item-body');
      body.appendChild(UIController.make('div', 'item-title', q.text));
      body.appendChild(UIController.progressBlock(q.progress, q.target));
      body.appendChild(UIController.make('div', 'progress-text', I18N.t('progress', { cur: q.progress, target: q.target })));
      item.appendChild(body);
      const button = UIController.make('button', 'small-btn');
      button.type = 'button';
      if (q.claimed) {
        button.textContent = I18N.t('claimed');
        button.classList.add('done');
      } else {
        button.setAttribute('data-claim-quest', q.id);
        button.appendChild(document.createTextNode('+' + q.reward + ' '));
        button.appendChild(UIController.coinIcon('mini'));
        button.disabled = !q.done;
      }
      item.appendChild(button);
      QuestWay.mark(item, quests.findDef(q.id), q);
      list.appendChild(item);
    }
  }

  /* Иконка достижения в стиле игры: картинка (монета, бустер, корона)
     или маленькая фигура из настоящих глянцевых блоков. Рисуется
     один раз и запоминается — список не тормозит */
  static achievementIcon(id) {
    const box = UIController.make('div', 'item-icon ach-icon');
    const images = { combo_3: 'booster-shuffle', combo_5: 'crown', sniper: 'booster-bomb', collector: 'coin', sprinter: 'booster-time' };
    if (images[id]) {
      const img = document.createElement('img');
      img.className = 'item-icon-img';
      img.src = 'assets/img/' + images[id] + '.webp';
      img.alt = '';
      box.appendChild(img);
      return box;
    }
    if (!UIController.achCache) {
      UIController.achCache = {};
    }
    if (!UIController.achCache[id]) {
      const patterns = {
        first_line: ['0000', '1111', '0000'],
        lines_100: ['0000', '2222', '3333'],
        lines_500: ['145', '623', '451'],
        stylish: ['nN', 'Nn'],
        adventurer: ['y']
      };
      const rows = patterns[id] || ['1'];
      const S = 72;
      const canvas = document.createElement('canvas');
      canvas.width = S;
      canvas.height = S;
      const ctx = canvas.getContext('2d');
      const n = Math.max(rows.length, rows[0].length);
      const cell = Math.floor(S / n);
      const ox = (S - cell * rows[0].length) / 2;
      const oy = (S - cell * rows.length) / 2;
      for (let r = 0; r < rows.length; r++) {
        for (let c = 0; c < rows[r].length; c++) {
          const ch = rows[r][c];
          if (ch === '0') {
            continue;
          }
          let sprite;
          if (ch === 'y') {
            sprite = SpriteCache.renderCell({ k: 'g', g: 'gold' }, 'classic', cell, 'dark');
          } else if (ch === 'n' || ch === 'N') {
            sprite = SpriteCache.renderCell({ k: 'b', c: ch === 'n' ? 4 : 6 }, ch === 'n' ? 'neon' : 'gold', cell, 'dark');
          } else {
            sprite = SpriteCache.renderCell({ k: 'b', c: Number(ch) - 1 }, 'classic', cell, 'dark');
          }
          ctx.drawImage(sprite, ox + c * cell, oy + r * cell, cell, cell);
        }
      }
      UIController.achCache[id] = canvas.toDataURL();
    }
    const img = document.createElement('img');
    img.className = 'item-icon-img';
    img.src = UIController.achCache[id];
    img.alt = '';
    box.appendChild(img);
    return box;
  }

  renderAchievements(achievements) {
    const list = this.el('achievement-list');
    UIController.clear(list);
    /* Можно забрать — сверху, в процессе — посередине, полученные — вниз */
    const rankA = (x) => (x.claimed ? 2 : (x.unlocked ? 0 : 1));
    const items = achievements.getList().slice().sort((a, b) => rankA(a) - rankA(b));
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      const item = UIController.make('div', 'list-item');
      /* Тусклая — только когда награда уже забрана; открытая — подсвечена */
      item.classList.toggle('done', a.claimed);
      item.classList.toggle('ready', a.unlocked && !a.claimed);
      item.appendChild(UIController.achievementIcon(a.id));
      const body = UIController.make('div', 'item-body');
      body.appendChild(UIController.make('div', 'item-title', a.title));
      body.appendChild(UIController.make('div', 'item-desc', a.desc));
      body.appendChild(UIController.progressBlock(a.progress, a.target));
      body.appendChild(UIController.make('div', 'progress-text', I18N.t('progress', { cur: a.progress, target: a.target })));
      item.appendChild(body);
      /* Награду забирает сам игрок, как в заданиях */
      const button = UIController.make('button', 'small-btn');
      button.type = 'button';
      if (a.claimed) {
        button.textContent = I18N.t('claimed');
        button.classList.add('done');
      } else {
        button.setAttribute('data-claim-ach', a.id);
        button.appendChild(document.createTextNode('+' + a.reward + ' '));
        button.appendChild(UIController.coinIcon('mini'));
        button.disabled = !a.unlocked;
      }
      item.appendChild(button);
      QuestWay.mark(item, achievements.findDef(a.id), { claimed: a.claimed, done: a.unlocked });
      list.appendChild(item);
    }
  }

  /* ---------- Перенос прогресса ---------- */
  openTransfer(code) {
    this.el('transfer-export').value = code;
    const input = this.el('transfer-import');
    input.value = '';
    input.setAttribute('placeholder', I18N.t('transfer_placeholder'));
    this.el('copy-status').hidden = true;
    this.el('import-error').hidden = true;
    this.openModal('modal-transfer');
  }

  showCopyStatus(ok) {
    const node = this.el('copy-status');
    node.textContent = I18N.t(ok ? 'transfer_copied' : 'transfer_copy_failed');
    node.classList.toggle('error', !ok);
    node.hidden = false;
  }

  showImportError(key) {
    const node = this.el('import-error');
    node.textContent = key ? I18N.t(key) : '';
    node.hidden = !key;
  }

  /* ---------- Статистика ---------- */
  static num(value) {
    const n = Math.max(0, Math.floor(Number(value) || 0));
    try {
      return n.toLocaleString(I18N.lang === 'ru' ? 'ru-RU' : 'en-US');
    } catch (e) {
      return String(n);
    }
  }

  renderStats(summary) {
    const set = (id, text) => {
      this.el(id).textContent = text;
    };
    const num = UIController.num;
    /* Новый игрок: вместо стены нулей — одна понятная надпись */
    const statsRoot = document.getElementById('stats');
    if (statsRoot) {
      statsRoot.classList.toggle('stats-empty', !summary.gamesPlayed);
      let note = document.getElementById('stats-empty-note');
      if (!note) {
        note = UIController.make('p', 'stats-empty-note', '');
        note.id = 'stats-empty-note';
        const area = statsRoot.querySelector('.scroll-area') || statsRoot;
        area.insertBefore(note, area.firstChild);
      }
      note.textContent = I18N.t('stats_empty');
      let play = document.getElementById('stats-empty-play');
      if (!play) {
        play = UIController.make('button', 'menu-btn primary stats-empty-play', '');
        play.id = 'stats-empty-play';
        play.type = 'button';
        /* Та же кнопка, что «Играть» в меню: продолжит сохранённую партию,
           а не затрёт её (тест ошибок) */
        play.setAttribute('data-action', 'hub-play');
        note.parentNode.insertBefore(play, note.nextSibling);
      }
      play.textContent = I18N.t('stats_empty_play');
      play.hidden = !!summary.gamesPlayed;
    }
    set('st-rec-classic', num(summary.records.classic));
    set('st-rec-blitz', num(summary.records.blitz));
    set('st-rec-grow', num(summary.records.grow || 0));
    set('st-rec-tide', num(summary.records.tide || 0));
    set('st-rec-daily', num(summary.records.daily));
    set('st-games-total', num(summary.gamesPlayed));
    set('st-games-classic', num(summary.gamesByMode.classic));
    set('st-games-blitz', num(summary.gamesByMode.blitz));
    set('st-games-grow', num(summary.gamesByMode.grow || 0));
    set('st-games-tide', num(summary.gamesByMode.tide || 0));
    set('st-games-adventure', num(summary.gamesByMode.adventure));
    set('st-games-daily', num(summary.gamesByMode.daily));
    set('st-lines', num(summary.linesTotal));
    set('st-pieces', num(summary.piecesPlaced));
    set('st-best-combo', summary.bestCombo > 0 ? '×' + num(summary.bestCombo) : '0');
    set('st-best-lines', num(summary.bestLinesOneMove));
    set('st-stages', num(summary.stagesPassed) + ' / ' + CONFIG.STAGE_COUNT);
    set('st-crystals', num(summary.crystalsTotal));
    set('st-coins', num(summary.coinsEarned));
    set('st-boosters', num(summary.boostersUsed));
    set('st-daily-wins', num(summary.dailyWins));
  }

  /* ---------- Тосты ---------- */
  /* Всплывающие сообщения показываются строго по одному, из очереди:
     одно компактное сообщение закрывает меньше экрана, чем стопка.
     Касание сообщения закрывает его сразу. */
  toast(icon, title, text, reward, ms, onShow) {
    /* Пока открыт экран итога, сообщения ждут: иначе плашка закрывает
       кубик и «Новый рекорд!» (тест №8). Покажем после закрытия итога */
    if (this.hasModal()) {
      this.heldToasts = this.heldToasts || [];
      this.heldToasts.push([icon, title, text, reward, ms, onShow]);
      return;
    }
    if (!this.toastQueue) {
      this.toastQueue = [];
      this.toastBusy = false;
    }
    if (this.toastQueue.length >= 5) {
      this.toastQueue.shift();
    }
    this.toastQueue.push({ icon: icon, title: title, text: text, reward: reward, ms: ms, onShow: onShow });
    this.nextToast();
  }

  nextToast() {
    if (this.toastBusy || this.toastQueue.length === 0) {
      return;
    }
    /* В партии тост ждёт, пока идут эффекты линий и комбо (не больше
       1,2 с) — иначе он закрывал шкалу комбо в самый её момент */
    const app = this.app;
    if (this.current === 'game' && app && app.renderer && app.renderer.isAnimating(performance.now()) && (this.toastWaits || 0) < 4) {
      this.toastWaits = (this.toastWaits || 0) + 1;
      clearTimeout(this.toastWaitTimer);
      this.toastWaitTimer = setTimeout(() => this.nextToast(), 300);
      return;
    }
    this.toastWaits = 0;
    this.toastBusy = true;
    const data = this.toastQueue.shift();
    const toast = UIController.make('div', 'toast');
    toast.appendChild(UIController.iconNode(data.icon, 'toast-icon'));
    const body = UIController.make('div', 'toast-text');
    body.appendChild(UIController.make('div', 'toast-title', data.title));
    if (data.text) {
      body.appendChild(UIController.make('div', 'toast-sub', data.text));
    }
    toast.appendChild(body);
    if (data.reward) {
      const rewardNode = UIController.make('span', 'toast-reward', '+' + data.reward);
      rewardNode.appendChild(UIController.coinIcon('mini'));
      toast.appendChild(rewardNode);
    }
    let closed = false;
    const close = () => {
      if (closed) {
        return;
      }
      closed = true;
      clearTimeout(timer);
      toast.classList.add('out');
      this.el('game').classList.remove('toast-on');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
        this.toastBusy = false;
        this.nextToast();
      }, 260);
    };
    toast.addEventListener('pointerdown', close);
    /* Где показывать сообщение (тест №7):
       — в игре: компактно сразу под счётом, поверх шкалы комбо —
         не закрывает ни счёт, ни поле, ни лоток;
       — в меню: внизу над панелью кнопок (логотип остаётся виден);
       — на экране итога: в самом верху, не закрывая «Новый рекорд!» */
    const layer = this.toastLayer;
    layer.style.top = '';
    layer.style.bottom = '';
    layer.classList.remove('compact');
    const gameScreen = this.el('game');
    if (document.body.classList.contains('in-game')) {
      const head = document.querySelector('#game .game-top');
      const bottom = head ? head.getBoundingClientRect().bottom : 60;
      layer.style.top = Math.round(bottom + 2) + 'px';
      layer.classList.add('compact');
      /* шкала комбо на время сообщения прячется — ничего не торчит из-под плашки */
      gameScreen.classList.add('toast-on');
    } else if (this.current === 'menu') {
      /* в меню — компактно под верхней панелью, поверх логотипа:
         монеты, настройки и «Играть» остаются открыты (тест №10) */
      const bar = document.querySelector('#menu .top-bar, #menu .menu-top, #menu header');
      const bottom = bar ? bar.getBoundingClientRect().bottom : 60;
      layer.style.top = Math.round(bottom + 4) + 'px';
      layer.classList.add('compact');
    }
    this.toastLayer.appendChild(toast);
    const timer = setTimeout(close, data.ms || 2000);
    if (data.onShow) {
      data.onShow();
    }
  }
}

/* ---------------------------------------------------------
   HubMenu — главное меню-хаб
   Карусель из 4 карточек режимов листается пальцем (нативный
   CSS scroll-snap — плавно и без нагрузки). Карусель
   бесконечная: по краям стоят копии крайних карточек
   («Вызов дня» слева, «Классика» справа). Когда прокрутка
   остановилась на копии, карусель незаметно перескакивает
   на настоящую карточку — после «Вызова дня» свайп влево
   сразу приводит к «Классике», и наоборот.
   Выбранный режим запоминается; «Играть» запускает его.
   --------------------------------------------------------- */
class HubMenu {
  constructor(profile, onPlayLabelChange) {
    this.profile = profile;
    this.carousel = document.getElementById('hub-carousel');
    this.cards = Array.prototype.slice.call(this.carousel.querySelectorAll('.hub-card'));
    /* Вкладки режимов над карточкой (вместо точек) */
    this.dots = Array.prototype.slice.call(document.querySelectorAll('.hub-tab'));
    this.modes = this.cards.map((c) => c.getAttribute('data-mode'));
    this.count = this.cards.length;
    this.index = Math.max(0, this.modes.indexOf(profile.getSetting('lastMode')));
    this.artKey = '';
    this.frame = 0;
    this.settleTimer = 0;
    this.onPlayLabelChange = onPlayLabelChange;

    /* Копии крайних карточек для бесконечной прокрутки */
    this.headClone = HubMenu.makeClone(this.cards[this.count - 1], this.count - 1);
    this.tailClone = HubMenu.makeClone(this.cards[0], 0);
    this.carousel.insertBefore(this.headClone, this.cards[0]);
    this.carousel.appendChild(this.tailClone);
    this.clones = [this.headClone, this.tailClone];

    this.carousel.addEventListener('scroll', () => {
      if (!this.frame) {
        this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          this.syncFromScroll();
        });
      }
      /* Остановка прокрутки: scrollend есть не во всех WebView — запасной таймер */
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => this.settle(), 160);
    }, { passive: true });
    this.carousel.addEventListener('scrollend', () => this.settle(), { passive: true });

    /* Мышь и тачпад ноутбука: карусель тянется мышью, как пальцем */
    this.drag = null;
    this.dragMoved = false;
    this.carousel.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') {
        return;
      }
      this.drag = { x: e.clientX, left: this.carousel.scrollLeft };
      this.dragMoved = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.drag) {
        return;
      }
      const dx = e.clientX - this.drag.x;
      if (Math.abs(dx) > 6) {
        this.dragMoved = true;
        this.carousel.style.scrollSnapType = 'none';
      }
      this.carousel.scrollLeft = this.drag.left - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!this.drag) {
        return;
      }
      this.drag = null;
      this.carousel.style.scrollSnapType = '';
      if (this.dragMoved) {
        const raw = Math.round(this.carousel.scrollLeft / this.step());
        this.scrollToRaw(raw, true);
      }
    });
    this.carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        this.scrollToRaw(this.index + 1 + (e.key === 'ArrowRight' ? 1 : -1), true);
      }
    });
  }

  static makeClone(card, realIndex) {
    const clone = card.cloneNode(true);
    clone.classList.add('hub-clone');
    clone.setAttribute('aria-hidden', 'true');
    clone.removeAttribute('role');
    clone.setAttribute('data-real', String(realIndex));
    return clone;
  }

  get mode() {
    return this.modes[this.index];
  }

  /* Шаг карточки = её ширина + промежуток */
  step() {
    return Math.max(1, this.cards[1].offsetLeft - this.cards[0].offsetLeft);
  }

  /* Позиция в ленте (0 — копия слева, 1..count — настоящие, count+1 — копия справа)
     → номер настоящей карточки */
  realIndex(raw) {
    return ((raw - 1) % this.count + this.count) % this.count;
  }

  syncFromScroll() {
    const raw = Math.max(0, Math.min(this.count + 1, Math.round(this.carousel.scrollLeft / this.step())));
    const i = this.realIndex(raw);
    if (i !== this.index) {
      this.index = i;
      this.profile.setSetting('lastMode', this.mode);
      this.markSelected();
    }
  }

  /* Прокрутка остановилась на копии — перескок на настоящую карточку */
  settle() {
    clearTimeout(this.settleTimer);
    if (this.drag) {
      return;
    }
    const raw = Math.round(this.carousel.scrollLeft / this.step());
    if (raw <= 0 || raw >= this.count + 1) {
      this.jumpTo(this.realIndex(raw));
    }
  }

  jumpTo(index) {
    this.carousel.style.scrollSnapType = 'none';
    this.carousel.scrollLeft = (index + 1) * this.step();
    void this.carousel.offsetWidth;
    this.carousel.style.scrollSnapType = '';
  }

  scrollToRaw(raw, smooth) {
    const r = Math.max(0, Math.min(this.count + 1, raw));
    this.index = this.realIndex(r);
    this.profile.setSetting('lastMode', this.mode);
    this.markSelected();
    const left = r * this.step();
    try {
      this.carousel.scrollTo({ left: left, behavior: smooth ? 'smooth' : 'auto' });
    } catch (e) {
      this.carousel.scrollLeft = left;
    }
  }

  scrollToIndex(i, smooth) {
    this.scrollToRaw(((i % this.count) + this.count) % this.count + 1, smooth);
  }

  /* Нажатие по карточке: не выбранная — прокрутить к ней, выбранная — играть */
  onCardTap(card) {
    if (this.dragMoved) {
      this.dragMoved = false;
      return false;
    }
    let raw = this.cards.indexOf(card) + 1;
    if (card === this.headClone) {
      raw = 0;
    } else if (card === this.tailClone) {
      raw = this.count + 1;
    }
    if (raw === 0 && this.cards.indexOf(card) === -1 && card !== this.headClone) {
      return false;
    }
    if (this.realIndex(raw) !== this.index) {
      this.scrollToRaw(raw, true);
      return false;
    }
    return true;
  }

  markSelected() {
    for (let i = 0; i < this.cards.length; i++) {
      this.cards[i].classList.toggle('selected', i === this.index);
      this.cards[i].setAttribute('aria-selected', i === this.index ? 'true' : 'false');
      if (this.dots[i]) {
        this.dots[i].classList.toggle('active', i === this.index);
        this.dots[i].setAttribute('aria-selected', i === this.index ? 'true' : 'false');
      }
    }
    for (let i = 0; i < this.clones.length; i++) {
      this.clones[i].classList.toggle('selected', Number(this.clones[i].getAttribute('data-real')) === this.index);
    }
    this.showActiveTab();
    this.onPlayLabelChange(this.mode);
  }

  /* 2.9.0: вкладки не влезают на узком экране — выбранная
     сама прокручивается в середину полосы вкладок */
  showActiveTab() {
    const tab = this.dots[this.index];
    const bar = tab ? tab.parentNode : null;
    if (!bar || bar.scrollWidth <= bar.clientWidth + 1) {
      return;
    }
    const left = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
    const target = Math.max(0, Math.min(bar.scrollWidth - bar.clientWidth, left));
    try {
      bar.scrollTo({ left: target, behavior: 'smooth' });
    } catch (e) {
      bar.scrollLeft = target;
    }
  }

  /* 2.9.0: «показ режимов» при входе в меню — карточки сами листаются
     по кругу и останавливаются на том режиме, с которого начали.
     Любое касание сразу останавливает показ */
  startTour(canRun, extraDelay) {
    this.stopTour();
    const start = this.index;
    let steps = 0;
    const stop = () => this.stopTour();
    this.tourStop = stop;
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    /* слушаем касания чуть позже: касание, которым игрок открыл меню,
       не должно сразу останавливать показ */
    this.tourArm = setTimeout(() => {
      if (this.tourStop !== stop) {
        return;
      }
      for (let i = 0; i < events.length; i++) {
        window.addEventListener(events[i], stop, { capture: true, passive: true });
      }
    }, 400);
    const next = () => {
      if (!canRun()) {
        this.stopTour();
        return;
      }
      steps++;
      this.scrollToRaw(this.index + 2, true);
      if (steps >= this.count || this.index === start) {
        this.stopTour();
        return;
      }
      this.tourTimer = setTimeout(next, HubMenu.TOUR_STEP);
    };
    this.tourTimer = setTimeout(next, HubMenu.TOUR_DELAY + (extraDelay || 0));
  }

  stopTour() {
    clearTimeout(this.tourTimer);
    clearTimeout(this.tourArm);
    this.tourTimer = 0;
    if (this.tourStop) {
      const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
      for (let i = 0; i < events.length; i++) {
        window.removeEventListener(events[i], this.tourStop, { capture: true });
      }
      this.tourStop = null;
    }
  }

  render(skin, theme) {
    const p = this.profile;
    for (let i = 0; i < this.cards.length; i++) {
      const mode = this.modes[i];
      const stat = this.cards[i].querySelector('[data-stat]');
      if (mode === 'adventure') {
        stat.textContent = I18N.t('hub_stage', { n: p.getMaxPassedStage() });
      } else if (mode === 'daily') {
        /* Новый вызов — в полночь UTC: показываем, сколько осталось
           (тест логики №2: «Завтра — новый» путал — у нас это 05:00) */
        const left = DateUtil.formatHMS(DateUtil.msUntilUtcMidnight()).slice(0, 5);
        stat.textContent = p.isDailyChallengeClaimed() ? I18N.t('hub_daily_next', { t: left }) : I18N.t('hub_daily_new', { n: CONFIG.DAILY_CHALLENGE_REWARD });
        const streak = p.getDailyStreak();
        const chip = this.cards[i].querySelector('[data-streak]');
        if (chip) {
          UIController.setIconText(chip, '🔥 ' + streak);
          chip.hidden = streak <= 0;
        }
      } else {
        /* 6.1.3: партия ещё идёт, а рекорд уже побит — показываем его сразу */
        const run = p.getSession(mode);
        const best = Math.max(p.getRecord(mode), (run && run.score) || 0);
        stat.textContent = best > 0 ? I18N.t('hub_record', { n: UIController.num(best) }) : I18N.t('hub_no_record');
      }
      this.cards[i].querySelector('[data-continue]').hidden = !p.getSession(mode);
    }
    const key = skin + '|' + theme;
    if (key !== this.artKey) {
      this.artKey = key;
      this.drawArt(skin, theme);
    }
    this.syncClones();
    this.scrollToIndex(this.index, false);
  }

  /* Копии повторяют тексты и картинку своих карточек */
  syncClones() {
    for (let i = 0; i < this.clones.length; i++) {
      const clone = this.clones[i];
      const source = this.cards[Number(clone.getAttribute('data-real'))];
      const texts = ['.hub-name', '.hub-desc', '.hub-stat'];
      for (let t = 0; t < texts.length; t++) {
        clone.querySelector(texts[t]).textContent = source.querySelector(texts[t]).textContent;
      }
      clone.querySelector('[data-continue]').hidden = source.querySelector('[data-continue]').hidden;
      clone.querySelector('[data-continue]').textContent = source.querySelector('[data-continue]').textContent;
      const from = source.querySelector('canvas');
      const to = clone.querySelector('canvas');
      const ctx = to.getContext('2d');
      ctx.clearRect(0, 0, to.width, to.height);
      ctx.drawImage(from, 0, 0);
    }
  }

  /* Картинки карточек: 8×5 клеток из тех же спрайтов, что и в игре.
     Цифры — цвет блока, s — камень, r/e/b/y — кристаллы, 0 — пусто */
  static get ART() {
    return {
      classic: ['00000000', '00000330', '01100333', '61144253', '61224255'],
      blitz: ['00000220', '00002200', '00022000', '00222220', '00002200'],
      grow: ['00000000', '00ssss00', '00s33s00', '00s63s00', '00ssss00'],
      tide: ['00000000', '00330000', '04430550', 'ss0sssss', 'sssss0ss'],
      adventure: ['s000r00s', '00e00000', '0000s0b0', '0r00000e', 's00y000s'],
      daily: ['00055000', '05555550', '00555500', '00500500', '05000050']
    };
  }

  drawArt(skin, theme) {
    const gems = { r: 'ruby', e: 'emerald', b: 'blue', y: 'gold' };
    const cache = {};
    const sprite = (code) => {
      if (!cache[code]) {
        let cell;
        if (code === 's') {
          cell = { k: 's' };
        } else if (gems[code]) {
          cell = { k: 'g', g: gems[code] };
        } else {
          cell = { k: 'b', c: Number(code) };
        }
        cache[code] = SpriteCache.renderCell(cell, skin, 48, theme);
      }
      return cache[code];
    };
    const art = HubMenu.ART;
    for (let i = 0; i < this.cards.length; i++) {
      const canvas = this.cards[i].querySelector('canvas[data-art]');
      const rows = art[canvas.getAttribute('data-art')];
      const ctx = canvas.getContext('2d');
      const cell = 24;
      const ox = (canvas.width - cell * 8) / 2;
      const oy = (canvas.height - cell * 5) / 2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 8; c++) {
          const code = rows[r][c];
          if (code === '0') {
            ctx.fillStyle = theme === 'light' ? 'rgba(120, 100, 200, 0.12)' : 'rgba(255, 255, 255, 0.06)';
            SpriteCache.roundRect(ctx, ox + c * cell + 2, oy + r * cell + 2, cell - 4, cell - 4, 5);
            ctx.fill();
          } else {
            const img = sprite(code);
            if (img) {
              ctx.drawImage(img, ox + c * cell, oy + r * cell, cell, cell);
            }
          }
        }
      }
    }
  }
}

/* ---------------------------------------------------------
   SwipeTabs — переключение вкладок свайпом влево/вправо
   («Магазин», «Награды»).
   Слушаем touch-события, а не pointer: если браузер начинает
   свою прокрутку, pointer-жест обрывается (pointercancel),
   а touchend приходит всегда — свайп не теряется.
   Мышь (ноутбук) — через pointer-события.
   Засчитывается, если палец ушёл в сторону ≥ 45 px и движение
   скорее горизонтальное, чем вертикальное.
   --------------------------------------------------------- */
class SwipeTabs {
  constructor(screenIds, onSwitch) {
    this.onSwitch = onSwitch;
    this.start = null;
    for (let i = 0; i < screenIds.length; i++) {
      const screen = document.getElementById(screenIds[i]);
      if (!screen) {
        continue;
      }
      screen.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          this.begin(e.touches[0].clientX, e.touches[0].clientY, e.target, screen);
        } else {
          this.start = null;
        }
      }, { passive: true });
      screen.addEventListener('touchend', (e) => {
        const t = e.changedTouches[0];
        if (t) {
          this.finish(t.clientX, t.clientY);
        }
      }, { passive: true });
      screen.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse') {
          this.begin(e.clientX, e.clientY, e.target, screen);
        }
      });
      screen.addEventListener('pointerup', (e) => {
        if (e.pointerType === 'mouse') {
          this.finish(e.clientX, e.clientY);
        }
      });
    }
  }

  begin(x, y, target, screen) {
    if (target.closest && target.closest('.tabs, input, textarea, .top-bar')) {
      this.start = null;
      return;
    }
    this.start = { x: x, y: y, t: Date.now(), screen: screen };
  }

  finish(x, y) {
    const s = this.start;
    this.start = null;
    if (!s) {
      return;
    }
    const dx = x - s.x;
    const dy = y - s.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2 || Date.now() - s.t > 900) {
      return;
    }
    const nav = s.screen.querySelector('[data-tabs]');
    if (!nav) {
      return;
    }
    const tabs = Array.prototype.slice.call(nav.querySelectorAll('[data-tab]'));
    const current = tabs.findIndex((t) => t.classList.contains('active'));
    const next = current + (dx < 0 ? 1 : -1);
    if (current === -1 || next < 0 || next >= tabs.length) {
      return;
    }
    /* Свайп не должен засчитаться как нажатие на кнопку под пальцем */
    SwipeTabs.blockNextClick();
    this.onSwitch(tabs[next], dx < 0 ? 'left' : 'right');
  }

  static blockNextClick() {
    const block = (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    document.addEventListener('click', block, true);
    setTimeout(() => document.removeEventListener('click', block, true), 350);
  }
}

/* ---------------------------------------------------------
   GameAtmosphere — «живой» фон игрового экрана
   Ставит уровень «жара» по комбо (data-fever 0–3), держит
   подсветку под полем, запускает вспышку экрана. DOM меняется
   только при смене состояния; всё движение — CSS.
   --------------------------------------------------------- */
class GameAtmosphere {
  constructor(screen, renderer, canvas) {
    this.screen = screen;
    this.renderer = renderer;
    this.canvas = canvas;
    this.glow = document.getElementById('board-glow');
    this.flashNode = document.getElementById('game-flash');
    this.fever = -1;
    this.paused = null;
    this.layoutRef = null;
    this.meter = document.getElementById('combo-meter');
    this.pips = Array.prototype.slice.call(this.meter.querySelectorAll('.combo-pips i'));
    this.comboText = document.getElementById('combo-x');
    this.combo = -1;
  }

  static feverLevel(combo) {
    if (combo >= 6) {
      return 3;
    }
    if (combo >= 4) {
      return 2;
    }
    if (combo >= 2) {
      return 1;
    }
    return 0;
  }

  update(session) {
    const combo = session.active && !session.over ? session.combo : 0;
    if (combo !== this.combo) {
      this.combo = combo;
      for (let i = 0; i < this.pips.length; i++) {
        this.pips[i].classList.toggle('on', i < combo);
      }
      this.comboText.textContent = '×' + combo;
      this.meter.classList.toggle('active', combo >= 1);
      this.meter.classList.remove('pulse');
      if (combo >= 2) {
        void this.meter.offsetWidth;
        this.meter.classList.add('pulse');
      }
    }
    const level = session.active && !session.over ? GameAtmosphere.feverLevel(session.combo) : 0;
    if (level !== this.fever) {
      this.fever = level;
      this.screen.setAttribute('data-fever', String(level));
      this.meter.setAttribute('data-level', String(level));
    }
    const paused = !session.isPlaying();
    if (paused !== this.paused) {
      this.paused = paused;
      this.screen.classList.toggle('is-paused', paused);
    }
    const L = this.renderer.layout;
    if (L && L !== this.layoutRef) {
      this.layoutRef = L;
      const box = this.canvas.getBoundingClientRect();
      const host = this.screen.getBoundingClientRect();
      const pad = L.cell * 0.15;
      this.glow.style.left = Math.round(box.left - host.left + L.boardX - pad) + 'px';
      this.glow.style.top = Math.round(box.top - host.top + L.boardY - pad) + 'px';
      this.glow.style.width = Math.round(L.boardSize + pad * 2) + 'px';
      this.glow.style.height = Math.round(L.boardSize + pad * 2) + 'px';
    }
  }

  flash() {
    this.flashNode.classList.remove('on');
    void this.flashNode.offsetWidth;
    this.flashNode.classList.add('on');
  }
}

/* ---------------------------------------------------------
   TutorialHints — подсказки без текста с кубик
   1) Перетаскивание: пока игрок ни разу не поставил фигуру,
      маленький кубик «показывает жест» — летит из лотка на
      поле туда, куда фигура точно помещается. Исчезает, когда
      палец касается экрана; после первой поставленной фигуры
      больше не появляется.
   2) Бомба: при первом прицеливании поле подсвечивается
      пульсирующей рамкой, кубик показывает на поле; после
      первого взрыва подсказка больше не появляется.
   Проверка в кадре — несколько сравнений; DOM меняется только
   при смене состояния. Анимация — CSS transform/opacity.
   --------------------------------------------------------- */
class TutorialHints {
  constructor(profile, bus, renderer, canvas) {
    this.profile = profile;
    this.renderer = renderer;
    this.canvas = canvas;
    this.wrap = canvas.parentElement;
    this.layer = UIController.make('div', 'tut-layer');
    this.layer.setAttribute('aria-hidden', 'true');
    this.guide = UIController.make('img', 'tut-cube');
    this.guide.alt = '';
    this.guide.src = Mascot.picture('happy');
    this.pointer = UIController.make('img', 'tut-pointer');
    this.pointer.alt = '';
    this.pointer.src = Mascot.picture('surprised');
    this.ring = UIController.make('div', 'tut-ring');
    this.layer.appendChild(this.ring);
    /* Контур места на поле, куда «летит» фигура (до 9 клеток) */
    this.spot = UIController.make('div', 'tut-spot');
    this.layer.appendChild(this.spot);
    this.layer.appendChild(this.guide);
    this.layer.appendChild(this.pointer);
    /* Подпись к обучению: новичку нужны слова, а не только жест */
    this.caption = UIController.make('div', 'tut-caption', I18N.t('tut_drag_hint'));
    this.layer.appendChild(this.caption);
    this.wrap.appendChild(this.layer);
    this.mode = '';
    this.layoutRef = null;
    this.trayKey = '';
    this.readySince = 0;

    /* Старые игроки уже умеют играть — им подсказку не показываем */
    if (this.profile.data.stats && this.profile.data.stats.piecesPlaced > 0) {
      this.profile.markTutorialDone('drag');
    }

    bus.on('piece_placed', () => {
      this.profile.markTutorialDone('drag');
    });
    bus.on('booster_used', (data) => {
      if (data && data.type === 'bomb') {
        this.profile.markTutorialDone('bomb');
      }
    });
  }

  allDone() {
    return this.profile.isTutorialDone('drag') && this.profile.isTutorialDone('bomb');
  }

  /* Вызывается из игрового цикла */
  update(session, input, onGameScreen, hasModal, now) {
    /* Игрок уже поставил фигуру (любым способом) — подсказка больше не нужна */
    if (session.moves > 0 && !this.profile.isTutorialDone('drag')) {
      this.profile.markTutorialDone('drag');
    }
    let want = '';
    if (onGameScreen && !hasModal && session.isPlaying()) {
      if (session.bombArmed && !this.profile.isTutorialDone('bomb')) {
        want = 'bomb';
      } else if (!session.bombArmed && !input.drag && !this.profile.isTutorialDone('drag')) {
        want = 'drag';
      }
    }
    /* Подсказку перетаскивания показываем после короткой паузы,
       чтобы она не мелькала между касаниями */
    if (want === 'drag') {
      if (!this.readySince) {
        this.readySince = now;
      }
      if (now - this.readySince < 700) {
        want = '';
      }
    } else {
      this.readySince = 0;
    }

    const L = this.renderer.layout;
    const trayKey = want === 'drag' ? TutorialHints.trayKey(session) : '';
    if (want === this.mode && L === this.layoutRef && trayKey === this.trayKey) {
      return;
    }
    this.layoutRef = L;
    this.trayKey = trayKey;
    this.show(want, session);
  }

  static trayKey(session) {
    let key = '';
    for (let i = 0; i < session.tray.length; i++) {
      const p = session.tray[i];
      key += p && !p.used ? (p.shapeId + ':' + i + ',') : '-,';
    }
    return key;
  }

  show(mode, session) {
    this.mode = mode;
    this.layer.classList.remove('drag', 'bomb');
    if (!mode) {
      return;
    }
    const L = this.renderer.layout;
    if (!L) {
      this.mode = '';
      return;
    }
    const ox = this.canvas.offsetLeft;
    const oy = this.canvas.offsetTop;
    const size = Math.round(Math.max(38, Math.min(60, L.cell * 1.3)));
    const maxLeft = this.wrap.clientWidth - size;
    this.layer.style.setProperty('--tut-size', size + 'px');

    if (mode === 'bomb') {
      const pad = Math.round(L.cell * 0.12);
      this.ring.style.left = Math.round(ox + L.boardX - pad) + 'px';
      this.ring.style.top = Math.round(oy + L.boardY - pad) + 'px';
      this.ring.style.width = Math.round(L.boardSize + pad * 2) + 'px';
      this.ring.style.height = Math.round(L.boardSize + pad * 2) + 'px';
      this.pointer.style.left = Math.round(Math.min(maxLeft, ox + L.boardX + L.boardSize - size * 0.8)) + 'px';
      this.pointer.style.top = Math.round(oy + L.boardY - size * 0.55) + 'px';
      this.layer.classList.add('bomb');
      return;
    }

    const move = TutorialHints.findMove(session);
    if (!move) {
      this.mode = '';
      return;
    }
    const from = this.renderer.slotCenter(move.index);
    const toX = L.boardX + (move.col + move.shape.w / 2) * L.cell;
    const toY = L.boardY + (move.row + move.shape.h / 2) * L.cell;
    UIController.clear(this.spot);
    for (let i = 0; i < move.shape.cells.length; i++) {
      const cell = UIController.make('i', 'tut-cell');
      cell.style.left = Math.round(ox + L.boardX + (move.col + move.shape.cells[i][1]) * L.cell + 2) + 'px';
      cell.style.top = Math.round(oy + L.boardY + (move.row + move.shape.cells[i][0]) * L.cell + 2) + 'px';
      cell.style.width = Math.round(L.cell - 4) + 'px';
      cell.style.height = Math.round(L.cell - 4) + 'px';
      this.spot.appendChild(cell);
    }
    /* Талисман «держит» фигуру за нижний правый угол, а не закрывает её */
    /* (тест №11) меньше и ниже-правее центра фигуры: фигура видна целиком */
    this.guide.style.left = Math.round(ox + from.x + size * 0.15) + 'px';
    this.guide.style.top = Math.round(oy + from.y + size * 0.2) + 'px';
    this.caption.textContent = I18N.t('tut_drag_hint');
    this.caption.style.top = Math.round(oy + L.boardY + CONFIG.BOARD_SIZE * L.cell + 4) + 'px';
    this.layer.style.setProperty('--tut-dx', Math.round(toX - from.x) + 'px');
    this.layer.style.setProperty('--tut-dy', Math.round(toY - from.y) + 'px');
    /* Перезапуск анимации с начала при новом маршруте */
    void this.layer.offsetWidth;
    this.layer.classList.add('drag');
  }

  /* Первая фигура лотка, которую можно поставить, и место для неё
     ближе к центру поля — так жест хорошо виден */
  static findMove(session) {
    const size = CONFIG.BOARD_SIZE;
    for (let i = 0; i < session.tray.length; i++) {
      const piece = session.tray[i];
      if (!piece || piece.used) {
        continue;
      }
      const shape = session.shapeOf(piece);
      let best = null;
      for (let r = 0; r <= size - shape.h; r++) {
        for (let c = 0; c <= size - shape.w; c++) {
          if (!session.board.canPlace(shape, r, c)) {
            continue;
          }
          const dr = r + shape.h / 2 - size / 2;
          const dc = c + shape.w / 2 - size / 2;
          const d = dr * dr + dc * dc;
          if (!best || d < best.d) {
            best = { index: i, row: r, col: c, shape: shape, d: d };
          }
        }
      }
      if (best) {
        return best;
      }
    }
    return null;
  }
}

/* ---------------------------------------------------------
   App — сборка всех модулей, навигация, жизненный цикл,
   игровой цикл на requestAnimationFrame.
   --------------------------------------------------------- */
/* ---------------------------------------------------------
   ButtonFX — «кнопка как у Apple» (19.12.2026) для всех кнопок:
   1) при нажатии кнопка не уменьшается, а растёт (~на 10 px
      с каждой стороны) — её видно из-под пальца;
   2) размер меняется пружиной (скорость + затухание), без рывков;
   3) под пальцем светлое пятно (радиальный градиент);
   4) если вести палец в сторону, кнопка тянется за ним
      (tanh — чем дальше, тем слабее) и пружинит обратно.
   Один общий обработчик на документ, один цикл requestAnimationFrame
   только пока что-то движется; меняются лишь transform и opacity —
   дёшево для слабых Android. С «Убрать анимацию» выключено.
   --------------------------------------------------------- */
class ButtonFX {
  constructor() {
    this.enabled = !UIController.reducedMotion();
    this.states = new Map();
    this.active = null;
    this.raf = 0;
    this.last = 0;
    this.light = document.createElement('div');
    this.light.className = 'btn-light';
    this.light.setAttribute('aria-hidden', 'true');
    document.body.appendChild(this.light);
    this.tick = this.tick.bind(this);
    if (!this.enabled) {
      return;
    }
    document.addEventListener('pointerdown', (e) => this.onDown(e), { capture: true, passive: true });
    document.addEventListener('pointermove', (e) => this.onMove(e), { passive: true });
    document.addEventListener('pointerup', () => this.onUp(), { passive: true });
    document.addEventListener('pointercancel', () => this.onUp(), { passive: true });
    window.addEventListener('blur', () => this.onUp());
  }

  /* Кнопки — да; клетки досок, карточки «Памяти», поля ввода и
     перелистываемые карточки режимов — нет (у них своё поведение) */
  static pick(target) {
    const el = target && target.closest ? target.closest('button, .nav-btn, .tab, .hub-tab, .pf-frame') : null;
    if (!el || el.disabled || el.classList.contains('disabled')) {
      return null;
    }
    if (el.closest('.mg-sq, .mg-card, .mg-tile, .mg-board, .hub-card, .ts-tap, .no-fx, input, select, textarea')) {
      return null;
    }
    return el;
  }

  state(el) {
    let st = this.states.get(el);
    if (!st) {
      /* base — собственный transform кнопки (например, центрирование
         translateX(−50%)): наш сдвиг и масштаб добавляются поверх него */
      const cs = window.getComputedStyle(el);
      st = { s: 1, vs: 0, tx: 0, vx: 0, ty: 0, vy: 0, kx: 0, vkx: 0, ky: 0, vky: 0,
        toS: 1, toX: 0, toY: 0, toKx: 0, toKy: 0, pressed: false,
        base: cs.transform && cs.transform !== 'none' ? cs.transform + ' ' : '' };
      this.states.set(el, st);
    }
    return st;
  }

  onDown(e) {
    if (e.button !== undefined && e.button !== 0) {
      return;
    }
    const el = ButtonFX.pick(e.target);
    if (!el) {
      return;
    }
    const st = this.state(el);
    const rect = el.getBoundingClientRect();
    /* центр и размер без нашего текущего сдвига/масштаба */
    st.w = el.offsetWidth || rect.width;
    st.h = el.offsetHeight || rect.height;
    st.cx = rect.left + rect.width / 2 - st.tx;
    st.cy = rect.top + rect.height / 2 - st.ty;
    st.px = e.clientX;
    st.py = e.clientY;
    st.pressed = true;
    /* рост ~ 10 px с каждой стороны, но не больше 14 % */
    st.toS = 1 + Math.min(0.14, 20 / Math.max(st.w, st.h, 1));
    st.toX = 0;
    st.toY = 0;
    st.toKx = 0;
    st.toKy = 0;
    this.active = el;
    el.classList.add('fx-on');
    const cs = window.getComputedStyle(el);
    this.light.style.borderRadius = cs.borderRadius;
    this.light.style.width = st.w + 'px';
    this.light.style.height = st.h + 'px';
    this.light.style.left = st.cx - st.w / 2 + 'px';
    this.light.style.top = st.cy - st.h / 2 + 'px';
    this.moveLight(e.clientX, e.clientY, st);
    this.light.classList.add('on');
    this.start();
  }

  onMove(e) {
    const el = this.active;
    if (!el) {
      return;
    }
    const st = this.states.get(el);
    if (!st || !st.pressed) {
      return;
    }
    const fx = e.clientX - st.px;
    const fy = e.clientY - st.py;
    /* тянется за пальцем: сдвиг до 8 px и лёгкое вытягивание по оси движения */
    st.toX = 8 * Math.tanh(fx / 90);
    st.toY = 8 * Math.tanh(fy / 90);
    st.toKx = 0.06 * Math.abs(Math.tanh(fx / 90));
    st.toKy = 0.06 * Math.abs(Math.tanh(fy / 90));
    this.moveLight(e.clientX, e.clientY, st);
    this.start();
  }

  onUp() {
    const el = this.active;
    this.active = null;
    this.light.classList.remove('on');
    if (!el) {
      return;
    }
    const st = this.states.get(el);
    if (st) {
      st.pressed = false;
      st.toS = 1;
      st.toX = 0;
      st.toY = 0;
      st.toKx = 0;
      st.toKy = 0;
    }
    this.start();
  }

  moveLight(x, y, st) {
    this.light.style.setProperty('--lx', Math.round(x - (st.cx - st.w / 2)) + 'px');
    this.light.style.setProperty('--ly', Math.round(y - (st.cy - st.h / 2)) + 'px');
  }

  start() {
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  /* Пружина: v += ((цель − x)·k − v·c)·dt, шаг 4 мс — устойчиво при любом FPS */
  static spring(st, key, vkey, to, dt) {
    const k = 0.0011;
    const c = 0.034;
    let x = st[key];
    let v = st[vkey];
    for (let t = 0; t < dt; t += 4) {
      const h = Math.min(4, dt - t);
      v += ((to - x) * k - v * c) * h;
      x += v * h;
    }
    st[key] = x;
    st[vkey] = v;
    return Math.abs(to - x) > 0.0005 || Math.abs(v) > 0.00005;
  }

  tick(now) {
    const dt = Math.min(48, Math.max(0, now - this.last));
    this.last = now;
    let moving = false;
    this.states.forEach((st, el) => {
      let m = false;
      m = ButtonFX.spring(st, 's', 'vs', st.toS, dt) || m;
      m = ButtonFX.spring(st, 'tx', 'vx', st.toX, dt) || m;
      m = ButtonFX.spring(st, 'ty', 'vy', st.toY, dt) || m;
      m = ButtonFX.spring(st, 'kx', 'vkx', st.toKx, dt) || m;
      m = ButtonFX.spring(st, 'ky', 'vky', st.toKy, dt) || m;
      if (!m && !st.pressed) {
        el.style.transform = '';
        el.classList.remove('fx-on');
        this.states.delete(el);
        return;
      }
      moving = moving || m || st.pressed;
      const sx = st.s * (1 + st.kx) / (1 + st.ky * 0.5);
      const sy = st.s * (1 + st.ky) / (1 + st.kx * 0.5);
      const tf = st.base + 'translate(' + st.tx.toFixed(2) + 'px,' + st.ty.toFixed(2) + 'px) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      el.style.transform = tf;
      if (el === this.active) {
        this.light.style.transform = tf.slice(st.base.length);
      }
    });
    if (moving || this.states.size) {
      this.raf = requestAnimationFrame(this.tick);
    } else {
      this.raf = 0;
    }
  }
}

/* ---------------------------------------------------------
   TouchRipple — отклик на касание (20.12.2026): в точке касания
   появляется маленький голубой светящийся кружок, расходится
   колечком и гаснет, вокруг разлетаются 4 искорки (~0.45 с).
   Пул из 5 готовых элементов (без создания DOM на каждое касание),
   анимируются только transform и opacity — дёшево для слабых
   Android. Слушатель пассивный: ничего не блокирует.
   С «Убрать анимацию» — без колечка и искр, только короткий кружок.
   --------------------------------------------------------- */
/* ---------------------------------------------------------
   ResultShare — «Поделиться результатом» (20.12.2026). У Block Blast
   и Woodoku игроки хвастаются результатом; мы делаем это без сервера:
   рисуем картинку-карточку на canvas (1080×1350) и отдаём её в
   системное меню «Поделиться» (Web Share API: TikTok, Telegram,
   WhatsApp...). Нет Web Share — картинка скачивается.
   Рисуем только по нажатию: ничего не тратим, пока кнопку не нажали.
   На file:// Chrome не даёт выгрузить canvas с картинками —
   тогда карточка рисуется без картинок, только текстом.
   --------------------------------------------------------- */
/* ---------------------------------------------------------
   DailyCalendar — календарь ежедневных вызовов (20.12.2026), как у
   Woodoku и Blockudoku: пройденные дни отмечены, видна серия и
   прогресс месяца. Даты — сутки UTC, как и сам вызов дня.
   Листать можно от месяца первого пройденного дня до текущего.
   --------------------------------------------------------- */
class DailyCalendar {
  constructor(profile) {
    this.profile = profile;
    this.offset = 0;
  }

  static monthStart(offset) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  }

  /* Сколько месяцев назад можно листать */
  minOffset() {
    const done = this.profile.data.dailyChallenge.done;
    if (!done.length) {
      return 0;
    }
    const first = done[0].split('-');
    const now = new Date();
    const diff = (Number(first[0]) - now.getUTCFullYear()) * 12 + (Number(first[1]) - 1 - now.getUTCMonth());
    return Math.max(-24, Math.min(0, diff));
  }

  open() {
    this.offset = 0;
    this.render();
  }

  shift(delta) {
    this.offset = Math.max(this.minOffset(), Math.min(0, this.offset + delta));
    this.render();
  }

  render() {
    const p = this.profile;
    const start = DailyCalendar.monthStart(this.offset);
    const year = start.getUTCFullYear();
    const month = start.getUTCMonth();
    const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const todayKey = DateUtil.utcKey();
    const months = I18N.t('calendar_months').split('|');
    document.getElementById('cal-month').textContent = months[month] + ' ' + year;
    document.getElementById('cal-prev').disabled = this.offset <= this.minOffset();
    document.getElementById('cal-next').disabled = this.offset >= 0;

    const grid = document.getElementById('cal-grid');
    UIController.clear(grid);
    const names = I18N.t('calendar_days').split('|');
    for (let i = 0; i < 7; i++) {
      grid.appendChild(UIController.make('span', 'cal-wd', names[i]));
    }
    /* Неделя с понедельника: воскресенье (0) — седьмой столбец */
    const lead = (start.getUTCDay() + 6) % 7;
    for (let i = 0; i < lead; i++) {
      grid.appendChild(UIController.make('span', 'cal-day empty'));
    }
    let doneCount = 0;
    for (let d = 1; d <= days; d++) {
      const key = DateUtil.utcKey(new Date(Date.UTC(year, month, d)));
      let cls = 'cal-day';
      if (key > todayKey) {
        cls += ' future';
      } else if (p.isDailyDone(key)) {
        cls += ' done';
        doneCount += 1;
      } else if (key < todayKey) {
        cls += ' missed';
      }
      if (key === todayKey) {
        cls += ' today';
      }
      grid.appendChild(UIController.make('span', cls, String(d)));
    }
    UIController.setIconText(document.getElementById('cal-streak'), '🔥 ' + I18N.t('calendar_streak', { n: p.getDailyStreak() }));
    UIController.setIconText(document.getElementById('cal-best'), '🏆 ' + I18N.t('calendar_best', { n: p.getDailyBestStreak() }));
    document.getElementById('cal-progress').textContent = I18N.t('calendar_month', { n: doneCount, m: days });
    document.getElementById('btn-cal-play').hidden = p.isDailyChallengeClaimed();
  }
}

class ResultShare {
  static loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      const timer = setTimeout(() => resolve(null), 1500);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  static drawCard(result, images) {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const bg = ctx.createRadialGradient(W / 2, H * 0.4, 60, W / 2, H * 0.4, H * 0.8);
    bg.addColorStop(0, '#3a2a8c');
    bg.addColorStop(0.5, '#1b1446');
    bg.addColorStop(1, '#0b0a1e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const colors = CONFIG.COLORS;
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.translate((i * 197) % W, (i * 331) % H);
      ctx.rotate(i * 0.4);
      ctx.fillStyle = colors[i % colors.length];
      SpriteCache.roundRect(ctx, -45, -45, 90, 90, 20);
      ctx.fill();
      ctx.restore();
    }
    const font = (size) => '900 ' + size + 'px Rubik, system-ui, -apple-system, Roboto, sans-serif';
    const text = (str, y, size, fill) => {
      ctx.font = font(size);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(6, size * 0.12);
      ctx.strokeStyle = '#1a0f2e';
      ctx.strokeText(str, W / 2, y);
      ctx.fillStyle = fill;
      ctx.fillText(str, W / 2, y);
    };
    if (images && images.logo) {
      const lw = 560;
      const lh = lw * images.logo.height / images.logo.width;
      ctx.drawImage(images.logo, (W - lw) / 2, 60, lw, lh);
    } else {
      text('PUT BLOCK', 150, 120, '#ffd740');
    }
    const adventure = result.mode === 'adventure';
    text(adventure ? I18N.t('mode_adventure') : I18N.t('share_card_title'), 400, 64, '#e8e1ff');
    text(adventure ? I18N.t('stage', { n: result.stage }) : UIController.num(result.score), 560, adventure ? 170 : 220, '#ffd740');
    if (!adventure) {
      text(I18N.t('mode_' + result.mode), 720, 60, '#e8e1ff');
    }
    if (result.newRecord) {
      text(I18N.t('new_record'), 820, 64, '#ffffff');
    }
    if (images && images.cube) {
      const bw = 270;
      const bh = bw * images.cube.height / images.cube.width;
      ctx.drawImage(images.cube, (W - bw) / 2, 872, bw, bh);
    }
    text(I18N.t('share_card_cta'), 1270, 76, '#ffffff');
    return canvas;
  }

  static toBlob(canvas) {
    return new Promise((resolve) => {
      try {
        canvas.toBlob((blob) => resolve(blob), 'image/png');
      } catch (err) {
        resolve(null);
      }
    });
  }

  static async share(result) {
    if (!result) {
      return;
    }
    const message = result.mode === 'adventure'
      ? I18N.t('share_text_stage', { n: result.stage })
      : I18N.t('share_text', { n: UIController.num(result.score) });
    const images = {
      logo: await ResultShare.loadImage('assets/img/logo.webp'),
      cube: await ResultShare.loadImage(Mascot.picture(result.newRecord ? 'star' : 'happy', { head: 'crown' }))
    };
    let blob = await ResultShare.toBlob(ResultShare.drawCard(result, images));
    if (!blob) {
      blob = await ResultShare.toBlob(ResultShare.drawCard(result, null));
    }
    try {
      if (blob && typeof File === 'function' && navigator.canShare) {
        const file = new File([blob], 'putblock-result.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], text: message });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ text: message });
        return;
      }
    } catch (err) {
      /* Игрок закрыл меню «Поделиться» — это не ошибка */
      return;
    }
    if (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'putblock-result.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return 'saved';
    }
    return 'none';
  }
}

class TouchRipple {
  constructor() {
    this.pool = [];
    this.next = 0;
    this.calm = UIController.reducedMotion();
    const layer = document.createElement('div');
    layer.className = 'touch-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 5; i++) {
      const node = document.createElement('div');
      node.className = 'touch-fx';
      for (let k = 0; k < 4; k++) {
        const spark = document.createElement('i');
        node.appendChild(spark);
      }
      layer.appendChild(node);
      this.pool.push(node);
    }
    document.body.appendChild(layer);
    document.addEventListener('pointerdown', (e) => this.show(e), { capture: true, passive: true });
  }

  show(e) {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) {
      return;
    }
    const node = this.pool[this.next];
    this.next = (this.next + 1) % this.pool.length;
    node.style.transform = 'translate3d(' + Math.round(e.clientX) + 'px,' + Math.round(e.clientY) + 'px,0)';
    /* Перезапуск анимации без принудительной раскладки (offsetWidth):
       элемент уже отыграл — отматываем его анимации в начало */
    const done = node.classList.contains('on') && !this.calm && node.getAnimations;
    const anims = done ? node.getAnimations({ subtree: true }) : [];
    if (anims.length) {
      for (let i = 0; i < anims.length; i++) {
        anims[i].currentTime = 0;
        anims[i].play();
      }
      return;
    }
    node.classList.remove('on', 'calm');
    void node.offsetWidth;
    node.classList.add('on');
    if (this.calm) {
      node.classList.add('calm');
    }
  }
}

/* Эмодзи → файл значка в assets/img (2.9.0). Сюда добавляются только
   файлы, которые уже лежат в папке: иначе в консоли будет ошибка 404 */
UIController.ICON_FILES = {
  '💣': 'booster-bomb.webp',
  '⚡': 'booster-shuffle.webp',
  '⏱': 'booster-time.webp',
  '🔄': 'booster-rotate.webp',
  '↩': 'booster-undo.webp',
  '🪙': 'coin.webp',
  '👑': 'crown.webp',
  '🔒': 'lock.webp',
  '🔥': 'icon-fire.webp',
  '📅': 'icon-calendar.webp',
  '🏆': 'icon-trophy.webp',
  '⭐': 'icon-star.webp',
  '⚠️': 'icon-warning.webp',
  '⚠': 'icon-warning.webp',
  '🎯': 'icon-target.webp',
  '👝': 'icon-pocket.webp',
  '🖼': 'icon-frame.webp',
  '💥': 'icon-boom.webp',
  '📤': 'icon-share.webp',
  '🎁': 'menu-gift.webp'
};

/* Показ режимов: пауза после входа и время на одну карточку, мс */
HubMenu.TOUR_DELAY = 1600;
HubMenu.TOUR_STEP = 1500;

class App {
  constructor() {
    this.storage = new SafeStorage(BOT_MODE ? 'putblock.bot.' : 'putblock.');
    this.bus = new EventBus();
    this.profile = new Profile(this.storage, this.bus);

    const savedLang = this.profile.getSetting('lang');
    I18N.setLang(savedLang || I18N.detect());
    if (!savedLang) {
      this.profile.setSetting('lang', I18N.lang);
    }

    this.dailyReward = new DailyReward(this.profile, this.bus);
    this.quests = new QuestManager(this.profile, this.bus);
    this.week = new WeekGoal(this.profile, this.bus);
    this.achievements = new AchievementManager(this.profile, this.bus);
    this.stats = new StatsTracker(this.profile, this.bus);
    this.level = new PlayerLevel(this.profile, this.bus);
    this.skill = new PlayerSkill(this.profile);
    this.identity = new PlayerIdentity(this.profile);
    this.rate = new RatePrompt(this.profile);
    this.transfer = new ProgressTransfer(this.profile);

    this.audio = new SoundManager({
      soundEnabled: this.profile.getSetting('sound'),
      musicEnabled: this.profile.getSetting('music'),
      useAssets: CONFIG.USE_AUDIO_ASSETS
    });
    this.haptics = new HapticManager(this.profile.getSetting('vibration'));
    this.voice = new VoicePraise(this.audio, CONFIG.VOICE_FILES);
    /* переключателя больше нет — голос похвалы включён всегда (звук всё равно
       выключается общим переключателем «Звуки») */
    this.voice.setEnabled(true);

    this.ads = new AdManager({
      enabled: CONFIG.ADS_ENABLED,
      onAdStart: () => this.onAdStart(),
      onAdEnd: () => this.onAdEnd()
    });

    this.ui = new UIController();
    this.ui.app = this;
    this.buttonFx = new ButtonFX();
    /* Слабое устройство (≤ 2 ГБ памяти, или ≤ 3 ГБ и ≤ 4 ядер) —
       облегчённый фон: без вращения лучей и лишних световых пятен */
    const mem = navigator.deviceMemory || 8;
    const cores = navigator.hardwareConcurrency || 8;
    this.weakDevice = mem <= 2 || (mem <= 3 && cores <= 4);
    this.touchFx = new TouchRipple();
    this.sprites = new SpriteCache();
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new Renderer(this.canvas, this.sprites);
    this.generator = new PieceGenerator(SHAPES);

    this.session = new GameSession({
      profile: this.profile,
      bus: this.bus,
      audio: this.audio,
      haptics: this.haptics,
      ads: this.ads,
      generator: this.generator,
      hooks: this.createHooks()
    });

    this.input = new InputController(this.canvas, this.renderer, () => this.session, {
      picked: (index) => {
        this.audio.play(index === CONFIG.TRAY_SIZE ? 'unstash' : 'pick');
        this.haptics.vibrate('tap');
      },
      preview: (lines) => this.audio.play('preview', lines),
      returned: () => this.audio.play('return'),
      /* Карман в этом наборе уже был — фигура возвращается, подсказка */
      pocketLocked: () => {
        this.audio.play('bomb_fail');
        this.ui.toast('🔒', I18N.t(this.session.pocketLeft() <= 0 ? 'pocket_empty' : 'pocket_locked'), '', 0);
      }
    });

    this.tutorial = new TutorialHints(this.profile, this.bus, this.renderer, this.canvas);
    this.atmosphere = new GameAtmosphere(document.getElementById('game'), this.renderer, this.canvas);
    this.swipeTabs = new SwipeTabs(['shop', 'rewards'], (tab, dir) => this.switchTabBySwipe(tab, dir));
    this.hub = new HubMenu(this.profile, (mode) => this.updateHubPlay(mode));
    this.minigames = new MiniGames(this);
    this.mascot = new Mascot(this);
    this.rating = new Leaderboard(this);
    this.editor = new LevelEditor(this);
    this.calendar = new DailyCalendar(this.profile);
    this.weekCard = new WeekCard(this);
    this.way = new QuestWay(this);
    this.photo = new BlockPhoto(this);
    this.petTouch = new PetTouch(this);

    this.lastResult = null;
    this.lastFrame = 0;
    this.rewardsTimer = 0;
    this.splashDone = false;
  }

  createHooks() {
    return {
      changed: () => {
        this.ui.updateHud(this.session, this.profile);
        this.renderer.dirty = true;
        this.checkRecordBeaten();
        this.explainSpecials();
      },
      cleared: (removal, lines, combo) => {
        this.renderer.addClear(removal, lines);
        /* Большое сгорание (3+ линии) или комбо ×3 — поле вздрагивает */
        if (lines && (lines.count >= 3 || combo >= 3)) {
          this.ui.thumpBoard();
        }
        /* Волна по полю — от центра сгоревших линий */
        if (lines && (lines.count >= 3 || combo >= 4)) {
          const rows = lines.rows || [];
          const cols = lines.cols || [];
          const r0 = rows.length ? rows.reduce((a, b) => a + b, 0) / rows.length : 3.5;
          const c0 = cols.length ? cols.reduce((a, b) => a + b, 0) / cols.length : 3.5;
          this.renderer.addWave(this.session.board, r0, c0);
        }
        /* Вспышка экрана: 2+ линии сразу или комбо ×3 */
        if (lines && (lines.count >= 2 || combo >= 3)) {
          this.atmosphere.flash();
        }
        this.bestMove = BestMove.note(this.bestMove, this.session.board, removal, lines, combo);
      },
      placed: (shape, row, col) => this.renderer.addPlace(shape, row, col),
      allClear: () => {
        this.ui.thumpBoard();
        this.atmosphere.flash();
      },
      offerChance: (price, reason) => this.offerChance(price, reason),
      offerRescue: (types) => this.offerRescue(types),
      praise: (id, text) => this.voice.say(id, text, I18N.lang),
      floatText: (text, r, c, accent) => this.renderer.addFloat(text, r, c, accent),
      bombed: (removal, r, c) => this.renderer.addBomb(removal, r, c),
      bombFailed: () => {
        this.ui.shakeBoard();
        this.ui.toast('!', I18N.t('bomb_hint'), '', 0);
      },
      blasted: (blasts) => {
        this.renderer.addBlasts(blasts);
        this.ui.thumpBoard();
        this.atmosphere.flash();
      },
      starsCollected: (n) => {
        this.renderer.addFloat(I18N.t('stars_got', { n: n }), CONFIG.BOARD_SIZE / 2 + 1.4, CONFIG.BOARD_SIZE / 2, true);
      },
      fogLifted: (cells) => this.renderer.addFogLift(cells),
      fell: (drops) => this.renderer.addFall(drops),
      grew: (size) => {
        this.ui.thumpBoard();
        this.atmosphere.flash();
        this.renderer.addFloat(I18N.t('grow_done', { n: size }), CONFIG.BOARD_SIZE / 2, CONFIG.BOARD_SIZE / 2, 'praise');
      },
      tideWarn: () => {
        this.renderer.addFloat(I18N.t('tide_warn'), 1, CONFIG.BOARD_SIZE / 2, true);
      },
      tideSpared: () => {
        this.ui.shakeBoard();
        this.ui.toast('⚠️', I18N.t('tide_spared'), I18N.t('tide_spared_text', { n: CONFIG.TIDE_GRACE_MOVES }), 0, 3500);
      },
      tideRose: () => {
        this.ui.thumpBoard();
        this.renderer.addTideRise();
        this.renderer.addFloat(I18N.t('tide_rose'), CONFIG.BOARD_SIZE - 1.5, CONFIG.BOARD_SIZE / 2, 'praise');
      },
      rotateFailed: () => {
        this.ui.shakeBoard();
        this.ui.toast('🔄', I18N.t('rotate_fail'), '', 0);
      },
      timeAdded: () => this.ui.bumpTimer(),
      timerChanged: () => this.ui.setTimer(this.session),
      timeUp: () => this.input.cancelDrag(),
      ended: (result) => this.onGameEnded(result)
    };
  }

  /* Время суток по часам телефона: 5–11 утро, 11–17 день,
     17–21 вечер, остальное — ночь. Только атрибут на body:
     оттенок фона меню меняет CSS, без перерисовки и нагрузки */
  static daypart(hour) {
    if (hour >= 5 && hour < 11) {
      return 'morning';
    }
    if (hour >= 11 && hour < 17) {
      return 'day';
    }
    if (hour >= 17 && hour < 21) {
      return 'evening';
    }
    return 'night';
  }

  static applyDaypart() {
    const part = App.daypart(new Date().getHours());
    if (document.body.getAttribute('data-daypart') !== part) {
      document.body.setAttribute('data-daypart', part);
    }
  }

  /* ---------- Запуск ---------- */
  init() {
    this.readDevice();
    this.friend = null;
    this.bestMove = null;
    this.seasons = new Seasons(this);
    this.extras = new Extras(this);
    /* Сохранение правили вручную — сообщаем, что подделка отклонена */
    if (this.profile.integrity) {
      setTimeout(() => this.ui.toast('⚠️', I18N.t(this.profile.integrity === 'restored' ? 'save_restored' : 'save_reset'), '', 0), 1200);
    }
    /* Память телефона: заполнена или недоступна — один тост за запуск */
    const warnStorage = () => {
      if (this.storageWarned) {
        return;
      }
      this.storageWarned = true;
      setTimeout(() => this.ui.toast('⚠️', I18N.t('storage_full_title'), I18N.t('storage_full_text'), 0, 6000), 1500);
    };
    this.storage.onFail = warnStorage;
    if (!this.profile.isPersistent()) {
      warnStorage();
    }
    this.ui.setTitle(CONFIG.GAME_TITLE, CONFIG.VERSION);
    this.ui.applyTheme(this.profile.getSetting('theme'));
    SpriteCache.symbols = false;
    I18N.applyTo(document);
    this.applySaver();
    this.seasons.apply();
    this.extras.dots();
    this.ui.syncSettings(this.profile, this.haptics.supported);
    this.ui.setCoins(this.profile.getCoins(), false);
    this.renderer.setStyle(this.profile.getSelectedSkin(), this.profile.getSetting('theme'));

    this.bindEvents();
    /* 4.8.1: запас для старых WebView без overflow: clip */
    document.body.addEventListener('scroll', () => {
      if (document.body.scrollLeft) {
        document.body.scrollLeft = 0;
      }
    }, { passive: true });
    this.bindBus();
    this.bindProfileName();
    this.initHistory();
    this.refreshMenu();
    this.runSplash();

    if (!this.profile.isPersistent()) {
      setTimeout(() => this.ui.toast('!', I18N.t('storage_unavailable'), '', 0), CONFIG.SPLASH_MS + 400);
    }

    App.registerServiceWorker();

    /* Фон меню по времени суток (утро / день / вечер / ночь) */
    App.applyDaypart();
    setInterval(() => App.applyDaypart(), 60000);

    /* Раз в минуту, пока открыто главное меню, обновляем красные точки:
       в полночь появляется новая ежедневная награда и новые задания */
    setInterval(() => {
      if (this.ui.current === 'menu' && !document.hidden) {
        this.quests.ensureToday();
        this.refreshDots();
        this.hub.render(this.profile.getSelectedSkin(), this.profile.getSetting('theme'));
      }
    }, 60000);

    this.lastFrame = performance.now();
    requestAnimationFrame((now) => this.frame(now));
  }

  /* Офлайн-работа: только на HTTPS (или localhost). При запуске
     двойным кликом (file://) браузер не поддерживает Service Worker —
     пропускаем без ошибок */
  static registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      return;
    }
    const secure = window.location.protocol === 'https:' || window.location.hostname === 'localhost';
    if (!secure) {
      return;
    }
    const register = () => {
      navigator.serviceWorker.register('sw.js').catch(() => {
        /* без офлайна игра всё равно работает */
      });
    };
    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register);
    }
  }

  /* Ярлыки приложения (долгое нажатие на иконку): index.html?start=continue|daily|blitz.
     Читаем один раз после заставки; неизвестное значение — обычное меню */
  static shortcutTarget() {
    try {
      const value = new URLSearchParams(window.location.search).get('start');
      return value === 'continue' || value === 'daily' || value === 'blitz' ? value : '';
    } catch (e) {
      return '';
    }
  }

  openShortcut(target) {
    if (target === 'continue') {
      if (this.profile.hasAnySession()) {
        this.continueLatest();
      }
    } else if (target === 'daily' || target === 'blitz') {
      this.startOrResume(target);
    }
  }

  /* 5.1: сначала «Нажми, чтобы продолжить», потом анимация со звуком:
     без касания браузер не даёт играть звук. Второе касание пропускает */
  runSplash() {
    const splash = document.getElementById('splash');
    const shortcut = App.shortcutTarget();
    let left = false;
    const leave = () => {
      if (left) {
        return;
      }
      left = true;
      timers.forEach((id) => clearTimeout(id));
      splash.removeEventListener('click', onTap);
      document.removeEventListener('keydown', onKey);
      this.audio.onGesture();
      this.ui.showScreen('menu');
      if (shortcut) {
        this.openShortcut(shortcut);
      } else {
        /* меню появляется из-под гаснущей заставки — анимация чуть позже,
           чтобы её было видно */
        this.menuEnterFx(Math.round(CONFIG.SPLASH_FADE_MS * 0.45));
      }
      splash.classList.add('fade-out');
      setTimeout(() => {
        splash.classList.remove('active');
        splash.classList.remove('fade-out');
        this.splashDone = true;
      }, CONFIG.SPLASH_FADE_MS);
    };
    const timers = [];
    let startedAt = 0;
    const onTap = () => {
      if (startedAt) {
        /* случайное двойное касание не съедает анимацию */
        if (Date.now() - startedAt > 450) {
          leave();
        }
        return;
      }
      startedAt = Date.now();
      this.audio.onGesture();
      splash.classList.add('go');
      /* время совпадает с анимацией .sp-* в style.css */
      [120, 1050, 1200, 1450, 1600, 1720].forEach((ms, step) => {
        timers.push(setTimeout(() => this.audio.play('intro', step), ms));
      });
      timers.push(setTimeout(leave, Renderer.reducedMotion ? 1200 : 2900));
    };
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        onTap();
      }
    };
    /* автотесты (file:// + ?qa) идут дальше сами, как раньше */
    if (QA_MODE) {
      splash.classList.add('go');
      setTimeout(leave, CONFIG.SPLASH_MS);
      return;
    }
    splash.addEventListener('click', onTap);
    document.addEventListener('keydown', onKey);
  }

  frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    if (this.ui.current === 'game' && !document.hidden) {
      this.session.update(dt);
      this.renderer.draw(this.session, this.input, now);
      this.atmosphere.update(this.session);
      /* Первое комбо — одна строка объяснения, один раз за всю игру */
      if (this.session.combo >= 2 && !this.profile.isTutorialDone('comboTip')) {
        this.profile.markTutorialDone('comboTip');
        this.ui.toast('🔥', I18N.t('combo_tip_title'), I18N.t('combo_tip'), 0);
      }
    }
    this.syncMusic();
    if (!this.tutorialFinished) {
      this.tutorial.update(this.session, this.input, this.ui.current === 'game', this.ui.hasModal(), now);
      this.tutorialFinished = this.tutorial.allDone() && !this.tutorial.mode;
    }
    /* Вне партии кадры каждые 100 мс, а не 60 раз в секунду
       (тест №3: пустой цикл занимал поток на 20–25%) */
    if (this.ui.current === 'game' && !document.hidden) {
      requestAnimationFrame((t) => this.frame(t));
    } else {
      setTimeout(() => requestAnimationFrame((t) => this.frame(t)), 100);
    }
  }

  /* ---------- События DOM ---------- */
  /* Нижние окна закрываются движением пальца вниз */
  bindSheets() {
    document.querySelectorAll('.modal.sheet').forEach((sheet) => {
      const body = sheet.querySelector('.modal-body');
      let y0 = null;
      let dy = 0;
      sheet.addEventListener('touchstart', (e) => {
        y0 = body.scrollTop <= 0 ? e.touches[0].clientY : null;
        dy = 0;
        sheet.style.transition = 'none';
      }, { passive: true });
      sheet.addEventListener('touchmove', (e) => {
        if (y0 === null) {
          return;
        }
        dy = Math.max(0, e.touches[0].clientY - y0);
        sheet.style.transform = dy > 6 ? 'translateY(' + dy + 'px)' : '';
      }, { passive: true });
      const end = () => {
        sheet.style.transition = 'transform 0.18s ease-out';
        sheet.style.transform = '';
        if (dy > 70) {
          this.ui.closeModal(sheet.parentNode.id);
        }
        y0 = null;
        dy = 0;
      };
      sheet.addEventListener('touchend', end, { passive: true });
      sheet.addEventListener('touchcancel', end, { passive: true });
    });
  }

  bindEvents() {
    this.bindSheets();
    document.addEventListener('click', (e) => this.onClick(e));
    /* Нажатие кнопки: звук «щелчка» и лёгкая вибрация в момент касания,
       а сама кнопка в CSS «утапливается» — как настоящая */
    document.addEventListener('pointerdown', (e) => {
      const button = e.target.closest('button, [data-action], .hub-card');
      if (!button || button.disabled || button.classList.contains('disabled')) {
        return;
      }
      this.audio.play('press');
      this.haptics.vibrate('press');
    }, { passive: true });
    document.addEventListener('change', (e) => this.onChange(e));
    document.addEventListener('contextmenu', (e) => {
      if (!App.isTextField(e.target)) {
        e.preventDefault();
      }
    });
    document.addEventListener('selectstart', (e) => {
      if (!App.isTextField(e.target)) {
        e.preventDefault();
      }
    });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
    document.addEventListener('visibilitychange', () => this.onVisibility());
    window.addEventListener('pagehide', () => this.persist());
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.onResize(), 200));
  }

  /* В полях кода переноса выделение и меню вставки разрешены */
  static isTextField(target) {
    return !!(target && target.closest && target.closest('textarea, input[type="text"]'));
  }

  bindBus() {
    this.bus.on('profile_imported', () => this.onProfileImported());
    this.bus.on('coins_changed', (data) => {
      this.ui.setCoins(data.value, data.delta > 0);
      this.refreshOpenLists();
      if (this.session.active) {
        this.ui.updateBoosters(this.session, this.profile);
      }
    });
    this.bus.on('piece_placed', () => this.pocketHelp());
    this.bus.on('pocket_used', () => {
      this.profile.markTutorialDone('pocket');
    });
    this.bus.on('boosters_changed', () => {
      if (this.session.active) {
        this.ui.updateBoosters(this.session, this.profile);
      }
      this.refreshOpenLists();
    });
    this.bus.on('achievement_unlocked', (data) => {
      /* Награда не выдаётся сама: подсказываем, где её забрать */
      /* Во время партии не мешаем: покажем после её конца */
      const show = () => this.ui.toast('🏆', I18N.t('achievement_unlocked'), data.title + ' · ' + I18N.t('achievement_claim_hint'), 0);
      if (this.session.active && !this.session.over) {
        this.deferredToasts = (this.deferredToasts || []).concat([show]);
      } else {
        show();
      }
      this.audio.play('reward');
      this.haptics.vibrate('reward');
      this.refreshOpenLists();
      this.refreshDots();
    });
    this.bus.on('quest_completed', (data) => {
      this.ui.toast('★', I18N.t('quest_completed'), data.text, 0);
      this.refreshDots();
      this.refreshOpenLists();
    });
  }

  /* Окно помощников над кнопкой. Если бомба или поворот уже выбраны,
     та же кнопка их отменяет */
  setHelpers(open) {
    const box = this.ui.el('helpers');
    box.classList.toggle('open', open);
    this.ui.el('btn-helpers').setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  toggleHelpers() {
    const s = this.session;
    if (s.bombArmed) {
      s.toggleBomb();
      return;
    }
    if (s.rotateArmed) {
      s.toggleRotate();
      return;
    }
    /* вызов другу, свои этапы и день «Без помощников»: честно говорим, а не показываем серые кнопки */
    if (s.noBoosters()) {
      this.audio.play('ui');
      this.ui.toast('⚡', I18N.t('helpers_none'), I18N.t('helpers_none_d'), 0);
      return;
    }
    const open = !this.ui.el('helpers').classList.contains('open');
    if (open) {
      if (!s.isPlaying()) {
        return;
      }
      this.input.cancelDrag();
    }
    this.setHelpers(open);
  }

  onClick(e) {
    /* Касание мимо закрывает окно помощников и нижние окна меню */
    if (!e.target.closest('#helpers')) {
      this.setHelpers(false);
    }
    if (e.target.classList && e.target.classList.contains('sheet-overlay')) {
      this.ui.closeModal(e.target.id);
      return;
    }
    const mini = e.target.closest('[data-mini]');
    if (mini) {
      this.audio.play('ui');
      const need = this.minigames.lockedUntil(mini.getAttribute('data-mini'));
      if (need) {
        this.ui.toast('🔒', I18N.t('mg_locked', { n: need }), I18N.t('mg_locked_how'), 0);
        return;
      }
      this.minigames.open(mini.getAttribute('data-mini'));
      return;
    }
    const hubTab = e.target.closest('[data-hub-index]');
    if (hubTab) {
      this.audio.play('ui');
      this.hub.stopTour();
      this.ui.closeModal('modal-modes');
      this.hub.scrollToIndex(Number(hubTab.getAttribute('data-hub-index')), true);
      return;
    }
    const card = e.target.closest('.hub-card');
    if (card) {
      if (this.hub.onCardTap(card)) {
        this.audio.play('ui');
        this.hubPlay();
      }
      return;
    }
    const target = e.target.closest('[data-action],[data-booster],[data-tab],[data-theme-choice],[data-lang-choice],[data-buy-booster],[data-skin],[data-claim-quest],[data-claim-ach],[data-pick-avatar],[data-pick-frame],[data-preview-skin],[data-acc],[data-stage]');
    if (!target || target.disabled) {
      return;
    }
    /* Откуда полетят монеты, если это кнопка «Забрать» (список потом перерисуется) */
    this.clickRect = target.getBoundingClientRect();

    if (target.hasAttribute('data-booster')) {
      this.setHelpers(false);
      this.onBooster(target.getAttribute('data-booster'));
      return;
    }

    this.audio.play('ui');
    this.haptics.vibrate('tap');

    if (target.hasAttribute('data-action')) {
      this.onAction(target.getAttribute('data-action'));
    } else if (target.hasAttribute('data-tab')) {
      this.ui.setActiveTab(target);
      this.refreshOpenLists();
    } else if (target.hasAttribute('data-theme-choice')) {
      this.setTheme(target.getAttribute('data-theme-choice'));
    } else if (target.hasAttribute('data-lang-choice')) {
      this.setLanguage(target.getAttribute('data-lang-choice'));
    } else if (target.hasAttribute('data-acc')) {
      this.mascot.use(target.getAttribute('data-acc'));
    } else if (target.hasAttribute('data-buy-booster')) {
      this.buyBooster(target.getAttribute('data-buy-booster'));
    } else if (target.hasAttribute('data-skin')) {
      this.onSkin(target.getAttribute('data-skin'));
    } else if (target.hasAttribute('data-claim-quest')) {
      this.claimQuest(target.getAttribute('data-claim-quest'));
    } else if (target.hasAttribute('data-preview-skin')) {
      this.audio.play('ui');
      this.ui.showSkinPreview(target.getAttribute('data-preview-skin'), this.profile.getSetting('theme'));
    } else if (target.hasAttribute('data-pick-frame')) {
      if (this.profile.setFrame(Number(target.getAttribute('data-pick-frame')))) {
        this.audio.play('ui');
        this.haptics.vibrate('tap');
        this.renderProfile();
        this.updateLevelBadge();
      }
    } else if (target.hasAttribute('data-pick-avatar')) {
      this.identity.setAvatar(Number(target.getAttribute('data-pick-avatar')));
      this.audio.play('ui');
      this.haptics.vibrate('tap');
      this.renderProfile();
      this.updateLevelBadge();
    } else if (target.hasAttribute('data-claim-ach')) {
      this.claimAchievement(target.getAttribute('data-claim-ach'));
    } else if (target.hasAttribute('data-stage')) {
      this.startOrResume('adventure', Number(target.getAttribute('data-stage')));
    }
  }

  /* Экономия батареи: выбор игрока, а если не выбирал — по слабости
     телефона. Отключает фоновые CSS-анимации (лучи, блики, пятна) */
  applySaver() {
    /* переключателя больше нет — экономия включается сама на слабых телефонах */
    const on = !!this.weakDevice;
    document.body.classList.toggle('lite', on);
  }

  onChange(e) {
    const input = e.target;
    if (!input || !input.hasAttribute || !input.hasAttribute('data-setting')) {
      return;
    }
    const name = input.getAttribute('data-setting');
    const value = !!input.checked;
    this.profile.setSetting(name, value);
    if (name === 'sound') {
      this.audio.setSoundEnabled(value);
      this.audio.play('ui');
    } else if (name === 'music') {
      this.audio.setMusicEnabled(value);
    } else if (name === 'voice') {
      this.voice.setEnabled(value);
      /* Включили — сразу слышно, что делает переключатель */
      if (value && this.audio.soundEnabled) {
        this.audio.play('v_great');
      } else {
        this.audio.play('ui');
      }
    } else if (name === 'vibration') {
      this.haptics.setEnabled(value);
      this.haptics.vibrate('tap');
    } else if (name === 'saver') {
      this.applySaver();
      this.audio.play('ui');
    } else if (name === 'symbols') {
      /* Значки на блоках — для тех, кто плохо различает цвета */
      SpriteCache.symbols = value;
      this.renderer.setStyle(this.profile.getSelectedSkin(), this.profile.getSetting('theme'));
      this.renderer.dirty = true;
      this.refreshOpenLists();
      this.audio.play('ui');
    }
  }

  onAction(action) {
    /* Раздел из окна «Меню» открывается вместо него, а не поверх */
    if (this.ui.topModal() === 'modal-more' && action !== 'close-modal' && action !== 'open-settings' && action !== 'report-bug') {
      this.ui.closeModal('modal-more');
      this.fromMore = true;
    }
    switch (action) {
      case 'open-more':
        this.ui.openModal('modal-more');
        break;
      case 'nav-home':
        this.fromMore = false;
        if (this.ui.current !== 'menu') {
          this.goMenu();
        }
        break;
      case 'hub-prev':
      case 'hub-next':
        this.hub.scrollToRaw(this.hub.index + 1 + (action === 'hub-next' ? 1 : -1), true);
        break;
      case 'open-mode-sheet':
        this.ui.openModal('modal-modes');
        break;
      case 'helpers':
        this.toggleHelpers();
        break;
      case 'open-settings':
        this.ui.syncSettings(this.profile, this.haptics.supported);
        this.ui.openModal('modal-settings');
        break;
      case 'close-modal':
        this.ui.closeModal(this.ui.topModal());
        break;
      case 'open-calendar':
        this.calendar.open();
        this.ui.openModal('modal-calendar');
        break;
      case 'cal-prev':
        this.calendar.shift(-1);
        break;
      case 'cal-next':
        this.calendar.shift(1);
        break;
      case 'calendar-play':
        this.ui.closeModal('modal-calendar');
        this.startOrResume('daily');
        break;
      case 'continue':
        this.continueLatest();
        break;
      case 'open-modes':
        this.ui.setDailyDone(this.profile.isDailyChallengeClaimed());
        this.ui.showScreen('modes');
        break;
      case 'back-menu':
        if (this.ui.current === 'stats' && this.statsFrom === 'profile') {
          this.statsFrom = 'menu';
          this.openProfileScreen();
          break;
        }
        this.goMenu();
        break;
      case 'back-modes':
        this.ui.showScreen('modes');
        break;
      case 'open-adventure':
        this.ui.showScreen('adventure');
        this.ui.renderStageGrid(this.profile.getMaxPassedStage());
        break;
      case 'open-rating':
        this.ui.showScreen('rating');
        this.rating.render();
        break;
      case 'mini-help':
        if (this.minigames.current) {
          this.minigames.current.pause();
        }
        if (this.minigames.currentId) {
          MiniHelp.show(this.minigames, this.minigames.currentId, null);
        }
        break;
      case 'open-shop':
        this.mascot.trial = '';
        this.ui.showScreen('shop');
        this.refreshOpenLists();
        break;
      case 'open-rewards':
        this.openRewards();
        break;
      case 'open-stats':
        /* Из профиля «Назад» ведёт обратно в профиль */
        this.statsFrom = this.ui.current === 'profile' ? 'profile' : 'menu';
        this.ui.showScreen('stats');
        this.refreshOpenLists();
        document.querySelector('#stats .scroll-area').scrollTop = 0;
        break;
      case 'start-classic':
        this.startOrResume('classic');
        break;
      case 'start-blitz':
        this.startOrResume('blitz');
        break;
      case 'start-daily':
        this.startOrResume('daily');
        break;
      case 'pause':
        this.pauseGame();
        break;
      case 'resume':
        this.ui.closeModal('modal-pause');
        this.session.setPaused(false);
        break;
      case 'restart':
        this.ui.confirm(I18N.t('confirm_restart'), () => this.restartGame());
        break;
      case 'to-menu':
        this.leaveToMenu();
        break;
      case 'share-result': {
        const btn = document.getElementById('btn-share-result');
        if (btn.disabled) {
          break;
        }
        btn.disabled = true;
        ResultShare.share(this.lastResult).then((how) => {
          btn.disabled = false;
          if (how === 'saved') {
            btn.textContent = I18N.t('share_saved');
            setTimeout(() => {
              UIController.setIconText(btn, '📤 ' + I18N.t('share_short'));
            }, 2200);
          }
        });
        break;
      }
      case 'retry':
        if (this.lastResult.mode === 'custom' && this.friend) {
          this.afterResult(() => this.startFriend(this.friend.seed, this.friend.rival));
          break;
        }
        if (this.lastResult.mode === 'custom') {
          this.afterResult(() => this.startCustom(this.customLevel));
          break;
        }
        this.afterResult(() => this.startGame(this.lastResult.mode, this.lastResult.stage, { easy: !!this.lastResult.easy }));
        break;
      case 'retry-easy':
        this.afterResult(() => this.startGame('adventure', this.lastResult.stage, { easy: true }));
        break;
      case 'next-stage':
        this.afterResult(() => this.startGame('adventure', this.lastResult.stage + 1));
        break;
      case 'claim-daily':
        this.claimDaily();
        break;
      case 'confirm-yes':
        this.ui.resolveConfirm(true);
        break;
      case 'confirm-no':
        this.ui.resolveConfirm(false);
        break;
      case 'ad-double-coins':
        this.doubleCoinsByAd();
        break;
      case 'hub-play':
        this.hubPlay();
        break;
      case 'chest-later':
        this.postponeChest();
        break;
      case 'chest-open':
        this.onChestButton();
        break;
      case 'open-chest':
        if (this.level.pending.length > 0) {
          this.showLevelUp(this.level.peekChest());
        }
        break;
      case 'close-skin-preview':
        this.ui.closeSkinPreview();
        break;
      case 'mini-goal-claim':
        if (this.minigames.claimGoal()) {
          this.audio.play('coin');
          this.haptics.vibrate('reward');
          this.ui.flyCoins(this.clickRect);
          this.ui.confetti(this.clickRect);
          this.minigames.renderGoal();
        }
        break;
      case 'open-minigames':
        this.ui.showScreen('minigames');
        this.minigames.renderList();
        document.querySelector('#minigames .scroll-area').scrollTop = 0;
        break;
      case 'open-editor':
        this.editor.open();
        document.getElementById('editor-root').scrollTop = 0;
        break;
      case 'prestige':
        this.ui.confirm(I18N.t('prestige_ask', { c: PlayerLevel.PRESTIGE_COINS }), () => {
          if (this.level.doPrestige()) {
            this.audio.play('record');
            this.haptics.vibrate('reward');
            this.renderProfile();
            this.updateLevelBadge();
            this.ui.toast('⭐', I18N.t('prestige_done'), '', PlayerLevel.PRESTIGE_COINS);
          }
        });
        break;
      case 'back-minigames':
        this.closeMini();
        break;
      case 'open-profile':
        this.openProfileScreen();
        break;
      case 'pf-random':
        this.identity.setName(PlayerIdentity.randomName(this.identity.data().name));
        this.renderProfile();
        this.updateLevelBadge();
        break;
      case 'rate-yes':
        this.rate.markRated();
        this.ui.closeModal('modal-rate');
        break;
      case 'rate-later':
        this.ui.closeModal('modal-rate');
        break;
      case 'chance-buy':
        this.buyChance();
        break;
      case 'chance-ad':
        this.chanceByAd();
        break;
      case 'chance-no':
        this.declineChance();
        break;
      case 'rescue-no':
        this.ui.closeModal('modal-rescue');
        this.session.declineRescue();
        break;
      case 'open-transfer':
        this.openTransfer();
        break;
      case 'report-bug':
        this.reportBug();
        break;
      case 'copy-code':
        this.copyCode();
        break;
      case 'paste-code':
        this.pasteCode();
        break;
      case 'import-code':
        this.importCode();
        break;
      default:
        break;
    }
  }

  /* 2.9.0: анимация входа в меню (1 с) и показ режимов.
     В «Экономии батареи» и при «уменьшить движение» — без анимаций */
  menuEnterFx(delay) {
    const menu = document.getElementById('menu');
    const calm = document.body.classList.contains('lite') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.hub.stopTour();
    if (calm || !menu) {
      return;
    }
    const wait = delay || 0;
    menu.style.setProperty('--menu-fx-delay', wait + 'ms');
    menu.classList.remove('menu-enter');
    void menu.offsetWidth;
    menu.classList.add('menu-enter');
    clearTimeout(this.menuFxTimer);
    this.menuFxTimer = setTimeout(() => menu.classList.remove('menu-enter'), 1300 + wait);
    /* 3.1.0: карточки больше не листаются сами — меню спокойное,
       все режимы видны в окне кнопки «Режим» */
  }

  /* 5.2: «Отзыв или баг» — общая форма студии, открывается в браузере.
     С ответом уходят только версия игры и модель телефона */
  reportBug() {
    if (navigator.onLine === false) {
      this.ui.toast('⚠️', I18N.t('report_bug'), I18N.t('report_bug_offline'), 0, 4000);
      return;
    }
    const link = document.createElement('a');
    link.href = 'https://tally.so/r/0VPAqQ?game=' + encodeURIComponent('Put Block') + '&version=' + CONFIG.VERSION + '&device=' + encodeURIComponent(this.deviceName || '');
    link.target = '_blank';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  /* Модель телефона: новый Chrome отдаёт её только по запросу */
  readDevice() {
    const m = /Android [^;)]+; ([^;)]+)/.exec(navigator.userAgent);
    this.deviceName = m && m[1] !== 'K' ? m[1].slice(0, 60) : '';
    const ua = navigator.userAgentData;
    if (ua && ua.getHighEntropyValues) {
      ua.getHighEntropyValues(['model', 'platformVersion']).then((v) => {
        this.deviceName = ((v.model || '') + ' ' + v.platform + ' ' + v.platformVersion).trim().slice(0, 60);
      }).catch(() => {});
    }
  }

  /* ---------- Навигация ---------- */
  closeMini() {
    this.minigames.close();
    /* «Один ход» открывали прямо из меню — туда и вернёмся */
    if (this.extras.fromMenu) {
      this.goMenu();
      return;
    }
    this.ui.showScreen('minigames');
    this.minigames.renderList();
  }

  goMenu() {
    this.minigames.close();
    this.extras.fromMenu = false;
    this.extras.dots();
    this.seasons.dot();
    this.stopRewardsTimer();
    this.refreshMenu();
    this.ui.showScreen('menu');
    /* Раздел открывали из окна «Меню» — «Назад» возвращает в него */
    if (this.fromMore) {
      this.fromMore = false;
      this.ui.openModal('modal-more');
    }
    /* Сундук, который не успели показать в игре */
    if (this.level.pending.length > 0 && !this.ui.isOpen('modal-level') && !this.chestShownInMenu) {
      this.chestShownInMenu = true;
      setTimeout(() => {
        if (this.ui.current === 'menu' && !this.ui.hasModal()) {
          this.showLevelUp(this.level.peekChest());
        }
      }, 500);
    }
  }

  openProfileScreen() {
    this.ui.showScreen('profile');
    this.renderProfile();
    document.querySelector('#profile .scroll-area').scrollTop = 0;
  }

  refreshMenu() {
    this.mascot.render();
    this.rating.updateBadge();
    this.updateLevelBadge();
    this.hub.render(this.profile.getSelectedSkin(), this.profile.getSetting('theme'));
    this.ui.setContinueVisible(this.profile.hasAnySession());
    this.ui.setCoins(this.profile.getCoins(), false);
    this.refreshDots();
    this.minigames.updateDot();
  }

  refreshDots() {
    this.ui.setDots(this.dailyReward.canClaim(), this.quests.hasClaimable() || this.week.hasClaimable(), this.achievements.hasClaimable());
  }

  openRewards() {
    this.ui.showScreen('rewards');
    this.refreshOpenLists();
    this.stopRewardsTimer();
    this.rewardsTimer = setInterval(() => {
      if (this.ui.current !== 'rewards') {
        this.stopRewardsTimer();
        return;
      }
      if (this.quests.ensureToday()) {
        this.ui.renderQuests(this.quests);
      }
      this.ui.renderDaily(this.dailyReward);
      this.ui.renderQuestTimer(this.quests);
      this.refreshDots();
    }, 1000);
  }

  stopRewardsTimer() {
    if (this.rewardsTimer) {
      clearInterval(this.rewardsTimer);
      this.rewardsTimer = 0;
    }
  }

  /* Перерисовка открытых списков магазина и наград */
  refreshOpenLists() {
    if (this.ui.current === 'shop') {
      if (this.ui.activeTab('shop') === 'shop-acc') {
        this.mascot.renderShop();
      } else if (this.ui.activeTab('shop') === 'shop-skins') {
        this.ui.renderShopSkins(this.profile, this.profile.getSetting('theme'));
      } else {
        this.ui.renderShopBoosters(this.profile);
      }
    } else if (this.ui.current === 'rewards') {
      this.ui.renderDaily(this.dailyReward);
      this.ui.renderQuests(this.quests);
      this.weekCard.render();
      this.ui.renderAchievements(this.achievements);
      this.refreshDots();
    } else if (this.ui.current === 'stats') {
      this.ui.renderStats(this.stats.getSummary());
    } else if (this.ui.current === 'profile') {
      this.renderProfile();
    }
  }

  /* ---------- Партии ---------- */
  startOrResume(mode, stage) {
    const saved = this.profile.getSession(mode);
    if (saved && (mode !== 'adventure' || saved.stage === stage)) {
      this.resumeSession(saved);
      return;
    }
    this.startGame(mode, stage);
  }

  continueLatest() {
    const saved = this.profile.getLatestSession();
    if (saved) {
      this.resumeSession(saved);
    } else {
      this.refreshMenu();
    }
  }

  prepareGameScreen() {
    this.fromMore = false;
    this.hideGoalCard();
    this.recordWatch = null;
    clearTimeout(this.recordTimer);
    this.ui.el('record-banner').hidden = true;
    this.ui.scoreTweenAllowed = false;
    setTimeout(() => {
      this.ui.scoreTweenAllowed = true;
    }, 300);
    this.stopRewardsTimer();
    this.ui.closeAllModals();
    this.input.reset();
    this.setHelpers(false);
    this.renderer.clearEffects();
    this.ui.lastScore = 0;
    this.ui.showScreen('game');
    this.renderer.resize();
  }

  startGame(mode, stage, extra) {
    this.bestMove = null;
    this.gameStartedAt = Date.now();
    this.prepareGameScreen();
    this.level.sessionXp = 0;
    this.session.tuning = Object.assign({}, this.skill.tuning(), { first: this.profile.section('stats').gamesPlayed === 0 });
    this.session.start(mode, Object.assign({ stage: stage }, extra || {}));
    /* плашки режима (таймер, цель) могли занять строку — поле подстраивается */
    this.renderer.resize();
    this.renderer.dirty = true;
    this.gameStartedAt = Date.now();
    this.showGoalCard();
    this.showPocketTip();
  }

  /* 4.0: игроки не понимали, что такое карман. В первой же партии, после
     третьей фигуры, показываем: фигура сама летит в карман, рядом слова */
  showPocketTip() {
    /* вызывается при старте партии: сам показ ждёт хода игрока */
    this.pocketNudged = false;
  }

  /* Свободная фигура для показа: та, что ближе к карману */
  pocketPiece(unfitOnly) {
    const s = this.session;
    for (let i = s.tray.length - 1; i >= 0; i--) {
      if (s.canStash(i) && (!unfitOnly || !s.canPieceFit(i))) {
        return i;
      }
    }
    return -1;
  }

  pocketDemo(index, title, text) {
    this.ui.toast('👝', I18N.t(title), I18N.t(text), 0, 5200, () => {
      const now = performance.now();
      this.renderer.pocketHintUntil = now + 5000;
      this.renderer.pocketDemo = { index: index, t0: now + 200 };
      this.renderer.dirty = true;
    });
  }

  /* После каждой поставленной фигуры: первый показ и помощь на тесном поле */
  pocketHelp() {
    const s = this.session;
    if (!s.active || s.over || s.pocket || this.ui.current !== 'game') {
      return;
    }
    const tut = this.profile.data.tutorial;
    const run = (first) => setTimeout(() => {
      const index = this.pocketPiece(!first);
      if (index === -1 || this.ui.current !== 'game' || this.ui.hasModal() || s !== this.session || s.over || s.pocket || this.input.drag) {
        return;
      }
      if (first) {
        if (!this.profile.isTutorialDone('pocket')) {
          this.profile.markTutorialDone('pocket');
          this.pocketDemo(index, 'pocket_tip_title', 'pocket_tip_text');
        }
      } else {
        this.pocketNudged = true;
        tut.pocketNudge = (tut.pocketNudge || 0) + 1;
        this.profile.save();
        this.pocketDemo(index, 'pocket_nudge_title', 'pocket_nudge_text');
      }
    }, 900);
    if (!this.profile.isTutorialDone('pocket')) {
      if (s.moves >= 3) {
        run(true);
      }
    } else if (!this.pocketNudged && (tut.pocketNudge || 0) < 4 && this.pocketPiece(true) !== -1) {
      run(false);
    }
  }

  resumeSession(saved) {
    this.bestMove = null;
    this.prepareGameScreen();
    this.level.sessionXp = 0;
    this.session.tuning = Object.assign({}, this.skill.tuning(), { first: this.profile.section('stats').gamesPlayed === 0 });
    this.session.restore(saved);
    this.renderer.resize();
    if (!this.session.over) {
      this.session.setPaused(false);
    }
    this.ui.lastScore = this.session.score;
    this.renderer.dirty = true;
  }

  /* Свой этап из редактора или по коду */
  startFriend(seed, rival) {
    this.ui.closeAllModals();
    this.friend = { seed: seed, rival: rival };
    this.startGame('custom', 0, { level: { friend: seed } });
  }

  startCustom(level) {
    this.friend = null;
    this.customLevel = level;
    this.startGame('custom', 0, { level: LevelCode.build(level) });
  }

  restartGame() {
    const mode = this.session.mode;
    if (mode === 'custom' && this.friend) {
      this.startFriend(this.friend.seed, this.friend.rival);
      return;
    }
    if (mode === 'custom') {
      this.startCustom(this.customLevel);
      return;
    }
    const stage = this.session.stage;
    this.profile.clearSession(mode);
    this.startGame(mode, stage);
  }

  pauseGame() {
    if (!this.session.active || this.session.over || this.session.awaitingChance) {
      return;
    }
    this.input.cancelDrag();
    this.session.setPaused(true);
    if (!this.ui.isOpen('modal-pause')) {
      this.ui.openModal('modal-pause');
    }
  }

  leaveToMenu(noAd) {
    const fromResult = this.ui.isOpen('modal-result') && !noAd;
    this.ui.closeAllModals();
    this.input.reset();
    const custom = this.session.mode === 'custom' && !this.friend;
    this.session.leave();
    if (custom) {
      /* Свой этап возвращает в редактор, а не в меню */
      this.refreshMenu();
      this.editor.open();
      return;
    }
    this.goMenu();
    if (fromResult) {
      this.ads.showInterstitialAd();
    }
  }

  afterResult(next) {
    if (!this.lastResult) {
      return;
    }
    this.ui.closeAllModals();
    next();
    this.ads.showInterstitialAd();
  }

  onGameEnded(result) {
    this.lastResult = result;
    if (result.mode === 'custom') {
      /* Тренировка: без опыта, навыка, звёзд и рекордов */
      if (result.win && !this.friend) {
        this.editor.passed(LevelCode.encode(this.customLevel));
      } else {
        this.renderer.startGameOverFx();
      }
      result.stars = 0;
      this.input.reset();
      setTimeout(() => {
        if (this.lastResult === result) {
          this.ui.showResult(result, false);
          this.showResultLevel(0);
        }
      }, 600);
      return;
    }
    if (this.deferredToasts && this.deferredToasts.length) {
      const list = this.deferredToasts;
      this.deferredToasts = [];
      setTimeout(() => list.forEach((f) => f()), 1500);
    }
    /* Один раз после второй партии — подсказка про «Значки на блоках» */
    const tut = this.profile.data.tutorial;
    if (false) {
      tut.symbolsTip = true;
      this.profile.save();
      /* совет — в карточке итога, а не тостом поверх логотипа меню */
      this.ui.forcedTip = '◆ ' + I18N.t('symbols_tip_title') + ' ' + I18N.t('symbols_tip');
    }
    if (result.mode === 'classic') {
      setTimeout(() => this.rating.check(), 2600);
    }
    /* Анализ игры: партия влияет на рейтинг навыка */
    this.skill.record(result, result.moves || 0, result.lines || 0);
    /* Звёзды за партию — в альбом; новые рамки — тостом */
    const opened = this.profile.addStars(result.stars || 0);
    for (let i = 0; i < opened.length; i++) {
      this.ui.toast('🖼', I18N.t('album_new_frame'), I18N.t('album_need', { n: ALBUM_FRAMES[opened[i]].stars }), 0);
    }
    if (opened.length > 0) {
      this.updateLevelBadge();
    }
    this.input.reset();
    this.refreshDots();
    const xpGained = this.level.sessionXp;
    this.level.sessionXp = 0;
    /* Поражение — поле гаснет волной, итог чуть позже */
    const lose = !result.win && !result.newRecord;
    if (lose) {
      this.renderer.startGameOverFx();
    }
    setTimeout(() => {
      if (this.lastResult === result) {
        this.ui.showResult(result, this.ads.isRewardedAvailable());
        this.showResultLevel(xpGained);
      }
    }, lose && !Renderer.reducedMotion ? 750 : 450);
    /* После анимаций экрана результата: сундук за уровень,
       иначе (после победы или рекорда) — «Нравится игра?» */
    setTimeout(() => {
      if (this.lastResult !== result || !this.ui.isOpen('modal-result') || this.ui.topModal() !== 'modal-result') {
        return;
      }
      /* Сундук за уровень больше не открывается поверх итога (было много
         окон подряд): его ждёт красная точка на значке уровня в меню */
      const positive = (result.win || result.newRecord) && this.rate.registerPositive();
      if (positive && this.level.pending.length === 0) {
        this.rate.markShown();
        this.ui.openModal('modal-rate');
      }
    }, 3400);
  }

  /* ---------- Уровень игрока ---------- */
  updateLevelBadge() {
    const info = this.level.info();
    this.ui.el('level-num').textContent = I18N.t('profile') + ' · ' + I18N.t('level_short', { n: info.level });
    const avatar = this.ui.el('menu-avatar');
    avatar.textContent = this.identity.initial();
    avatar.setAttribute('data-avatar', String(this.identity.data().avatar));
    avatar.setAttribute('data-frame', ALBUM_FRAMES[this.profile.getFrame()].id);
    this.ui.el('level-fill').style.transform = 'scaleX(' + info.ratio.toFixed(3) + ')';
    this.ui.el('level-badge').setAttribute('aria-label', I18N.t('level_reached', { n: info.level }));
    this.ui.el('level-dot').hidden = this.level.pending.length === 0;
    this.ui.el('level-badge').setAttribute('aria-label', I18N.t('profile') + ': ' + this.identity.data().name + ', ' + I18N.t('level_reached', { n: info.level }));
  }

  /* ---------- Профиль игрока ---------- */
  renderProfile() {
    const id = this.identity.data();
    const info = this.level.info();
    const avatar = this.ui.el('pf-avatar');
    avatar.textContent = this.identity.initial();
    avatar.setAttribute('data-avatar', String(id.avatar));
    avatar.setAttribute('data-frame', ALBUM_FRAMES[this.profile.getFrame()].id);
    this.renderAlbum(id);
    const input = this.ui.el('pf-name');
    if (document.activeElement !== input) {
      input.value = id.name;
    }
    /* После престижа звание не падает: оно уже заслужено */
    const stars = this.level.data().prestige || 0;
    const top = stars > 0 ? Math.max(info.level, PlayerLevel.PRESTIGE_LEVEL) : info.level;
    const rank = PlayerIdentity.rankFor(top);
    UIController.setIconText(this.ui.el('pf-rank'), I18N.t(rank.key) + (stars > 0 ? ' ⭐ ' + stars : ''));
    this.ui.el('pf-prestige').hidden = !this.level.canPrestige();
    this.ui.el('pf-prestige-hint').textContent = this.level.canPrestige() ? I18N.t('prestige_hint', { c: PlayerLevel.PRESTIGE_COINS }) : I18N.t('prestige_from', { n: PlayerLevel.PRESTIGE_LEVEL });
    const since = id.since ? id.since.split('-').reverse().join('.') : '';
    this.ui.el('pf-since').textContent = since ? I18N.t('profile_since', { d: since }) : '';
    const dots = document.querySelectorAll('#pf-colors [data-pick-avatar]');
    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.toggle('selected', Number(dots[i].getAttribute('data-pick-avatar')) === id.avatar);
    }

    this.ui.el('pf-level').textContent = String(info.level);
    this.ui.el('pf-fill').style.transform = 'scaleX(' + info.ratio.toFixed(3) + ')';
    this.ui.el('pf-xp').textContent = I18N.t('profile_xp', { cur: UIController.num(info.xp), need: UIController.num(info.need) });
    const next = PlayerLevel.rewardFor(info.level + 1);
    this.ui.el('pf-next').textContent = I18N.t(next.booster ? 'profile_next_chest_booster' : 'profile_next_chest', { n: next.level, c: next.coins });
    const chest = this.ui.el('pf-chest');
    chest.hidden = this.level.pending.length === 0;
    chest.textContent = I18N.t('profile_open_chests', { n: this.level.pending.length });

    const summary = this.stats.getSummary();
    this.ui.el('pf-rec').textContent = UIController.num(this.profile.getRecord('classic'));
    this.ui.el('pf-stages').textContent = UIController.num(this.profile.getMaxPassedStage());
    const ach = this.achievements.getList();
    this.ui.el('pf-ach').textContent = ach.filter((a) => a.unlocked).length + ' / ' + ach.length;
    this.ui.el('pf-lines').textContent = UIController.num(summary.linesTotal || 0);

    const list = this.ui.el('pf-ranks');
    UIController.clear(list);
    for (let i = 0; i < PLAYER_RANKS.length; i++) {
      const r = PLAYER_RANKS[i];
      const item = UIController.make('li', 'pf-rank-item');
      item.classList.toggle('current', r === rank);
      item.classList.toggle('reached', top >= r.level);
      item.appendChild(UIController.make('b', '', I18N.t(r.key)));
      item.appendChild(UIController.make('span', '', I18N.t('profile_rank_from', { n: r.level })));
      list.appendChild(item);
    }
  }

  /* Альбом звёзд: рамки аватара (закрытые показывают, сколько звёзд нужно) */
  renderAlbum(id) {
    const stars = this.profile.getStars();
    UIController.setIconText(this.ui.el('pf-album-stars'), I18N.t('album_stars', { n: UIController.num(stars) }) + ' ⭐');
    const list = this.ui.el('pf-frames');
    UIController.clear(list);
    for (let i = 0; i < ALBUM_FRAMES.length; i++) {
      const frame = ALBUM_FRAMES[i];
      const open = stars >= frame.stars;
      const button = UIController.make('button', 'pf-frame');
      button.type = 'button';
      button.classList.toggle('locked', !open);
      button.classList.toggle('selected', this.profile.getFrame() === i);
      if (open) {
        button.setAttribute('data-pick-frame', String(i));
        button.setAttribute('aria-label', I18N.t('album_choose'));
      }
      /* В рамке — звезда (у закрытой серая): так сразу понятно,
         что это награды альбома, а не копии аватара (тест №7) */
      const av = UIController.make('span', 'avatar avatar-mini', '★');
      av.setAttribute('data-avatar', String(id.avatar));
      av.setAttribute('data-frame', frame.id);
      button.appendChild(av);
      button.appendChild(UIController.make('span', 'pf-frame-need', open ? '' : I18N.t('album_need', { n: frame.stars })));
      list.appendChild(button);
    }
  }

  /* Имя: сохраняем при выходе из поля или по «Готово» на клавиатуре */
  bindProfileName() {
    const input = this.ui.el('pf-name');
    const save = () => {
      if (!this.identity.setName(input.value)) {
        input.value = this.identity.data().name;
        return;
      }
      input.value = this.identity.data().name;
      this.renderProfile();
      this.updateLevelBadge();
    };
    input.addEventListener('change', save);
    input.addEventListener('blur', save);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        input.blur();
      }
    });
  }

  /* Полоска опыта на экране результата: заполняется от прошлого значения */
  showResultLevel(xpGained) {
    const info = this.level.info();
    const fill = this.ui.el('result-level-fill');
    const leveled = xpGained > info.xp;
    const before = leveled ? 0 : Math.max(0, (info.xp - xpGained) / info.need);
    this.ui.el('result-level-num').textContent = String(info.level);
    this.ui.el('result-xp').textContent = xpGained > 0 ? I18N.t('xp_gain', { n: xpGained }) : '';
    fill.style.transition = 'none';
    fill.style.transform = 'scaleX(' + before.toFixed(3) + ')';
    void fill.offsetWidth;
    fill.style.transition = '';
    setTimeout(() => {
      fill.style.transform = 'scaleX(' + info.ratio.toFixed(3) + ')';
    }, 1700);
  }

  showLevelUp(reward) {
    if (!reward) {
      return;
    }
    this.chestReward = reward;
    const modal = this.ui.el('modal-level');
    modal.classList.remove('opened');
    this.ui.el('level-reached').textContent = I18N.t('level_reached', { n: reward.level });
    const opened = this.minigames.openedAt(reward.level);
    const games = this.ui.el('level-games');
    games.hidden = opened.length === 0;
    games.textContent = opened.length ? I18N.t('mg_opened', { a: opened.map((id) => I18N.t('mg_' + id)).join(', ') }) : '';
    this.ui.el('chest-coins').textContent = '+' + reward.coins;
    const boosterItem = this.ui.el('chest-booster-item');
    boosterItem.hidden = !reward.booster;
    if (reward.booster) {
      this.ui.el('chest-booster').src = 'assets/img/booster-' + reward.booster + '.webp';
    }
    this.ui.el('btn-chest').textContent = I18N.t('chest_open');
    this.ui.el('btn-chest-later').hidden = false;
    this.audio.play('win');
    this.ui.openModal('modal-level');
  }

  onChestButton() {
    const modal = this.ui.el('modal-level');
    if (!modal.classList.contains('opened')) {
      modal.classList.add('opened');
      this.audio.play('reward');
      this.haptics.vibrate('reward');
      this.ui.el('btn-chest').textContent = I18N.t('chest_take');
      this.ui.el('btn-chest-later').hidden = true;
      return;
    }
    this.closeChest();
  }

  /* «Забрать»: только сейчас монеты и бустер попадают игроку */
  closeChest() {
    const rect = this.ui.el('chest-wrap').getBoundingClientRect();
    if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.ui.coinHoldUntil = performance.now() + 650;
    }
    this.level.claimChest();
    this.ui.closeModal('modal-level');
    this.ui.flyCoins(rect);
    this.updateLevelBadge();
    if (this.ui.current === 'profile') {
      this.renderProfile();
    }
    const next = this.level.peekChest();
    if (next) {
      setTimeout(() => this.showLevelUp(next), 300);
    }
  }

  /* Закрыть без получения (кнопка «Назад»): сундук останется,
     его можно открыть позже по значку уровня в меню */
  postponeChest() {
    this.ui.closeModal('modal-level');
    this.updateLevelBadge();
  }

  /* ---------- Карточка цели на старте этапа / вызова дня ---------- */
  showGoalCard() {
    const s = this.session;
    const tide = s.mode === 'tide';
    /* «Блиц» объясняем только в первой партии */
    const tut = this.profile.data.tutorial;
    /* «Блиц» объясняем в первых трёх партиях этого режима */
    const seen = Math.max(tut.blitzSeen || 0, tut.blitz ? 1 : 0);
    const blitz = s.mode === 'blitz' && seen < 3;
    if (blitz) {
      tut.blitz = true;
      tut.blitzSeen = seen + 1;
      this.profile.save();
    }
    const grow = s.mode === 'grow';
    if (!tide && !blitz && !grow && (!s.goal || (s.mode !== 'adventure' && s.mode !== 'daily' && s.mode !== 'custom'))) {
      return;
    }
    const card = this.ui.el('goal-card');
    let title = s.mode === 'adventure' ? I18N.t('stage', { n: s.stage }) : I18N.t(s.mode === 'custom' ? 'editor_level' : 'mode_daily');
    const items = this.ui.el('goal-card-items');
    let text = '';
    let extra = '';
    if (grow) {
      title = I18N.t('mode_grow');
      text = I18N.t('mode_grow_desc');
      extra = I18N.t('grow_tip');
      UIController.clear(items);
    } else if (tide) {
      title = I18N.t('mode_tide');
      text = I18N.t('mode_tide_desc');
      extra = I18N.t('tide_tip');
      UIController.clear(items);
    } else if (blitz) {
      title = I18N.t('mode_blitz');
      text = I18N.t('mode_blitz_desc');
      extra = I18N.t('blitz_tip');
      UIController.clear(items);
    } else if (s.goal.type === 'score') {
      text = I18N.t('goal_card_score', { n: UIController.num(s.goal.target) });
      UIController.clear(items);
    } else if (s.goal.type === 'ice') {
      text = I18N.t('goal_card_ice', { n: s.goal.target });
      extra = I18N.t('goal_card_ice_hint');
      UIController.clear(items);
    } else if (s.goal.type === 'paint') {
      text = I18N.t('goal_card_paint', { n: s.goal.cells.length });
      extra = I18N.t('goal_card_paint_hint');
      UIController.clear(items);
    } else {
      text = I18N.t('goal_card_crystals');
      extra = I18N.t('crystals_tip');
      /* Копия значков цели без innerHTML: клонируем готовые узлы */
      UIController.clear(items);
      const src = this.ui.el('goal-items').childNodes;
      for (let i = 0; i < src.length; i++) {
        items.appendChild(src[i].cloneNode(true));
      }
    }
    if (!s.dailyRule && (s.fog || s.gravity)) {
      extra = [s.fog ? I18N.t('rule_fog') : '', s.gravity ? I18N.t('rule_gravity') : ''].filter((v) => v).join('. ');
    }
    if (s.dailyRule) {
      extra = I18N.t('rule_title') + ': ' + I18N.t('rule_' + s.dailyRule);
    }
    this.ui.el('goal-card-title').textContent = title;
    this.ui.el('goal-card-text').textContent = text;
    const extraNode = this.ui.el('goal-card-extra');
    extraNode.textContent = extra;
    extraNode.hidden = !extra;
    card.hidden = false;
    card.classList.remove('show');
    void card.offsetWidth;
    card.classList.add('show');
    clearTimeout(this.goalCardTimer);
    const showFor = extra ? 3000 : 2000;
    /* Пока игрок читает карточку, время Блица не идёт */
    s.timerHoldUntil = Date.now() + showFor;
    card.style.animationDuration = showFor + 'ms';
    this.goalCardTimer = setTimeout(() => {
      card.hidden = true;
    }, showFor);
  }

  hideGoalCard() {
    clearTimeout(this.goalCardTimer);
    this.ui.el('goal-card').hidden = true;
  }

  /* Мелодия по экрану: в игре — своя для каждого режима, иначе — мелодия меню.
     Громкость слоёв растёт вместе с «жаром» комбо. Только сравнения — дёшево */
  syncMusic() {
    const inGame = this.ui.current === 'game' && this.session.active && !this.session.over;
    const track = inGame ? ({ tide: 'blitz', grow: 'classic', custom: 'adventure' }[this.session.mode] || this.session.mode) : 'menu';
    if (track !== this.musicTrack) {
      this.musicTrack = track;
      this.audio.setTrack(track);
    }
    const level = inGame ? GameAtmosphere.feverLevel(this.session.combo) : 0;
    if (level !== this.musicLevel) {
      this.musicLevel = level;
      this.audio.setMusicIntensity(level);
    }
    /* Пауза: музыка не обрывается, а уходит на фон (тест звука №1) */
    this.audio.setMusicDim(inGame && this.session.paused ? 0.35 : 1);
  }

  /* ---------- «Ещё шанс» ---------- */
  offerChance(price, reason) {
    this.input.cancelDrag();
    const chanceText = document.querySelector('#modal-chance [data-i18n="chance_text"]');
    if (chanceText) {
      chanceText.textContent = I18N.t(reason === 'tide' ? 'chance_text_tide' : 'chance_text');
    }
    /* Схема на окне: для Прилива — три верхних ряда, иначе центр 4×4 */
    const demo = document.querySelectorAll('#modal-chance .chance-demo i');
    for (let i = 0; i < demo.length; i++) {
      const r = Math.floor(i / 8);
      const c = i % 8;
      const free = reason === 'tide' ? r < 3 : (r >= 2 && r <= 5 && c >= 2 && c <= 5);
      demo[i].classList.toggle('free', free);
    }
    this.ui.closeModal('modal-pause');
    const enough = this.profile.getCoins() >= price;
    /* Монет не хватает и рекламы нет — окно было бы тупиком с серой
       кнопкой: сразу переходим к итогу партии */
    if (!enough && !this.ads.isRewardedAvailable()) {
      setTimeout(() => {
        if (this.session.awaitingChance) {
          this.session.declineChance();
        }
      }, 450);
      return;
    }
    this.ui.el('chance-price').textContent = String(price);
    const buy = this.ui.el('btn-chance-buy');
    buy.disabled = !enough;
    buy.classList.toggle('disabled', !enough);
    this.ui.el('chance-need').hidden = enough;
    /* Кнопка рекламы появится сама, когда реклама будет включена (ADS_ENABLED) */
    this.ui.el('btn-chance-ad').hidden = !this.ads.isRewardedAvailable();
    /* Небольшая пауза, чтобы игрок увидел заполненное поле */
    setTimeout(() => {
      if (this.session.awaitingChance && this.ui.current === 'game') {
        this.ui.openModal('modal-chance');
      }
    }, 450);
  }

  /* 2.9.0: «Ходов нет!» — кнопки помощников из запаса */
  offerRescue(types) {
    this.input.cancelDrag();
    this.ui.closeModal('modal-pause');
    const list = this.ui.el('rescue-list');
    list.textContent = '';
    types.forEach((type) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'menu-btn primary rescue-btn';
      const icon = document.createElement('img');
      icon.className = 'rescue-icon';
      icon.src = 'assets/img/booster-' + type + '.webp';
      icon.alt = '';
      const name = document.createElement('span');
      name.textContent = I18N.t('booster_' + type);
      const count = document.createElement('span');
      count.className = 'rescue-count';
      count.textContent = I18N.t('rescue_have', { n: this.profile.getBoosterCount(type) });
      b.append(icon, name, count);
      b.addEventListener('click', () => this.useRescue(type));
      list.appendChild(b);
    });
    /* Как и у «Ещё шанса»: пауза, чтобы игрок увидел заполненное поле */
    setTimeout(() => {
      if (this.session.awaitingRescue && this.ui.current === 'game') {
        this.ui.openModal('modal-rescue');
      }
    }, 450);
  }

  useRescue(type) {
    if (!this.session.awaitingRescue) {
      return;
    }
    this.ui.closeModal('modal-rescue');
    this.session.closeRescue();
    this.onBooster(type);
    if (type === 'bomb' && this.session.bombArmed) {
      this.ui.toast('💣', I18N.t('booster_bomb'), I18N.t('booster_bomb_desc'), 0);
    }
  }

  buyChance() {
    const price = CONFIG.SECOND_CHANCE_PRICE;
    if (!this.session.awaitingChance) {
      return;
    }
    if (!this.profile.spendCoins(price, 'second_chance')) {
      this.ui.toast('🪙', I18N.t('not_enough_coins'), '', 0);
      return;
    }
    this.ui.closeModal('modal-chance');
    this.session.acceptChance();
  }

  chanceByAd() {
    if (!this.session.awaitingChance) {
      return;
    }
    this.ads.showRewardedAd(() => {
      this.ui.closeModal('modal-chance');
      this.session.acceptChance();
    }, () => {});
  }

  declineChance() {
    this.ui.closeModal('modal-chance');
    this.session.declineChance();
  }

  doubleCoinsByAd() {
    const result = this.lastResult;
    if (!result || result.doubled || result.coins <= 0) {
      return;
    }
    this.ads.showRewardedAd(() => {
      result.doubled = true;
      this.profile.addCoins(result.coins, 'ad');
      result.coins *= 2;
      this.ui.el('result-coins').textContent = String(result.coins);
      document.querySelector('[data-action="ad-double-coins"]').hidden = true;
    }, () => {});
  }

  /* Первая встреча с взрывным блоком и звездой — одна подсказка */
  explainSpecials() {
    const s = this.session;
    if (!s.active || s.over) {
      return;
    }
    /* Не две подсказки сразу: пока видна карточка режима (или она
       вот-вот появится в первые доли секунды партии), ждём */
    if (!this.ui.el('goal-card').hidden || Date.now() - (this.gameStartedAt || 0) < 500) {
      clearTimeout(this.explainTimer);
      this.explainTimer = setTimeout(() => this.explainSpecials(), 600);
      return;
    }
    const seen = this.profile.data.tutorial;
    for (let i = 0; i < s.tray.length; i++) {
      const sp = s.tray[i].sp;
      if (!sp || s.tray[i].used) {
        continue;
      }
      const flag = sp.t === 'x' ? 'barrel' : 'star';
      if (!seen[flag]) {
        seen[flag] = true;
        this.profile.save();
        this.ui.toast(sp.t === 'x' ? '💥' : '⭐', I18N.t('new_mechanic_' + flag), '', 0);
      }
    }
  }

  /* ---------- Бустеры ---------- */
  onBooster(type) {
    const session = this.session;
    if (!session.isPlaying()) {
      return;
    }
    if (type === 'bomb') {
      session.toggleBomb();
      return;
    }
    /* Первое нажатие на бустер — короткое объяснение, что он делает */
    const tut = this.profile.data.tutorial;
    if (Object.prototype.hasOwnProperty.call(tut, 'b_' + type) && !tut['b_' + type]) {
      tut['b_' + type] = true;
      this.profile.save();
      this.ui.toast(CONFIG.BOOSTERS[type].icon, I18N.t('booster_' + type), I18N.t('booster_' + type + '_desc'), 0);
    }
    /* Бустеров нет и монет не хватает — говорим об этом, а не молчим */
    if (this.profile.getBoosterCount(type) === 0 && this.profile.getCoins() < CONFIG.BOOSTERS[type].price && session.boosterAllowed(type)) {
      this.ui.toast('!', I18N.t('not_enough_coins'), '', 0);
      return;
    }
    if (type === 'rotate') {
      this.input.cancelDrag();
      session.toggleRotate();
      if (session.rotateArmed) {
        this.ui.toast('🔄', I18N.t('rotate_hint'), '', 0);
      }
      return;
    }
    this.input.cancelDrag();
    if (type === 'shuffle') {
      session.useShuffle();
    } else if (type === 'time') {
      session.useTime();
    } else if (type === 'undo') {
      session.useUndo();
    }
    this.renderer.dirty = true;
  }

  /* ---------- Магазин и награды ---------- */
  buyBooster(type) {
    if (this.profile.buyBooster(type, CONFIG.BOOSTERS[type].price)) {
      this.audio.play('coin');
      this.haptics.vibrate('reward');
    } else {
      this.ui.toast('!', I18N.t('not_enough_coins'), '', 0);
    }
    this.refreshOpenLists();
  }

  onSkin(id) {
    this.ui.closeSkinPreview();
    const skin = CONFIG.SKINS.filter((s) => s.id === id)[0];
    if (!skin) {
      return;
    }
    if (this.profile.isSkinOwned(id)) {
      this.selectSkin(id);
      return;
    }
    if (!this.profile.canAfford(skin.price)) {
      this.ui.toast('!', I18N.t('not_enough_coins'), '', 0);
      return;
    }
    this.ui.confirm(I18N.t('confirm_buy_skin', { name: I18N.t('skin_' + id), price: skin.price }), () => {
      if (this.profile.buySkin(id, skin.price)) {
        this.audio.play('coin');
        this.haptics.vibrate('reward');
        this.selectSkin(id);
        /* покупка стиля — конфетти и «вспышка» карточки */
        const card = document.querySelector('.skin-card[data-skin="' + id + '"]') || document.querySelector('.skin-peek-card');
        this.ui.confetti(card ? card.getBoundingClientRect() : null);
        this.ui.flash(card, 'just-bought');
      }
    });
  }

  selectSkin(id) {
    if (this.profile.selectSkin(id)) {
      this.renderer.setStyle(id, this.profile.getSetting('theme'));
      this.refreshOpenLists();
    }
  }

  claimDaily() {
    if (this.dailyReward.claim()) {
      this.audio.play('coin');
      this.haptics.vibrate('reward');
      this.ui.flyCoins(this.clickRect);
    }
    this.refreshOpenLists();
    this.refreshDots();
  }

  /* ---------- «Новый рекорд!» посреди партии ----------
     Один раз за партию, когда счёт обгоняет прежний рекорд
     (только режимы с рекордом и только если он уже был) */
  checkRecordBeaten() {
    const s = this.session;
    if (!s.active || s.over || s.mode === 'adventure') {
      return;
    }
    const best = this.profile.getRecord(s.mode);
    if (this.recordWatch !== s) {
      this.recordWatch = s;
      this.recordAnnounced = s.score > best;
      this.recordStartBest = best;
    }
    if (this.recordAnnounced || best <= 0 || s.score <= best) {
      return;
    }
    this.recordAnnounced = true;
    const banner = this.ui.el('record-banner');
    banner.hidden = false;
    banner.classList.remove('show');
    void banner.offsetWidth;
    banner.classList.add('show');
    this.audio.play('record');
    this.haptics.vibrate('reward');
    this.atmosphere.flash();
    clearTimeout(this.recordTimer);
    this.recordTimer = setTimeout(() => {
      banner.hidden = true;
    }, 2300);
  }

  /* ---------- Меню-хаб ---------- */
  updateHubPlay(mode) {
    const play = this.ui.el('btn-hub-play');
    const map = this.ui.el('btn-hub-map');
    map.hidden = mode !== 'adventure';
    this.ui.el('btn-hub-calendar').hidden = mode !== 'daily';
    /* На кнопке сразу видно, что запустится */
    const name = I18N.t(mode === 'daily' ? 'mode_daily_short' : (mode === 'adventure' ? 'hub_tab_adventure' : 'mode_' + mode));
    this.ui.el('mode-now').textContent = name;
    if (this.profile.getSession(mode)) {
      play.textContent = I18N.t('continue');
    } else if (mode === 'adventure') {
      play.textContent = I18N.t('play_stage', { n: this.nextStage() });
    } else {
      play.textContent = I18N.t('play');
    }
  }

  nextStage() {
    return Math.min(CONFIG.STAGE_COUNT, this.profile.getMaxPassedStage() + 1);
  }

  hubPlay() {
    const mode = this.hub.mode;
    if (mode === 'adventure') {
      const saved = this.profile.getSession('adventure');
      this.startOrResume('adventure', saved ? saved.stage : this.nextStage());
      return;
    }
    this.startOrResume(mode);
  }

  switchTabBySwipe(tab, dir) {
    this.audio.play('ui');
    this.haptics.vibrate('tap');
    this.ui.setActiveTab(tab);
    this.refreshOpenLists();
    const panel = this.ui.el(tab.getAttribute('data-tab'));
    if (panel) {
      panel.classList.remove('swipe-left', 'swipe-right');
      void panel.offsetWidth;
      panel.classList.add(dir === 'left' ? 'swipe-left' : 'swipe-right');
    }
  }

  claimAchievement(id) {
    if (this.achievements.claim(id)) {
      this.audio.play('coin');
      this.haptics.vibrate('reward');
      this.ui.flyCoins(this.clickRect);
    }
    this.refreshOpenLists();
    this.refreshDots();
  }

  claimQuest(id) {
    if (this.quests.claim(id)) {
      this.audio.play('coin');
      this.haptics.vibrate('reward');
      this.ui.flyCoins(this.clickRect);
    }
    this.refreshOpenLists();
    this.refreshDots();
  }

  /* ---------- Перенос прогресса ---------- */
  openTransfer() {
    if (this.session.active && !this.session.over) {
      this.ui.toast('!', I18N.t('transfer_menu_only'), '', 0);
      return;
    }
    this.ui.openTransfer(this.transfer.exportCode());
  }

  copyCode() {
    const field = this.ui.el('transfer-export');
    const fallback = () => {
      try {
        field.focus();
        field.select();
        field.setSelectionRange(0, field.value.length);
        return document.execCommand('copy');
      } catch (e) {
        return false;
      }
    };
    const done = (ok) => {
      this.ui.showCopyStatus(ok);
      if (ok) {
        this.haptics.vibrate('tap');
      }
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(field.value).then(() => done(true), () => done(fallback()));
    } else {
      done(fallback());
    }
  }

  pasteCode() {
    const field = this.ui.el('transfer-import');
    this.ui.showImportError('');
    if (navigator.clipboard && navigator.clipboard.readText && window.isSecureContext) {
      navigator.clipboard.readText().then((text) => {
        field.value = text;
      }, () => field.focus());
    } else {
      field.focus();
    }
  }

  importCode() {
    const code = this.ui.el('transfer-import').value;
    const check = ProgressTransfer.parse(code);
    if (!check.ok) {
      this.ui.showImportError('transfer_err_' + check.error);
      this.audio.play('bomb_fail');
      return;
    }
    this.ui.showImportError('');
    const sum = check.summary;
    this.ui.confirm(I18N.t('transfer_confirm', {
      coins: UIController.num(sum.coins),
      skins: sum.skins,
      stages: sum.stagesPassed,
      record: UIController.num(sum.recordClassic),
      ach: sum.achievements
    }), () => this.transfer.importCode(code));
  }

  /* После импорта весь интерфейс перечитывает новый профиль */
  onProfileImported() {
    this.ui.closeAllModals();
    this.input.reset();
    this.quests.ensureToday();
    this.renderer.setStyle(this.profile.getSelectedSkin(), this.profile.getSetting('theme'));
    this.goMenu();
    this.audio.play('reward');
    this.haptics.vibrate('reward');
    this.ui.toast('✓', I18N.t('transfer_done'), '', 0);
  }

  /* ---------- Настройки ---------- */
  setTheme(theme) {
    this.profile.setSetting('theme', theme);
    const now = this.profile.getSetting('theme');
    this.ui.applyTheme(now);
    this.ui.syncSettings(this.profile, this.haptics.supported);
    this.renderer.setStyle(this.profile.getSelectedSkin(), now);
    this.refreshOpenLists();
  }

  setLanguage(lang) {
    I18N.setLang(lang);
    this.profile.setSetting('lang', I18N.lang);
    I18N.applyTo(document);
    this.ui.syncSettings(this.profile, this.haptics.supported);
    if (this.session.active) {
      this.ui.updateHud(this.session, this.profile);
    }
    /* Значок уровня, карточки режимов и кнопка «Играть» — на новом языке */
    this.refreshMenu();
    this.updateHubPlay(this.hub.mode);
    if (this.ui.current === 'adventure') {
      this.ui.renderStageGrid(this.profile.getMaxPassedStage());
    }
    this.refreshOpenLists();
  }

  /* ---------- Жизненный цикл ---------- */
  persist() {
    if (this.session.active && !this.session.over) {
      this.session.save();
    }
    this.profile.saveNow();
  }

  /* Сворачивание: фигура из руки возвращается в лоток,
     таймер «Блица» останавливается, всё сохраняется */
  onVisibility() {
    if (document.hidden) {
      if (this.ui.current === 'game' && this.session.active && !this.session.over) {
        this.pauseGame();
      }
      this.persist();
    } else {
      this.lastFrame = performance.now();
      this.renderer.dirty = true;
      this.refreshDots();
    }
  }

  onResize() {
    if (this.ui.current === 'game') {
      this.input.cancelDrag();
      this.renderer.resize();
    }
  }

  onAdStart() {
    if (this.session.active && !this.session.over) {
      this.session.setPaused(true);
    }
    this.audio.suspend();
  }

  onAdEnd() {
    this.audio.resume();
  }

  /* Кнопка «Назад» на Android: закрывает окно или ведёт на
     предыдущий экран; из главного меню — выход из игры */
  initHistory() {
    try {
      history.replaceState({ pb: 'root' }, '');
      history.pushState({ pb: 'app' }, '');
    } catch (e) {
      return;
    }
    window.addEventListener('popstate', () => {
      if (this.handleBack()) {
        try {
          history.pushState({ pb: 'app' }, '');
        } catch (e) {
          /* история недоступна */
        }
      }
    });
  }

  handleBack() {
    if (!this.splashDone) {
      return true;
    }
    /* «Назад» закрывает примерку стиля */
    if (document.getElementById('skin-peek')) {
      this.ui.closeSkinPreview();
      return true;
    }
    /* …и объяснение мини-игры, если она уже идёт */
    if (this.minigames.current && MiniHelp.hide()) {
      return true;
    }
    const top = this.ui.topModal();
    if (top === 'modal-result') {
      /* «Назад» с итога — без межстраничной рекламы (неожиданно) */
      this.leaveToMenu(true);
      return true;
    }
    if (top === 'modal-level') {
      this.postponeChest();
      return true;
    }
    if (top === 'modal-chance') {
      this.declineChance();
      return true;
    }
    if (top === 'modal-rescue') {
      this.ui.closeModal('modal-rescue');
      this.session.declineRescue();
      return true;
    }
    if (top === 'modal-pause') {
      this.ui.closeModal('modal-pause');
      this.session.setPaused(false);
      return true;
    }
    if (top === 'modal-confirm') {
      this.ui.resolveConfirm(false);
      return true;
    }
    if (top) {
      this.ui.closeModal(top);
      return true;
    }
    switch (this.ui.current) {
      case 'game':
        this.pauseGame();
        return true;
      case 'editor':
        this.onAction('open-adventure');
        return true;
      case 'adventure':
        this.goMenu();
        return true;
      case 'stats':
        if (this.statsFrom === 'profile') {
          this.statsFrom = 'menu';
          this.openProfileScreen();
          return true;
        }
        this.goMenu();
        return true;
      case 'modes':
      case 'rating':
      case 'shop':
      case 'rewards':
      case 'profile':
      case 'minigames':
        this.goMenu();
        return true;
      case 'mini':
        this.closeMini();
        return true;
      default:
        /* Меню: выход только по второму «Назад» за 2 с (тест логики №2:
           после первого «Назад» следующее закрывало игру даже посреди
           партии — запись истории терялась) */
        /* Первое «Назад» — подсказка, запись 'app' не возвращаем:
           следующее «Назад» закроет приложение. Через 2 с, если игрок
           остался в меню, запись возвращается (выход снова по двум) */
        this.ui.toast('↩', I18N.t('back_exit'), '', 0);
        clearTimeout(this.backRearm);
        this.backRearm = setTimeout(() => UIController.ensureHistory(), 2000);
        return false;
    }
  }
}

/* ---------------------------------------------------------
   Точка входа. Скрипты подключены с defer, поэтому DOM готов.
   --------------------------------------------------------- */
(function boot() {
  function startFeel(app) {
    const T = (key, vars) => I18N.t(key, vars), tab = { shop: 'tip_shop', menu: 'tip_menu', minigames: 'tip_games', '': 'tip_more' };
    const quests = () => { const L = app.quests.state().list; return { m: L.length, n: L.filter((q) => { const d = app.quests.findDef(q.id); return q.claimed || (d && q.progress >= d.target); }).length }; };
    const feel = new Feel(document.body, {
      kinds: [['.switch-row', 'flip'], ['.seg-btn, .tab, .tab-item', 'tick'], ['.menu-btn.primary', 'thud']],
      buzz: () => app.haptics.vibrate('tap'),
      tips: [
        ['.booster[data-booster]', (b) => { const k = b.getAttribute('data-booster'); return T('booster_' + k) + '\n' + T('booster_' + k + '_desc'); }],
        ['.tab-item', (b) => { const k = b.getAttribute('data-tab-screen'); return k === 'rewards' ? T('tip_rewards', quests()) : T(tab[k]); }]
      ],
      sheet: () => {
        const id = app.ui.topModal(), m = id && document.getElementById(id), x = m && m.querySelector('.modal-head [data-action="close-modal"]');
        return x ? { el: m.querySelector('.modal'), head: '.modal-head, .sheet', close: () => x.click() } : null;
      }
    });
    SoundManager.feel = feel;
    /* кольцо на «Наградах»: сколько заданий дня сделано */
    const gift = document.querySelector('.tab-item[data-tab-screen="rewards"]');
    const ring = () => { const q = quests(); gift.classList.toggle('prog', q.n > 0); gift.style.setProperty('--p', Math.round(100 * q.n / Math.max(1, q.m)) + '%'); };
    ['quest_completed', 'quests_refreshed', 'quest_claimed'].forEach((e) => app.bus.on(e, () => setTimeout(ring, 0))); ring();
    /* на телефоне сменили тему: «Авто» меняется следом */
    const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
    if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (app.profile.data.settings.theme === 'auto') app.setTheme('auto'); });
  }

  /* ---------- 5.3: скользящая подсветка в рядах кнопок ---------- */
  class Glide {
    /* groups: [ряд, кнопка в нём, нажатая кнопка или пусто] */
    constructor(root, groups) {
      this.groups = groups; this.last = new Map(); this.drag = null; this.mute = 0;
      root.addEventListener('pointerdown', (e) => this.down(e)); addEventListener('pointermove', (e) => this.move(e), { passive: true });
      addEventListener('pointerup', (e) => this.up(e)); addEventListener('pointercancel', () => this.stop());
      root.addEventListener('click', (e) => { if (e.isTrusted && performance.now() < this.mute) { e.stopPropagation(); e.preventDefault(); } }, true);
      root.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.gl'); if (b) setTimeout(() => this.fit(b), 0); });
      addEventListener('resize', () => { clearTimeout(this.t); this.t = setTimeout(() => this.scan(root), 120); });
      /* ряды здесь постоянные: следим, какая кнопка стала нажатой и какое окно открылось */
      const eye = new MutationObserver((L) => { if (this.drag) return; const S = new Set(); for (const m of L) { const b = m.target.parentElement; if (b && this.rule(b)) S.add(b); } S.forEach((b) => this.fit(b)); });
      root.querySelectorAll(groups.map((r) => r[0]).join(',')).forEach((b) => eye.observe(b, { attributes: true, subtree: true, attributeFilter: ['class'] }));
      new MutationObserver((L) => { for (const m of L) if (m.target.matches('.modal-overlay') && !m.target.hidden) this.scan(m.target); }).observe(root, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
      new MutationObserver(() => this.scan(root)).observe(root, { attributes: true, attributeFilter: ['class'] });
      this.scan(root);
    }
    rule(box) { return this.groups.find((r) => box.matches(r[0])); }
    scan(n) { for (const r of this.groups) if (r[2]) { if (n.matches && n.matches(r[0])) this.fit(n); else n.querySelectorAll(r[0]).forEach((b) => this.fit(b)); } }
    key(box) { const b = box.querySelector('button'); return box.id || (b ? Object.keys(b.dataset)[0] || b.className : ''); }
    pill(box) { let p = box.querySelector(':scope>.pill'); if (!p) { p = document.createElement('i'); p.className = 'pill'; p.setAttribute('aria-hidden', 'true'); box.prepend(p); } return p; }
    put(p, b) { p.style.width = `${b.offsetWidth}px`; p.style.height = `${b.offsetHeight}px`; p.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`; }
    /* подсветка стоит под нажатой кнопкой; ряд перерисовали: едет туда со старого места */
    fit(box) {
      const r = this.rule(box); if (!r || !r[2] || !box.isConnected) return; const b = box.querySelector(r[2]);
      if (!b || !b.offsetWidth) { box.classList.remove('gl'); return; }
      const p = this.pill(box), k = this.key(box), was = this.last.get(k), now = performance.now(), x = b.offsetLeft, y = b.offsetTop, w = b.offsetWidth;
      box.classList.add('gl'); this.put(p, b);
      if (was && now - was.t < 900 && was.y === y && (was.x !== x) && p.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) p.animate([{ transform: `translate(${was.x}px,${y}px)`, width: `${was.w}px` }, { transform: `translate(${x}px,${y}px)`, width: `${w}px` }], { duration: 260, easing: 'cubic-bezier(.3,1.25,.5,1)' });
      this.last.set(k, { x, y, w, t: now });
    }
    items(box, r) { return [...box.querySelectorAll(r[1])].filter((b) => !b.disabled && b.offsetWidth); }
    down(e) {
      const b = e.target.closest && e.target.closest('button'), box = b && b.parentElement, r = box && this.rule(box); if (!r || e.button || !b.matches(r[1])) return;
      this.drag = { id: e.pointerId, box, r, from: b, at: b, x: e.clientX, y: e.clientY, on: false };
      const k = r[2] && box.querySelector(r[2]); if (k) this.last.set(this.key(box), { x: k.offsetLeft, y: k.offsetTop, w: k.offsetWidth, t: performance.now() + 5000 });
      if (!r[2]) { this.put(this.pill(box), b); box.classList.add('gl'); }
    }
    move(e) {
      const d = this.drag; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x;
      if (!d.on) { if (Math.abs(e.clientY - d.y) > 14) return this.stop(); if (Math.abs(dx) < 9) return; d.on = true; d.list = this.items(d.box, d.r); d.rc = d.list.map((b) => b.getBoundingClientRect()); d.box.classList.add('gl', 'gl-drag'); this.pill(d.box); }
      let n = 0, far = 1e9; d.rc.forEach((q, i) => { const v = Math.abs(e.clientX - (q.left + q.right) / 2) + (e.clientY < q.top - 20 || e.clientY > q.bottom + 20 ? 2000 : 0); if (v < far) { far = v; n = i; } });
      const b = d.list[n], p = d.box.querySelector(':scope>.pill'), o = d.box.getBoundingClientRect(), w = b.offsetWidth, max = d.box.clientWidth - w;
      p.style.width = `${w}px`; p.style.height = `${b.offsetHeight}px`; p.style.transform = `translate(${Math.max(0, Math.min(max, e.clientX - o.left - w / 2))}px,${b.offsetTop}px)`;
      if (b !== d.at || !d.lit) { d.list.forEach((z) => z.classList.toggle('gl-on', z === b)); d.at = b; d.lit = true; if (this.tick) this.tick(); }
    }
    up(e) {
      const d = this.drag; if (!d || e.pointerId !== d.id) return; const go = d.on && d.at, box = d.box;
      if (go) { const o = box.getBoundingClientRect(), p = box.querySelector(':scope>.pill').getBoundingClientRect(); this.last.set(this.key(box), { x: p.left - o.left, y: go.offsetTop, w: p.width, t: performance.now() }); this.mute = performance.now() + 60; }
      else this.last.forEach((v) => { v.t = Math.min(v.t, performance.now()); });
      this.stop(); if (go && go.isConnected) go.click();
    }
    stop() {
      const d = this.drag; this.drag = null; if (!d) return; d.box.classList.remove('gl-drag'); d.box.querySelectorAll('.gl-on').forEach((b) => b.classList.remove('gl-on'));
      if (d.r[2]) { const k = d.box.querySelector(d.r[2]), p = d.box.querySelector(':scope>.pill'); if (k && p) this.put(p, k); } else setTimeout(() => { if (!this.drag) d.box.classList.remove('gl'); }, 120);
    }
  }

  /* Подарок за карточку игрока с сайта студии. Сайт и игра живут по одному адресу, поэтому игра видит значок в памяти телефона.
     Подарок один раз, игрок забирает его сам. Нет сайта или памяти — просто ничего не покажем */
  class StudioGift {
    /* o: badge — значок, taken() — уже забрали, ready() — открыто главное меню, title, text, take — подписи, give() — выдать */
    static wait(o) {
      let got = [];
      try { got = (JSON.parse(localStorage.getItem('studio.card')) || {}).got || []; } catch (e) { return; }
      if (!Array.isArray(got) || !got.includes(o.badge) || o.taken()) return;
      let n = 0;
      const look = setInterval(() => {
        if (++n > 600) return clearInterval(look);
        if (!o.ready()) return;
        clearInterval(look);
        StudioGift.show(o);
      }, 700);
    }
    static show(o) {
      const veil = document.createElement('div'), box = document.createElement('div'), h = document.createElement('b'), p = document.createElement('p'), b = document.createElement('button'), cube = document.createElement('span');
      veil.id = 'studio-gift';
      veil.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:20px;background:rgba(8,12,34,.72)';
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', o.title);
      box.style.cssText = 'box-sizing:border-box;width:min(340px,100%);max-height:100%;overflow:auto;padding:22px 20px;border-radius:22px;background:#101842;color:#fff;text-align:center;font-family:inherit;box-shadow:0 8px 0 #070b22';
      cube.style.cssText = 'display:block;width:52px;height:52px;margin:0 auto 12px;border-radius:12px;background:#ffc22e;box-shadow:inset 0 -7px 0 #b97700,inset 0 4px 0 #ffe08a';
      h.textContent = o.title; h.style.cssText = 'display:block;font-size:22px;line-height:1.2;font-weight:800';
      p.textContent = o.text; p.style.cssText = 'margin:8px 0 18px;font-size:17px;line-height:1.4;color:#dbe3ff';
      b.type = 'button'; b.textContent = o.take;
      b.style.cssText = 'width:100%;min-height:52px;border:0;border-radius:14px;background:#ffc22e;color:#2b1600;font:800 18px/1.1 inherit;font-family:inherit;box-shadow:0 5px 0 #b97700;cursor:pointer';
      b.addEventListener('click', () => { if (b.disabled) return; b.disabled = true; veil.remove(); o.give(); });
      box.append(cube, h, p, b); veil.append(box); document.body.append(veil); b.focus();
    }
  }

  const start = () => {
    try {
      /* Ссылка на игру в window — только для автотестов с диска
         (?qa в адресе). В TWA/на сайте объект игры из консоли не достать */
      const app = new App();
      /* удобство, без которого игра работает: сбой здесь не должен мешать запуску */
      try { startFeel(app); const glide = new Glide(document.body, [['.tabbar', '.tab-item', '.tab-item.on'], ['.tabs', '.tab', '.tab.active'], ['.segmented', '.seg-btn', '.seg-btn.active']]); glide.tick = () => app.haptics.vibrate('tap'); } catch (e) { console.warn('[Put Block] Подсветка', e); }
      if (QA_MODE) {
        window.putBlockApp = app;
      }
      app.init();
      StudioGift.wait({
        badge: 'puzzle',
        taken: () => app.profile.section('season').card,
        ready: () => app.splashDone && app.ui.current === 'menu' && !document.querySelector('.modal-overlay:not([hidden])'),
        title: I18N.t('card_gift'), text: I18N.t('card_gift_text'), take: I18N.t('card_gift_take'),
        give: () => {
          app.profile.section('season').card = true;
          app.profile.addCoins(300, 'gift');
          app.profile.saveNow();
          app.audio.play('reward');
          app.refreshMenu();
        }
      });
      if (BOT_MODE) {
        /* Бот-игрок: своя ссылка на игру и скрипт бота рядом с index.html */
        window.putBlockBotApp = app;
        const s = document.createElement('script');
        s.src = 'autoplay.js';
        s.onerror = () => console.warn('[Put Block] autoplay.js не найден');
        document.body.appendChild(s);
      }
      if (!QA_MODE) {
        /* классы экономики нельзя «пропатчить» в консоли (например,
           подменить spendCoins), даже не имея ссылки на игру */
        [Profile, DailyReward, QuestManager, WeekGoal, AchievementManager, PlayerLevel, ProgressTransfer, SafeStorage, AdManager].forEach((cls) => {
          Object.freeze(cls.prototype);
          Object.freeze(cls);
        });
        Object.freeze(Integrity);
      }
    } catch (e) {
      console.error('[Put Block] Ошибка запуска', e);
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
