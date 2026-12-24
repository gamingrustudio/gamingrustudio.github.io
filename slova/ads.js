/* Живые слова — ads.js: заготовка для рекламы. Сейчас выключена, сети не касается */
'use strict';
const ADS_ENABLED = false;
class AdManager {
  get ready() { return ADS_ENABLED; }
  rewarded() { return Promise.resolve(false); }
}
