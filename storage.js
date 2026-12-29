/* =========================================================
   Put Block — storage.js
   Слой данных: безопасное хранилище, шина событий, даты,
   детерминированный генератор случайных чисел, локализация I18N,
   профиль игрока (монеты, бустеры, скины, настройки, рекорды,
   этапы, сохранённые партии), ежедневная награда,
   ежедневные задания и 10 достижений.
   Подключается первым. Без import/export: классы и константы
   верхнего уровня видны в audio.js, ads.js и game.js.
   Синтаксис ES2017 (без ?. и ??), чтобы работать на старых WebView.
   ========================================================= */

'use strict';

/* ---------------------------------------------------------
   SafeStorage — обёртка над localStorage с защитой try/catch.
   Если localStorage недоступен или переполнен, данные живут
   в памяти до закрытия игры (игра не падает).
   --------------------------------------------------------- */
class SafeStorage {
  constructor(prefix) {
    this.prefix = prefix;
    this.memory = {};
    this.available = SafeStorage.test();
  }

  static test() {
    try {
      const key = '__putblock_test__';
      window.localStorage.setItem(key, '1');
      window.localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  fullKey(key) {
    return this.prefix + key;
  }

  getRaw(key) {
    const k = this.fullKey(key);
    if (Object.prototype.hasOwnProperty.call(this.memory, k)) {
      return this.memory[k];
    }
    if (!this.available) {
      return null;
    }
    try {
      return window.localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }

  setRaw(key, value) {
    const k = this.fullKey(key);
    if (this.available) {
      try {
        window.localStorage.setItem(k, value);
        delete this.memory[k];
        return true;
      } catch (e) {
        this.memory[k] = value;
        /* Память телефона заполнена — сообщаем игре (один раз покажет тост) */
        if (this.onFail) {
          this.onFail();
        }
        return false;
      }
    }
    this.memory[k] = value;
    return false;
  }

  remove(key) {
    const k = this.fullKey(key);
    delete this.memory[k];
    if (!this.available) {
      return;
    }
    try {
      window.localStorage.removeItem(k);
    } catch (e) {
      /* хранилище недоступно — ключ уже удалён из памяти */
    }
  }

  getJSON(key, fallback) {
    const raw = this.getRaw(key);
    if (raw === null || raw === undefined) {
      return fallback;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  setJSON(key, value) {
    let raw;
    try {
      raw = JSON.stringify(value);
    } catch (e) {
      return false;
    }
    return this.setRaw(key, raw);
  }
}

/* ---------------------------------------------------------
   EventBus — простая шина событий между классами.
   Ошибка в одном подписчике не ломает остальных.
   --------------------------------------------------------- */
class EventBus {
  constructor() {
    this.listeners = {};
  }

  on(type, fn) {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(fn);
    return () => this.off(type, fn);
  }

  off(type, fn) {
    const list = this.listeners[type];
    if (!list) {
      return;
    }
    const index = list.indexOf(fn);
    if (index !== -1) {
      list.splice(index, 1);
    }
  }

  emit(type, data) {
    const list = this.listeners[type];
    if (!list || list.length === 0) {
      return;
    }
    const copy = list.slice();
    for (let i = 0; i < copy.length; i++) {
      try {
        copy[i](data || {});
      } catch (e) {
        console.error('[EventBus] ' + type, e);
      }
    }
  }
}

/* ---------------------------------------------------------
   DateUtil — ключи дат (локальные и UTC), таймеры до полуночи,
   форматирование времени.
   --------------------------------------------------------- */
class DateUtil {
  static pad(n) {
    return String(n).padStart(2, '0');
  }

  static localKey(date) {
    const d = date || new Date();
    return d.getFullYear() + '-' + DateUtil.pad(d.getMonth() + 1) + '-' + DateUtil.pad(d.getDate());
  }

  static utcKey(date) {
    const d = date || new Date();
    return d.getUTCFullYear() + '-' + DateUtil.pad(d.getUTCMonth() + 1) + '-' + DateUtil.pad(d.getUTCDate());
  }

  static msUntilLocalMidnight(date) {
    const d = date || new Date();
    const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0);
    return Math.max(0, midnight.getTime() - d.getTime());
  }

  static msUntilUtcMidnight(date) {
    const d = date || new Date();
    const midnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
    return Math.max(0, midnight - d.getTime());
  }

  /* 3725000 мс → "01:02:05" */
  static formatHMS(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return DateUtil.pad(h) + ':' + DateUtil.pad(m) + ':' + DateUtil.pad(s);
  }

  /* 75.4 сек → "01:16" (таймер «Блица», округление вверх) */
  static formatMS(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return DateUtil.pad(m) + ':' + DateUtil.pad(s);
  }
}

/* ---------------------------------------------------------
   SeededRandom — детерминированный генератор (mulberry32)
   с хешем строки FNV-1a. Нужен для ежедневных заданий
   и для «Ежедневного вызова» в game.js (один сид = одно поле
   на всех устройствах).
   --------------------------------------------------------- */
class SeededRandom {
  constructor(seed) {
    const value = typeof seed === 'string' ? SeededRandom.hash(seed) : (Number(seed) >>> 0);
    this.state = value || 0x9e3779b9;
  }

  static hash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }

  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }
}

/* ---------------------------------------------------------
   Localization — словари и перевод.
   I18N.t('key', { n: 5 }) подставляет {n}.
   Порядок поиска: текущий язык → русский → сам ключ.
   I18N.applyTo(root) заполняет [data-i18n] и [data-i18n-aria].
   --------------------------------------------------------- */
class Localization {
  constructor(dictionaries, fallbackLang) {
    this.dicts = dictionaries;
    this.ru = dictionaries.ru;
    this.en = dictionaries.en;
    this.fallback = fallbackLang;
    this.lang = fallbackLang;
  }

  isReady(lang) {
    const dict = this.dicts[lang];
    return !!dict && Object.keys(dict).length > 0;
  }

  detect() {
    const nav = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    /* Русский — для русского языка и стран, где его широко понимают
       (таджикский, узбекский, казахский, киргизский, белорусский,
       украинский, армянский, азербайджанский, грузинский, туркменский) */
    const russianSpeaking = ['ru', 'tg', 'uz', 'kk', 'ky', 'be', 'uk', 'hy', 'az', 'ka', 'tk'];
    if (russianSpeaking.indexOf(nav.split('-')[0]) !== -1) {
      return 'ru';
    }
    return this.isReady('en') ? 'en' : this.fallback;
  }

  setLang(lang) {
    this.lang = this.dicts[lang] ? lang : this.fallback;
    if (document && document.documentElement) {
      document.documentElement.lang = this.lang;
    }
  }

  has(key) {
    const own = this.dicts[this.lang];
    return (own && own[key] !== undefined) || this.dicts[this.fallback][key] !== undefined;
  }

  t(key, params) {
    const own = this.dicts[this.lang];
    let text = own ? own[key] : undefined;
    if (text === undefined) {
      text = this.dicts[this.fallback][key];
    }
    if (text === undefined) {
      return key;
    }
    if (!params) {
      return text;
    }
    return text.replace(/\{(\w+)\}/g, (match, name) => {
      return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match;
    });
  }

  applyTo(root) {
    const scope = root || document;
    const textNodes = scope.querySelectorAll('[data-i18n]');
    for (let i = 0; i < textNodes.length; i++) {
      const el = textNodes[i];
      const value = this.t(el.getAttribute('data-i18n'));
      /* значки-картинки вместо эмодзи (UIController есть в game.js) */
      if (typeof UIController !== 'undefined' && UIController.ICON_FILES) {
        UIController.setIconText(el, value);
      } else {
        el.textContent = value;
      }
    }
    const ariaNodes = scope.querySelectorAll('[data-i18n-aria]');
    for (let i = 0; i < ariaNodes.length; i++) {
      const el = ariaNodes[i];
      el.setAttribute('aria-label', this.t(el.getAttribute('data-i18n-aria')));
    }
  }
}

const I18N = new Localization({
  ru: {
    /* Меню */
    continue: 'Продолжить',
    play: 'Играть',
    shop: 'Магазин',
    rewards: 'Награды',
    settings: 'Настройки',
    back: 'Назад',
    close: 'Закрыть',
    yes: 'Да',
    no: 'Нет',

    /* Режимы */
    choose_mode: 'Выбери режим',
    mode_label: 'Режим', more_title: 'Ещё', nav_home: 'Главная', mode_prev: 'Предыдущий режим', mode_next: 'Следующий режим', more_games: 'Мини-игры', helpers: 'Помощники', helpers_cancel: 'Отменить',
    ms_classic: 'Без таймера', ms_blitz: '60 секунд', ms_tide: 'Поле поднимается', ms_grow: 'Поле растёт', ms_adventure: 'Задания по порядку', ms_daily: 'Новый каждый день',
    ms_shop: 'Стили и помощники', ms_rewards: 'Подарки и задания', ms_games: 'Отдохнуть от блоков', ms_stats: 'Рекорды и числа', ms_editor: 'Придумай сам', ms_settings: 'Звук, тема, язык',
    mode_classic: 'Классика',
    mode_classic_desc: 'Без таймера — играй сколько хочешь',
    mode_blitz: 'Блиц',
    mode_blitz_desc: 'На время: 60 с, линии добавляют секунды',
    mode_adventure: 'Этапы',
    mode_adventure_desc: '180 этапов с заданиями',
    mode_daily: 'Вызов дня',
    mode_daily_desc: 'Новое задание каждый день',

    /* Игра */
    pause: 'Пауза',
    score: 'Очки',
    best: 'Рекорд',
    stage: 'Этап {n}',
    stage_locked: 'Этап {n} пока закрыт',
    goal_score: '{cur} / {target}',
    resume: 'Продолжить',
    restart: 'Начать заново',
    to_menu: 'В меню',
    game_over: 'Игра окончена',
    no_moves: 'Ходов больше нет',
    time_up: 'Время вышло!',
    stage_complete: 'Этап {n} пройден!',
    stage_failed: 'Этап {n} не пройден',
    daily_complete: 'Вызов дня выполнен!',
    daily_failed: 'Вызов дня не выполнен',
    daily_goal_score: 'Набери {n} очков',
    daily_goal_crystals: 'Собери {n} кристаллов',
    daily_reward_received: 'Награда дня: +{n}',
    daily_already_claimed: 'Награда дня уже получена. Можно играть для удовольствия.',
    new_record: 'Новый рекорд!',
    first_record: 'Первый рекорд!',
    share_result: 'Поделиться результатом',
    calendar_open: '📅 Календарь вызовов',
    setting_voice: 'Голос похвалы',
    setting_saver: 'Экономия батареи',
    calendar_title: 'Календарь вызовов',
    calendar_streak: 'Серия: {n}',
    calendar_best: 'Лучшая серия: {n}',
    calendar_month: 'Пройдено в этом месяце: {n} из {m}',
    calendar_hint: 'Каждые 7 дней подряд — +50, полный месяц — +200!',
    calendar_bonus_streak: '🔥 {n} дней подряд: +{c}',
    calendar_bonus_month: '📅 Полный месяц: +{c}',
    calendar_series_btn: '📅 Серия: {n}',
    hub_daily_next: 'Пройден ✓ Новый через {t}',
    back_exit: 'Нажми «Назад» ещё раз, чтобы выйти',
    share_saved: '✓ Сохранено',
    pocket_empty: 'Карман на эту партию закончился',
    calendar_days: 'Пн|Вт|Ср|Чт|Пт|Сб|Вс',
    calendar_months: 'Январь|Февраль|Март|Апрель|Май|Июнь|Июль|Август|Сентябрь|Октябрь|Ноябрь|Декабрь',
    calendar_play: 'Пройти вызов дня',
    hub_daily_streak: '🔥 Серия: {n}',
    pocket_label: 'Карман',
    pocket_locked: 'Карман уже был в этом наборе — откроется с новыми фигурами',
    pocket_tip_title: 'Это карман',
    pocket_tip_text: 'Неудобная фигура? Перетащи её сюда и поставь потом. Можно 3 раза за игру',
    share_short: 'Поделиться',
    share_text: 'Я набрал {n} очков в Put Block! Сможешь больше?',
    share_text_stage: 'Я прошёл этап {n} в Put Block! А ты сможешь?',
    share_card_title: 'Мой результат',
    share_card_cta: 'Сможешь больше?',
    tap_to_continue: 'Нажми, чтобы продолжить',
    save_restored: 'Сохранение изменено вручную — вернули последнюю честную копию',
    save_reset: 'Сохранение изменено вручную — начат новый профиль',
    prev_record: 'Прошлый рекорд',
    coins_earned: 'Монеты',
    next_stage: 'Следующий этап',
    play_again: 'Играть снова',
    retry: 'Попробовать снова',
    ad_double_coins: 'Удвоить монеты (реклама)',
    combo: 'Комбо ×{n}',
    combo_word: 'Комбо',
    praise_2: 'Отлично!',
    praise_3: 'Супер!',
    praise_4: 'Невероятно!',
    praise_good: 'Хорошо!',
    praise_great: 'Отлично!',
    praise_super: 'Супер!',
    praise_amazing: 'Невероятно!',
    praise_combo: 'Вот это комбо!',
    all_clear: 'Чистое поле!',
    level_short: 'Ур. {n}',
    profile: 'Профиль',
    card_gift: 'Подарок за карточку',
    card_gift_text: 'Ты спас ряд на сайте студии. Держи 300 монет!',
    card_gift_take: 'Забрать 300 монет',
    profile_name: 'Имя игрока',
    profile_random_name: 'Случайное имя',
    profile_since: 'В игре с {d}',
    profile_color: 'Цвет аватара',
    profile_level: 'Уровень',
    profile_xp: '{cur} / {need} опыта',
    profile_next_chest: 'Сундук за {n}-й уровень: +{c} монет',
    profile_next_chest_booster: 'Сундук за {n}-й уровень: +{c} монет и помощник',
    profile_open_chests: 'Открыть сундук ({n})',
    profile_summary: 'Коротко о тебе',
    profile_achievements: 'Достижения',
    profile_all_stats: 'Вся статистика',
    profile_ranks: 'Звания',
    profile_rank_from: 'с {n}-го уровня',
    profile_name_saved: 'Имя сохранено',
    rank_1: 'Новичок',
    rank_2: 'Любитель',
    rank_3: 'Мастер блоков',
    rank_4: 'Эксперт',
    rank_5: 'Легенда',
    rank_6: 'Гроссмейстер',
    rank_7: 'Чемпион',
    rank_8: 'Король блоков',
    stage_map: 'Карта этапов',
    minigames: 'Мини-игры',
    nav_games: 'Игры',
    to_record: 'До рекорда не хватило {n}',
    almost_record: 'Почти рекорд!',
    mg_locked: 'С уровня {n}',
    mg_locked_how: 'Сыграй ещё партию с блоками, уровень вырастет',
    mg_opened: 'Открылись мини-игры: {a}',
    mg_new: 'Ещё не играл',
    mg_start: 'Начать',
    mg_new_game: 'Новая игра',
    mg_score_best: 'Очки: {n} · Рекорд: {b}',
    mg_dir_up: 'Вверх',
    mg_dir_down: 'Вниз',
    mg_dir_left: 'Влево',
    mg_dir_right: 'Вправо',
    mg_snake: 'Змейка',
    mg_snake_desc: 'Собирай кристаллы и расти',
    mg_snake_hint: 'Свайпай или жми стрелки. Не врезайся в стены и в себя!',
    mg_pixel: 'Раскраска',
    mg_pixel_desc: 'Закрашивай клетки по номерам',
    mg_pictures: '← Все картинки',
    mg_pixel_done_count: 'Готово картинок: {n} из {t}',
    mg_pixel_complete: 'Картинка готова!',
    mg_pixel_reward: '+{n} монет за первую раскраску',
    mg_color_n: 'Цвет {n}',
    mg_checkers: 'Шашки',
    mg_checkers_desc: 'Русские шашки с ботом или вдвоём',
    mg_checkers_help: 'Бить обязательно. Дошёл до края — дамка ♛, ходит далеко',
    mg_checkers_must: 'нужно бить',
    mg_chess: 'Шахматы',
    mg_chess_desc: 'Настоящие шахматы с ботом или вдвоём',
    mg_chess_check: 'Шах!',
    mg_chess_mate: 'Мат!',
    mg_chess_stalemate: 'Пат — ходить некуда, но шаха нет.',
    mg_board_new: 'Новая партия',
    mg_board_your_turn: 'Твой ход (белые)',
    mg_turn_white: 'Ходят белые',
    mg_turn_black: 'Ходят чёрные',
    mg_white_wins: 'Победили белые!',
    mg_black_wins: 'Победили чёрные!',
    mg_ttt: 'Крестики-нолики',
    mg_ttt_desc: 'С ботом или вдвоём',
    mg_ttt_bot: 'Бот: легко',
    mg_ttt_hard: 'Бот: сложно',
    mg_ttt_duo: 'Вдвоём',
    mg_ttt_again: 'Ещё раунд',
    mg_ttt_your_turn: 'Твой ход: ✕',
    mg_ttt_bot_turn: 'Ходит бот…',
    mg_ttt_turn: 'Ходит {m}',
    mg_ttt_draw: 'Ничья!',
    mg_ttt_you_win: 'Ты победил!',
    mg_ttt_bot_win: 'Бот победил',
    mg_ttt_wins: 'Победил {m}!',
    mg_ttt_score: 'Победы {w} · Ничьи {d} · Поражения {l}',
    mg_g2048: 'Слияние чисел',
    mg_g2048_desc: 'Соединяй одинаковые числа',
    mg_2048_win: 'Есть 2048! Играй дальше',
    mg_memory: 'Память',
    mg_memory_desc: 'Запомни, где какая картинка',
    mg_memory_stat: 'Ходы: {n} · Рекорд: {b}',
    mg_memory_stat_new: 'Ходы: {n}',
    mg_memory_best: 'Рекорд: {n} ходов',
    mg_memory_win: 'Все пары найдены!',
    mg_memory_moves: 'Ходов: {n}',
    hub_tab_adventure: 'Этапы',
    hub_tab_daily: 'Вызов',
    play_mode: 'Играть: {m}',
    continue_mode: 'Продолжить: {m}',
    hub_record: 'Рекорд: {n}',
    hub_no_record: 'Рекорда пока нет — поставь первый!',
    hub_stage: 'Пройдено этапов: {n} из 180',
    hub_daily_done: 'Сегодня пройден ✓ Завтра — новый',
    hub_daily_new: 'Новая головоломка ждёт · +{n}',
    play_stage: 'Играть · этап {n}',
    level_up: 'Новый уровень!',
    level_reached: 'Уровень {n}',
    chest_open: 'Открыть сундук',
    chest_take: 'Забрать',
    xp_gain: '+{n} опыта к уровню',
    goal_card_score: 'Набери {n} очков',
    goal_card_crystals: 'Собери кристаллы',
    goal_card_ice: 'Разбей весь лёд: {n}',
    goal_card_paint: 'Закрась золотые клетки: {n}',
    goal_card_ice_hint: 'Блок во льду сгорает со второго раза',
    goal_card_paint_hint: 'Клетка закрашивается, когда через неё сгорает линия',
    mode_tide: 'Прилив',
    mode_grow: 'Рост',
    mode_grow_desc: 'Поле 5×5 растёт до 8×8, пока ты набираешь очки',
    grow_in: 'До роста: {n}',
    grow_full: 'Поле 8×8',
    grow_done: 'Поле {n}×{n}!',
    grow_tip: 'На маленьком поле тесно: сжигай линии почаще',
    chain: 'Цепочка ×{n}',
    rule_fog: 'Туман: ставь фигуры рядом, чтобы открыть клетки',
    rule_short_fog: 'Туман',
    rule_gravity: 'Гравитация: после линии блоки падают вниз',
    rule_short_gravity: 'Гравитация',
    editor_enter: 'Создать свой этап',
    editor_title: 'Свои этапы',
    editor_level: 'Свой этап',
    editor_help: 'Выбери кусочек и рисуй пальцем. Нажми на него ещё раз, чтобы стереть.',
    editor_tool_0: 'Ластик',
    editor_tool_1: 'Камень',
    editor_tool_2: 'Красный кристалл',
    editor_tool_3: 'Зелёный кристалл',
    editor_tool_4: 'Синий кристалл',
    editor_tool_5: 'Золотой кристалл',
    editor_tool_6: 'Бочка',
    editor_tool_7: 'Лёд',
    editor_goal_score: 'Очки',
    editor_goal_crystals: 'Кристаллы',
    editor_goal_ice: 'Лёд',
    editor_clear: 'Очистить',
    editor_play: 'Играть этот этап',
    editor_share: 'Поделиться кодом',
    editor_send: 'Код',
    editor_share_hint: 'Сначала пройди этап сам, тогда код откроется.',
    editor_open_title: 'Код от друга',
    editor_mine: 'Мои этапы',
    editor_level_n: 'Этап {n}',
    editor_delete: 'Удалить этап?',
    editor_bad_code: 'Код не подходит. Проверь, что скопировал его целиком',
    editor_copied: 'Код скопирован',
    editor_share_text: 'Пройди мой этап в Put Block! Код:',
    editor_err_full: 'Оставь хотя бы 20 пустых клеток',
    editor_err_gems: 'Поставь хотя бы один кристалл',
    editor_err_ice: 'Поставь хотя бы один лёд',
    editor_err_line: 'Линия уже собрана: убери из неё клетку',
    editor_passed: 'Этап пройден!',
    editor_failed: 'Не получилось',
    editor_passed_text: 'Он сохранён в «Мои этапы», теперь можно отправить код',
    prestige_btn: 'Начать уровни заново со звездой',
    prestige_hint: 'Уровень станет первым, зато у имени появится звезда и придёт {c} монет. Скины, рекорды и этапы останутся.',
    prestige_from: 'С {n} уровня откроется престиж',
    prestige_ask: 'Начать уровни заново? Ты получишь звезду к имени и {c} монет.',
    prestige_done: 'Новая звезда!',
    mg_duel: 'Дуэль',
    mg_duel_desc: 'Двое на одном телефоне',
    duel_help: 'Ходите по очереди. Чья рамка жёлтая, тот и ходит',
    duel_blue: 'Победили синие!',
    duel_red: 'Победили красные!',
    duel_draw: 'Ничья!',
    duel_score: 'Синие {a}, красные {b}',
    duel_total: 'Синие {a} : {b} красные',
    mg_bricks: 'Кирпичи',
    mg_bricks_desc: 'Разбей все кирпичи мячом',
    bricks_lives: 'Жизни: {n}',
    bricks_hint: 'Нажми, чтобы начать',
    mg_mines: 'Сапёр',
    mg_mines_desc: 'Найди все мины по цифрам',
    mines_help: 'Цифра показывает, сколько мин рядом. Долгое нажатие ставит флажок.',
    mines_flag_on: 'Ставлю флажки',
    mines_flag_off: 'Открываю клетки',
    mines_left: 'Мин: {n}',
    mines_win: 'Поле чистое!',
    mines_lose: 'Это была мина',
    mines_best: 'Рекорд: {t}',
    mg_fifteen: 'Пятнашки',
    mg_fifteen_desc: 'Собери числа по порядку',
    fifteen_help: 'Нажми на плитку в ряду с пустой клеткой или сдвинь её.',
    fifteen_win: 'Собрано!',
    fifteen_best: 'Рекорд: {n}',
    mg_moves: 'Ходов: {n}',
    mg_flood: 'Заливка',
    mg_flood_desc: 'Залей поле одним цветом',
    flood_help: 'Начинаешь из левого верхнего угла. Выбирай цвет, чтобы захватить соседей.',
    flood_left: 'Осталось ходов: {n}',
    flood_lose: 'Ходы кончились',
    mode_tide_desc: 'Камни растут снизу — держи верх пустым',
    tide_in: 'Ходов до подъёма: {n}',
    tide_rose: 'Прилив!',
    tide_spared: 'Освободи верх!',
    tide_spared_text: 'Прощаем один раз. Ходов до подъёма: {n}',
    tide_warn: 'Сейчас поднимется!',
    tide_over: 'Камни дошли до верха',
    booster_rotate: 'Поворот',
    booster_label_shuffle: 'Замена',
    booster_label_time: 'Время',
    booster_label_undo: 'Отмена',
    booster_label_bomb: 'Бомба',
    booster_label_rotate: 'Поворот',
    booster_rotate_desc: 'Поворачивает фигуру в лотке на 90°',
    rotate_hint: 'Нажми на фигуру, чтобы повернуть',
    rotate_fail: 'Эту фигуру не повернуть',
    bomb_hint: 'Бомбу ставь туда, где есть блоки',
    rule_title: 'Правило дня',
    rule_barrels: 'Много взрывных блоков',
    rule_short_barrels: 'Бочки',
    rule_stars: 'Звёздный день: звёзд ×3',
    rule_short_stars: 'Звёзды ×3',
    rule_nobooster: 'Без помощников, награда +50%',
    rule_short_nobooster: 'Без помощников',
    rule_hard: 'Сложные фигуры',
    rule_short_hard: 'Сложно',
    rule_easy: 'Спокойный день',
    rule_short_easy: 'Спокойно',
    stars_got: '+{n} ★',
    album_title: 'Альбом звёзд',
    album_stars: 'Собрано звёзд: {n}',
    album_hint: 'Сожги блок со звездой в линии — звезда попадёт сюда. Звёзды открывают новые рамки для аватара',
    album_need: '{n} ★',
    album_new_frame: 'Новая рамка для аватара!',
    album_choose: 'Нажми на рамку, чтобы надеть её',
    result_stars: '+{n} ★ в альбом — звёзды открывают рамки аватара',
    ghost_record: 'До рекорда: {n}',
    ghost_beaten: 'Рекорд побит!',
    new_mechanic_barrel: 'Взрывной блок! Сожги линию с ним — он взорвёт всё вокруг',
    new_mechanic_star: 'Звезда! Сожги её в линии — она попадёт в альбом',
    rate_title: 'Нравится Put Block?',
    rate_text: 'Поставь оценку в Google Play — это очень поможет игре',
    rate_yes: 'Оценить',
    rate_later: 'Позже',
    chance_title: 'Ещё шанс?',
    chance_text: 'Освободим центр поля и дадим новые фигуры',
    chance_text_tide: 'Уберём три верхних ряда — прилив продолжится',
    tide_tip: 'Через несколько ходов снизу добавляется ряд камней — счётчик вверху',
    blitz_tip: 'Не думай долго — ставь фигуры быстрее!',
    crystals_tip: 'Кристалл собирается, когда сгорает его линия',
    chance_buy: 'Ещё шанс',
    chance_ad: 'Продолжить за рекламу',
    chance_no: 'Нет, спасибо',
    rescue_title: 'Ходов нет!',
    rescue_text: 'Помощник может спасти партию:',
    rescue_no: 'Закончить партию',
    rescue_have: 'есть ×{n}',

    /* Бустеры */
    booster_shuffle: 'Замена набора',
    booster_shuffle_desc: 'Меняет три фигуры внизу экрана на новые',
    booster_time: 'Бонус времени',
    booster_time_desc: '+15 секунд в «Блице»',
    booster_undo: 'Отмена хода',
    booster_undo_desc: 'Отменяет последнюю постановку фигуры',
    booster_bomb: 'Бомба',
    booster_bomb_desc: 'Уничтожает квадрат 3×3',
    bomb_aim: 'Выбери клетку для взрыва',
    in_stock: 'В наличии: {n}',
    buy: 'Купить',
    not_enough_coins: 'Не хватает монет',

    /* Магазин и скины */
    tab_boosters: 'Помощники',
    /* Обновление 4.0 */
    skin_neon2: 'Неон',
    skin_block2: 'Блок 2',
    tab_acc: 'Аксессуары',
    acc_bow: 'Бабочка',
    acc_glasses: 'Очки',
    acc_cap: 'Кепка',
    acc_phones: 'Наушники',
    acc_winter: 'Сезонная шапка',
    acc_crown: 'Корона',
    acc_on: 'Надеть',
    acc_off: 'Снять',
    acc_confirm: 'Купить «{name}» за {price} монет?',
    mascot_aria: 'Кубик-питомец: нажми, чтобы порадовать',
    pocket_put: 'Отложи фигуру|сюда',
    pocket_wait: 'Откроется с новыми|фигурами',
    pocket_done: 'Карман на эту игру|закончился',
    pocket_nudge_title: 'Фигура не влезает?',
    pocket_nudge_text: 'Перетащи её в карман и поставь позже',
    rating: 'Рейтинг',
    rating_place: '{n} место',
    rating_you: 'Ты',
    rating_next: 'Лига «{name}»: ещё {n} очков',
    rating_top: 'Высшая лига! Дальше только место №1',
    rating_up: 'Новая лига!',
    rating_note: 'Соперники виртуальные: это не живые люди, их очки не меняются. Твоё место зависит от рекорда в «Классике».',
    league_bronze: 'Бронза',
    league_silver: 'Серебро',
    league_gold: 'Золото',
    league_platinum: 'Платина',
    league_diamond: 'Алмаз',
    mh_ok: 'Понятно',
    mh_open: 'Как играть',
    mh_sudoku_say: 'В этой строке не хватает только 4. Значит, на месте «?» стоит 4.',
    mh_snake: 'Собери как можно больше кристаллов.|Веди пальцем туда, куда должна повернуть змейка|Каждый кристалл делает её длиннее|Не врезайся в стены и в себя',
    mh_pixel: 'Раскрась картинку по номерам.|Выбери внизу цвет с номером|Закрась все клетки с таким же номером, можно вести пальцем|Когда все номера закрашены, картинка готова',
    mh_ttt: 'Поставь три своих знака в ряд.|Ходите по очереди: ты и бот или вы вдвоём|Ряд может быть прямым или наискосок|Не забывай мешать сопернику',
    mh_g2048: 'Соединяй одинаковые числа, чтобы получить самое большое.|Веди пальцем: все плитки сдвинутся в эту сторону|Две одинаковые плитки станут одной: 2 и 2 дают 4|Игра закончится, когда не останется места',
    mh_memory: 'Найди все пары одинаковых картинок.|Открывай по две карточки|Одинаковые остаются открытыми, разные закрываются|Запоминай, где что лежит, и трать меньше ходов',
    mh_oneline: 'Пройди одной линией через все клетки.|Начни с кружка и веди пальцем|В каждую клетку можно зайти только один раз|Если застрял, веди назад или возьми подсказку',
    mh_sudoku: 'Заполни пустые клетки цифрами от 1 до 6 без повторов.|В каждой строке все цифры разные|В каждом столбце и в каждой рамке 2×3 тоже|Выбери цифру внизу и нажми на пустую клетку|Ошибка забирает сердечко, всего их три',
    mh_match: 'Убери с поля все плитки.|Нажимай на одинаковые картинки, и они исчезнут|Сначала собирай по две, потом по три и по четыре|Если нажать на другую картинку, выбор начнётся заново',
    mh_duel: 'Играйте вдвоём на одном телефоне.|Синие и красные ставят фигуры по очереди|Ходит тот, у кого рамка жёлтая|Заполняй линии и набирай очки. У кого больше, тот победил',
    mh_bricks: 'Разбей все кирпичи мячом.|Двигай платформу пальцем|Отбивай мяч, не дай ему упасть вниз|Упал мяч: минус одна жизнь',
    mh_mines: 'Открой все клетки, где нет мин.|Цифра говорит, сколько мин рядом с клеткой|Думаешь, что там мина? Поставь флажок долгим нажатием|Первое нажатие всегда безопасно',
    mh_fifteen: 'Собери числа по порядку: от 1 до 15.|Нажми на плитку рядом с пустой клеткой, и она сдвинется|Можно двигать сразу целый ряд|Чем меньше ходов, тем лучше рекорд',
    mh_flood: 'Залей всё поле одним цветом.|Ты начинаешь из левого верхнего угла|Выбери цвет внизу: соседние клетки этого цвета станут твоими|Успей, пока не кончились ходы',
    mh_checkers: 'Съешь все шашки соперника или закрой им дорогу.|Ходи вперёд наискосок по тёмным клеткам|Перепрыгни через чужую шашку, чтобы съесть её. Это обязательно|Дойди до последнего ряда: шашка станет дамкой',
    mh_chess: 'Поставь мат: нападай на короля так, чтобы он не смог уйти.|Нажми на фигуру, и увидишь, куда она ходит|Ходите по очереди|Если твоему королю грозит шах, сначала спаси его',
    tab_skins: 'Стили',
    skin_classic: 'Классика',
    skin_neon: 'Свечение',
    skin_wood: 'Дерево',
    skin_candy: 'Мармелад',
    skin_peek: 'Посмотреть',
    skin_try: 'Попробовать',
    skin_try_hint: 'Поставь 3 фигуры и посмотри стиль в деле',
    skin_try_end: 'Ну как, нравится? Проб на сегодня осталось: {n}',
    skin_try_used: 'Этот стиль ты сегодня уже пробовал. Завтра можно снова',
    skin_try_none: 'Пробы на сегодня закончились. Завтра будут новые',
    skin_try_need: 'Накопи ещё {n} монет',
    skin_crystal: 'Кристалл',
    skin_retro: 'Пузыри',
    skin_gold: 'Королевский',
    skin_pixel: 'Пиксели',
    chest_later: 'Позже',
    stats_empty_play: 'Сыграть первую партию',
    mg_board_look: 'Посмотреть доску',
    mg_piece_white: 'белая',
    mg_piece_black: 'чёрная',
    mg_piece_white_m: 'белый',
    mg_piece_black_m: 'чёрный',
    mg_piece_man: 'шашка',
    mg_board_label: 'Доска 8 на 8',
    mg_checkers_nomoves: 'Ходов не осталось.',
    mg_checkers_allgone: 'Все шашки побиты.',
    mg_checkers_quiet: 'По 40 ходов без взятий.',
    mg_chess_insufficient: 'Для мата не хватает фигур.',
    mg_chess_fifty: '50 ходов без взятий и ходов пешками.',
    mg_piece_red: 'красная',
    mg_piece_king: 'дамка',
    mg_chess_king: 'король',
    mg_chess_queen: 'ферзь',
    mg_chess_rook: 'ладья',
    mg_chess_bishop: 'слон',
    mg_chess_knight: 'конь',
    mg_chess_pawn: 'пешка',
    combo_tip_title: 'Комбо!',
    combo_tip: 'Собирай линии ход за ходом — каждое комбо даёт больше очков',
    mg_chess_help: 'Нажми на фигуру — точки покажут ходы. Цель — мат: королю некуда уйти',
    mg_turn_red: 'Ходят красные',
    mg_red_wins: 'Победили красные!',
    tut_drag_hint: 'Перетащи фигуру на клетки с пунктиром',
    match_help: 'Нажимай на одинаковые картинки, пока не уберёшь все',
    sudoku_help: 'В каждой строке, столбце и рамке 2×3 — цифры от 1 до 6 без повторов',
    skin_remix: 'Узоры',
    setting_symbols: 'Значки на блоках',
    owned: 'Куплено',
    select: 'Выбрать',
    selected: 'Выбрано',
    free: 'Бесплатно',
    confirm_buy_skin: 'Купить стиль «{name}» за {price} монет?',
    confirm_restart: 'Начать заново? Прогресс текущей партии будет потерян.',

    /* Награды */
    tab_daily: 'Подарок',
    tab_quests: 'Задания',
    tab_achievements: 'Достижения',
    daily_reward_text: 'Заходи каждый день — награда растёт',
    streak_day: 'День {n}',
    streak_day_short: 'День {n}',
    streak_lost: 'Серия прервана — начинаем с первого дня',
    claim: 'Забрать',
    mg_oneline: 'Одна линия',
    mg_oneline_desc: 'Пройди все клетки одной линией — под музыку',
    mg_sudoku: 'Судоку 6×6',
    mg_sudoku_desc: 'Расставь цифры 1–6 без повторов',
    mg_match: 'Найди одинаковые',
    mg_match_desc: 'Собирай одинаковые плитки — они исчезают',
    mg_restart: 'Заново',
    symbols_tip_title: 'Путаешь цвета?',
    symbols_tip: 'Включи «Значки на блоках» в Настройках',
    result_tips: 'Совет: собирай несколько линий одним ходом — очков намного больше|Совет: «Прилив» — снизу поднимаются камни, держи верхний ряд пустым|Совет: «Блиц» — игра на время, каждая линия даёт секунды|Совет: золотой блок со звездой попадает в «Альбом звёзд» в профиле|Совет: взрывной блок сносит всё вокруг, когда его линия сгорает|Совет: цифра на кнопке помощника — сколько их у тебя осталось|Совет: «Комбо» растёт, если сжигать линии ход за ходом',
    mg_left: 'ещё {n}',
    mg_oneline_hint: 'Проведи пальцем от кружка через все клетки — по каждой один раз',
    stats_empty: 'Сыграй первую партию — здесь появятся твои рекорды и достижения',
    mg_hint: 'Подсказка',
    mg_level_n: 'Уровень {n}',
    mg_level_done: 'Уровень пройден!',
    mg_next_level: 'Следующий уровень',
    mg_time: 'Время: {t}',
    mg_match_group: 'собирай по {n}',
    mg_sudoku_lost: 'Сердечки закончились. Попробуй ещё!',
    mg_next_picture: 'Следующий рисунок →',
    mg_goal_title: 'Цель дня в мини-играх',
    mg_goal_snake: 'Змейка: набери {n} очков',
    mg_goal_g2048: 'Слияние чисел: набери {n} очков',
    mg_goal_memory: 'Найди пару: собери все пары',
    mg_goal_ttt: 'Крестики-нолики: победи бота {n} раза',
    mg_goal_pixel: 'Раскраска: закрась {n} клеток',
    mg_goal_done: 'Цель дня выполнена!',
    mg_goal_claim_hint: 'Забери +{n} монет в списке мини-игр',
    mg_goal_claimed: 'Получено ✓ Новая цель завтра',
    easy_offer: 'Упростить этап',
    easy_hint: 'Этап не даётся? Можно пройти его в лёгком режиме',
    easy_chip: 'Лёгкий',
    finale_title: 'Все 150 этапов пройдены!',
    finale_text: 'Ты настоящая легенда Put Block! Награда: +{n} монет',
    claimed: 'Получено',
    next_reward_in: 'Следующая награда через',
    quests_refresh_in: 'Новые задания через',
    quest_completed: 'Задание выполнено!',
    achievement_unlocked: 'Достижение открыто!',
    achievement_claim_hint: 'Забери награду в «Наградах»',
    reward_received: 'Награда получена',
    progress: '{cur} / {target}',

    /* Задания (цели подобраны под правильные падежи) */
    quest_lines: 'Очисти {n} линий',
    quest_double: 'Очисти 2+ линии за один ход {n} раза',
    quest_combo: 'Сделай комбо ×{n}',
    quest_pieces: 'Поставь {n} фигур',
    quest_classic_score: 'Набери {n} очков в «Классике»',
    quest_games: 'Сыграй {n} партии',
    quest_boosters: 'Используй {n} помощника',
    quest_crystals: 'Собери {n} кристаллов',
    quest_stage: 'Пройди любой этап',
    quest_blitz_score: 'Набери {n} очков в «Блице»',

    /* Достижения */
    ach_first_line: 'Первый шаг',
    ach_first_line_desc: 'Очисти первую линию',
    ach_lines_100: 'Мастер линий',
    ach_lines_100_desc: 'Очисти 100 линий',
    ach_lines_500: 'Легенда сетки',
    ach_lines_500_desc: 'Очисти 500 линий',
    ach_combo_3: 'Комбо-новичок',
    ach_combo_3_desc: 'Сделай комбо ×3',
    ach_combo_5: 'Комбо-мастер',
    ach_combo_5_desc: 'Сделай комбо ×5',
    ach_sniper: 'Снайпер',
    ach_sniper_desc: 'Очисти 3 линии за один ход',
    ach_collector: 'Коллекционер',
    ach_collector_desc: 'Накопи 200 монет',
    ach_stylish: 'Стильный игрок',
    ach_stylish_desc: 'Купи первый стиль блоков',
    ach_adventurer: 'Покоритель этапов',
    ach_adventurer_desc: 'Пройди 10 этапов',
    ach_sprinter: 'Спринтер',
    ach_sprinter_desc: 'Набери 1500 очков в «Блице»',

    /* Статистика */
    stats: 'Статистика',
    stats_records: 'Рекорды',
    stats_games: 'Партии',
    stats_play: 'Игра',
    stats_economy: 'Монеты и бонусы',
    mode_daily_short: 'Вызов дня',
    stat_games_total: 'Всего сыграно',
    stat_lines: 'Линий очищено',
    stat_pieces: 'Фигур поставлено',
    stat_best_combo: 'Лучшее комбо',
    stat_best_lines: 'Больше всего линий за ход',
    stat_stages: 'Этапов пройдено',
    stat_crystals: 'Кристаллов собрано',
    stat_coins: 'Монет заработано',
    stat_boosters: 'Бустеров использовано',
    stat_daily_wins: 'Вызовов дня выиграно',

    /* Перенос прогресса */
    transfer: 'Перенос прогресса',
    report_bug: 'Отзыв или баг',
    report_bug_offline: 'Нужен интернет: форма откроется в браузере',
    transfer_export_title: 'Твой код прогресса',
    transfer_export_hint: 'Сохрани код, например в заметках. С ним прогресс можно перенести на новый телефон.',
    transfer_copy: 'Скопировать код',
    transfer_copied: 'Код скопирован',
    transfer_copy_failed: 'Не удалось скопировать. Выдели код в поле и скопируй вручную.',
    transfer_import_title: 'Загрузить прогресс',
    transfer_import_hint: 'Вставь код со старого телефона.',
    transfer_paste: 'Вставить',
    transfer_load: 'Загрузить',
    transfer_placeholder: 'PB1.…',
    transfer_err_empty: 'Сначала вставь код',
    transfer_err_format: 'Это не код Put Block',
    transfer_err_checksum: 'Код повреждён: проверь, что он скопирован целиком',
    transfer_err_data: 'Код не удалось прочитать',
    transfer_confirm: 'Заменить прогресс на этом телефоне?\nВ коде: монет {coins}, стилей {skins}, этапов {stages}, рекорд «Классики» {record}, достижений {ach}.\nТекущий прогресс будет потерян.',
    transfer_done: 'Прогресс загружен',
    transfer_menu_only: 'Перенос прогресса доступен из главного меню',

    /* Настройки */
    sound: 'Звук',
    music: 'Музыка',
    vibration: 'Вибрация',
    vibration_unsupported: 'Вибрация не поддерживается на этом устройстве',
    theme: 'Тема',
    theme_dark: 'Тёмная',
    theme_light: 'Светлая',
    theme_auto: 'Авто',
    tip_shop: 'Стили, помощники и аксессуары за монеты',
    tip_rewards: 'Заданий на сегодня выполнено: {n} из {m}',
    tip_menu: 'Главный экран и режимы игры',
    tip_games: 'Пятнадцать мини-игр',
    tip_more: 'Профиль, статистика, свои этапы и настройки',
    language: 'Язык',
    about: 'Об игре',
    fair_title: 'Честная игра',
    fair_text: 'Фигуры случайные, и каждую тройку всегда можно выложить целиком. Чем больше очков, тем чаще сложные фигуры, одинаково для всех. Новичкам и на тесном поле чаще выпадают простые. Против игрока ничего не подкручено.',
    about_text: 'Головоломка с блоками на поле 8×8. Игра работает полностью офлайн и не собирает личные данные.',
    about_credits: 'Звуки интерфейса: Kenney (CC0) · Голос: TTSMaker · Шрифт Rubik (OFL) · Значки: Google Gemini',
    privacy_policy: 'Политика конфиденциальности',
    studio_terms: 'Условия и лицензии',
    studio_site: 'Сайт студии: все наши игры',
    version: 'Версия {v}',
    rate_game: 'Оценить игру',
    storage_full_title: 'Мало памяти',
    storage_full_text: 'Прогресс может не сохраниться — освободи место на телефоне',

    /* Прочее */
    rotate_device: 'Поверните устройство вертикально',
    storage_unavailable: 'Сохранение недоступно: прогресс пропадёт после закрытия игры'
  },

  /* Английский словарь (Google Play — для всех стран).
     Если строки нет — берётся русская. */
  en: {
    /* Menu */
    continue: 'Continue',
    play: 'Play',
    shop: 'Shop',
    rewards: 'Rewards',
    settings: 'Settings',
    back: 'Back',
    close: 'Close',
    yes: 'Yes',
    no: 'No',

    /* Modes */
    choose_mode: 'Choose a mode',
    mode_label: 'Mode', more_title: 'More', nav_home: 'Home', mode_prev: 'Previous mode', mode_next: 'Next mode', more_games: 'Mini-games', helpers: 'Helpers', helpers_cancel: 'Cancel',
    ms_classic: 'No timer', ms_blitz: '60 seconds', ms_tide: 'The board rises', ms_grow: 'The board grows', ms_adventure: 'Goals in order', ms_daily: 'New every day',
    ms_shop: 'Styles and helpers', ms_rewards: 'Gifts and quests', ms_games: 'Take a break', ms_stats: 'Records and numbers', ms_editor: 'Make your own', ms_settings: 'Sound, theme, language',
    mode_classic: 'Classic',
    mode_classic_desc: 'Endless game, no timer',
    mode_blitz: 'Blitz',
    mode_blitz_desc: '60 seconds, lines add extra time',
    mode_adventure: 'Stages',
    mode_adventure_desc: '180 stages with goals',
    mode_daily: 'Daily Challenge',
    mode_daily_desc: 'A new puzzle every day',

    /* Game */
    pause: 'Pause',
    score: 'Score',
    best: 'Best',
    stage: 'Stage {n}',
    stage_locked: 'Stage {n} is locked',
    goal_score: '{cur} / {target}',
    resume: 'Resume',
    restart: 'Restart',
    to_menu: 'Main menu',
    game_over: 'Game over',
    no_moves: 'No more moves',
    time_up: 'Time is up!',
    stage_complete: 'Stage {n} complete!',
    stage_failed: 'Stage {n} failed',
    daily_complete: 'Daily Challenge complete!',
    daily_failed: 'Daily Challenge failed',
    daily_goal_score: 'Score {n} points',
    daily_goal_crystals: 'Collect {n} crystals',
    daily_reward_received: 'Daily reward: +{n}',
    daily_already_claimed: 'Today\'s reward is already claimed. Play just for fun.',
    new_record: 'New record!',
    first_record: 'First record!',
    share_result: 'Share result',
    calendar_open: '📅 Challenge calendar',
    setting_voice: 'Praise voice',
    setting_saver: 'Battery saver',
    calendar_title: 'Challenge calendar',
    calendar_streak: 'Streak: {n}',
    calendar_best: 'Best streak: {n}',
    calendar_month: 'Done this month: {n} of {m}',
    calendar_hint: 'Every 7 days in a row — +50, a full month — +200!',
    calendar_bonus_streak: '🔥 {n} days in a row: +{c}',
    calendar_bonus_month: '📅 Full month: +{c}',
    calendar_series_btn: '📅 Streak: {n}',
    hub_daily_next: 'Done ✓ New in {t}',
    back_exit: 'Press Back again to exit',
    share_saved: '✓ Saved',
    pocket_empty: 'No pockets left this game',
    calendar_days: 'Mo|Tu|We|Th|Fr|Sa|Su',
    calendar_months: 'January|February|March|April|May|June|July|August|September|October|November|December',
    calendar_play: 'Play today\'s challenge',
    hub_daily_streak: '🔥 Streak: {n}',
    pocket_label: 'Pocket',
    pocket_locked: 'Pocket already used for this set — it opens with new pieces',
    pocket_tip_title: 'This is the pocket',
    pocket_tip_text: 'Awkward piece? Drag it here and place it later. 3 times per game',
    share_short: 'Share',
    share_text: 'I scored {n} in Put Block! Can you beat it?',
    share_text_stage: 'I beat stage {n} in Put Block! Can you?',
    share_card_title: 'My score',
    share_card_cta: 'Can you beat it?',
    tap_to_continue: 'Tap to continue',
    save_restored: 'Save was edited by hand — restored the last valid copy',
    save_reset: 'Save was edited by hand — started a new profile',
    prev_record: 'Previous best',
    coins_earned: 'Coins',
    next_stage: 'Next stage',
    play_again: 'Play again',
    retry: 'Try again',
    ad_double_coins: 'Double coins (ad)',
    combo: 'Combo ×{n}',
    combo_word: 'Combo',
    praise_2: 'Great!',
    praise_3: 'Super!',
    praise_4: 'Incredible!',
    praise_good: 'Good!',
    praise_great: 'Great!',
    praise_super: 'Super!',
    praise_amazing: 'Incredible!',
    praise_combo: 'What a combo!',
    all_clear: 'Board clear!',
    level_short: 'Lv {n}',
    profile: 'Profile',
    card_gift: 'Player card gift',
    card_gift_text: 'You saved the row on the studio site. Here are 300 coins!',
    card_gift_take: 'Take 300 coins',
    profile_name: 'Player name',
    profile_random_name: 'Random name',
    profile_since: 'Playing since {d}',
    profile_color: 'Avatar color',
    profile_level: 'Level',
    profile_xp: '{cur} / {need} XP',
    profile_next_chest: 'Chest at level {n}: +{c} coins',
    profile_next_chest_booster: 'Chest at level {n}: +{c} coins and a booster',
    profile_open_chests: 'Open chest ({n})',
    profile_summary: 'About you',
    profile_achievements: 'Achievements',
    profile_all_stats: 'All statistics',
    profile_ranks: 'Ranks',
    profile_rank_from: 'from level {n}',
    profile_name_saved: 'Name saved',
    rank_1: 'Rookie',
    rank_2: 'Enthusiast',
    rank_3: 'Block Master',
    rank_4: 'Expert',
    rank_5: 'Legend',
    rank_6: 'Grandmaster',
    rank_7: 'Champion',
    rank_8: 'Block King',
    stage_map: 'Stage map',
    minigames: 'Mini-games',
    nav_games: 'Games',
    to_record: '{n} short of your record',
    almost_record: 'So close!',
    mg_locked: 'From level {n}',
    mg_locked_how: 'Play another block game to level up',
    mg_opened: 'New mini-games: {a}',
    mg_new: 'Not played yet',
    mg_start: 'Start',
    mg_new_game: 'New game',
    mg_score_best: 'Score: {n} · Best: {b}',
    mg_dir_up: 'Up',
    mg_dir_down: 'Down',
    mg_dir_left: 'Left',
    mg_dir_right: 'Right',
    mg_snake: 'Snake',
    mg_snake_desc: 'Collect crystals and grow',
    mg_snake_hint: 'Swipe or tap the arrows. Don\'t hit the walls or yourself!',
    mg_pixel: 'Color by number',
    mg_pixel_desc: 'Paint cells by their numbers',
    mg_pictures: '← All pictures',
    mg_pixel_done_count: 'Pictures done: {n} of {t}',
    mg_pixel_complete: 'Picture complete!',
    mg_pixel_reward: '+{n} coins for your first time',
    mg_color_n: 'Color {n}',
    mg_checkers: 'Checkers',
    mg_checkers_desc: 'Russian draughts vs a bot or a friend',
    mg_checkers_help: 'Captures are mandatory. Reach the far edge to become a king ♛',
    mg_checkers_must: 'you must capture',
    mg_chess: 'Chess',
    mg_chess_desc: 'Real chess vs a bot or a friend',
    mg_chess_check: 'Check!',
    mg_chess_mate: 'Checkmate!',
    mg_chess_stalemate: 'Stalemate — no legal moves, but no check.',
    mg_board_new: 'New game',
    mg_board_your_turn: 'Your move (white)',
    mg_turn_white: 'White to move',
    mg_turn_black: 'Black to move',
    mg_white_wins: 'White wins!',
    mg_black_wins: 'Black wins!',
    mg_ttt: 'Tic-tac-toe',
    mg_ttt_desc: 'Against a bot or with a friend',
    mg_ttt_bot: 'Bot: easy',
    mg_ttt_hard: 'Bot: hard',
    mg_ttt_duo: 'Two players',
    mg_ttt_again: 'Next round',
    mg_ttt_your_turn: 'Your turn: ✕',
    mg_ttt_bot_turn: 'Bot is thinking…',
    mg_ttt_turn: '{m} to move',
    mg_ttt_draw: 'Draw!',
    mg_ttt_you_win: 'You win!',
    mg_ttt_bot_win: 'The bot wins',
    mg_ttt_wins: '{m} wins!',
    mg_ttt_score: 'Wins {w} · Draws {d} · Losses {l}',
    mg_g2048: 'Number Merge',
    mg_g2048_desc: 'Merge matching numbers',
    mg_2048_win: 'You made 2048! Keep going',
    mg_memory: 'Memory',
    mg_memory_desc: 'Remember where each picture is',
    mg_memory_stat: 'Moves: {n} · Best: {b}',
    mg_memory_stat_new: 'Moves: {n}',
    mg_memory_best: 'Best: {n} moves',
    mg_memory_win: 'All pairs found!',
    mg_memory_moves: 'Moves: {n}',
    hub_tab_adventure: 'Stages',
    hub_tab_daily: 'Daily',
    play_mode: 'Play: {m}',
    continue_mode: 'Continue: {m}',
    hub_record: 'Best: {n}',
    hub_no_record: 'No record yet — set the first one!',
    hub_stage: 'Stages completed: {n} of 180',
    hub_daily_done: 'Done today ✓ New one tomorrow',
    hub_daily_new: 'A new puzzle is waiting · +{n}',
    play_stage: 'Play · stage {n}',
    level_up: 'Level up!',
    level_reached: 'Level {n}',
    chest_open: 'Open chest',
    chest_take: 'Collect',
    xp_gain: '+{n} XP to your level',
    goal_card_score: 'Score {n} points',
    goal_card_crystals: 'Collect the crystals',
    goal_card_ice: 'Break all the ice: {n}',
    goal_card_paint: 'Paint the golden cells: {n}',
    goal_card_ice_hint: 'A frozen block needs to be cleared twice',
    goal_card_paint_hint: 'A cell gets painted when a line clears through it',
    mode_tide: 'Tide',
    mode_grow: 'Growth',
    mode_grow_desc: 'The 5×5 board grows to 8×8 as you score',
    grow_in: 'To growth: {n}',
    grow_full: 'Board 8×8',
    grow_done: 'Board {n}×{n}!',
    grow_tip: 'A small board fills up fast: clear lines often',
    chain: 'Chain ×{n}',
    rule_fog: 'Fog: place pieces nearby to reveal cells',
    rule_short_fog: 'Fog',
    rule_gravity: 'Gravity: blocks fall after a line clears',
    rule_short_gravity: 'Gravity',
    editor_enter: 'Create your own stage',
    editor_title: 'My stages',
    editor_level: 'Custom stage',
    editor_help: 'Pick a tile and draw with your finger. Tap it again to erase.',
    editor_tool_0: 'Eraser',
    editor_tool_1: 'Stone',
    editor_tool_2: 'Red crystal',
    editor_tool_3: 'Green crystal',
    editor_tool_4: 'Blue crystal',
    editor_tool_5: 'Gold crystal',
    editor_tool_6: 'Barrel',
    editor_tool_7: 'Ice',
    editor_goal_score: 'Score',
    editor_goal_crystals: 'Crystals',
    editor_goal_ice: 'Ice',
    editor_clear: 'Clear',
    editor_play: 'Play this stage',
    editor_share: 'Share the code',
    editor_send: 'Code',
    editor_share_hint: 'Beat the stage yourself first to unlock its code.',
    editor_open_title: 'Code from a friend',
    editor_mine: 'My stages',
    editor_level_n: 'Stage {n}',
    editor_delete: 'Delete this stage?',
    editor_bad_code: 'This code does not work. Check that you copied all of it',
    editor_copied: 'Code copied',
    editor_share_text: 'Beat my stage in Put Block! Code:',
    editor_err_full: 'Leave at least 20 empty cells',
    editor_err_gems: 'Add at least one crystal',
    editor_err_ice: 'Add at least one ice block',
    editor_err_line: 'A line is already full: remove one of its cells',
    editor_passed: 'Stage complete!',
    editor_failed: 'Not this time',
    editor_passed_text: 'It is saved in My stages, and you can share its code now',
    prestige_btn: 'Restart levels with a star',
    prestige_hint: 'Your level goes back to 1, but you get a star by your name and {c} coins. Skins, records and stages stay.',
    prestige_from: 'Prestige unlocks at level {n}',
    prestige_ask: 'Restart your levels? You get a star by your name and {c} coins.',
    prestige_done: 'A new star!',
    mg_duel: 'Duel',
    mg_duel_desc: 'Two players, one phone',
    duel_help: 'Take turns. The yellow frame shows who plays',
    duel_blue: 'Blue wins!',
    duel_red: 'Red wins!',
    duel_draw: 'Draw!',
    duel_score: 'Blue {a}, red {b}',
    duel_total: 'Blue {a} : {b} red',
    mg_bricks: 'Bricks',
    mg_bricks_desc: 'Break every brick with the ball',
    bricks_lives: 'Lives: {n}',
    bricks_hint: 'Tap to start',
    mg_mines: 'Mines',
    mg_mines_desc: 'Use the numbers to find the mines',
    mines_help: 'A number shows how many mines are nearby. Hold to place a flag.',
    mines_flag_on: 'Placing flags',
    mines_flag_off: 'Opening cells',
    mines_left: 'Mines: {n}',
    mines_win: 'All clear!',
    mines_lose: 'That was a mine',
    mines_best: 'Best: {t}',
    mg_fifteen: 'Fifteen',
    mg_fifteen_desc: 'Put the numbers in order',
    fifteen_help: 'Tap a tile in line with the gap, or swipe it.',
    fifteen_win: 'Solved!',
    fifteen_best: 'Best: {n}',
    mg_moves: 'Moves: {n}',
    mg_flood: 'Flood',
    mg_flood_desc: 'Fill the board with one color',
    flood_help: 'You start in the top left corner. Pick a color to capture its neighbors.',
    flood_left: 'Moves left: {n}',
    flood_lose: 'Out of moves',
    mode_tide_desc: 'Stone rows rise from below — keep the top clear',
    tide_in: 'Moves to rise: {n}',
    tide_rose: 'Tide!',
    tide_spared: 'Clear the top!',
    tide_spared_text: 'One free pass. Moves until the rise: {n}',
    tide_warn: 'Rising next move!',
    tide_over: 'The stones reached the top',
    booster_rotate: 'Rotate',
    booster_label_shuffle: 'Swap',
    booster_label_time: 'Time',
    booster_label_undo: 'Undo',
    booster_label_bomb: 'Bomb',
    booster_label_rotate: 'Rotate',
    booster_rotate_desc: 'Turns a tray piece by 90°',
    rotate_hint: 'Tap a piece to rotate it',
    rotate_fail: 'This piece cannot be rotated',
    bomb_hint: 'Drop the bomb where there are blocks',
    rule_title: 'Rule of the day',
    rule_barrels: 'Lots of blast blocks',
    rule_short_barrels: 'Blasts',
    rule_stars: 'Star day: stars ×3',
    rule_short_stars: 'Stars ×3',
    rule_nobooster: 'No boosters, reward +50%',
    rule_short_nobooster: 'No boosters',
    rule_hard: 'Tricky pieces',
    rule_short_hard: 'Hard',
    rule_easy: 'Calm day',
    rule_short_easy: 'Calm',
    stars_got: '+{n} ★',
    album_title: 'Star album',
    album_stars: 'Stars collected: {n}',
    album_hint: 'Clear a star block in a line and the star comes here. Stars unlock new avatar frames',
    album_need: '{n} ★',
    album_new_frame: 'New avatar frame!',
    album_choose: 'Tap a frame to wear it',
    result_stars: '+{n} ★ to the album — stars unlock avatar frames',
    ghost_record: 'To record: {n}',
    ghost_beaten: 'Record beaten!',
    new_mechanic_barrel: 'Blast block! Clear a line with it and it explodes',
    new_mechanic_star: 'A star! Clear it in a line to add it to your album',
    rate_title: 'Enjoying Put Block?',
    rate_text: 'Rate us on Google Play — it really helps the game',
    rate_yes: 'Rate',
    rate_later: 'Later',
    chance_title: 'One more chance?',
    chance_text: 'We\'ll clear the middle of the board and give you new pieces',
    chance_text_tide: 'We\'ll clear the top three rows — the tide goes on',
    tide_tip: 'Every few moves a stone row rises from below — see the counter on top',
    blitz_tip: 'Don’t think too long — place pieces fast!',
    crystals_tip: 'A crystal is collected when its line is cleared',
    chance_buy: 'Second chance',
    chance_ad: 'Continue with an ad',
    chance_no: 'No, thanks',
    rescue_title: 'No moves left!',
    rescue_text: 'A helper can save this game:',
    rescue_no: 'End the game',
    rescue_have: 'you have ×{n}',

    /* Boosters */
    booster_shuffle: 'Shuffle',
    booster_shuffle_desc: 'Replaces the three pieces at the bottom',
    booster_time: 'Time bonus',
    booster_time_desc: '+15 seconds in Blitz',
    booster_undo: 'Undo',
    booster_undo_desc: 'Takes back the last placed piece',
    booster_bomb: 'Bomb',
    booster_bomb_desc: 'Destroys a 3×3 square',
    bomb_aim: 'Pick a cell to blow up',
    in_stock: 'In stock: {n}',
    buy: 'Buy',
    not_enough_coins: 'Not enough coins',

    /* Shop and skins */
    tab_boosters: 'Boosters',
    /* Update 4.0 */
    skin_neon2: 'Neon',
    skin_block2: 'Block 2',
    tab_acc: 'Outfits',
    acc_bow: 'Bow tie',
    acc_glasses: 'Glasses',
    acc_cap: 'Cap',
    acc_phones: 'Headphones',
    acc_winter: 'Season hat',
    acc_crown: 'Crown',
    acc_on: 'Wear',
    acc_off: 'Take off',
    acc_confirm: 'Buy “{name}” for {price} coins?',
    mascot_aria: 'Cube pet: tap to cheer it up',
    pocket_put: 'Save a piece|here',
    pocket_wait: 'Opens with|new pieces',
    pocket_done: 'No pockets left|this game',
    pocket_nudge_title: 'Piece does not fit?',
    pocket_nudge_text: 'Drag it into the pocket and place it later',
    rating: 'Ranking',
    rating_place: 'Place {n}',
    rating_you: 'You',
    rating_next: '{name} league: {n} points to go',
    rating_top: 'Top league! Only place #1 is left',
    rating_up: 'New league!',
    rating_note: 'Rivals are virtual: they are not real people and their scores never change. Your place depends on your Classic record.',
    league_bronze: 'Bronze',
    league_silver: 'Silver',
    league_gold: 'Gold',
    league_platinum: 'Platinum',
    league_diamond: 'Diamond',
    mh_ok: 'Got it',
    mh_open: 'How to play',
    mh_sudoku_say: 'Only 4 is missing in this row, so “?” is 4.',
    mh_snake: 'Collect as many crystals as you can.|Swipe where the snake should turn|Each crystal makes it longer|Do not hit the walls or yourself',
    mh_pixel: 'Color the picture by numbers.|Pick a numbered color below|Fill every cell with the same number, you can drag|When all numbers are filled, the picture is done',
    mh_ttt: 'Put three of your marks in a row.|Take turns with the bot or a friend|A row can be straight or diagonal|Remember to block your rival',
    mh_g2048: 'Merge equal numbers to get the biggest one.|Swipe: all tiles slide that way|Two equal tiles become one: 2 and 2 make 4|The game ends when there is no space left',
    mh_memory: 'Find all pairs of matching pictures.|Open two cards at a time|Matching cards stay open, others close|Remember where things are and use fewer moves',
    mh_oneline: 'Go through every cell with one line.|Start at the circle and drag|You can enter each cell only once|If you are stuck, drag back or take a hint',
    mh_sudoku: 'Fill the empty cells with 1 to 6, no repeats.|All digits in a row are different|The same goes for each column and each 2×3 box|Pick a digit below and tap an empty cell|A mistake costs a heart, you have three',
    mh_match: 'Clear all tiles from the board.|Tap matching pictures and they disappear|First collect two at a time, then three and four|Tapping a different picture starts the group again',
    mh_duel: 'Play together on one phone.|Blue and red place pieces in turn|The yellow frame shows whose turn it is|Fill lines to score. The higher score wins',
    mh_bricks: 'Break all the bricks with the ball.|Move the paddle with your finger|Bounce the ball, do not let it fall|A lost ball costs one life',
    mh_mines: 'Open every cell without a mine.|A number shows how many mines are next to it|Think there is a mine? Long-press to put a flag|The first tap is always safe',
    mh_fifteen: 'Put the numbers in order from 1 to 15.|Tap a tile next to the gap and it slides|You can move a whole row at once|Fewer moves make a better record',
    mh_flood: 'Fill the whole board with one color.|You start in the top left corner|Pick a color below: neighbors of that color become yours|Finish before you run out of moves',
    mh_checkers: 'Take all rival pieces or block them.|Move forward diagonally on dark squares|Jump over a rival piece to take it. You must do it|Reach the last row and your piece becomes a king',
    mh_chess: 'Give checkmate: attack the king so it cannot escape.|Tap a piece to see where it can move|Take turns|If your king is in check, save it first',
    tab_skins: 'Styles',
    skin_classic: 'Classic',
    skin_neon: 'Glow',
    skin_wood: 'Wood',
    skin_candy: 'Gummy',
    skin_peek: 'Preview',
    skin_try: 'Try it',
    skin_try_hint: 'Place 3 pieces to see the style in action',
    skin_try_end: 'Like it? Tries left today: {n}',
    skin_try_used: 'You already tried this style today. Come back tomorrow',
    skin_try_none: 'No tries left today. New ones tomorrow',
    skin_try_need: '{n} more coins to go',
    skin_crystal: 'Crystal',
    skin_retro: 'Bubbles',
    skin_gold: 'Royal',
    skin_pixel: 'Pixels',
    chest_later: 'Later',
    stats_empty_play: 'Play your first game',
    mg_board_look: 'Look at the board',
    mg_piece_white: 'white',
    mg_piece_black: 'black',
    mg_piece_white_m: 'white',
    mg_piece_black_m: 'black',
    mg_piece_man: 'piece',
    mg_board_label: '8 by 8 board',
    mg_checkers_nomoves: 'No moves left.',
    mg_checkers_allgone: 'All pieces captured.',
    mg_checkers_quiet: '40 moves each without captures.',
    mg_chess_insufficient: 'Not enough pieces to mate.',
    mg_chess_fifty: '50 moves without captures or pawn moves.',
    mg_piece_red: 'red',
    mg_piece_king: 'king',
    mg_chess_king: 'king',
    mg_chess_queen: 'queen',
    mg_chess_rook: 'rook',
    mg_chess_bishop: 'bishop',
    mg_chess_knight: 'knight',
    mg_chess_pawn: 'pawn',
    combo_tip_title: 'Combo!',
    combo_tip: 'Clear lines move after move — every combo gives more points',
    mg_chess_help: 'Tap a piece — dots show its moves. Goal: checkmate the king',
    mg_turn_red: 'Red to move',
    mg_red_wins: 'Red wins!',
    tut_drag_hint: 'Drag the piece onto the dashed cells',
    match_help: 'Tap matching pictures until all are gone',
    sudoku_help: 'Each row, column and 2×3 box holds 1–6 with no repeats',
    skin_remix: 'Patterns',
    setting_symbols: 'Symbols on blocks',
    owned: 'Owned',
    select: 'Select',
    selected: 'Selected',
    free: 'Free',
    confirm_buy_skin: 'Buy the «{name}» style for {price} coins?',
    confirm_restart: 'Restart? Progress in this game will be lost.',

    /* Rewards */
    tab_daily: 'Gift',
    tab_quests: 'Quests',
    tab_achievements: 'Awards',
    daily_reward_text: 'Come back every day — the reward grows',
    streak_day: 'Day {n}',
    streak_day_short: 'Day {n}',
    streak_lost: 'Streak lost — starting again from day 1',
    claim: 'Claim',
    mg_oneline: 'One Line',
    mg_oneline_desc: 'Visit every cell with one line — to music',
    mg_sudoku: 'Sudoku 6×6',
    mg_sudoku_desc: 'Place 1–6 with no repeats',
    mg_match: 'Match Them',
    mg_match_desc: 'Pick identical tiles to clear them',
    mg_restart: 'Restart',
    symbols_tip_title: 'Mixing up colours?',
    symbols_tip: 'Turn on «Symbols on blocks» in Settings',
    result_tips: 'Tip: clear several lines in one move for many more points|Tip: in Tide stone rows rise from below — keep the top row empty|Tip: Blitz is a timed game, every line adds seconds|Tip: a golden star block goes to your Star album when cleared|Tip: a blast block wipes everything around when its line clears|Tip: the number on a helper button is how many you have left|Tip: your Combo grows when you clear lines move after move',
    mg_left: '{n} left',
    mg_oneline_hint: 'Drag from the circle through every cell, each only once',
    stats_empty: 'Play your first game — your records and stats will appear here',
    mg_hint: 'Hint',
    mg_level_n: 'Level {n}',
    mg_level_done: 'Level complete!',
    mg_next_level: 'Next level',
    mg_time: 'Time: {t}',
    mg_match_group: 'in {n}s',
    mg_sudoku_lost: 'Out of hearts. Try again!',
    mg_next_picture: 'Next picture →',
    mg_goal_title: 'Mini-game goal of the day',
    mg_goal_snake: 'Snake: score {n} points',
    mg_goal_g2048: 'Number Merge: score {n} points',
    mg_goal_memory: 'Memory: find all pairs',
    mg_goal_ttt: 'Tic-tac-toe: beat the bot {n} times',
    mg_goal_pixel: 'Coloring: paint {n} cells',
    mg_goal_done: 'Goal of the day done!',
    mg_goal_claim_hint: 'Claim +{n} coins in the mini-games list',
    mg_goal_claimed: 'Claimed ✓ New goal tomorrow',
    easy_offer: 'Make it easier',
    easy_hint: 'Stuck? You can play this stage in easy mode',
    easy_chip: 'Easy',
    finale_title: 'All 150 stages complete!',
    finale_text: 'You are a true Put Block legend! Reward: +{n} coins',
    claimed: 'Claimed',
    next_reward_in: 'Next reward in',
    quests_refresh_in: 'New quests in',
    quest_completed: 'Quest complete!',
    achievement_unlocked: 'Achievement unlocked!',
    achievement_claim_hint: 'Collect your reward in Rewards',
    reward_received: 'Reward received',
    progress: '{cur} / {target}',

    /* Quests */
    quest_lines: 'Clear {n} lines',
    quest_double: 'Clear 2+ lines in one move {n} times',
    quest_combo: 'Make a combo ×{n}',
    quest_pieces: 'Place {n} pieces',
    quest_classic_score: 'Score {n} points in Classic',
    quest_games: 'Play {n} games',
    quest_boosters: 'Use {n} boosters',
    quest_crystals: 'Collect {n} crystals',
    quest_stage: 'Complete a stage in Stages',
    quest_blitz_score: 'Score {n} points in Blitz',

    /* Achievements */
    ach_first_line: 'First step',
    ach_first_line_desc: 'Clear your first line',
    ach_lines_100: 'Line master',
    ach_lines_100_desc: 'Clear 100 lines',
    ach_lines_500: 'Grid legend',
    ach_lines_500_desc: 'Clear 500 lines',
    ach_combo_3: 'Combo rookie',
    ach_combo_3_desc: 'Make a combo ×3',
    ach_combo_5: 'Combo master',
    ach_combo_5_desc: 'Make a combo ×5',
    ach_sniper: 'Sniper',
    ach_sniper_desc: 'Clear 3 lines in one move',
    ach_collector: 'Collector',
    ach_collector_desc: 'Save up 200 coins',
    ach_stylish: 'Stylish player',
    ach_stylish_desc: 'Buy your first block style',
    ach_adventurer: 'Stage Conqueror',
    ach_adventurer_desc: 'Complete 10 stages',
    ach_sprinter: 'Sprinter',
    ach_sprinter_desc: 'Score 1500 points in Blitz',

    /* Statistics */
    stats: 'Statistics',
    stats_records: 'Records',
    stats_games: 'Games',
    stats_play: 'Gameplay',
    stats_economy: 'Coins and boosters',
    mode_daily_short: 'Daily',
    stat_games_total: 'Games played',
    stat_lines: 'Lines cleared',
    stat_pieces: 'Pieces placed',
    stat_best_combo: 'Best combo',
    stat_best_lines: 'Most lines in one move',
    stat_stages: 'Stages completed',
    stat_crystals: 'Crystals collected',
    stat_coins: 'Coins earned',
    stat_boosters: 'Boosters used',
    stat_daily_wins: 'Daily Challenges won',

    /* Progress transfer */
    transfer: 'Transfer progress',
    report_bug: 'Feedback or bug',
    report_bug_offline: 'You need the internet: the form opens in the browser',
    transfer_export_title: 'Your progress code',
    transfer_export_hint: 'Save the code, for example in your notes. You can use it to move your progress to a new phone.',
    transfer_copy: 'Copy code',
    transfer_copied: 'Code copied',
    transfer_copy_failed: 'Could not copy. Select the code in the box and copy it manually.',
    transfer_import_title: 'Load progress',
    transfer_import_hint: 'Paste the code from your old phone.',
    transfer_paste: 'Paste',
    transfer_load: 'Load',
    transfer_placeholder: 'PB1.…',
    transfer_err_empty: 'Paste a code first',
    transfer_err_format: 'This is not a Put Block code',
    transfer_err_checksum: 'The code is damaged: make sure you copied all of it',
    transfer_err_data: 'The code could not be read',
    transfer_confirm: 'Replace the progress on this phone?\nIn the code: {coins} coins, {skins} styles, {stages} stages, Classic best {record}, {ach} achievements.\nYour current progress will be lost.',
    transfer_done: 'Progress loaded',
    transfer_menu_only: 'Progress transfer is available from the main menu',

    /* Settings */
    sound: 'Sound',
    music: 'Music',
    vibration: 'Vibration',
    vibration_unsupported: 'Vibration is not supported on this device',
    theme: 'Theme',
    theme_dark: 'Dark',
    theme_light: 'Light',
    theme_auto: 'Auto',
    tip_shop: 'Styles, helpers and accessories for coins',
    tip_rewards: 'Quests done today: {n} of {m}',
    tip_menu: 'Main screen and game modes',
    tip_games: 'Fifteen mini-games',
    tip_more: 'Profile, statistics, your stages and settings',
    language: 'Language',
    about: 'About',
    fair_title: 'Fair play',
    fair_text: 'Pieces are random, and every set of three can always be placed in full. The higher the score, the more tricky pieces appear, the same for everyone. Beginners and crowded boards get simple pieces more often. Nothing is rigged against you.',
    about_text: 'A block puzzle on an 8×8 grid. The game works fully offline and does not collect personal data.',
    about_credits: 'UI sounds: Kenney (CC0) · Voice: TTSMaker · Rubik font (OFL) · Icons: Google Gemini',
    privacy_policy: 'Privacy Policy',
    studio_terms: 'Terms and licenses',
    studio_site: 'Studio website: all our games',
    version: 'Version {v}',
    rate_game: 'Rate the game',
    storage_full_title: 'Low storage',
    storage_full_text: 'Progress may not be saved — free up space on your phone',

    /* Other */
    rotate_device: 'Please rotate your device to portrait',
    storage_unavailable: 'Saving is unavailable: progress will be lost when the game closes'
  }
}, 'ru');

/* ---------------------------------------------------------
   ProgressRule — общий движок подсчёта прогресса
   для заданий и достижений.
   Все события игры передают поле value:
     lines_cleared      { value: линий за ход }        (только если > 0)
     combo              { value: comboStreak }          (после хода с очисткой)
     piece_placed       { value: клеток в фигуре }
     game_end           { value: очки, mode: 'classic'|'blitz'|'adventure'|'daily' }
     booster_used       { value: 1, type: 'shuffle'|'time'|'undo'|'bomb' }
     crystals_collected { value: кристаллов за ход/взрыв }
     stage_passed       { value: номер этапа }
     coins_changed      { value: баланс }               (шлёт Profile)
     skin_bought        { value: 1, id }                (шлёт Profile)
   Режимы: sum — прибавить value; count — прибавить 1;
   count_if — прибавить 1, если value >= min; max — максимум value.
   --------------------------------------------------------- */
class ProgressRule {
  static matches(def, type, data) {
    if (def.event !== type) {
      return false;
    }
    if (def.gameMode && data.mode !== def.gameMode) {
      return false;
    }
    return true;
  }

  static apply(def, progress, data) {
    const value = Number(data.value) || 0;
    const current = Number(progress) || 0;
    switch (def.rule) {
      case 'sum':
        return current + Math.max(0, value);
      case 'count':
        return current + 1;
      case 'count_if':
        return value >= def.min ? current + 1 : current;
      case 'max':
        return Math.max(current, value);
      default:
        return current;
    }
  }

  static events(defs) {
    const result = [];
    for (let i = 0; i < defs.length; i++) {
      if (result.indexOf(defs[i].event) === -1) {
        result.push(defs[i].event);
      }
    }
    return result;
  }
}

/* ---------------------------------------------------------
   Определения заданий и достижений
   --------------------------------------------------------- */
/* Серия ежедневной награды: дни 1…7 подряд */
const DAILY_STREAK_REWARDS = [20, 25, 30, 35, 40, 50, 80];

const QUEST_REWARD = 20;
const QUESTS_PER_DAY = 3;

const QUEST_POOL = [
  { id: 'q_lines', textKey: 'quest_lines', event: 'lines_cleared', rule: 'sum', target: 20 },
  { id: 'q_double', textKey: 'quest_double', event: 'lines_cleared', rule: 'count_if', min: 2, target: 3 },
  { id: 'q_combo', textKey: 'quest_combo', event: 'combo', rule: 'max', target: 3 },
  { id: 'q_pieces', textKey: 'quest_pieces', event: 'piece_placed', rule: 'count', target: 40 },
  { id: 'q_classic_score', textKey: 'quest_classic_score', event: 'game_end', gameMode: 'classic', rule: 'max', target: 2000 },
  { id: 'q_games', textKey: 'quest_games', event: 'game_end', rule: 'count', target: 3 },
  { id: 'q_boosters', textKey: 'quest_boosters', event: 'booster_used', rule: 'count', target: 2 },
  { id: 'q_crystals', textKey: 'quest_crystals', event: 'crystals_collected', rule: 'sum', target: 10 },
  { id: 'q_stage', textKey: 'quest_stage', event: 'stage_passed', rule: 'count', target: 1 },
  { id: 'q_blitz_score', textKey: 'quest_blitz_score', event: 'game_end', gameMode: 'blitz', rule: 'max', target: 800 }
];

/* Итого наград: 10+20+50+10+30+20+30+10+40+30 = 250 монет */
const ACHIEVEMENTS = [
  { id: 'first_line', icon: '▬', event: 'lines_cleared', rule: 'sum', target: 1, reward: 10 },
  { id: 'lines_100', icon: '▤', event: 'lines_cleared', rule: 'sum', target: 100, reward: 20 },
  { id: 'lines_500', icon: '▦', event: 'lines_cleared', rule: 'sum', target: 500, reward: 50 },
  { id: 'combo_3', icon: '✦', event: 'combo', rule: 'max', target: 3, reward: 10 },
  { id: 'combo_5', icon: '✸', event: 'combo', rule: 'max', target: 5, reward: 30 },
  { id: 'sniper', icon: '◎', event: 'lines_cleared', rule: 'max', target: 3, reward: 20 },
  { id: 'collector', icon: '●', event: 'coins_changed', rule: 'max', target: 200, reward: 30 },
  { id: 'stylish', icon: '◧', event: 'skin_bought', rule: 'count', target: 1, reward: 10 },
  { id: 'adventurer', icon: '◆', event: 'stage_passed', rule: 'max', target: 10, reward: 40 },
  { id: 'sprinter', icon: '⏱', event: 'game_end', gameMode: 'blitz', rule: 'max', target: 1500, reward: 30 }
];

const BOOSTER_TYPES = ['shuffle', 'time', 'undo', 'bomb', 'rotate'];
const MAX_COINS = 99999999;
const MAX_BOOSTERS = 999;
const MAX_SCORE = 99999999;

/* ---------------------------------------------------------
   Защита от модов и читов (аудит 19.12.2026).
   ВАЖНО: игра офлайн и без сервера, поэтому любая клиентская
   защита — это «замок от случайных людей», а не сейф: соль
   лежит в коде, и человек с отладкой Chrome обойдёт её. Цель —
   отсечь ручную правку localStorage, готовые «редакторы
   сохранений» и подмену цен в консоли. Влияет это только на
   телефон самого игрока: рейтингов и покупок за деньги нет.
   --------------------------------------------------------- */

/* Глубокая заморозка таблиц цен, наград и конфигов */
function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    const keys = Object.getOwnPropertyNames(obj);
    for (let i = 0; i < keys.length; i++) {
      deepFreeze(obj[keys[i]]);
    }
  } else if (obj && typeof obj === 'object') {
    const keys = Object.getOwnPropertyNames(obj);
    for (let i = 0; i < keys.length; i++) {
      const v = obj[keys[i]];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) {
        deepFreeze(v);
      }
    }
  }
  return obj;
}

