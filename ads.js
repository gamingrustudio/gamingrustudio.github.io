/* =========================================================
   Put Block — ads.js
   AdManager — изолированный рекламный модуль.
   Флаг ADS_ENABLED хранится в конфиге game.js и передаётся
   сюда при создании: new AdManager({ enabled: CONFIG.ADS_ENABLED, ... }).
   При enabled = false:
     • у <body> стоит класс ads-off — все .ad-btn скрыты (display: none);
     • showRewardedAd сразу вызывает onFail, награды нет;
     • showInterstitialAd ничего не делает;
     • никаких тестовых имитаций с выдачей бонусов.
   Подключается после audio.js. Без import/export.
   ========================================================= */

'use strict';

/* ---------------------------------------------------------
   NullAdProvider — провайдер-заглушка для первой версии.
   Ничего не показывает и ничего не выдаёт.
   Реальный провайдер на релизе реализует тот же интерфейс:
     init(), isRewardedReady(), isInterstitialReady(),
     showRewarded(onReward, onClose, onError),
     showInterstitial(onClose, onError)
   --------------------------------------------------------- */
class NullAdProvider {
  init() {
    return false;
  }

  isRewardedReady() {
    return false;
  }

  isInterstitialReady() {
    return false;
  }

  showRewarded(onReward, onClose, onError) {
    onError('no_provider');
  }

  showInterstitial(onClose, onError) {
    onError('no_provider');
  }
}

/* ---------------------------------------------------------
   AdManager
   Правила показа (защита от отказа в Google Play и от
   раздражения игрока):
   • Rewarded — только по нажатию игрока, награда строго
     в onSuccess, одна реклама за раз;
   • Interstitial — только между раундами (game.js вызывает
     после окна результата), не чаще кулдауна, не раньше
     нескольких завершённых раундов, не в первые секунды
     сессии, никогда во время хода и при свёрнутой игре.
   --------------------------------------------------------- */
class AdManager {
  constructor(options) {
    const opts = options || {};
    this.enabled = opts.enabled === true;
    this.provider = opts.provider || new NullAdProvider();

    this.INTERSTITIAL_COOLDOWN_MS = opts.interstitialCooldownMs || 180000;
    this.ROUNDS_BETWEEN_INTERSTITIALS = opts.roundsBetweenInterstitials || 3;
    this.SESSION_GRACE_MS = opts.sessionGraceMs || 120000;
    this.REWARDED_TIMEOUT_MS = opts.rewardedTimeoutMs || 60000;

    /* Хуки для game.js: пауза игры и звука на время рекламы */
    this.onAdStart = typeof opts.onAdStart === 'function' ? opts.onAdStart : function () {};
    this.onAdEnd = typeof opts.onAdEnd === 'function' ? opts.onAdEnd : function () {};

    this.sessionStart = Date.now();
    this.lastInterstitialTime = 0;
    this.roundsSinceInterstitial = 0;
    this.gameplayActive = false;
    this.busy = false;
    this.timeoutId = 0;

    this.ready = false;
    if (this.enabled) {
      try {
        this.ready = this.provider.init() === true;
      } catch (e) {
        this.ready = false;
      }
    }
    this.applyBodyClass();
  }

  /* ads-off скрывает .ad-btn через style.css */
  applyBodyClass() {
    if (!document.body) {
      return;
    }
    if (this.enabled) {
      document.body.classList.remove('ads-off');
    } else {
      document.body.classList.add('ads-off');
    }
  }

  isEnabled() {
    return this.enabled;
  }

  /* Можно ли сейчас показать кнопку «за рекламу» */
  isRewardedAvailable() {
    if (!this.enabled || !this.ready || this.busy) {
      return false;
    }
    try {
      return this.provider.isRewardedReady() === true;
    } catch (e) {
      return false;
    }
  }

  /* game.js сообщает: true — идёт ход/раунд, false — раунд окончен */
  setGameplayActive(active) {
    this.gameplayActive = !!active;
  }

  /* game.js вызывает в конце каждого раунда (Game Over, этап, Блиц) */
  registerRoundEnd() {
    this.roundsSinceInterstitial++;
  }

  /* ---------- Реклама за награду ---------- */
  showRewardedAd(onSuccess, onFail) {
    const success = typeof onSuccess === 'function' ? onSuccess : function () {};
    const fail = typeof onFail === 'function' ? onFail : function () {};

    if (!this.enabled) {
      AdManager.defer(() => fail('disabled'));
      return;
    }
    if (document.hidden) {
      AdManager.defer(() => fail('hidden'));
      return;
    }
    if (!this.isRewardedAvailable()) {
      AdManager.defer(() => fail('not_ready'));
      return;
    }

    this.busy = true;
    let rewarded = false;
    let finished = false;

    const finish = (reason) => {
      if (finished) {
        return;
      }
      finished = true;
      this.clearTimer();
      this.busy = false;
      this.onAdEnd();
      if (rewarded) {
        success();
      } else {
        fail(reason || 'closed');
      }
    };

    this.onAdStart();
    this.timeoutId = setTimeout(() => finish('timeout'), this.REWARDED_TIMEOUT_MS);

    try {
      this.provider.showRewarded(
        () => {
          rewarded = true;
        },
        () => finish('closed'),
        (error) => finish(error || 'error')
      );
    } catch (e) {
      finish('error');
    }
  }

  /* ---------- Межстраничная реклама (без коллбэка) ---------- */
  canShowInterstitial() {
    if (!this.enabled || !this.ready || this.busy) {
      return false;
    }
    if (this.gameplayActive || document.hidden) {
      return false;
    }
    const now = Date.now();
    if (now - this.sessionStart < this.SESSION_GRACE_MS) {
      return false;
    }
    if (this.lastInterstitialTime && now - this.lastInterstitialTime < this.INTERSTITIAL_COOLDOWN_MS) {
      return false;
    }
    if (this.roundsSinceInterstitial < this.ROUNDS_BETWEEN_INTERSTITIALS) {
      return false;
    }
    try {
      return this.provider.isInterstitialReady() === true;
    } catch (e) {
      return false;
    }
  }

  showInterstitialAd() {
    if (!this.canShowInterstitial()) {
      return;
    }

    this.busy = true;
    this.lastInterstitialTime = Date.now();
    this.roundsSinceInterstitial = 0;
    let finished = false;

    const finish = () => {
      if (finished) {
        return;
      }
      finished = true;
      this.clearTimer();
      this.busy = false;
      this.onAdEnd();
    };

    this.onAdStart();
    this.timeoutId = setTimeout(finish, this.REWARDED_TIMEOUT_MS);

    try {
      this.provider.showInterstitial(finish, finish);
    } catch (e) {
      finish();
    }
  }

  clearTimer() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = 0;
    }
  }

  /* Коллбэк всегда асинхронный — одинаковое поведение
     с выключенной и с настоящей рекламой */
  static defer(fn) {
    setTimeout(fn, 0);
  }
}
