/* Змейка — ads.js: реклама выключена. Место для неё есть, в игре она не вызывается */
'use strict';

const ADS_ENABLED = false;
class AdManager { get ready() { return ADS_ENABLED; } rewarded() { return Promise.resolve(false); } }