/* Подпись сохранения: два независимых 53-битных хеша (cyrb53)
   от «соль + данные + длина». Быстро (~0,1 мс на 10 КБ) и без
   crypto.subtle, которого нет на file:// */
const Integrity = Object.freeze({
  SALT: 'pB-7f3a9c1e-Tj-5d2b8e64-blk',
  cyrb53(str, seed) {
    let h1 = 0xdeadbeef ^ seed;
    let h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  },
  sign(str) {
    const body = Integrity.SALT + '|' + str + '|' + str.length;
    return Integrity.cyrb53(body, 7) + '.' + Integrity.cyrb53(body, 1973);
  },
  /* Строгая проверка суммы монет/помощников: целое > 0 */
  isAmount(n) {
    return Number.isInteger(n) && n > 0;
  }
});

/* Режим автотестов: только при запуске с диска (file://) и ?qa в адресе.
   На настоящем хостинге (https, TWA) глобальной ссылки на игру нет */
const QA_MODE = (function detectQa() {
  try {
    return window.location.protocol === 'file:' && /[?&]qa\b/.test(window.location.search);
  } catch (e) {
    return false;
  }
})();
/* Режим бота-игрока (инструмент разработчика, не для игроков):
   ?bot в адресе — отдельный профиль «putblock.bot.» и подключение
   autoplay.js. В сборку для Google Play файл autoplay.js не входит,
   поэтому у игроков этот режим ничего не делает и их прогресс не трогает */
