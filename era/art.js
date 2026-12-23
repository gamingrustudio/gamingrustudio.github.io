/* Рисованные значки вместо смайликов. Рисунки автора лежат одним листом 8×8: assets/icons.webp.
   В тексте значок пишется смайликом или именем в двоеточиях, а art() подставляет картинку. */
const ART_SHEET = `order ledger dove cloak chest gear guide house lens compasses anchor swords palette movie door map
mask pick horse pepper bars deal shield crown silk temple bed flame palm medal lock target
dry wheat forest tent white rings fish ruin camp wave compass rider crack press corn potato
purse cradle elders snow plant train paper castle ship wolf bridge spy sheep scroll hourglass goblet`.split(/\s+/);
const ART_NO = {}; ART_SHEET.forEach((n, i) => { ART_NO[n] = i; });
/* второй лист рисунков автора: войска, корабли, постройки и кнопки (версия 2.1) */
const ART2_NO = {}; `hoplite knight musket soldier chariot rider hussar tank catapult cannon howitzer launcher archer biplane fighter jet
galley cog galleon steamer ironclad sub carrier warship barracks tower airfield base radar bunker dock silo
windmill barn well smith library school hospital bank rails station airport port power oil road lab
horn table quill capital sandbox nuke helmet layers skiptime hammer drum search trade torch aid shieldchain`.split(/\s+/).forEach((n, i) => { ART2_NO[n] = i; });
/* какой смайлик каким рисунком заменить */
const ART_EMO = {
  '🎖': 'order', '🧾': 'ledger', '🕊': 'dove', '🕵': 'cloak', '💾': 'chest', '⚙': 'gear', '❓': 'guide', '🏠': 'house', '🔬': 'lens', '📐': 'compasses', '⚓': 'anchor', '⚔': 'swords', '🎨': 'palette', '🖌': 'palette', '🖼': 'palette', '🎬': 'movie', '🚪': 'door', '🗺': 'map',
  '🎭': 'mask', '⛏': 'pick', '🐎': 'horse', '🌶': 'pepper', '📊': 'bars', '🤝': 'deal', '🛡': 'shield', '👑': 'crown', '🧵': 'silk', '🏛': 'temple', '🤒': 'bed', '🔥': 'flame', '🤲': 'palm', '🏅': 'medal', '🔒': 'lock', '🎯': 'target',
  '👶': 'cradle', '📜': 'scroll', '🏰': 'castle', '👋': 'castle', '🏁': 'scroll', '🏆': 'goblet', '⌛': 'hourglass'
};
/* простые знаки рисуем линиями */
const ART_LINE = { '✅': 'check', '✓': 'check', '↩': 'back', '🎵': 'note', '🔊': 'loud', '📳': 'buzz', '⏩': 'skip', '⚖': 'bal' };
const pic = (n) => { const two = n in ART2_NO, i = two ? ART2_NO[n] : ART_NO[n]; return `<pic-i${two ? ' class="b"' : ''} style="background-position:${(i % 8) / 7 * 100}% ${Math.floor(i / 8) / 7 * 100}%"></pic-i>`; };
const ART_RE = new RegExp(`:([a-z]+):|(${[...Object.keys(ART_EMO), ...Object.keys(ART_LINE)].join('|')})\\uFE0F?`, 'gu');
/* текст внутри тегов и поля для кода не трогаем */
const art = (html) => String(html).split(/(<textarea[\s\S]*?<\/textarea>|<[^>]*>)/).map((t, i) => (i % 2 ? t : t.replace(ART_RE, (all, name, emo) => (name ? (name in ART_NO || name in ART2_NO ? pic(name) : all) : ART_EMO[emo] ? pic(ART_EMO[emo]) : `<svg class="line" aria-hidden="true"><use href="#i-${ART_LINE[emo]}"/></svg>`)))).join('');

/* замок, который открывается: закрытый вздрагивает и сменяется открытым */
const lockAnim = () => '<lock-a aria-hidden="true"><img src="assets/lock.webp" alt=""><img src="assets/lock-open.webp" alt=""></lock-a>';