const BOT_MODE = (function detectBot() {
  try {
    if (/[?&]bot\b/.test(window.location.search)) {
      return true;
    }
    /* Редакторы на телефоне не всегда передают ?bot — autoplay.html
       ставит метку только на эту вкладку (sessionStorage) */
    return window.sessionStorage && window.sessionStorage.getItem('putblock.botmode') === '1';
  } catch (e) {
    return false;
  }
})();
/* Число этапов (2.9.0: 150). Профиль и игра берут его отсюда */
const STAGE_LIMIT = 180;
/* Монеты за первое прохождение этапа: 10 на этапах 1–10, дальше +5 за каждый
   десяток (не больше 50), и ещё по 5 за собранную звезду (не больше трёх) */
const stageReward = (stage, stars) => Math.min(50, 10 + 5 * Math.floor((stage - 1) / 10)) + 5 * Math.min(3, stars || 0);
const GAME_MODES = ['classic', 'blitz', 'tide', 'grow', 'adventure', 'daily'];

/* Альбом звёзд: рамки аватара открываются за собранные звёзды */
const ALBUM_FRAMES = [
  { stars: 0, id: 'none' },
  { stars: 1, id: 'bronze' },
  { stars: 5, id: 'silver' },
  { stars: 10, id: 'gold' },
  { stars: 20, id: 'emerald' },
  { stars: 35, id: 'ruby' },
  { stars: 50, id: 'sapphire' },
  { stars: 75, id: 'rainbow' },
  { stars: 100, id: 'legend' }
];
/* Рейтинг 4.0: соперники виртуальные, очки постоянные */
const LEAGUES = [{ id: 'bronze', from: 0 }, { id: 'silver', from: 2000 }, { id: 'gold', from: 5000 }, { id: 'platinum', from: 10000 }, { id: 'diamond', from: 18000 }];
const RIVALS = [
  { ru: 'Звёздный Капитан', en: 'Star Captain', score: 25000 },
  { ru: 'Мудрая Сова', en: 'Wise Owl', score: 22400 },
  { ru: 'Ледяной Дракон', en: 'Ice Dragon', score: 19800 },
  { ru: 'Тихий Океан', en: 'Quiet Ocean', score: 17300 },
  { ru: 'Стальной Рыцарь', en: 'Steel Knight', score: 15000 },
  { ru: 'Быстрая Комета', en: 'Fast Comet', score: 12900 },
  { ru: 'Горный Барс', en: 'Snow Leopard', score: 11000 },
  { ru: 'Хитрая Лиса', en: 'Clever Fox', score: 9400 },
  { ru: 'Ночной Пилот', en: 'Night Pilot', score: 8000 },
  { ru: 'Храбрый Ёж', en: 'Brave Hedgehog', score: 6800 },
  { ru: 'Лунный Кот', en: 'Moon Cat', score: 5800 },
  { ru: 'Синий Кит', en: 'Blue Whale', score: 4900 },
  { ru: 'Лесной Шахматист', en: 'Forest Thinker', score: 4100 },
  { ru: 'Спокойная Панда', en: 'Calm Panda', score: 3400 },
  { ru: 'Морской Волк', en: 'Sea Wolf', score: 2800 },
  { ru: 'Весёлый Пингвин', en: 'Jolly Penguin', score: 2250 },
  { ru: 'Утренняя Птица', en: 'Early Bird', score: 1750 },
  { ru: 'Добрый Медведь', en: 'Kind Bear', score: 1300 },
  { ru: 'Сонная Коала', en: 'Sleepy Koala', score: 850 },
  { ru: 'Юный Садовод', en: 'Young Gardener', score: 500 }
];
const DEFAULT_SKIN = 'classic';
const PROFILE_VERSION = 1;

/* Таблицы наград и правил нельзя подменить в консоли */
[LEAGUES, RIVALS, DAILY_STREAK_REWARDS, QUEST_POOL, ACHIEVEMENTS, BOOSTER_TYPES, GAME_MODES, ALBUM_FRAMES].forEach(deepFreeze);

/* ---------------------------------------------------------
   Profile — всё, что сохраняется между запусками.
   Пишет в localStorage с задержкой 250 мс (меньше записей
   при серии изменений) и сразу — через saveNow().
   Хранит резервную копию последнего удачного профиля.
   --------------------------------------------------------- */
class Profile {
  constructor(storage, bus) {
    this.storage = storage;
    this.bus = bus;
    this.key = 'profile';
    this.backupKey = 'profile_backup';
    this.saveTimer = 0;
    this.data = this.load();
  }

  static defaults() {
    return {
      version: PROFILE_VERSION,
      coins: 0,
      boosters: { shuffle: 1, time: 1, undo: 1, bomb: 1, rotate: 1 },
      skins: { owned: [DEFAULT_SKIN], selected: DEFAULT_SKIN, trial: { day: '', ids: [] } },
      settings: { sound: true, music: true, voice: true, vibration: true, symbols: false, saver: null, theme: 'dark', season: 'auto', lang: '', lastMode: 'classic' },
      records: { classic: 0, blitz: 0, tide: 0, grow: 0, daily: 0 },
      adventure: { maxPassed: 0, fails: { stage: 0, count: 0 }, finale: false },
      dailyChallenge: { lastClaimedUtc: '', done: [], bestStreak: 0, months: [] },
      clockMax: '',
      dailyReward: { lastClaimedLocal: '', lastClaimTs: 0, nextClaimAt: 0, streak: 0 },
      quests: { date: '', list: [] },
      week: { key: '', lines: 0, score: 0, target: 0, claimed: false, owed: false, prev: { lines: 0, score: 0 } },
      achievements: { progress: {}, unlocked: {}, claimed: {}, claimV2: false },
      sessions: { classic: null, blitz: null, tide: null, grow: null, adventure: null, daily: null },
      tutorial: { drag: false, bomb: false, barrel: false, star: false, blitz: false, blitzSeen: 0, comboTip: false, crystals: false, symbolsTip: false, b_shuffle: false, b_time: false, b_undo: false, b_bomb: false, b_rotate: false, pocket: false, pocketNudge: 0 },
      levels: [],
      season: { gift: '', card: false },
      mascot: { owned: [], on: { head: '', eyes: '', neck: '' } },
      rating: { league: 0 },
      player: { level: 1, xp: 0, prestige: 0, chests: [], name: '', avatar: 0, since: '' },
      collection: { stars: 0, frame: 0 },
      skill: { rating: 40, games: 0, dropDay: '', dropTs: 0, dropped: 0, best: 40 },
      ratePrompt: { positives: 0, shown: 0, nextAt: 3, done: false },
      minigames: { gate: 0, help: {}, cross: { best: 0, day: '', got: 0, bag: 0 }, snake: 0, g2048: 0, memory: 0, ttt: { w: 0, d: 0, l: 0 }, tttMode: 'bot', pixel: {}, pixelDone: [], daily: { date: '', progress: 0, claimed: false }, oneline: 1, sudoku: 1, sudokuBest: 0, match: 1, mines: 0, fifteen: 0, flood: 1, bricks: 0, duel: { a: 0, b: 0 }, checkers: { w: 0, d: 0, l: 0 }, checkersMode: 'bot', chess: { w: 0, d: 0, l: 0 }, chessMode: 'bot' },
      stats: {
        gamesPlayed: 0,
        gamesByMode: { classic: 0, blitz: 0, tide: 0, grow: 0, adventure: 0, daily: 0 },
        linesTotal: 0,
        bestCombo: 0,
        bestLinesOneMove: 0,
        piecesPlaced: 0,
        crystalsTotal: 0,
        boostersUsed: 0,
        coinsEarned: 0,
        dailyWins: 0
      },
      createdAt: Date.now()
    };
  }

  static isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  static isValid(raw) {
    return Profile.isPlainObject(raw) && typeof raw.coins === 'number';
  }

  /* Глубокое слияние сохранения с умолчаниями:
     новые поля появляются, битые типы заменяются умолчаниями. */
  static merge(def, src) {
    if (!Profile.isPlainObject(src)) {
      return def;
    }
    const result = {};
    const keys = Object.keys(def);
    const srcKeys = Object.keys(src);
    for (let i = 0; i < srcKeys.length; i++) {
      /* Защита от подмены прототипа через код переноса или правку хранилища */
      if (srcKeys[i] === '__proto__' || srcKeys[i] === 'constructor' || srcKeys[i] === 'prototype') {
        continue;
      }
      if (keys.indexOf(srcKeys[i]) === -1) {
        keys.push(srcKeys[i]);
      }
    }
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const d = def[k];
      const s = src[k];
      if (!Object.prototype.hasOwnProperty.call(def, k)) {
        result[k] = s;
      } else if (!Object.prototype.hasOwnProperty.call(src, k)) {
        result[k] = d;
      } else if (d === null) {
        result[k] = s;
      } else if (Profile.isPlainObject(d)) {
        result[k] = Profile.merge(d, s);
      } else if (Array.isArray(d)) {
        result[k] = Array.isArray(s) ? s : d;
      } else if (typeof d === 'number') {
        result[k] = typeof s === 'number' && isFinite(s) ? s : d;
      } else {
        result[k] = typeof s === typeof d ? s : d;
      }
    }
    return result;
  }

  static toCount(value) {
    const n = Math.floor(Number(value));
    return isFinite(n) && n > 0 ? n : 0;
  }

  static sanitize(data) {
    data.version = PROFILE_VERSION;
    /* Потолки: монет не больше MAX_COINS, каждого помощника не больше
       MAX_BOOSTERS (огромные числа из подправленного кода не ломают игру) */
    data.coins = Math.min(MAX_COINS, Profile.toCount(data.coins));

    for (let i = 0; i < BOOSTER_TYPES.length; i++) {
      const type = BOOSTER_TYPES[i];
      data.boosters[type] = Math.min(MAX_BOOSTERS, Profile.toCount(data.boosters[type]));
    }

    /* только существующие стили — «купить» несуществующий нельзя */
    const owned = data.skins.owned.filter((id) => typeof id === 'string' && (typeof CONFIG === 'undefined' || CONFIG.SKINS.some((sk) => sk.id === id)));
    if (owned.indexOf(DEFAULT_SKIN) === -1) {
      owned.unshift(DEFAULT_SKIN);
    }
    /* 4.0: старая замена «Дерева» на «Мармелад» убрана: с 2.9.0 «Дерево»
       снова продаётся, и после перезапуска оно пропадало у купивших */
    data.skins.owned = owned;
    const trial = Profile.isPlainObject(data.skins.trial) ? data.skins.trial : {};
    data.skins.trial = { day: typeof trial.day === 'string' ? trial.day.slice(0, 10) : '', ids: (Array.isArray(trial.ids) ? trial.ids : []).filter((x) => typeof x === 'string').slice(0, 20) };
    if (owned.indexOf(data.skins.selected) === -1) {
      data.skins.selected = DEFAULT_SKIN;
    }

    if (data.settings.theme !== 'dark' && data.settings.theme !== 'light' && data.settings.theme !== 'auto') {
      data.settings.theme = 'dark';
    }
    if (['auto', 'winter', 'spring', 'summer', 'autumn', 'off'].indexOf(data.settings.season) === -1) {
      data.settings.season = 'auto';
    }
    const wk = Profile.isPlainObject(data.week) ? data.week : {};
    const wp = Profile.isPlainObject(wk.prev) ? wk.prev : {};
    data.week = {
      key: typeof wk.key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(wk.key) ? wk.key : '',
      lines: Math.min(MAX_SCORE, Profile.toCount(wk.lines)), score: Math.min(MAX_SCORE, Profile.toCount(wk.score)),
      target: Math.max(60, Math.min(600, Profile.toCount(wk.target) || 100)), claimed: wk.claimed === true, owed: wk.owed === true,
      prev: { lines: Math.min(MAX_SCORE, Profile.toCount(wp.lines)), score: Math.min(MAX_SCORE, Profile.toCount(wp.score)) }
    };
    data.season = { gift: Profile.isPlainObject(data.season) && typeof data.season.gift === 'string' ? data.season.gift.slice(0, 4) : '', card: Profile.isPlainObject(data.season) && data.season.card === true };
    /* Питомец: только известные вещи и только купленные */
    const wear = { bow: 'neck', glasses: 'eyes', cap: 'head', phones: 'head', winter: 'head', crown: 'head' };
    data.mascot.owned = data.mascot.owned.filter((id, i, a) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(wear, id) && a.indexOf(id) === i);
    ['head', 'eyes', 'neck'].forEach((slot) => {
      const id = data.mascot.on[slot];
      if (data.mascot.owned.indexOf(id) === -1 || wear[id] !== slot) {
        data.mascot.on[slot] = '';
      }
    });
    data.mascot.on = { head: data.mascot.on.head, eyes: data.mascot.on.eyes, neck: data.mascot.on.neck };
    data.rating.league = Math.min(LEAGUES.length - 1, Profile.toCount(data.rating.league));

    data.settings.sound = !!data.settings.sound;
    data.settings.music = !!data.settings.music;
    data.settings.voice = data.settings.voice !== false;
    data.settings.vibration = !!data.settings.vibration;
    data.settings.symbols = !!data.settings.symbols;
    /* null — «авто»: решает определение слабого телефона */
    if (typeof data.settings.saver !== 'boolean') {
      data.settings.saver = null;
    }
    if (GAME_MODES.indexOf(data.settings.lastMode) === -1) {
      data.settings.lastMode = 'classic';
    }

    data.records.classic = Math.min(MAX_SCORE, Profile.toCount(data.records.classic));
    data.records.blitz = Math.min(MAX_SCORE, Profile.toCount(data.records.blitz));
    data.records.daily = Math.min(MAX_SCORE, Profile.toCount(data.records.daily));
    data.records.grow = Math.min(MAX_SCORE, Profile.toCount(data.records.grow));
    data.records.tide = Math.min(MAX_SCORE, Profile.toCount(data.records.tide));
    data.skill.rating = Math.max(0, Math.min(100, Math.round(Number(data.skill.rating) || 0)));
    data.skill.games = Profile.toCount(data.skill.games);
    data.collection.stars = Profile.toCount(data.collection.stars);
    data.collection.frame = Math.min(ALBUM_FRAMES.length - 1, Profile.toCount(data.collection.frame));
    if (ALBUM_FRAMES[data.collection.frame].stars > data.collection.stars) {
      data.collection.frame = 0;
    }
    data.adventure.maxPassed = Math.min(STAGE_LIMIT, Profile.toCount(data.adventure.maxPassed));
    data.dailyReward.streak = Math.min(DAILY_STREAK_REWARDS.length, Profile.toCount(data.dailyReward.streak));
    data.player.level = Math.max(1, Math.min(999, Profile.toCount(data.player.level)));
    data.player.xp = Profile.toCount(data.player.xp);
    data.player.prestige = Math.min(99, Profile.toCount(data.player.prestige));
    const extra = data.minigames;
    ['mines', 'fifteen', 'bricks'].forEach((k) => {
      extra[k] = Math.min(MAX_SCORE, Profile.toCount(extra[k]));
    });
    /* мини-игры 5.9 и 6.0: уровень, рекорд, звёзды по уровням (цифры 0–3) */
    const fresh = Profile.isPlainObject(extra.fresh) ? extra.fresh : {};
    extra.fresh = {};
    ['hens', 'maze', 'react', 'park', 'fish', 'vase', 'clean', 'diff'].forEach((k) => {
      const f = fresh[k];
      if (Profile.isPlainObject(f)) {
        extra.fresh[k] = { level: Math.max(1, Math.min(999, Profile.toCount(f.level))), best: Math.min(MAX_SCORE, Profile.toCount(f.best)), stars: typeof f.stars === 'string' && /^[0-3]{0,200}$/.test(f.stars) ? f.stars : '' };
        if (k === 'fish') {
          ['line', 'hook', 'cash'].forEach((n) => { extra.fresh[k][n] = Math.min(n === 'cash' ? 999999 : 12, Profile.toCount(f[n])); });
        }
      }
    });
    const road = Profile.isPlainObject(extra.cross) ? extra.cross : {};
    extra.cross = { best: Math.min(99999, Profile.toCount(road.best)), day: typeof road.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(road.day) ? road.day : '', got: Math.min(20, Profile.toCount(road.got)), bag: Math.min(400, Profile.toCount(road.bag)) };
    extra.flood = Math.max(1, Math.min(999, Profile.toCount(extra.flood)));
    extra.duel = { a: Profile.toCount(extra.duel && extra.duel.a), b: Profile.toCount(extra.duel && extra.duel.b) };
    const one = Profile.isPlainObject(extra.onemove) ? extra.onemove : {};
    extra.onemove = { date: typeof one.date === 'string' ? one.date.slice(0, 10) : '', streak: Profile.toCount(one.streak), total: Profile.toCount(one.total) };
    /* Свои этапы: только коды (проверяет LevelCode), не больше 20 */
    data.levels = (Array.isArray(data.levels) ? data.levels : []).filter((c) => typeof c === 'string' && /^PB1-[A-Za-z0-9_-]{36,60}$/.test(c)).slice(0, 20);
    data.ratePrompt.positives = Profile.toCount(data.ratePrompt.positives);
    data.ratePrompt.shown = Profile.toCount(data.ratePrompt.shown);
    data.ratePrompt.nextAt = Math.max(1, Profile.toCount(data.ratePrompt.nextAt));
    data.ratePrompt.done = !!data.ratePrompt.done;
    const mg = data.minigames;
    if (mg.gate !== 1 && mg.gate !== 2) {
      mg.gate = Profile.hasHistory(data) ? 1 : 0;
    }
    mg.snake = Profile.toCount(mg.snake);
    mg.oneline = Math.max(1, Profile.toCount(mg.oneline));
    mg.sudoku = Math.max(1, Profile.toCount(mg.sudoku));
    mg.match = Math.max(1, Profile.toCount(mg.match));
    mg.sudokuBest = Profile.toCount(mg.sudokuBest);
    mg.g2048 = Profile.toCount(mg.g2048);
    mg.memory = Profile.toCount(mg.memory);
    if (!Profile.isPlainObject(mg.ttt)) {
      mg.ttt = { w: 0, d: 0, l: 0 };
    }
    mg.ttt.w = Profile.toCount(mg.ttt.w);
    mg.ttt.d = Profile.toCount(mg.ttt.d);
    mg.ttt.l = Profile.toCount(mg.ttt.l);
    mg.tttMode = ['bot', 'hard', 'duo'].indexOf(mg.tttMode) === -1 ? 'bot' : mg.tttMode;
    ['checkers', 'chess'].forEach((k) => {
      if (!Profile.isPlainObject(mg[k])) {
        mg[k] = { w: 0, d: 0, l: 0 };
      }
      mg[k].w = Profile.toCount(mg[k].w);
      mg[k].d = Profile.toCount(mg[k].d);
      mg[k].l = Profile.toCount(mg[k].l);
      mg[k + 'Mode'] = ['bot', 'hard', 'duo'].indexOf(mg[k + 'Mode']) === -1 ? 'bot' : mg[k + 'Mode'];
    });
    if (!Profile.isPlainObject(mg.pixel)) {
      mg.pixel = {};
    }
    Object.keys(mg.pixel).forEach((k) => {
      if (typeof mg.pixel[k] !== 'string' || !/^[01]{0,400}$/.test(mg.pixel[k])) {
        delete mg.pixel[k];
      }
    });
    mg.pixelDone = Array.isArray(mg.pixelDone) ? mg.pixelDone.filter((x) => typeof x === 'string').slice(0, 50) : [];

    const stats = data.stats;
    const statKeys = Object.keys(stats);
    for (let i = 0; i < statKeys.length; i++) {
      if (typeof stats[statKeys[i]] === 'number') {
        stats[statKeys[i]] = Profile.toCount(stats[statKeys[i]]);
      }
    }
    for (let i = 0; i < GAME_MODES.length; i++) {
      stats.gamesByMode[GAME_MODES[i]] = Profile.toCount(stats.gamesByMode[GAME_MODES[i]]);
    }

    if (!Array.isArray(data.quests.list)) {
      data.quests.list = [];
    }
    if (!Profile.isPlainObject(data.achievements.progress)) {
      data.achievements.progress = {};
    }
    if (!Profile.isPlainObject(data.achievements.unlocked)) {
      data.achievements.unlocked = {};
    }
    if (!Profile.isPlainObject(data.achievements.claimed)) {
      data.achievements.claimed = {};
    }
    /* Переход на ручное получение наград (18.12.2026): раньше награда
       выдавалась сразу, поэтому уже открытые достижения считаем полученными */
    if (data.achievements.claimV2 !== true) {
      const ids = Object.keys(data.achievements.unlocked);
      for (let i = 0; i < ids.length; i++) {
        if (data.achievements.unlocked[ids[i]]) {
          data.achievements.claimed[ids[i]] = true;
        }
      }
      data.achievements.claimV2 = true;
    }
    if (!Array.isArray(data.player.chests)) {
      data.player.chests = [];
    }
    data.player.chests = data.player.chests.map((n) => Profile.toCount(n)).filter((n) => n > 1).slice(0, 50);
    data.player.name = typeof data.player.name === 'string' ? data.player.name.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) : '';
    data.player.avatar = Math.min(6, Profile.toCount(data.player.avatar));
    data.player.since = /^\d{4}-\d{2}-\d{2}$/.test(String(data.player.since)) ? data.player.since : '';
    for (let i = 0; i < GAME_MODES.length; i++) {
      const mode = GAME_MODES[i];
      if (!Profile.isPlainObject(data.sessions[mode])) {
        data.sessions[mode] = null;
      }
    }
    /* Календарь вызовов: только настоящие даты, без повторов, по порядку.
       Старым игрокам последний пройденный день попадает в календарь */
    const dc = data.dailyChallenge;
    const keyRe = /^\d{4}-\d{2}-\d{2}$/;
    const days = (Array.isArray(dc.done) ? dc.done : []).filter((k) => typeof k === 'string' && keyRe.test(k));
    if (typeof dc.lastClaimedUtc === 'string' && keyRe.test(dc.lastClaimedUtc)) {
      days.push(dc.lastClaimedUtc);
    }
    dc.done = days.filter((k, i) => days.indexOf(k) === i).sort().slice(-400);
    dc.bestStreak = Math.min(400, Profile.toCount(dc.bestStreak));
    const monthRe = /^\d{4}-\d{2}$/;
    dc.months = (Array.isArray(dc.months) ? dc.months : []).filter((k) => typeof k === 'string' && monthRe.test(k)).slice(-60);
    return data;
  }

  /* Запись в хранилище: данные строкой + подпись. Подписываем ровно
     ту строку, которую пишем, — без расхождений при разборе JSON */
  static seal(data) {
    const d = JSON.stringify(data);
    return JSON.stringify({ pb: 2, d: d, s: Integrity.sign(d) });
  }

  /* Чтение: ok — подпись сошлась; legacy — сохранение старой версии
     (без подписи), принимается один раз, пока на устройстве не было
     подписанных записей; tampered — данные правили вручную */
  readSealed(key) {
    const text = this.storage.getRaw(key);
    if (text === null || text === undefined) {
      return { state: 'empty', data: null };
    }
    let obj = null;
    try {
      obj = JSON.parse(text);
    } catch (e) {
      return { state: 'broken', data: null };
    }
    if (obj && obj.pb === 2 && typeof obj.d === 'string' && typeof obj.s === 'string') {
      if (Integrity.sign(obj.d) !== obj.s) {
        return { state: 'tampered', data: null };
      }
      try {
        const data = JSON.parse(obj.d);
        return Profile.isValid(data) ? { state: 'ok', data: data } : { state: 'broken', data: null };
      } catch (e) {
        return { state: 'broken', data: null };
      }
    }
    if (Profile.isValid(obj)) {
      return this.storage.getRaw('signed') === '1' ? { state: 'tampered', data: null } : { state: 'legacy', data: obj };
    }
    return { state: 'broken', data: null };
  }

  load() {
    const main = this.readSealed(this.key);
    let raw = null;
    /* integrity: '' — всё в порядке; 'restored' — подделка отклонена,
       взята резервная копия; 'reset' — копии нет, чистый профиль */
    this.integrity = '';
    if (main.state === 'ok' || main.state === 'legacy') {
      raw = main.data;
    } else {
      const backup = this.readSealed(this.backupKey);
      if (backup.state === 'ok' || backup.state === 'legacy') {
        raw = backup.data;
        if (main.state === 'tampered') {
          this.integrity = 'restored';
        }
      } else if (main.state === 'tampered' || backup.state === 'tampered') {
        this.integrity = 'reset';
      }
    }
    const data = Profile.sanitize(Profile.merge(Profile.defaults(), Profile.isValid(raw) ? raw : {}));
    this.isNew = !Profile.isValid(raw);
    const sealed = Profile.seal(data);
    this.storage.setRaw(this.backupKey, sealed);
    this.storage.setRaw(this.key, sealed);
    this.storage.setRaw('signed', '1');
    this.lastBackup = Date.now();
    return data;
  }

  isPersistent() {
    return this.storage.available;
  }

  /* Замена прогресса данными из кода переноса.
     Настройки этого устройства (звук, вибрация, тема, язык)
     остаются, незаконченные партии сбрасываются */
  importData(raw) {
    const data = Profile.sanitize(Profile.merge(Profile.defaults(), raw));
    data.settings = Object.assign({}, this.data.settings);
    data.sessions = Profile.defaults().sessions;
    this.data = data;
    this.saveNow();
    this.storage.setRaw(this.backupKey, Profile.seal(data));
    this.bus.emit('profile_imported', {});
    this.bus.emit('coins_changed', { value: data.coins, delta: 0, source: 'import' });
  }

  save() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.saveTimer = setTimeout(() => this.saveNow(), 250);
  }

  saveNow() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = 0;
    }
    this.noteClock();
    const sealed = Profile.seal(this.data);
    this.storage.setRaw(this.key, sealed);
    /* резервная копия — не чаще раза в 20 с (меньше записей на слабых телефонах) */
    const now = Date.now();
    if (!this.lastBackup || now - this.lastBackup > 20000) {
      this.storage.setRaw(this.backupKey, sealed);
      this.lastBackup = now;
    }
  }

  /* Самая поздняя дата UTC, которую видела игра. Если сейчас «раньше» —
     часы переведены назад: вызовы дня задним числом не платят
     (тест логики №2). Без сервера это лучшая доступная защита */
  noteClock() {
    const today = DateUtil.utcKey();
    if (typeof this.data.clockMax !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(this.data.clockMax) || today > this.data.clockMax) {
      this.data.clockMax = today;
    }
  }

  clockRolledBack() {
    return typeof this.data.clockMax === 'string' && DateUtil.utcKey() < this.data.clockMax;
  }

  /* Прямой доступ к разделу для классов этого файла */
  section(name) {
    return this.data[name];
  }

  /* ---------- Монеты ---------- */
  getCoins() {
    return this.data.coins;
  }

  canAfford(amount) {
    return this.data.coins >= amount;
  }

  addCoins(amount, source) {
    /* только целое положительное число: дробные, отрицательные,
       NaN и Infinity отклоняются */
    if (!Integrity.isAmount(amount)) {
      return;
    }
    const n = amount;
    this.data.coins = Math.min(MAX_COINS, this.data.coins + n);
    this.save();
    this.bus.emit('coins_changed', { value: this.data.coins, delta: n, source: source || '' });
  }

  spendCoins(amount) {
    /* строго: целое > 0 и не больше баланса */
    if (!Integrity.isAmount(amount) || this.data.coins < amount) {
      return false;
    }
    const n = amount;
    this.data.coins -= n;
    this.save();
    this.bus.emit('coins_changed', { value: this.data.coins, delta: -n, source: 'spend' });
    return true;
  }

  /* ---------- Бустеры ---------- */
  getBoosterCount(type) {
    return this.data.boosters[type] || 0;
  }

  addBoosters(type, count) {
    if (BOOSTER_TYPES.indexOf(type) === -1) {
      return;
    }
    if (!Integrity.isAmount(count)) {
      return;
    }
    this.data.boosters[type] = Math.min(MAX_BOOSTERS, this.getBoosterCount(type) + count);
    this.save();
    this.bus.emit('boosters_changed', { type: type, value: this.data.boosters[type] });
  }

  /* Цена только из замороженного CONFIG: подставить свою нельзя */
  static boosterPrice(type) {
    return typeof CONFIG !== 'undefined' && CONFIG.BOOSTERS[type] ? CONFIG.BOOSTERS[type].price : -1;
  }

  buyBooster(type, price) {
    if (BOOSTER_TYPES.indexOf(type) === -1 || price !== Profile.boosterPrice(type) || !this.spendCoins(price)) {
      return false;
    }
    this.addBoosters(type, 1);
    return true;
  }

  canUseBooster(type, price) {
    return this.getBoosterCount(type) > 0 || this.canAfford(price);
  }

  /* Сначала тратит бесплатный запас, потом монеты.
     Возвращает 'stock', 'coins' или null (не хватило). */
  consumeBooster(type, price) {
    if (this.getBoosterCount(type) > 0) {
      this.data.boosters[type] -= 1;
      this.save();
      this.bus.emit('boosters_changed', { type: type, value: this.data.boosters[type] });
      return 'stock';
    }
    if (price === Profile.boosterPrice(type) && this.spendCoins(price)) {
      return 'coins';
    }
    return null;
  }

  /* ---------- Скины ---------- */
  isSkinOwned(id) {
    return this.data.skins.owned.indexOf(id) !== -1;
  }

  getSelectedSkin() {
    return this.data.skins.selected;
  }

  buySkin(id, price) {
    /* Только существующий стиль и только по его цене из CONFIG */
    const known = typeof CONFIG !== 'undefined' ? CONFIG.SKINS.filter((s) => s.id === id)[0] : null;
    if (!known || Profile.toCount(price) !== known.price) {
      return false;
    }
    if (this.isSkinOwned(id) || !this.spendCoins(price)) {
      return false;
    }
    this.data.skins.owned.push(id);
    this.save();
    this.bus.emit('skin_bought', { value: 1, id: id });
    return true;
  }

  selectSkin(id) {
    if (!this.isSkinOwned(id)) {
      return false;
    }
    this.data.skins.selected = id;
    this.save();
    this.bus.emit('skin_selected', { id: id });
    return true;
  }

  /* ---------- Настройки ---------- */
  /* Подсказки без текста: показаны ли уже (drag — перетаскивание, bomb — бомба) */
  /* Играл ли человек раньше — тогда мини-игры у него открыты все */
  static hasHistory(d) {
    const mg = d.minigames;
    return d.stats.gamesPlayed > 0 || d.player.level > 1 || d.player.xp > 0 || d.player.prestige > 0 ||
      Profile.toCount(mg.snake) > 0 || Profile.toCount(mg.g2048) > 0 || Object.keys(mg.help || {}).length > 0 || Object.keys(mg.pixel || {}).length > 0;
  }

  playedBefore() {
    return Profile.hasHistory(this.data);
  }

  isTutorialDone(key) {
    return this.data.tutorial[key] === true;
  }

  markTutorialDone(key) {
    if (this.data.tutorial[key] !== true) {
      this.data.tutorial[key] = true;
      this.save();
    }
  }

  /* тема «Авто» отвечает тем, что сейчас выбрано на телефоне */
  getSetting(name) {
    if (name === 'theme' && this.data.settings.theme === 'auto') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return this.data.settings[name];
  }

  setSetting(name, value) {
    if (!Object.prototype.hasOwnProperty.call(this.data.settings, name)) {
      return;
    }
    if (name === 'theme' && value !== 'dark' && value !== 'light' && value !== 'auto') {
      return;
    }
    this.data.settings[name] = value;
    this.save();
    this.bus.emit('settings_changed', { name: name, value: value });
  }

  /* ---------- Рекорды ---------- */
  getRecord(mode) {
    return this.data.records[mode] || 0;
  }

  /* ---------- Альбом звёзд ---------- */
  getStars() {
    return this.data.collection.stars;
  }

  getFrame() {
    return this.data.collection.frame;
  }

  /* Добавляет звёзды; возвращает номера только что открытых рамок */
  addStars(n) {
    const count = Profile.toCount(n);
    if (count === 0) {
      return [];
    }
    const before = this.data.collection.stars;
    this.data.collection.stars = before + count;
    const opened = [];
    for (let i = 1; i < ALBUM_FRAMES.length; i++) {
      if (ALBUM_FRAMES[i].stars > before && ALBUM_FRAMES[i].stars <= this.data.collection.stars) {
        opened.push(i);
      }
    }
    /* Новая рамка надевается сама — так игрок сразу её видит */
    if (opened.length > 0) {
      this.data.collection.frame = opened[opened.length - 1];
    }
    this.saveNow();
    return opened;
  }

  setFrame(index) {
    const i = Profile.toCount(index);
    if (i >= ALBUM_FRAMES.length || ALBUM_FRAMES[i].stars > this.data.collection.stars) {
      return false;
    }
    this.data.collection.frame = i;
    this.save();
    return true;
  }

  /* Возвращает true, если поставлен новый рекорд */
  submitScore(mode, score) {
    if (!Object.prototype.hasOwnProperty.call(this.data.records, mode)) {
      return false;
    }
    if (!Number.isSafeInteger(score) || score < 0) {
      return false;
    }
    const n = Math.min(MAX_SCORE, score);
    if (n > this.data.records[mode]) {
      this.data.records[mode] = n;
      this.save();
      return true;
    }
    return false;
  }

  /* ---------- Приключения ---------- */
  getMaxPassedStage() {
    return this.data.adventure.maxPassed;
  }

  isStageUnlocked(stage) {
    return stage >= 1 && stage <= STAGE_LIMIT && stage <= this.data.adventure.maxPassed + 1;
  }

  /* Поражения подряд на одном этапе (для «Упростить этап») */
  noteStageResult(stage, win) {
    const f = this.data.adventure.fails;
    if (win) {
      f.stage = 0;
      f.count = 0;
    } else if (f.stage === stage) {
      f.count = Profile.toCount(f.count) + 1;
    } else {
      f.stage = stage;
      f.count = 1;
    }
    this.save();
    return f.count;
  }

  /* Финал «Приключений»: награда один раз за все 100 этапов */
  claimFinale(reward) {
    if (this.data.adventure.finale) {
      return false;
    }
    this.data.adventure.finale = true;
    this.addCoins(reward, 'finale');
    this.saveNow();
    return true;
  }

  passStage(stage) {
    const n = Math.min(STAGE_LIMIT, Profile.toCount(stage));
    if (n > this.data.adventure.maxPassed) {
      this.data.adventure.maxPassed = n;
      this.save();
    }
    this.bus.emit('stage_passed', { value: n, maxPassed: this.data.adventure.maxPassed });
  }

  /* ---------- Ежедневный вызов (сутки UTC) ---------- */
  /* key — день вызова (ГГГГ-ММ-ДД). Без него — сегодня по UTC */
  isDailyChallengeClaimed(key) {
    const day = Profile.dailyKeyOrToday(key);
    return this.data.dailyChallenge.done.indexOf(day) !== -1 || (day === DateUtil.utcKey() && this.data.dailyChallenge.lastClaimedUtc === day);
  }

  /* Вызов, начатый вчера и выигранный после полуночи UTC, засчитывается
     за ВЧЕРА (тест логики №2). Ключ — только сегодня или вчера, иначе
     сегодня: старые незаконченные вызовы не дают наград задним числом */
  static dailyKeyOrToday(key) {
    const today = DateUtil.utcKey();
    if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) {
      return today;
    }
    const y = new Date();
    y.setUTCDate(y.getUTCDate() - 1);
    return key === today || key === DateUtil.utcKey(y) ? key : today;
  }

  /* Возвращает true, если награда выдана сейчас (1 раз за день вызова) */
  claimDailyChallenge(reward, key) {
    const day = Profile.dailyKeyOrToday(key);
    if (this.isDailyChallengeClaimed(day) || this.clockRolledBack()) {
      return false;
    }
    /* День раньше начала игры — не засчитывается */
    /* (since — местная дата, day — UTC: запас в сутки на разницу поясов) */
    const since = this.data.player && this.data.player.since;
    if (since) {
      const edge = new Date(Date.parse(since + 'T00:00:00Z') - 86400000);
      if (day < DateUtil.utcKey(edge)) {
        return false;
      }
    }
    const today = DateUtil.utcKey();
    const dc = this.data.dailyChallenge;
    /* В календаре уже есть дни ПОЗЖЕ этого — часы переводили вперёд и
       вернули назад: задним числом наград нет (тест логики №2) */
    if (dc.done.length && dc.done[dc.done.length - 1] > day) {
      return false;
    }
    if (day === today) {
      dc.lastClaimedUtc = today;
    }
    if (dc.done.indexOf(day) === -1) {
      dc.done.push(day);
      dc.done.sort();
      dc.done = dc.done.slice(-400);
    }
    dc.bestStreak = Math.max(dc.bestStreak, this.getDailyStreak());
    /* Награды календаря (тест логики №2): каждые 7 дней серии и полный
       месяц. Полный месяц — один раз (dc.months) */
    let bonus = 0;
    const streak = this.getDailyStreak();
    const bonusInfo = { streak: 0, month: false, coins: 0 };
    if (streak > 0 && streak % 7 === 0 && day === today) {
      bonus += DAILY_STREAK_BONUS;
      bonusInfo.streak = streak;
    }
    const month = day.slice(0, 7);
    const parts = day.split('-');
    const daysInMonth = new Date(Date.UTC(Number(parts[0]), Number(parts[1]), 0)).getUTCDate();
    if (dc.months.indexOf(month) === -1 && dc.done.filter((k) => k.indexOf(month) === 0).length >= daysInMonth) {
      dc.months.push(month);
      bonus += DAILY_MONTH_BONUS;
      bonusInfo.month = true;
    }
    bonusInfo.coins = bonus;
    this.lastDailyBonus = bonusInfo;
    this.addCoins(reward + bonus, 'daily_challenge');
    this.saveNow();
    this.bus.emit('daily_challenge_claimed', { value: reward });
    return true;
  }

  /* Календарь: пройден ли вызов дня с ключом ГГГГ-ММ-ДД */
  isDailyDone(key) {
    return this.data.dailyChallenge.done.indexOf(key) !== -1;
  }

  /* Серия: дни подряд по сегодня (или по вчера — сегодня ещё можно успеть) */
  getDailyStreak() {
    const done = this.data.dailyChallenge.done;
    const day = new Date();
    if (done.indexOf(DateUtil.utcKey(day)) === -1) {
      day.setUTCDate(day.getUTCDate() - 1);
    }
    let n = 0;
    while (n < 400 && done.indexOf(DateUtil.utcKey(day)) !== -1) {
      n += 1;
      day.setUTCDate(day.getUTCDate() - 1);
    }
    return n;
  }

  /* Лучшая серия — по настоящим дням календаря (не позже сегодня):
     дни «из будущего» (переведённые часы) не считаются */
  getDailyBestStreak() {
    const today = DateUtil.utcKey();
    const days = this.data.dailyChallenge.done.filter((k) => k <= today);
    let best = 0;
    let run = 0;
    let prev = null;
    for (let i = 0; i < days.length; i++) {
      const t = Date.parse(days[i] + 'T00:00:00Z');
      run = prev !== null && t - prev === 86400000 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = t;
    }
    return best;
  }

  /* ---------- Сохранённые партии (по одной на режим) ---------- */
  saveSession(mode, state) {
    if (GAME_MODES.indexOf(mode) === -1 || !Profile.isPlainObject(state)) {
      return;
    }
    const copy = Object.assign({}, state, { mode: mode, savedAt: Date.now() });
    if (mode === 'daily' && !copy.utcDate) {
      copy.utcDate = DateUtil.utcKey();
    }
    this.data.sessions[mode] = copy;
    this.saveNow();
  }

  getSession(mode) {
    const session = this.data.sessions[mode] || null;
    if (session && mode === 'daily' && session.utcDate !== DateUtil.utcKey()) {
      this.clearSession('daily');
      return null;
    }
    return session;
  }

  clearSession(mode) {
    if (!Object.prototype.hasOwnProperty.call(this.data.sessions, mode)) {
      return;
    }
    this.data.sessions[mode] = null;
    this.saveNow();
  }

  hasAnySession() {
    return this.getLatestSession() !== null;
  }

  /* Партия для кнопки «Продолжить» — самая свежая из сохранённых */
  getLatestSession() {
    let latest = null;
    for (let i = 0; i < GAME_MODES.length; i++) {
      const session = this.getSession(GAME_MODES[i]);
      if (session && (!latest || session.savedAt > latest.savedAt)) {
        latest = session;
      }
    }
    return latest;
  }
}

/* ---------------------------------------------------------
   DailyReward — ежедневная награда с серией дней.
   День 1…7 подряд: +20, +25, +30, +35, +40, +50, +80.
   После 7-го дня серия начинается с 1-го дня заново.
   Пропуск хотя бы одного локального дня — серия с 1-го дня.
   Защита от перевода часов назад: если текущее время меньше
   времени прошлого получения, награда недоступна.
   --------------------------------------------------------- */
class DailyReward {
  constructor(profile, bus) {
    this.profile = profile;
    this.bus = bus;
    this.rewards = DAILY_STREAK_REWARDS;
  }

  state() {
    return this.profile.section('dailyReward');
  }

  static yesterdayKey(now) {
    return DateUtil.localKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  }

  canClaim() {
    const s = this.state();
    const now = new Date();
    if (s.lastClaimTs && now.getTime() < s.lastClaimTs) {
      return false;
    }
    /* Смена часового пояса меняет «местную дату», но не настоящее время:
       следующая награда — не раньше местной полуночи, которая была
       при прошлом получении (тест логики №2: пояс UTC+14 туда-обратно
       давал награду без конца) */
    if (s.nextClaimAt && now.getTime() < s.nextClaimAt) {
      return false;
    }
    return s.lastClaimedLocal !== DateUtil.localKey(now);
  }

  /* Серия продолжается, если прошлая награда получена вчера */
  isStreakAlive(now) {
    const s = this.state();
    return s.streak > 0 && s.lastClaimedLocal === DailyReward.yesterdayKey(now);
  }

  /* Номер дня серии (1…7): сегодняшний, если уже получено,
     или тот, который будет получен при нажатии «Забрать» */
  currentDay() {
    const s = this.state();
    const now = new Date();
    if (s.lastClaimedLocal === DateUtil.localKey(now) && s.streak > 0) {
      return s.streak;
    }
    if (this.isStreakAlive(now)) {
      return (s.streak % this.rewards.length) + 1;
    }
    return 1;
  }

  amountForDay(day) {
    return this.rewards[Math.max(1, Math.min(this.rewards.length, day)) - 1];
  }

  /* Всё для экрана наград */
  getInfo() {
    const s = this.state();
    const now = new Date();
    const claimable = this.canClaim();
    const day = this.currentDay();
    return {
      day: day,
      amount: this.amountForDay(day),
      rewards: this.rewards.slice(),
      claimable: claimable,
      claimedToday: s.lastClaimedLocal === DateUtil.localKey(now),
      streakLost: claimable && s.streak > 0 && !this.isStreakAlive(now)
    };
  }

  claim() {
    if (!this.canClaim()) {
      return false;
    }
    const s = this.state();
    const now = new Date();
    const day = this.currentDay();
    const amount = this.amountForDay(day);
    s.streak = day;
    s.lastClaimedLocal = DateUtil.localKey(now);
    s.lastClaimTs = now.getTime();
    s.nextClaimAt = now.getTime() + DateUtil.msUntilLocalMidnight(now);
    this.profile.addCoins(amount, 'daily_reward');
    this.profile.saveNow();
    this.bus.emit('daily_reward_claimed', { value: amount, day: day });
    return true;
  }

  msUntilNext() {
    if (this.canClaim()) {
      return 0;
    }
    const s = this.state();
    return Math.max(DateUtil.msUntilLocalMidnight(), (s.nextClaimAt || 0) - Date.now());
  }
}

/* ---------------------------------------------------------
   QuestManager — 3 уникальных задания из 10 на каждые
   локальные сутки. Набор выбирается по сиду даты, поэтому
   повторный запуск в тот же день даёт тот же набор.
   Награду игрок забирает кнопкой («Забрать»).
   --------------------------------------------------------- */
class QuestManager {
  constructor(profile, bus) {
    this.profile = profile;
    this.bus = bus;
    this.pool = QUEST_POOL;
    const events = ProgressRule.events(this.pool);
    for (let i = 0; i < events.length; i++) {
      const type = events[i];
      bus.on(type, (data) => this.handle(type, data));
    }
    this.ensureToday();
  }

  state() {
    return this.profile.section('quests');
  }

  findDef(id) {
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].id === id) {
        return this.pool[i];
      }
    }
    return null;
  }

  ensureToday() {
    const s = this.state();
    const today = DateUtil.localKey();
    const valid = s.date === today && s.list.length === QUESTS_PER_DAY && s.list.every((q) => !!this.findDef(q.id));
    if (valid) {
      return false;
    }
    /* Часы переведены назад (сегодня «раньше» дня текущих заданий):
       задания не сбрасываются — иначе перевод даты туда-обратно давал
       награды заново (тест логики №2) */
    const listOk = s.list.length === QUESTS_PER_DAY && s.list.every((q) => !!this.findDef(q.id));
    if (listOk && typeof s.date === 'string' && s.date > today) {
      return false;
    }
    const rng = new SeededRandom('quests-' + today);
    const chosen = rng.shuffle(this.pool).slice(0, QUESTS_PER_DAY);
    s.date = today;
    s.list = chosen.map((def) => ({ id: def.id, progress: 0, claimed: false }));
    this.profile.save();
    this.bus.emit('quests_refreshed', {});
    return true;
  }

  handle(type, data) {
    this.ensureToday();
    const list = this.state().list;
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      const def = this.findDef(q.id);
      if (!def || q.claimed || q.progress >= def.target || !ProgressRule.matches(def, type, data)) {
        continue;
      }
      const next = Math.min(def.target, ProgressRule.apply(def, q.progress, data));
      if (next !== q.progress) {
        q.progress = next;
        changed = true;
        if (next >= def.target) {
          this.bus.emit('quest_completed', { id: def.id, text: this.textOf(def) });
        }
      }
    }
    if (changed) {
      this.profile.save();
    }
  }

  textOf(def) {
    return I18N.t(def.textKey, { n: def.target });
  }

  getList() {
    this.ensureToday();
    return this.state().list.map((q) => {
      const def = this.findDef(q.id);
      return {
        id: q.id,
        text: this.textOf(def),
        progress: q.progress,
        target: def.target,
        reward: QUEST_REWARD,
        done: q.progress >= def.target,
        claimed: q.claimed
      };
    });
  }

  hasClaimable() {
    this.ensureToday();
    return this.state().list.some((q) => {
      const def = this.findDef(q.id);
      return !q.claimed && q.progress >= def.target;
    });
  }

  claim(id) {
    this.ensureToday();
    const list = this.state().list;
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      const def = this.findDef(q.id);
      if (q.id === id && !q.claimed && q.progress >= def.target) {
        q.claimed = true;
        this.profile.addCoins(QUEST_REWARD, 'quest');
        this.profile.saveNow();
        this.bus.emit('quest_claimed', { id: id, value: QUEST_REWARD });
        return true;
      }
    }
    return false;
  }

  msUntilRefresh() {
    return DateUtil.msUntilLocalMidnight();
  }
}

/* ---------------------------------------------------------
   WeekGoal — цель недели (5.5): с понедельника по воскресенье
   сжечь столько линий, сколько на прошлой неделе (от 60 до 600,
   в первый раз 100). Сравнение только с собой, без сервера.
   Незабранная награда не сгорает, её можно взять позже.
   --------------------------------------------------------- */
const WEEK_REWARD = 100;

class WeekGoal {
  constructor(profile, bus) {
    this.profile = profile;
    this.bus = bus;
    bus.on('lines_cleared', (d) => this.onLines(d));
    bus.on('game_end', (d) => this.onEnd(d));
    this.ensure();
  }

  /* понедельник недели, к которой относится дата */
  static monday(date) {
    const d = date || new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
  }

  static goalFor(lines) {
    return lines > 0 ? Math.max(60, Math.min(600, Math.round(lines / 10) * 10)) : 100;
  }

  state() {
    return this.profile.section('week');
  }

  ensure() {
    const s = this.state();
    const now = WeekGoal.monday();
    const key = DateUtil.localKey(now);
    /* часы переведены назад: неделя не начинается заново */
    if (s.key && s.key >= key) {
      return false;
    }
    if (s.key) {
      const last = DateUtil.localKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7));
      if (s.lines >= s.target && !s.claimed) {
        s.owed = true;
      }
      s.prev = s.key === last ? { lines: s.lines, score: s.score } : { lines: 0, score: 0 };
    }
    s.target = WeekGoal.goalFor(s.prev.lines);
    s.key = key;
    s.lines = 0;
    s.score = 0;
    s.claimed = false;
    this.profile.save();
    return true;
  }

  onLines(data) {
    /* в своих этапах поле ставит сам игрок: там линии не считаются */
    if (data.mode === 'custom') {
      return;
    }
    this.ensure();
    const s = this.state();
    const was = s.lines;
    s.lines = Math.min(MAX_SCORE, s.lines + Profile.toCount(data.value));
    this.profile.save();
    if (was < s.target && s.lines >= s.target) {
      this.bus.emit('week_done', { value: s.target });
    }
  }

  onEnd(data) {
    if (data.mode === 'custom') {
      return;
    }
    this.ensure();
    const s = this.state();
    s.score = Math.max(s.score, Math.min(MAX_SCORE, Profile.toCount(data.value)));
    this.profile.save();
  }

  info() {
    this.ensure();
    const s = this.state();
    return { lines: s.lines, score: s.score, target: s.target, claimed: s.claimed, owed: s.owed, prev: s.prev, done: s.lines >= s.target, daysLeft: 7 - (new Date().getDay() + 6) % 7 };
  }

  hasClaimable() {
    const w = this.info();
    return w.owed || (w.done && !w.claimed);
  }

  /* сначала награда за прошлую неделю, потом за эту */
  claim() {
    if (!this.hasClaimable()) {
      return false;
    }
    const s = this.state();
    if (s.owed) {
      s.owed = false;
    } else {
      s.claimed = true;
    }
    this.profile.addCoins(WEEK_REWARD, 'week');
    this.profile.saveNow();
    return true;
  }
}

/* ---------------------------------------------------------
   AchievementManager — 10 достижений, монеты выдаются
   автоматически в момент получения, game.js показывает тост
   по событию achievement_unlocked.
   --------------------------------------------------------- */
class AchievementManager {
  constructor(profile, bus) {
    this.profile = profile;
    this.bus = bus;
    this.defs = ACHIEVEMENTS;
    const events = ProgressRule.events(this.defs);
    for (let i = 0; i < events.length; i++) {
      const type = events[i];
      bus.on(type, (data) => this.handle(type, data));
    }
    this.syncFromProfile();
  }

  state() {
    return this.profile.section('achievements');
  }

  /* Подтягивает прогресс, который можно вычислить из профиля
     (баланс, пройденные этапы, рекорд «Блица», купленные скины) */
  syncFromProfile() {
    this.handle('coins_changed', { value: this.profile.getCoins() });
    this.handle('stage_passed', { value: this.profile.getMaxPassedStage() });
    this.handle('game_end', { value: this.profile.getRecord('blitz'), mode: 'blitz' });
    const bought = Math.max(0, this.profile.section('skins').owned.length - 1);
    if (bought > 0) {
      const s = this.state();
      const current = s.progress.stylish || 0;
      if (current < bought) {
        s.progress.stylish = Math.min(1, bought);
        this.checkUnlock(this.findDef('stylish'));
      }
    }
  }

  findDef(id) {
    for (let i = 0; i < this.defs.length; i++) {
      if (this.defs[i].id === id) {
        return this.defs[i];
      }
    }
    return null;
  }

  handle(type, data) {
    const s = this.state();
    let changed = false;
    const toCheck = [];
    for (let i = 0; i < this.defs.length; i++) {
      const def = this.defs[i];
      if (s.unlocked[def.id] || !ProgressRule.matches(def, type, data)) {
        continue;
      }
      const current = s.progress[def.id] || 0;
      const next = Math.min(def.target, ProgressRule.apply(def, current, data));
      if (next !== current) {
        s.progress[def.id] = next;
        changed = true;
      }
      if (next >= def.target) {
        toCheck.push(def);
      }
    }
    if (changed) {
      this.profile.save();
    }
    for (let i = 0; i < toCheck.length; i++) {
      this.checkUnlock(toCheck[i]);
    }
  }

  /* Достижение открывается, но награду игрок забирает сам
     кнопкой «Забрать» в «Наградах → Достижения» */
  checkUnlock(def) {
    const s = this.state();
    if (!def || s.unlocked[def.id] || (s.progress[def.id] || 0) < def.target) {
      return;
    }
    s.unlocked[def.id] = true;
    this.profile.saveNow();
    this.bus.emit('achievement_unlocked', {
      id: def.id,
      icon: def.icon,
      title: I18N.t('ach_' + def.id),
      reward: def.reward
    });
  }

  /* Отметка ставится до начисления монет: начисление шлёт
     coins_changed, и повторного получения не будет */
  claim(id) {
    const s = this.state();
    const def = this.findDef(id);
    if (!def || !s.unlocked[id] || s.claimed[id]) {
      return false;
    }
    s.claimed[id] = true;
    this.profile.saveNow();
    this.profile.addCoins(def.reward, 'achievement');
    this.bus.emit('achievement_claimed', { id: id, reward: def.reward });
    return true;
  }

  hasClaimable() {
    const s = this.state();
    return this.defs.some((def) => !!s.unlocked[def.id] && !s.claimed[def.id]);
  }

  getList() {
    const s = this.state();
    return this.defs.map((def) => ({
      id: def.id,
      icon: def.icon,
      title: I18N.t('ach_' + def.id),
      desc: I18N.t('ach_' + def.id + '_desc'),
      progress: Math.min(def.target, s.progress[def.id] || 0),
      target: def.target,
      reward: def.reward,
      unlocked: !!s.unlocked[def.id],
      claimed: !!s.claimed[def.id]
    }));
  }

  unlockedCount() {
    const s = this.state();
    return this.defs.filter((def) => !!s.unlocked[def.id]).length;
  }
}

/* ---------------------------------------------------------
   StatsTracker — общая статистика игрока для экрана
   «Статистика». Считает по тем же событиям шины, что задания
   и достижения; рекорды и пройденные этапы берёт из профиля,
   не дублируя их.
   --------------------------------------------------------- */
class StatsTracker {
  constructor(profile, bus) {
    this.profile = profile;
    this.bus = bus;
    bus.on('game_end', (d) => this.onGameEnd(d));
    bus.on('lines_cleared', (d) => this.onLines(d));
    bus.on('combo', (d) => this.raise('bestCombo', d.value));
    bus.on('piece_placed', () => this.add('piecesPlaced', 1));
    bus.on('crystals_collected', (d) => this.add('crystalsTotal', d.value));
    bus.on('booster_used', () => this.add('boostersUsed', 1));
    bus.on('coins_changed', (d) => {
      if (d.delta > 0) {
        this.add('coinsEarned', d.delta);
      }
    });
  }

  stats() {
    return this.profile.section('stats');
  }

  add(key, value) {
    const n = Profile.toCount(value);
    if (n === 0) {
      return;
    }
    this.stats()[key] += n;
    this.profile.save();
  }

  raise(key, value) {
    const n = Profile.toCount(value);
    if (n > this.stats()[key]) {
      this.stats()[key] = n;
      this.profile.save();
    }
  }

  onLines(d) {
    this.add('linesTotal', d.value);
    this.raise('bestLinesOneMove', d.value);
  }

  onGameEnd(d) {
    const s = this.stats();
    s.gamesPlayed += 1;
    if (Object.prototype.hasOwnProperty.call(s.gamesByMode, d.mode)) {
      s.gamesByMode[d.mode] += 1;
    }
    if (d.mode === 'daily' && d.win) {
      s.dailyWins += 1;
    }
    this.profile.save();
  }

  /* Всё для экрана статистики */
  getSummary() {
    const s = this.stats();
    return {
      gamesPlayed: s.gamesPlayed,
      gamesByMode: Object.assign({}, s.gamesByMode),
      linesTotal: s.linesTotal,
      bestCombo: s.bestCombo,
      bestLinesOneMove: s.bestLinesOneMove,
      piecesPlaced: s.piecesPlaced,
      crystalsTotal: s.crystalsTotal,
      boostersUsed: s.boostersUsed,
      coinsEarned: s.coinsEarned,
      dailyWins: s.dailyWins,
      stagesPassed: this.profile.getMaxPassedStage(),
      records: {
        classic: this.profile.getRecord('classic'),
        blitz: this.profile.getRecord('blitz'),
        tide: this.profile.getRecord('tide'),
        grow: this.profile.getRecord('grow'),
        daily: this.profile.getRecord('daily')
      }
    };
  }
}

/* ---------------------------------------------------------
   PlayerLevel — уровень игрока и сундуки за уровни
   Опыт: +10 за каждую линию, +20 за сыгранную партию,
   +50 за первую победу (этап или вызов дня; повтор — без них).
   Нужно опыта на уровень: 100 + 40 × (уровень − 1).
   Сундук за уровень: 20 + 5 × уровень монет (не больше 100),
   на каждом 5-м уровне ещё один бустер (по кругу).
   Сундук копится в профиле (player.chests) и не пропадает
   при закрытии игры; монеты и бустер начисляются только когда
   игрок открыл сундук и нажал «Забрать».
   --------------------------------------------------------- */
class PlayerLevel {
  constructor(profile, bus) {
    this.profile = profile;
    this.bus = bus;
    /* Опыт за текущую партию — для экрана результата */
    this.sessionXp = 0;
    bus.on('lines_cleared', (d) => this.addXp(10 * Profile.toCount(d.value)));
    bus.on('game_end', (d) => this.addXp(20 + (d.win && !d.repeat ? 50 : 0)));
  }

  static xpNeeded(level) {
    return 100 + 40 * (Math.max(1, level) - 1);
  }

  static rewardFor(level) {
    const coins = Math.min(100, 20 + 5 * level);
    const booster = level % 5 === 0 ? BOOSTER_TYPES[(level / 5 - 1) % BOOSTER_TYPES.length] : '';
    return { level: level, coins: coins, booster: booster };
  }

  data() {
    return this.profile.section('player');
  }

  info() {
    const p = this.data();
    const need = PlayerLevel.xpNeeded(p.level);
    return { level: p.level, xp: p.xp, need: need, ratio: Math.min(1, p.xp / need) };
  }

  addXp(amount) {
    const n = Profile.toCount(amount);
    if (n === 0) {
      return;
    }
    const p = this.data();
    this.sessionXp += n;
    p.xp += n;
    while (p.xp >= PlayerLevel.xpNeeded(p.level) && p.level < 999) {
      p.xp -= PlayerLevel.xpNeeded(p.level);
      p.level += 1;
      p.chests.push(p.level);
      this.bus.emit('level_up', PlayerLevel.rewardFor(p.level));
    }
    this.profile.save();
    this.bus.emit('xp_changed', this.info());
  }

  /* Престиж (3.0): с 35 уровня можно начать уровни заново и получить
     звезду к имени и 500 монет. Скины, рекорды и этапы остаются */
  static get PRESTIGE_LEVEL() {
    return 35;
  }

  static get PRESTIGE_COINS() {
    return 500;
  }

  canPrestige() {
    return this.data().level >= PlayerLevel.PRESTIGE_LEVEL;
  }

  doPrestige() {
    if (!this.canPrestige()) {
      return false;
    }
    const p = this.data();
    p.level = 1;
    p.xp = 0;
    p.prestige = Math.min(99, (p.prestige || 0) + 1);
    this.profile.addCoins(PlayerLevel.PRESTIGE_COINS, 'prestige');
    this.profile.saveNow();
    this.bus.emit('xp_changed', this.info());
    return true;
  }

  /* Неоткрытые сундуки */
  get pending() {
    return this.data().chests;
  }

  peekChest() {
    const chests = this.data().chests;
    return chests.length > 0 ? PlayerLevel.rewardFor(chests[0]) : null;
  }

  /* «Забрать»: начисляет награду самого старого сундука */
  /* Умный сундук: бустер — тот, которого у игрока меньше всего
     («Время» не считаем — оно нужно только в «Блице»).
     Если бустеров нет совсем, сундук всегда кладёт один */
  smartBooster() {
    const pool = ['shuffle', 'undo', 'bomb', 'rotate'];
    let best = pool[0];
    for (let i = 1; i < pool.length; i++) {
      if (this.profile.getBoosterCount(pool[i]) < this.profile.getBoosterCount(best)) {
        best = pool[i];
      }
    }
    return best;
  }

  claimChest() {
    const chests = this.data().chests;
    if (chests.length === 0) {
      return null;
    }
    const reward = PlayerLevel.rewardFor(chests.shift());
    const total = BOOSTER_TYPES.reduce((sum, t) => sum + this.profile.getBoosterCount(t), 0);
    if (reward.booster || total === 0) {
      reward.booster = this.smartBooster();
    }
    this.profile.saveNow();
    this.profile.addCoins(reward.coins, 'level');
    if (reward.booster) {
      this.profile.addBoosters(reward.booster, 1);
    }
    return reward;
  }
}

/* ---------------------------------------------------------
   PlayerSkill — анализ игры игрока (только на телефоне, без сервера).
   После каждой партии считает, как он играет: сколько линий
   сжигает за ход, сколько ходов держится, проходит ли этапы.
   Из этого — рейтинг навыка 0–100 (плавно, чтобы одна неудачная
   партия ничего не ломала) и уровень: новичок / обычный / сильный.
   По уровню игра незаметно подстраивается: новичку — больше
   помощи, сильному — сложнее фигуры, меньше времени в «Блице»,
   чаще «Прилив». Вызов дня не подстраивается — он общий для всех.
   --------------------------------------------------------- */
class PlayerSkill {
  constructor(profile) {
    this.profile = profile;
  }

  data() {
    return this.profile.section('skill');
  }

  rating() {
    return this.data().rating;
  }

  tier() {
    const r = this.rating();
    if (r < 35) {
      return 'novice';
    }
    return r > 65 ? 'pro' : 'normal';
  }

  /* Настройки сложности для партии */
  tuning() {
    const r = this.rating();
    const t = this.tier();
    return {
      tier: t,
      /* 3.2.0: сильному игроку игра больше не мешает. Новичку помогает,
         остальным — одинаковые правила */
      complex: Math.round(Math.max(-10, Math.min(0, (r - 50) * 0.6))),
      complexMax: t === 'novice' ? 40 : 50,
      helpFill: t === 'novice' ? 0.45 : 0.55,
      blitzPerLine: t === 'novice' ? 3 : 2,
      blitzCap: t === 'novice' ? 120 : 100,
      tideEvery: t === 'novice' ? 9 : 8,
      tideMin: t === 'novice' ? 5 : 4
    };
  }

  /* Итог партии: moves — ходов, lines — сожжено линий */
  record(result, moves, lines) {
    /* Короткие партии (меньше 20 ходов) и партии без единой линии
       ничего не говорят о навыке — и не дают «сбить» навык нарочно
       (тест логики №2: 4 нарочно проигранных Блица делали «сильного»
       «новичком», а рекорд потом ставился в 6 раз легче) */
    if (!result || moves < 20 || lines <= 0) {
      return;
    }
    const d = this.data();
    /* Главное — сколько линий за ход; длина партии и исход — немного */
    const perMove = lines / moves;
    let target = (perMove - 0.15) / 0.35 * 85 + Math.min(15, moves / 10);
    if (result.mode === 'adventure') {
      target += result.win ? 8 : -8;
    }
    target = Math.max(0, Math.min(100, target));
    /* Вверх — как раньше, вниз — медленно и не больше 10 за сутки */
    const k = target >= d.rating ? 0.2 : 0.08;
    let next = Math.max(0, Math.min(100, Math.round(d.rating + (target - d.rating) * k)));
    if (next < d.rating) {
      /* Счётчик «упал за сутки» обнуляется, только если дата пошла
         ВПЕРЁД и прошло ≥ 20 ч настоящего времени; и не ниже лучшего − 30
         (тест логики №2: перевод даты обходил суточный предел) */
      const day = DateUtil.localKey();
      const nowTs = Date.now();
      const dropTs = Number(d.dropTs) || 0;
      if (day > (d.dropDay || '') && nowTs - dropTs >= 20 * 3600000) {
        d.dropDay = day;
        d.dropTs = nowTs;
        d.dropped = 0;
      }
      next = Math.max(next, (Number(d.best) || 0) - 30);
      const room = Math.max(0, 10 - (Number(d.dropped) || 0));
      const drop = Math.min(room, d.rating - next);
      next = d.rating - drop;
      d.dropped = (Number(d.dropped) || 0) + drop;
    }
    d.rating = next;
    d.best = Math.max(Number(d.best) || 0, d.rating);
    d.games += 1;
    this.profile.save();
  }
}

/* ---------------------------------------------------------
   PlayerIdentity — имя, аватар и звание игрока (экран «Профиль»)
   Имя по умолчанию придумывается само («Ловкий Кубик 27»),
   игрок может написать своё или выбрать новое случайное.
   Имя хранится только на телефоне и никуда не отправляется.
   Звание зависит от уровня: Новичок → … → Легенда.
   --------------------------------------------------------- */
const PLAYER_NAME_MAX = 20;
/* Награды календаря вызовов: каждые 7 дней серии и полный месяц */
const DAILY_STREAK_BONUS = 50;
const DAILY_MONTH_BONUS = 200;

const PLAYER_RANKS = [
  { level: 1, key: 'rank_1' },
  { level: 5, key: 'rank_2' },
  { level: 10, key: 'rank_3' },
  { level: 20, key: 'rank_4' },
  { level: 35, key: 'rank_5' },
  { level: 50, key: 'rank_6' },
  { level: 75, key: 'rank_7' },
  { level: 100, key: 'rank_8' }
];
/* 4.0: слова из разных тем. a — признаки [он, она], b — кто: он (m) и она (f).
   В имени один признак, поэтому двух цветов подряд не бывает */
const NAME_PARTS = {
  ru: {
    a: [['Ловкий', 'Ловкая'], ['Быстрый', 'Быстрая'], ['Смелый', 'Смелая'], ['Мудрый', 'Мудрая'], ['Весёлый', 'Весёлая'], ['Звёздный', 'Звёздная'], ['Тихий', 'Тихая'], ['Хитрый', 'Хитрая'], ['Лунный', 'Лунная'], ['Северный', 'Северная'], ['Ночной', 'Ночная'], ['Снежный', 'Снежная'], ['Грозовой', 'Грозовая'], ['Лесной', 'Лесная'], ['Морской', 'Морская'], ['Горный', 'Горная'], ['Огненный', 'Огненная'], ['Стальной', 'Стальная'], ['Добрый', 'Добрая'], ['Дерзкий', 'Дерзкая'], ['Юный', 'Юная'], ['Вольный', 'Вольная'], ['Меткий', 'Меткая'], ['Сонный', 'Сонная'], ['Упрямый', 'Упрямая'], ['Славный', 'Славная']],
    m: ['Тигр', 'Волк', 'Барс', 'Сокол', 'Ёж', 'Кит', 'Енот', 'Дракон', 'Феникс', 'Пингвин', 'Бобёр', 'Филин', 'Пилот', 'Капитан', 'Рыцарь', 'Повар', 'Механик', 'Художник', 'Моряк', 'Мастер', 'Астроном', 'Метеор', 'Спутник', 'Вулкан', 'Гром', 'Ветер', 'Кактус', 'Кедр', 'Пирожок', 'Арбуз', 'Гонщик', 'Самурай'],
    f: ['Лиса', 'Сова', 'Рысь', 'Панда', 'Акула', 'Пантера', 'Белка', 'Чайка', 'Комета', 'Звезда', 'Галактика', 'Ракета', 'Молния', 'Волна', 'Гора', 'Река', 'Радуга', 'Искра', 'Пчела', 'Черепаха', 'Вишня', 'Груша', 'Королева', 'Легенда']
  },
  en: {
    a: ['Swift', 'Clever', 'Brave', 'Cosmic', 'Lucky', 'Sharp', 'Witty', 'Starry', 'Wise', 'Quiet', 'Lunar', 'Snowy', 'Stormy', 'Forest', 'Ocean', 'Steel', 'Kind', 'Bold', 'Free', 'Sleepy', 'Fiery', 'Nordic'],
    b: ['Tiger', 'Wolf', 'Falcon', 'Hedgehog', 'Whale', 'Raccoon', 'Dragon', 'Phoenix', 'Penguin', 'Owl', 'Fox', 'Lynx', 'Panda', 'Comet', 'Rocket', 'Meteor', 'Pilot', 'Captain', 'Knight', 'Chef', 'Painter', 'Sailor', 'Volcano', 'Thunder', 'Wave', 'Cactus', 'Cedar', 'Melon', 'Racer', 'Legend']
  }
};

class PlayerIdentity {
  constructor(profile) {
    this.profile = profile;
    const p = this.data();
    let changed = false;
    if (!p.name) {
      p.name = PlayerIdentity.randomName();
      p.avatar = Math.floor(Math.random() * 7);
      changed = true;
      /* ник с карточки игрока на сайте студии: новичку не нужно вводить его второй раз */
      try {
        const card = JSON.parse(window.localStorage.getItem('studio.card') || 'null');
        if (card && typeof card.nick === 'string' && card.nick.trim()) {
          this.setName(card.nick.trim());
        }
      } catch (e) {
        /* памяти нет: останется случайное имя */
      }
    }
    if (!p.since) {
      p.since = DateUtil.localKey(new Date());
      changed = true;
    }
    if (changed) {
      profile.save();
    }
  }

  data() {
    return this.profile.section('player');
  }

  static randomName(before) {
    const ru = I18N.lang !== 'en';
    const parts = NAME_PARTS[ru ? 'ru' : 'en'];
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const old = String(before || '').toLowerCase();
    /* новое имя не повторяет ни одного слова прошлого и влезает целиком */
    for (let attempt = 0; attempt < 40; attempt++) {
      let a = pick(parts.a);
      let b = '';
      if (ru) {
        const she = Math.random() < parts.f.length / (parts.f.length + parts.m.length);
        a = a[she ? 1 : 0];
        b = pick(she ? parts.f : parts.m);
      } else {
        b = pick(parts.b);
      }
      const name = a + ' ' + b + (Math.random() < 0.4 ? ' ' + (2 + Math.floor(Math.random() * 98)) : '');
      const repeat = old && (old.indexOf(a.toLowerCase().slice(0, 4)) !== -1 || old.indexOf(b.toLowerCase()) !== -1);
      if (name.length <= PLAYER_NAME_MAX && !repeat) {
        return name;
      }
    }
    return ru ? 'Смелый Тигр' : 'Brave Tiger';
  }

  /* Убираем служебные символы и лишние пробелы; пустое — не сохраняем */
  static cleanName(value) {
    return String(value || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, PLAYER_NAME_MAX);
  }

  setName(value) {
    const name = PlayerIdentity.cleanName(value);
    if (!name) {
      return false;
    }
    this.data().name = name;
    this.profile.save();
    return true;
  }

  setAvatar(index) {
    this.data().avatar = Math.max(0, Math.min(6, index | 0));
    this.profile.save();
  }

  static rankFor(level) {
    let rank = PLAYER_RANKS[0];
    for (let i = 0; i < PLAYER_RANKS.length; i++) {
      if (level >= PLAYER_RANKS[i].level) {
        rank = PLAYER_RANKS[i];
      }
    }
    return rank;
  }

  /* Первая буква имени для аватара */
  initial() {
    const name = this.data().name || '?';
    return name.charAt(0).toUpperCase();
  }
}

/* ---------------------------------------------------------
   RatePrompt — вопрос «Нравится игра?» (без награды —
   поощрять оценки запрещено правилами Google Play).
   Считает приятные моменты (победа, новый рекорд). Первый
   раз — на 3-м, после «Позже» — ещё через 10, не больше
   двух раз; после «Оценить» больше не спрашивает.
   --------------------------------------------------------- */
class RatePrompt {
  constructor(profile) {
    this.profile = profile;
  }

  data() {
    return this.profile.section('ratePrompt');
  }

  /* Вызывается после приятного момента; true — пора спросить */
  registerPositive() {
    const r = this.data();
    if (r.done || r.shown >= 2) {
      return false;
    }
    r.positives += 1;
    this.profile.save();
    return r.positives >= r.nextAt;
  }

  markShown() {
    const r = this.data();
    r.shown += 1;
    r.nextAt = r.positives + 10;
    this.profile.save();
  }

  markRated() {
    this.data().done = true;
    this.profile.save();
  }
}

/* ---------------------------------------------------------
   ProgressTransfer — перенос прогресса на другое устройство
   без сервера: «Экспорт» даёт строку-код, «Импорт» её принимает.
   Формат: PB1.<данные в base64>.<контрольная сумма>
   Контрольная сумма ловит ошибки копирования (лишний или
   потерянный символ). Это не защита от взлома: игра офлайн,
   онлайн-рейтингов нет, поэтому правка кода вредит только себе.
   В код не попадают настройки устройства и незаконченные партии.
   --------------------------------------------------------- */
class ProgressTransfer {
  constructor(profile) {
    this.profile = profile;
  }

  static get PREFIX() {
    return 'PB1';
  }

  static checksum(text) {
    return ('00000000' + SeededRandom.hash('putblock|' + text).toString(16)).slice(-8);
  }

  static toBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  static fromBase64(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  exportCode() {
    const copy = JSON.parse(JSON.stringify(this.profile.data));
    delete copy.settings;
    delete copy.sessions;
    const body = ProgressTransfer.toBase64(JSON.stringify({ v: 1, t: Date.now(), d: copy }));
    return ProgressTransfer.PREFIX + '.' + body + '.' + ProgressTransfer.checksum(body);
  }

  /* Проверка кода без применения.
     ok: false, error: 'empty' | 'format' | 'checksum' | 'data'
     ok: true — плюс краткое описание для окна подтверждения */
  static parse(code) {
    const clean = String(code || '').replace(/\s+/g, '');
    if (!clean) {
      return { ok: false, error: 'empty' };
    }
    const parts = clean.split('.');
    if (parts.length !== 3 || parts[0] !== ProgressTransfer.PREFIX || !/^[A-Za-z0-9+/=]+$/.test(parts[1])) {
      return { ok: false, error: 'format' };
    }
    if (ProgressTransfer.checksum(parts[1]) !== parts[2].toLowerCase()) {
      return { ok: false, error: 'checksum' };
    }
    let payload;
    try {
      payload = JSON.parse(ProgressTransfer.fromBase64(parts[1]));
    } catch (e) {
      return { ok: false, error: 'data' };
    }
    if (!payload || payload.v !== 1 || !Profile.isValid(payload.d)) {
      return { ok: false, error: 'data' };
    }
    const preview = Profile.sanitize(Profile.merge(Profile.defaults(), payload.d));
    return {
      ok: true,
      data: payload.d,
      exportedAt: Number(payload.t) || 0,
      summary: {
        coins: preview.coins,
        skins: preview.skins.owned.length,
        stagesPassed: preview.adventure.maxPassed,
        recordClassic: preview.records.classic,
        achievements: Object.keys(preview.achievements.unlocked).length
      }
    };
  }

  importCode(code) {
    const result = ProgressTransfer.parse(code);
    if (result.ok) {
      this.profile.importData(result.data);
    }
    return result;
  }
}

/* Таблицы званий и имён тоже заморожены */
[PLAYER_RANKS, NAME_PARTS].forEach(deepFreeze);
