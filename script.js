'use strict';
const $ = id => document.getElementById(id), sc = $('scene'), g = sc.getContext('2d');
const B = 120, RW = 7, LN = 3.5, SL = 13, TAU = Math.PI * 2, PI = Math.PI;
const S = { mode: 'auto', ag: 'D', on: false, run: false, paused: false, x: LN, y: -70, h: 0, px: LN, py: -70, speed: 0, steer: 0, rpm: 0, gear: 0, clutch: 0, hb: false, belt: false, sL: false, sR: false, haz: false, lights: false, wipers: false, horn: false, score: 100, time: 0, blink: 0, shake: 0, flash: 0, lastL: -99, tSp: 0, tLane: 0, minSp: 99, inZ: false, ent: null };
const keys = {}, cars = [], parts = [], peds = [], cd = {}, done = {};
const CARS = [{ n: 'Мала', ty: 1, col: [60, 140, 220], acc: 1.3, w: 1.65, l: 3.6, wb: 2.4, st: .75, fuel: 35, cons: .8, ch: 1.1 }, { n: 'Седан', ty: 0, col: [200, 60, 60], acc: 1, w: 1.8, l: 4.5, wb: 2.7, st: .6, fuel: 50, cons: 1, ch: 1.2 }, { n: 'Джип', ty: 2, col: [60, 90, 60], acc: .8, w: 1.95, l: 4.7, wb: 2.9, st: .5, fuel: 70, cons: 1.5, ch: 1.5 }];
Object.assign(S, { car: CARS[1], fuel: 50, high: false, dazzle: 0, nextAmb: 50, nextJ: 15, nextP: 1, ambSp: 0, lim: 50 });
Object.assign(S, { view: 0, dmg: 0, season: 0, revT: -99, nextAcc: 100, nextPol: 140, pol: null, lastFine: 0, lph: false, k0: null });
const trams = [], birds = [], STAT = []; let TP = [];
const BAD = ['Ой, обережніше!', 'Мені страшно...', 'Давай повільніше!', 'Так не можна, ПДД!'], GOOD = ['Ти їдеш дуже акуратно!', 'Мені подобається, як ти водиш 👍', 'Чудово! Так тримати!', 'З тобою їхати приємно.'];
const hs = (a, b, c = 0) => { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
const K = { 1: 130, 2: 75, 3: 52, 4: 39, 5: 31, R: 110 }, AC_ = { 1: 14, 2: 9, 3: 6, 4: 4.5, 5: 3.5, R: 6 };
const angd = (a, b) => ((a - b + PI) % TAU + TAU) % TAU - PI;
/* типи авто: w,l,b(верх кузова),t(верх кабіни),a,c(частка довжини кабіни),v(швидкість м/с) */
const TY = [{ w: 1.8, l: 4.5, b: .95, t: 1.45, a: .2, c: .7, v: 12 }, { w: 1.75, l: 3.9, b: .95, t: 1.5, a: .12, c: .92, v: 12 }, { w: 1.95, l: 4.7, b: 1.15, t: 1.8, a: .1, c: .92, v: 11 }, { w: 2, l: 5.3, b: 2.1, t: 0, v: 10 }, { w: 2.5, l: 11, b: 3.1, t: 0, v: 7 }, { w: 2.4, l: 8, b: 3.2, t: 0, v: 7.5 }, { w: 1.8, l: 4.5, b: .95, t: 1.45, a: .2, c: .7, v: 13, taxi: 1 }, { w: 1.85, l: 4.6, b: .95, t: 1.45, a: .2, c: .7, v: 13, police: 1 }];
const TPICK = [0, 0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7];
TY.push({ w: 2.1, l: 5.6, b: 2.2, t: 0, v: 17, amb: 1 }, { w: 2.5, l: 11, b: 3.1, t: 0, v: 7, sbus: 1 }, { w: .6, l: 1.7, b: 1, t: 0, v: 5, cyc: 1 }, { w: .6, l: 1.2, b: 1, t: 0, v: 5.5, cyc: 1, sco: 1 });
const COLS = [[190, 40, 40], [40, 100, 190], [230, 200, 50], [225, 225, 225], [50, 150, 80], [60, 60, 70], [150, 80, 170], [230, 130, 40]];
const BCOLS = [[200, 185, 150], [190, 130, 110], [160, 175, 195], [215, 215, 205], [150, 150, 160]];

/* ---------- правила міста ---------- */
function rule(i, j, ax) { if (hs(i, j, 10) > .93) return 'reg'; if (hs(i, j, 40) > .82) return 'round'; const k = ((i * 3 + j * 5) % 9 + 9) % 9; if (k < 3) return 'light'; if (k < 5) return ax === 'v' ? 'stop' : 'prio'; if (k === 5) return ax === 'h' ? 'stop' : 'prio'; if (k === 6) return ax === 'h' ? 'yield' : 'prio'; return 'equal'; }
const railB = (i, j) => hs(i, j, 9) > .93 || hs(i + 1, j, 9) > .93;
const tunB = (i, j) => hs(i, j, 22) > .93 || hs(i + 1, j, 22) > .93;
const dist_ = (i, j) => { const k = hs(Math.floor(i / 3), Math.floor(j / 3), 20); return k < .2 ? 'center' : k < .45 ? 'private' : k < .7 ? 'normal' : k < .85 ? 'industry' : 'water'; };
const isWater = (i, j) => dist_(i, j) === 'water' && hs(i, j, 21) > .35;
function segKind(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), ry = y - j * B; if (Math.abs(x - i * B) >= RW || ry <= RW + 2 || ry >= B - RW - 2) return null; if (hs(i, j, 22) > .93) return 'tunnel'; if (isWater(i - 1, j) && isWater(i, j)) return 'bridge'; return null; }
const xoff = (i, j) => (((i * 7 + j * 3) % 50) + 50) % 50;
function xingClosed(i, j) { const u = (S.time + xoff(i, j)) % 50; return u > 4 && u < 24; }
function trainFront(i, j) { const u = (S.time + xoff(i, j)) % 50; return u >= 10 && u <= 23 ? (i - 1) * B + RW + (u - 10) * 22 : null; }
function curLimit() { if (lotAt(S.x, S.y)) return 20; const bi = Math.floor(S.x / B), bj = Math.floor(S.y / B); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const i = bi + a, j = bj + b; if (hs(i, j, 8) > .88 && S.x > i * B - 20 && S.x < (i + 1) * B + 20 && S.y > j * B - 20 && S.y < (j + 1) * B + 20) return 20; } const wi = Math.round(S.x / B), wj = Math.floor(S.y / B), wy = S.y - wj * B; if (hs(wi, wj, 50) > .9 && Math.abs(S.x - wi * B) < RW && wy > 25 && wy < 95) return 30; if (segKind(S.x, S.y)) return 40; return 50; }
function inStn(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), rx = x - i * B, ry = y - j * B; return rx < -RW - .5 && rx > -RW - 8 && ry >= 25 && ry <= 38 && hs(i, j, 7) > .82; }
function lightSt(i, j, ax) { const p = (S.time + (((i * 5 + j * 3) % 24) + 24) % 24) % 24; return ax === 'v' ? (p < 10 ? 'g' : p < 12 ? 'y' : 'r') : (p < 12 ? 'r' : p < 22 ? 'g' : 'y'); }
function laneOf(ax, dir, idx) { return ax === 'v' ? idx * B + (dir > 0 ? LN : -LN) : idx * B + (dir > 0 ? -LN : LN); }
function inBay(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), rx = x - i * B, ry = y - j * B; if (rx > RW + .5 && rx < RW + 6.5 && ry >= 25 && ry <= 38 && hs(i, j, 1) > .6) return i + ',' + j; return null; }
function tunSolid(x, y) { const j = Math.floor(y / B), ry = y - j * B; if (ry <= RW + 2 || ry >= B - RW - 2) return false; const f = Math.floor(x / B); for (const i of [f, f + 1]) if (hs(i, j, 22) > .93) { const d = Math.abs(x - i * B); if (d > RW - .6 && d < B - RW) return true; } return false; }
function onBuilding(x, y) { if (lotAt(x, y)) return mallSolid(x, y); if (tunSolid(x, y)) return true; const mx = ((x % B) + B) % B, my = ((y % B) + B) % B; if (railB(Math.floor(x / B), Math.floor(y / B)) || tunB(Math.floor(x / B), Math.floor(y / B))) return false; return Math.min(mx, B - mx) > RW + 12 && Math.min(my, B - my) > RW + 12; }
const onRoad = (x, y) => { const mx = ((x % B) + B) % B, my = ((y % B) + B) % B; return Math.min(mx, B - mx) < RW || Math.min(my, B - my) < RW; };
const night = () => Math.max(0, Math.min(1, -Math.sin(S.time * TAU / 240) * 2));
const wxp = () => Math.floor(S.time / 80) % 6;
const raining = () => wxp() === 1 || wxp() === 4;
const foggy = () => wxp() === 3;
const slip = () => raining() || S.season === 2;

/* ---------- питання ---------- */
const QZ = {
  light: { q: 'Що означає жовтий сигнал світлофора?', o: ['Можна проїжджати без обмежень', 'Забороняє рух (за винятком випадку, коли зупинка неможлива без екстреного гальмування)', 'Дозволяє рух лише прямо'], a: 1, e: 'Жовтий забороняє рух, але якщо зупинитись можна лише різко — проїжджай.' },
  stop: { q: 'Що вимагає знак «Стоп»?', o: ['Зменшити швидкість і їхати далі', 'Зупинитись перед стоп-лінією та дати дорогу', 'Дати дорогу лише при наявності авто'], a: 1, e: 'Зупинка обов\'язкова перед стоп-лінією, навіть якщо дорога вільна.' },
  yield: { q: 'Що означає знак «Дати дорогу»?', o: ['Обов\'язково зупинитись', 'Поступитись транспорту на головній дорозі', 'Увімкнути аварійку'], a: 1, e: 'Треба дати дорогу транспорту на головній дорозі, зупинка — якщо потрібно.' },
  prio: { q: 'Що означає жовтий ромб з білою рамкою?', o: ['Головна дорога', 'Кінець населеного пункту', 'Небезпечний поворот'], a: 0, e: 'Знак «Головна дорога» дає перевагу на перехрестях.' },
  left: { q: 'Виконуючи лівий поворот на перехресті, водій повинен дати дорогу:', o: ['Лише пішоходам', 'Зустрічним авто, що їдуть прямо або праворуч', 'Нікому'], a: 1, e: 'Лівий поворот: поступись зустрічному транспорту, що їде прямо чи праворуч.' },
  uturn: { q: 'Розворот дозволено:', o: ['Де це не заборонено знаками, і він безпечний', 'Лише на перехрестях зі світлофором', 'Лише вночі'], a: 0, e: 'Розворот можна там, де не заборонено знаком/розміткою, і лише коли він безпечний.' },
  over: { q: 'Перед обгоном водій зобов\'язаний:', o: ['Увімкнути лівий поворотник і переконатися в безпеці', 'Просигналити і прискоритись', 'Увімкнути аварійку'], a: 0, e: 'Обгін починають з лівого поворотника і оцінки безпеки.' },
  park: { q: 'Що означає синій квадрат з літерою P?', o: ['Місце стоянки', 'Паркування заборонено', 'Автостанція'], a: 0, e: 'Знак «Місце стоянки» — тут дозволено паркування.' },
  equal: { q: 'На перехресті рівнозначних доріг ви повинні дати дорогу:', o: ['Транспорту, що наближається зліва', 'Транспорту, що наближається справа', 'Тому, хто їде швидше'], a: 1, e: 'Правило «перешкода справа»: на рівнозначних дорогах поступись тому, хто справа.' },
  reg: { q: 'Що означає сигнал регулювальника «права рука піднята вгору»?', o: ['Рух дозволено всім', 'Рух заборонено всім напрямкам', 'Рух дозволено лише прямо'], a: 1, e: 'Піднята вгору рука — рух заборонено всім; сигнали регулювальника важливіші за світлофор і знаки.' },
  ped: { q: 'Водій повинен зупинитися перед нерегульованим пішохідним переходом, якщо:', o: ['Пішохід вступив на проїзну частину або ось-ось вступить', 'Лише коли пішохід вже на вашій смузі', 'Лише коли немає інших авто'], a: 0, e: 'Треба дати дорогу пішоходам, які переходять або збираються перейти дорогу.' },
  rail: { q: 'Що робити, якщо шлагбаум залізничного переїзду опущено або горить червоний?', o: ['Проїхати швидко, якщо поїзда не видно', 'Зупинитись перед стоп-лінією та чекати', 'Об’їхати шлагбаум по зустрічній'], a: 1, e: 'Проїзд через закритий переїзд заборонений — завжди чекай відкриття.' },
  amb: { q: 'Що робити, почувши сирену спецтранспорту позаду?', o: ['Прискоритись', 'Зменшити швидкість і прийняти праворуч, дати дорогу', 'Нічого — це не мій клопіт'], a: 1, e: 'Водій зобов’язаний дати дорогу транспорту з синім або червоним маячком і сиреною.' },
  round: { q: 'Водій, що в’їжджає на перехрестя з круговим рухом, повинен:', o: ['Дати дорогу тим, хто вже рухається по колу', 'Мати перевагу над тими, хто на колі', 'Увімкнути аварійку'], a: 0, e: 'На колі перевагу мають ті, хто вже в ньому, якщо немає інших знаків.' },
  works: { q: 'Що робити, побачивши знак «Дорожні роботи»?', o: ['Зменшити швидкість і бути готовим об’їхати', 'Їхати як і раніше', 'Зупинитись і чекати'], a: 0, e: 'Зменши швидкість, дотримуйся обмежень і об’їжджай перешкоду з поворотником.' },
  tram: { q: 'Хто має перевагу при однаковому рівні доріг з трамваєм?', o: ['Трамвай', 'Автомобіль', 'Той, хто швидший'], a: 0, e: 'Трамвай має перевагу, а ще не можна перетинати колії перед ним.' },
  bus: { q: 'Що робити, коли автобус з дітьми зупинився з увімкненими аварійними вогнями?', o: ['Об’їхати на швидкості', 'Знизити швидкість, а за потреби зупинитись, щоб не наїхати на дітей', 'Просигналити'], a: 1, e: 'ПДР 18.9: біля транспорту зі знаком «Діти» з увімкненими вогнями знизь швидкість і за потреби зупинись.' },
  pol: { q: 'Інспектор показав жезлом зупинитись. Що робити?', o: ['Зупинитись і показати документи', 'Поїхати далі', 'Сперечатись'], a: 0, e: 'Вимога поліцейського обов’язкова: зупинись і надай документи (посвідчення, техпаспорт, страховку).' },
  tunnel: { q: 'Що обов’язково слід зробити, в’їжджаючи в тунель?', o: ['Увімкнути ближнє світло', 'Вимкнути фари', 'Збільшити швидкість'], a: 0, e: 'У тунелі потрібне ближнє світло, а обгін і зупинки заборонені.' },
  school: { q: 'Яка максимальна швидкість у зоні навчальних закладів (знак «Діти»)?', o: ['20 км/год', '30 км/год', '50 км/год'], a: 0, e: 'У зоні шкіл діє обмеження 20 км/год.' }
};

/* ---------- службові ---------- */
function can(k, t) { if ((cd[k] || 0) > S.time) return false; cd[k] = S.time + t; return true; }
let tt; function toast(m, c) { const T = $('toast'); T.textContent = m; T.className = c || ''; clearTimeout(tt); tt = setTimeout(() => T.textContent = '', 3500); }
function fine(n, msg, key, t) {
  if (key && !can(key, t)) return;
  S.score -= n; toast('−' + n + ' ' + msg, 'bad'); S.lastFine = S.time; sayFor(msg); $('score').textContent = 'Бали: ' + S.score;
  if (S.score <= 0 && S.run) { S.run = false; $('end').hidden = false; }
}
function showQuiz(k, force) {
  const q = QZ[k]; if (!q || EX || !S.run || S.paused || (!force && !can('quiz', 25))) return;
  const at = S.tpN;
  setTimeout(() => {
    if (at !== S.tpN || !S.run || EX || !$('sit').hidden) return; S.paused = true; $('qq').textContent = q.q; $('qe').textContent = ''; $('qc').hidden = true;
    const box = $('qo'); box.innerHTML = '';
    q.o.forEach((t, i) => {
      const b = document.createElement('button'); b.textContent = t;
      b.onclick = () => {
        [...box.children].forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); });
        if (i === q.a) { S.score += 5; $('qe').textContent = '✅ Правильно! +5 балів. ' + q.e; } else { S.score -= 5; b.classList.add('wrong'); $('qe').textContent = '❌ Неправильно, −5 балів. ' + q.e; }
        $('score').textContent = 'Бали: ' + S.score; $('qc').hidden = false;
      };
      box.appendChild(b);
    });
    $('qc').onclick = () => { $('quiz').hidden = true; S.paused = false; if (S.score <= 0) { S.run = false; $('end').hidden = false; } };
    $('quiz').hidden = false;
  }, 600);
}

/* ---------- керування ---------- */
function setGear(v) {
  if (S.mode !== 'manual') return;
  if (v === -1 && Math.abs(S.speed) > 3) { toast('Задню передачу вмикай лише на зупинці', 'bad'); return; }
  if (S.on && S.clutch < .7 && v !== S.gear) { fine(1, 'Скрегіт коробки! Стисни зчеплення (Shift)', 'gr', 2); return; }
  S.gear = v;
}
function engine() {
  if (S.on) { S.on = false; toast('Двигун вимкнено'); return; }
  if (S.mode === 'manual' && S.gear !== 0 && S.clutch < .7) { toast('Вибери N (0) або стисни зчеплення (Shift)', 'bad'); return; }
  if (S.dmg >= 100) { toast('Двигун зламаний: натисни T і виклич евакуатор на СТО', 'bad'); return; }
  if (S.fuel <= 0) { toast('Бензин закінчився! Потрібна заправка', 'bad'); return; }
  S.on = true; S.rpm = 900; toast('Двигун запущено', 'ok');
}
function act(a) {
  if (a === 'engine') engine();
  else if (a === 'sL') { S.sL = !S.sL; if (S.sL) S.sR = false; }
  else if (a === 'sR') { S.sR = !S.sR; if (S.sR) S.sL = false; }
  else if (a === 'belt') { S.belt = !S.belt; toast(S.belt ? 'Ремінь пристебнуто' : 'Ремінь відстебнуто'); }
  else if (a === 'hb') { S.hb = !S.hb; toast(S.hb ? 'Ручник піднято' : 'Ручник опущено'); }
  else S[a] = !S[a];
}
document.querySelectorAll('[data-a]').forEach(b => {
  if (b.dataset.a === 'horn') { b.onpointerdown = () => S.horn = true; b.onpointerup = b.onpointerleave = () => S.horn = false; } else b.onclick = () => act(b.dataset.a);
});
const MAP = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' };
addEventListener('keydown', e => {
  keys.Shift = e.shiftKey; const c = e.code;
  if (c.startsWith('Arrow') || c === 'Space') e.preventDefault();
  if (MAP[c]) keys[MAP[c]] = true; if (c.startsWith('Arrow')) keys[c] = true;
  if (e.repeat) return;
  const man = S.mode === 'manual';
  if (c === 'Space') act('hb'); else if (c === 'KeyI' || c === 'Enter') act('engine');
  else if (c === 'KeyQ') act('sL'); else if (c === 'KeyE') act('sR'); else if (c === 'KeyH') act('haz');
  else if (c === 'KeyL') act('lights'); else if (c === 'KeyV') act('wipers'); else if (c === 'KeyB') act('belt'); else if (c === 'KeyC') S.horn = true; else if (c === 'KeyK') act('high'); else if (c === 'KeyF') { S.view = (S.view + 1) % 3; toast(['Вид із салону', 'Вид з капота', 'Вид ззовні'][S.view]); }
  else if (man && /^Digit[0-5]$/.test(c)) setGear(+c[5]); else if (man && c === 'KeyR') setGear(-1);
});
addEventListener('keyup', e => { keys.Shift = e.shiftKey; if (MAP[e.code]) keys[MAP[e.code]] = false; if (e.code.startsWith('Arrow')) keys[e.code] = false; if (e.code === 'KeyC') S.horn = false; });

/* ---------- звук ---------- */
let AC, osc, gn, hosc, hgn, sosc, sgn, ngn;
function audioInit() {
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    osc = AC.createOscillator(); osc.type = 'sawtooth'; gn = AC.createGain(); gn.gain.value = 0; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; osc.connect(lp); lp.connect(gn); gn.connect(AC.destination); const o2 = AC.createOscillator(); o2.type = 'triangle'; o2.connect(gn); o2.start(); S.o2 = o2; const h2 = AC.createOscillator(); h2.type = 'square'; h2.frequency.value = 525; S.h2 = AC.createGain(); S.h2.gain.value = 0; h2.connect(S.h2); S.h2.connect(AC.destination); h2.start(); osc.start();
    hosc = AC.createOscillator(); hosc.type = 'square'; hosc.frequency.value = 420; hgn = AC.createGain(); hgn.gain.value = 0; hosc.connect(hgn); hgn.connect(AC.destination); hosc.start();
    sosc = AC.createOscillator(); sosc.type = 'sine'; sgn = AC.createGain(); sgn.gain.value = 0; sosc.connect(sgn); sgn.connect(AC.destination); sosc.start();
    const nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), nd = nb.getChannelData(0); for (let q = 0; q < nd.length; q++) nd[q] = Math.random() * 2 - 1;
    const ns = AC.createBufferSource(); ns.buffer = nb; ns.loop = true; const fl = AC.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 3200; fl.Q.value = .4; ngn = AC.createGain(); ngn.gain.value = 0; ns.connect(fl); fl.connect(ngn); ngn.connect(AC.destination); ns.start();
  } catch (e) { }
}
function thud() { if (!AC) return; try { const o = AC.createOscillator(), v = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 70; v.gain.setValueAtTime(.3, AC.currentTime); v.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .5); o.connect(v); v.connect(AC.destination); o.start(); o.stop(AC.currentTime + .5); } catch (e) { } }

/* ---------- ДТП / частинки ---------- */
function burst(x, y, n) { for (let k = 0; k < n; k++) parts.push({ x, y, z: .5 + Math.random() * .6, vx: (Math.random() - .5) * 9, vy: (Math.random() - .5) * 9, vz: Math.random() * 5, l: 1 + Math.random() * 1.5, m: 2.5, s: Math.random() < .45 }); }
function circles(a) { const s = Math.sin(a.h), c = Math.cos(a.h), r = a.w * .6; return [-.33, 0, .33].map(k => [a.x + s * a.l * k, a.y + c * a.l * k, r]); }
function hit(a, b) { if (Math.hypot(a.x - b.x, a.y - b.y) > (a.l + b.l) / 2 + 1) return false; for (const p of circles(a)) for (const q of circles(b)) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2] + q[2]) return true; return false; }
function crashCar(c) { if (c.cr) return; c.cr = true; c.crt = 9; c.v = 0; c.brake = false; }

/* ---------- ШІ транспорт ---------- */
function newCar(first) {
  for (let t = 0; t < 14; t++) {
    const ax = Math.random() < .5 ? 'v' : 'h', dir = Math.random() < .5 ? 1 : -1;
    const p = (ax === 'v' ? S.y : S.x) + (Math.random() < .5 ? -1 : 1) * ((first ? 40 : 140) + Math.random() * 120);
    const idx = Math.round((ax === 'v' ? S.x : S.y) / B) + ((Math.random() * 5 | 0) - 2), m = ((p % B) + B) % B;
    if (Math.min(m, B - m) < 30) continue;
    const cyc = Math.random() < .07, L = laneOf(ax, dir, idx) + (cyc ? (ax === 'v' ? (dir > 0 ? 2.2 : -2.2) : (dir > 0 ? -2.2 : 2.2)) : 0), x = ax === 'v' ? L : p, y = ax === 'v' ? p : L;
    if (Math.hypot(x - S.x, y - S.y) < 40) continue;
    if (cars.some(o => Math.hypot(o.x - x, o.y - y) < 16)) continue;
    const ty = cyc ? (Math.random() < .4 ? 11 : 10) : Math.random() < .06 ? 9 : TPICK[Math.random() * TPICK.length | 0], T = TY[ty];
    const nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
    cars.push({ ty, cyc: !!T.cyc, sbus: !!T.sbus, w: T.w, l: T.l, col: COLS[Math.random() * COLS.length | 0], cv: T.v + Math.random() * 2, x, y, h: ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), v: 0, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: pick(), go: false, wt: 0 });
    return;
  }
}
const pick = () => { const r = Math.random(); return r < .6 ? 's' : r < .85 ? 'r' : 'l'; };
function busy(i, j, me, left) {
  const cx = i * B, cy = j * B;
  for (const o of cars.concat([PL()])) {
    if (o === me) continue; const dx = o.x - cx, dy = o.y - cy, dc = Math.hypot(dx, dy);
    if (dc < RW + 4 && (o.cr || o.v > .3 || o.mode === 'turn')) return true;
    if (dc < 35 && o.v > 3 && (cx - o.x) * Math.sin(o.h) + (cy - o.y) * Math.cos(o.h) > 0) { const dh = Math.abs(angd(o.h, me.h)); if (dh > .8 && dh < 2.4) return true; if (left && dh >= 2.4) return true; }
  }
  return false;
}
const PL = () => ({ x: S.x, y: S.y, h: S.h, v: Math.abs(S.speed) / 3.6, l: S.car.l, w: S.car.w, player: true });
function blip(f, d, ty, v) { if (!AC) return; try { const o = AC.createOscillator(), g2 = AC.createGain(); o.type = ty || 'square'; o.frequency.value = f; g2.gain.setValueAtTime(v || .06, AC.currentTime); g2.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(g2); g2.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { } }
function say(t) { /* пасажира вимкнено */ }
function sayFor(m) { if (!can('say', 7)) return; say(/ДТП|Зіткн|Збито|Наїзд/.test(m) ? 'Ааа! Ти ціла? Давай обережніше!' : /швидкості/.test(m) ? 'Ми кудись поспішаємо? Повільніше!' : /пішохо/.test(m) ? 'Там були люди! Дивись уважніше!' : /ремінь/.test(m) ? 'Пристебни ремінь, будь ласка!' : BAD[Math.random() * BAD.length | 0]); }
function hurt(n) { breakPart(n); S.dmg = Math.min(100, S.dmg + n); if (S.dmg >= 50 && can('dm', 20)) toast('Авто сильно пошкоджене! Їдь на СТО', 'bad'); }
function buildStatics() {
  STAT.length = 0; lotStat(); const ci = Math.round(S.x / B), cj = Math.round(S.y / B);
  for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
    const cx = i * B, cy = j * B;
    if (hs(i, j, 50) > .9) for (let k = 0; k < 6; k++) STAT.push({ x: cx + 3.5, y: cy + 47.5 + 5 * k, h: 0, l: 5, w: 3.2, ob: 1, v: 0 });
    if (hs(i, j, 1) > .6) for (const k of [0, 2]) STAT.push({ x: cx + RW + 3.5, y: cy + 25 + 3.25 * k + 1.625, h: PI / 2, l: 4.4, w: 1.8, v: 0, ty: (i + j + k) % 4 ? 0 : 1, col: COLS[((i * 3 + j + k) % 8 + 8) % 8], brake: false, dmg: 0 });
    if (hs(i, j, 60) > .8) for (const y of [71.5, 83.8]) STAT.push({ x: cx + RW + 2.2, y: cy + y, h: 0, l: 4.5, w: 1.8, v: 0, ty: 0, col: COLS[((i + j + (y | 0)) % 8 + 8) % 8], brake: false, dmg: 0 });
  }
}
function roadAhead(d) {
  const ax = Math.abs(Math.cos(S.h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(S.h)) : Math.sign(Math.sin(S.h));
  const p = (ax === 'v' ? S.y : S.x) + dir * d, idx = Math.round((ax === 'v' ? S.x : S.y) / B), m = ((p % B) + B) % B;
  return Math.min(m, B - m) < 30 ? null : { ax, dir, idx, p };
}
function spawnAccident() {
  const r = roadAhead(170); if (!r) return false; const { ax, dir, idx, p } = r, L = laneOf(ax, dir, idx), nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  const mk = (q, ty) => { const pp = p + dir * q, x = ax === 'v' ? L : pp, y = ax === 'v' ? pp : L; return { ty, w: TY[ty].w, l: TY[ty].l, col: COLS[Math.random() * 8 | 0], cv: 0, x, y, h: (ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2)) + (Math.random() - .5) * .7, v: 0, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0, cr: true, crt: 60 }; };
  cars.push(mk(0, 0), mk(6, 2)); toast('🚧 ДТП попереду! Об’їдь із лівим поворотником (Q)', 'bad'); return true;
}
function spawnPol() {
  const r = roadAhead(95); if (!r) return false; const { ax, dir, idx, p } = r, off = RW + .8;
  const x = ax === 'v' ? idx * B + dir * off : p, y = ax === 'v' ? p : idx * B - dir * off, h = ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2);
  S.pol = { x, y, done: false, car: { ty: 7, w: 1.85, l: 4.6, col: [235, 235, 240], x: ax === 'v' ? x - dir * 1.8 : x - dir * 6, y: ax === 'v' ? y - dir * 6 : y + dir * 1.8, h, brake: false, dmg: 0 } };
  toast('👮 Поліцейський вимагає зупинитись жезлом!', 'bad'); return true;
}
function extra2(dt, sp) {
  const fx = Math.sin(S.h), fy = Math.cos(S.h), me = PL();
  const ph = S.blink < .45; if ((S.sL || S.sR || S.haz) && ph !== S.lph) blip(ph ? 1200 : 900, .04, 'square', .03); S.lph = ph;
  if (S.speed < -.3 && S.blink < dt) blip(1000, .3, 'sine', .05); if (S.speed < -.5) S.revT = S.time;
  if (S.dmg > 30 && Math.random() < dt * 10) parts.push({ x: S.x + fx * 2, y: S.y + fy * 2, z: 1, vx: 0, vy: 0, vz: 1.2, l: 1.5, m: 2.5, s: false });
  if (S.dmg > 50 && sp > 5) S.h += .03 * dt * sp / 30;
  if (S.dmg >= 100 && S.on) { S.on = false; toast('Двигун зламався! Натисни T і виклич евакуатор на СТО', 'bad'); }
  for (const o of STAT) if (obb(PL(), o)) {
    const hard = Math.abs(S.speed); S.x = S.px; S.y = S.py; S.h = S.ph0; S.speed *= -.2;
    if (can('st', 1.2)) { S.shake = Math.min(1, .25 + hard / 20); S.flash = S.shake * .8; burst((o.x + S.x) / 2, (o.y + S.y) / 2, 8); thud(); if (hard > 4 && !EX) hurt(Math.min(20, 3 + hard * .6)); if (EX && !EX.res) examEnd(false, o.ob ? 'Ти зачепив огородження.' : 'Ти зачепив сусіднє авто.'); else fine(hard > 4 ? 10 : 3, o.ob ? 'Наїзд на огородження робіт!' : 'Зачепив припарковане авто!'); }
    break;
  }
  const cj = Math.round(S.y / B);
  if (trams.length < 2 && can('tsp', 6)) for (let j = cj - 2; j <= cj + 2; j++) if (hs(j, 0, 30) > .72) { const dir = Math.random() < .5 ? 1 : -1; trams.push({ x: S.x - dir * 220, y: j * B, dir, v: 0, st: 0 }); break; }
  TP = [];
  for (let n = trams.length - 1; n >= 0; n--) {
    const t = trams[n]; let tv = 8;
    if (t.st > 0) { t.st -= dt; tv = 0; } else { const ax_ = t.x + t.dir * 1.5, sx = (t.dir > 0 ? Math.ceil((ax_ - B / 2) / B) : Math.floor((ax_ - B / 2) / B)) * B + B / 2, dd = (sx - t.x) * t.dir; if (dd < 18) tv = Math.max(1.5, dd * .5); if (dd < .4) { t.st = 7; t.v = 0; } }
    for (const o of cars.concat([me])) { const f = (o.x - t.x) * t.dir; if (f > 0 && f < 25 && Math.abs(o.y - t.y) < 2.4) tv = 0; }
    t.v += Math.max(-8 * dt, Math.min(2 * dt, tv - t.v)); t.x += t.dir * t.v * dt;
    if (Math.abs(t.x - S.x) > 330) { trams.splice(n, 1); continue; }
    for (let k = 0; k < 5; k++) TP.push({ x: t.x - t.dir * k * 4.2, y: t.y, h: t.dir > 0 ? PI / 2 : -PI / 2, l: 4.4, w: 2.4, v: t.v });
  }
  for (const p of TP) if (hit(me, p) && can('tr2', 2)) { S.speed = 0; S.shake = 1; S.flash = 1; burst(S.x, S.y, 30); thud(); hurt(35); fine(40, 'Зіткнення з трамваєм!'); showQuiz('tram', true); break; }
  if (S.time > S.nextAcc && sp > 5 && onRoad(S.x, S.y)) S.nextAcc = spawnAccident() ? S.time + 110 + Math.random() * 60 : S.time + 4;
  if (S.time > S.nextPol && sp > 5 && onRoad(S.x, S.y) && !S.pol) S.nextPol = spawnPol() ? S.time + 150 + Math.random() * 60 : S.time + 4;
  if (S.pol) {
    const p = S.pol, dx = p.x - S.x, dy = p.y - S.y, f = dx * fx + dy * fy, d = Math.hypot(dx, dy);
    if (!p.done && d < 16 && sp < 1.5) { p.done = true; setTimeout(polCheck, 500); }
    else if (!p.done && f < -6 && sp > 3) { fine(30, 'Не виконав вимогу поліцейського!'); S.pol = null; }
    else if ((p.done && d > 40) || d > 300) S.pol = null;
  }
  for (const c of cars) if (c.cyc) { const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * Math.cos(S.h) - dy * Math.sin(S.h); if (Math.abs(f) < 3 && Math.abs(r) < 1.6 && sp > 10 && can('cy', 3)) fine(10, 'Надто близько до велосипедиста чи самоката!'); }
  while (birds.length < 12) { const i = Math.round(S.x / B) + (Math.random() * 3 | 0) - 1, sd = Math.random() < .5 ? 1 : -1; birds.push({ x: i * B + sd * (RW + 3 + Math.random() * 4), y: S.y + (Math.random() - .5) * 120, z: .1, fl: false, vx: 0, vy: 0, vz: 0 }); }
  for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; if (!b.fl && Math.hypot(b.x - S.x, b.y - S.y) < 11) { b.fl = true; b.vx = (Math.random() - .5) * 6; b.vy = (Math.random() - .5) * 6; b.vz = 3 + Math.random() * 3; } if (b.fl) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } if (b.z > 14 || Math.hypot(b.x - S.x, b.y - S.y) > 150) birds.splice(i, 1); }
  const sk = segKind(S.x, S.y); S.inTun = sk === 'tunnel';
  if (sk === 'tunnel' && !S.lights && sp > 5) fine(5, 'У тунелі вмикай ближнє світло!', 'tl', 8);
  if (sk && sp < 1 && S.on && can('stp', 8)) fine(5, 'Зупинка на мосту/в тунелі заборонена!');
  if (sk !== S.k0 && sk) { toast(sk === 'tunnel' ? 'Тунель: фари, 40 км/год, без обгону й зупинок' : 'Міст: 40 км/год, без обгону й зупинок'); if (sk === 'tunnel') showQuiz('tunnel'); } S.k0 = sk;
  if (S.time - S.lastFine > 50 && can('pr', 70)) say(GOOD[Math.random() * GOOD.length | 0]);
}
function approachers(i, j, me, fromRight) {
  const cx = i * B, cy = j * B;
  for (const o of cars.concat([PL()])) {
    if (o === me || o.amb || (o.player && me.player)) continue;
    const dc = Math.hypot(o.x - cx, o.y - cy); if (dc > 32 || dc < 3) continue;
    if ((cx - o.x) * Math.sin(o.h) + (cy - o.y) * Math.cos(o.h) <= 0) continue;
    if (!(o.v > .3 || o.wt > 0)) continue;
    const dh = Math.abs(angd(o.h, me.h)); if (dh < .8 || dh > 2.4) continue;
    if (fromRight && (o.x - me.x) * Math.cos(me.h) - (o.y - me.y) * Math.sin(me.h) <= 0) continue;
    return true;
  }
  return false;
}
function spawnPed() {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B), i = ci + ((Math.random() * 5 | 0) - 2), j = cj + ((Math.random() * 5 | 0) - 2), q = Math.random() * 4 | 0;
  const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), rx = Math.cos(hd), ry = -Math.sin(hd), ax = Math.abs(dx) > .5 ? 'h' : 'v', rl = rule(i, j, ax);
  if ((rl === 'light' || rl === 'reg') && lightSt(i, j, ax) !== 'r') return;
  const a = RW + 3.75, px = i * B - dx * a, py = j * B - dy * a, sd = Math.random() < .5 ? 1 : -1, r = Math.random(), kind = r < .2 ? 1 : r < .3 ? 2 : r < .4 ? 4 : 0;
  if (Math.hypot(px - S.x, py - S.y) > 130) return;
  peds.push({ x: px + rx * 8.3 * sd, y: py + ry * 8.3 * sd, tx: px - rx * 8.3 * sd, ty: py - ry * 8.3 * sd, k: kind, sp: [1.3, 1.9, .9, 3.5, 1][kind], col: ['#c0392b', '#2980b9', '#27ae60', '#f1c40f', '#8e44ad', '#ecf0f1'][Math.random() * 6 | 0], ph: Math.random() * 6, cw: true });
}
function jay(dog) {
  const i = Math.round(S.x / B), j = Math.round(S.y / B), dxz = Math.abs(S.x - i * B), dyz = Math.abs(S.y - j * B);
  if (dxz < RW === dyz < RW) return;
  const f = 30 + Math.random() * 30, px = S.x + Math.sin(S.h) * f, py = S.y + Math.cos(S.h) * f, sd = Math.random() < .5 ? 1 : -1, kid = Math.random() < .5;
  let p;
  if (dxz < RW) { const m = ((py % B) + B) % B; if (Math.min(m, B - m) < RW + 6) return; p = { x: i * B + sd * (RW + 1), y: py, tx: i * B - sd * (RW + 1), ty: py }; }
  else { const m = ((px % B) + B) % B; if (Math.min(m, B - m) < RW + 6) return; p = { x: px, y: j * B + sd * (RW + 1), tx: px, ty: j * B - sd * (RW + 1) }; }
  Object.assign(p, dog ? { k: 3, sp: 3.5, col: '#8a5a2b', ph: 0, cw: false } : { k: kid ? 1 : 0, sp: kid ? 3.2 : 1.9, col: kid ? '#ff5fa0' : '#2c3e50', ph: 0, cw: false }); peds.push(p); toast(dog ? '🐕 Собака вибігла на дорогу!' : '⚠ Пішохід вибіг на дорогу!', 'bad');
}
function spawnAmb() {
  const ax = Math.abs(Math.cos(S.h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(S.h)) : Math.sign(Math.sin(S.h));
  const p = (ax === 'v' ? S.y : S.x) - dir * 140, idx = Math.round((ax === 'v' ? S.x : S.y) / B), m = ((p % B) + B) % B;
  if (Math.min(m, B - m) < 30 || cars.some(c => c.amb)) return false;
  const L = idx * B, x = ax === 'v' ? L : p, y = ax === 'v' ? p : L, nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  cars.push({ ty: 8, w: 2.1, l: 5.6, col: [255, 255, 255], cv: 17, x, y, h: ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), v: 12, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0, amb: true });
  toast('🚑 Швидка позаду! Прийми праворуч і зменш швидкість', 'bad'); return true;
}
function extra(dt, sp) {
  S.dazzle = Math.max(0, S.dazzle - dt * .8); const cr = S.car, fx = Math.sin(S.h), fy = Math.cos(S.h);
  if (S.on) { S.fuel -= (.01 + (keys.ArrowUp ? .05 : 0) + S.rpm / 8000 * .02) * cr.cons * dt; if (S.fuel < 8 && S.fuel > 0 && can('lf', 40)) toast('Мало бензину! Шукай АЗС ⛽', 'bad'); if (S.fuel <= 0) { S.fuel = 0; S.on = false; toast('Бензин закінчився!', 'bad'); } }
  if (inStn(S.x, S.y) && sp < 1 && !S.on && S.fuel < cr.fuel) { S.fuel = Math.min(cr.fuel, S.fuel + 18 * dt); if (can('rf', 3)) toast('Заправляю авто...', 'ok'); }
  if (!EX && S.time > S.nextP) { S.nextP = S.time + 1.5; if (peds.length < 12) spawnPed(); }
  if (!EX && S.time > S.nextJ) { S.nextJ = S.time + 18 + Math.random() * 15; jay(Math.random() < .35 ? 3 : 0); }
  const me = PL();
  for (let i = peds.length - 1; i >= 0; i--) {
    const p = peds[i];
    if (p.hit) { p.ht -= dt; if (p.ht < 0) peds.splice(i, 1); continue; }
    const dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy);
    if (dd < .3 || Math.hypot(p.x - S.x, p.y - S.y) > 260) { peds.splice(i, 1); continue; }
    p.x += dx / dd * p.sp * dt; p.y += dy / dd * p.sp * dt; p.ph += dt * p.sp * 4;
    const rx = p.x - S.x, ry = p.y - S.y, f = rx * fx + ry * fy, r = rx * Math.cos(S.h) - ry * Math.sin(S.h);
    if (sp > 2 && circles(me).some(c => Math.hypot(c[0] - p.x, c[1] - p.y) < c[2] + .35)) { p.hit = true; p.ht = 3; burst(p.x, p.y, 20); S.shake = 1; S.flash = 1; thud(); S.speed *= .2; fine(p.k === 3 ? 15 : 40, p.k === 3 ? 'Збито собаку!' : 'Збито пішохода!'); hurt(8); continue; }
    if (p.cw && onRoad(p.x, p.y) && sp > 8 && f > 0 && f < 10 && Math.abs(r) < 6 && can('ped', 4)) { fine(20, 'Не пропустив пішохода на переході!'); showQuiz('ped'); }
  }
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B);
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (let q = 0; q < 4; q++) if (hs(i, j, 11 + q) > .85) {
    const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), px = i * B - dx * (SL + 55) + Math.cos(hd) * (RW + 1.5), py = j * B - dy * (SL + 55) - Math.sin(hd) * (RW + 1.5);
    if (Math.hypot(px - S.x, py - S.y) < 8 && fx * dx + fy * dy > .7 && sp > curLimit() + 8 && can('cam', 8)) { S.dazzle = .8; fine(15, 'Камера зафіксувала перевищення швидкості!'); }
  }
  if (S.time > S.nextAmb && sp > 5 && onRoad(S.x, S.y)) S.nextAmb = spawnAmb() ? S.time + 80 + Math.random() * 40 : S.time + 3;
  const ri = Math.round(S.x / B), rj = Math.round((S.y - 60) / B), y0 = rj * B + 60;
  if (hs(ri, rj, 9) > .93 && Math.abs(S.x - ri * B) < RW && Math.abs(S.y - y0) < 4) {
    const tf = trainFront(ri, rj);
    if (tf !== null && S.x > tf - 40 && S.x < tf + 4) { S.speed = 0; burst(S.x, S.y, 40); S.shake = 1; S.flash = 1; thud(); fine(50, 'Зіткнення з поїздом!', 'tr', 6); }
    else if (xingClosed(ri, rj) && sp > 3 && can('rl', 6)) { fine(25, 'Проїзд на закритий переїзд!'); showQuiz('rail'); }
  }
  if (S.high && night() > .4) for (const c of cars) { if (c.amb) continue; const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * Math.cos(S.h) - dy * Math.sin(S.h); if (f > 5 && f < 80 && Math.abs(r) < 10 && Math.abs(angd(c.h, S.h)) > 2.5 && can('dz', 8)) { S.dazzle = .7; fine(3, 'Дальнє світло засліплює зустрічних! Перемкни на ближнє (K)'); } }
}
function startTurn(c) {
  const cx = c.ni * B, cy = c.nj * B, nh = c.plan === 's' ? c.h : c.h + (c.plan === 'r' ? PI / 2 : -PI / 2);
  const ax = Math.abs(Math.sin(nh)) > .5 ? 'h' : 'v', dir = ax === 'h' ? Math.sign(Math.sin(nh)) : Math.sign(Math.cos(nh));
  const off = c.cyc ? (ax === 'v' ? (dir > 0 ? 2.2 : -2.2) : (dir > 0 ? -2.2 : 2.2)) : 0;
  const L2 = (c.amb ? (ax === 'v' ? c.ni : c.nj) * B : laneOf(ax, dir, ax === 'v' ? c.ni : c.nj)) + off;
  const P0 = [c.x, c.y], P2 = ax === 'v' ? [L2, cy + dir * RW] : [cx + dir * RW, L2];
  let P1 = [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2]; if (c.plan !== 's') P1 = c.axis === 'v' ? [c.L, L2] : [L2, c.L];
  const pts = [];
  if (rule(c.ni, c.nj, c.axis) === 'round' && !c.amb) {
    const an = p => Math.atan2(p[0] - cx, p[1] - cy), a0 = an(P0), a1 = an(P2), da = ((a0 - a1) % TAU + TAU) % TAU, n = Math.max(1, Math.ceil(da / .3));
    pts.push(P0); for (let k = 0; k <= n; k++) { const a = a0 - da * k / n; pts.push([cx + Math.sin(a) * 5.25, cy + Math.cos(a) * 5.25]); } pts.push(P2); c.rb = true;
  } else { for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]); } c.rb = false; }
  c.poly = pts; c.cum = [0]; for (let k = 1; k < pts.length; k++) c.cum.push(c.cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) + .001);
  c.s = 0; c.len = c.cum[c.cum.length - 1]; c.nax = ax; c.ndir = dir; c.nL = L2; c.nh = nh; c.mode = 'turn';
}
function aiStep(c, dt, veh) {
  if (c.cr) { c.crt -= dt; if (Math.random() < dt * 8) parts.push({ x: c.x, y: c.y, z: 1, vx: 0, vy: 0, vz: 1.3, l: 2, m: 2.5, s: false }); return; }
  let vt = c.cv, stop = false, blockP = false; c.stk = c.v < .3 ? (c.stk || 0) + dt : 0;
  const fx = Math.sin(c.h), fy = Math.cos(c.h), rx = Math.cos(c.h), ry = -Math.sin(c.h);
  for (const o of veh) { if (o === c) continue; const dx = o.x - c.x, dy = o.y - c.y, f = dx * fx + dy * fy, r = dx * rx + dy * ry; if (o.player && f > 0 && f < 12 && Math.abs(r) < 2.4) blockP = true; if (f > 0 && f < 35 && Math.abs(r) < 2.4) vt = Math.min(vt, Math.max(0, f - (c.l + o.l) / 2 - 3) * .9); }
  if (blockP && c.v < .3) { c.hk = (c.hk || 0) + dt; if (c.hk > 3) { c.hk = -4; honk(c.x, c.y); } } else c.hk = 0;
  if (c.mode === 'lane') {
    const dist = c.axis === 'v' ? (c.nj * B - c.y) * c.dir : (c.ni * B - c.x) * c.dir, ds = dist - (SL + c.l / 2 + .5), r = rule(c.ni, c.nj, c.axis);
    if (c.plan !== 's') vt = Math.min(vt, 8);
    if (c.sbus && dist > 45) { if (c.bt === undefined) c.bt = 12 + Math.random() * 20; c.bt -= dt; if (c.bt < 0 && !(c.stp > 0)) c.stp = 10; if (c.stp > 0) { vt = 0; if (c.v < .3) { c.stp -= dt; if (!c.kids) { c.kids = 1; for (let q = 0; q < 3; q++) { const sx = c.x + rx * 2.2 + (Math.random() - .5) * 3 * fx, sy = c.y + ry * 2.2 + (Math.random() - .5) * 3 * fy; peds.push({ x: sx, y: sy, tx: sx + rx * 9, ty: sy + ry * 9, k: 1, sp: 1.8, col: ['#ff5fa0', '#3fd0ff', '#ffd83f'][q], ph: q, cw: false }); } } } if (c.stp <= 0) { c.bt = 30 + Math.random() * 30; c.kids = 0; c.stp = 0; } } }
    if (c.axis === 'v' && !c.amb) { const sg = c.dir > 0 ? c.nj - 1 : c.nj; if (hs(c.ni, sg, 9) > .93) { const dd = (sg * B + 60 - c.y) * c.dir; if (dd > 0 && dd < 70 && xingClosed(c.ni, sg)) vt = Math.min(vt, Math.sqrt(2 * 3.5 * Math.max(0, dd - 9))); } }
    if (ds > -3 && !c.amb) {
      if (r === 'round' && ds < 30) { vt = Math.min(vt, 8); if (busy(c.ni, c.nj, c, false) && c.wt < 8) { stop = true; if (c.v < .5) c.wt += dt; } }
      if (r === 'equal' && ds < 25) { vt = Math.min(vt, 7); if (approachers(c.ni, c.nj, c, true) && c.wt < 5) { stop = true; if (c.v < .5) c.wt += dt; } }
      if (r === 'light' || r === 'reg') { const st = lightSt(c.ni, c.nj, c.axis); if (st === 'r' || (st === 'y' && ds > c.v * c.v / 8 + 2)) stop = true; }
      if ((r === 'stop' || r === 'yield') && !c.go) { stop = true; if (ds < 1 && c.v < .4) { c.wt += dt; if (c.wt > (r === 'stop' ? 1 : .2) && !busy(c.ni, c.nj, c, c.plan === 'l')) { c.go = true; c.wt = 0; } } }
      if (c.plan === 'l' && ds < 3 && !c.go && r !== 'stop' && r !== 'yield' && busy(c.ni, c.nj, c, true)) stop = true;
      if (stop) vt = Math.min(vt, ds <= .3 ? 0 : Math.sqrt(2 * 3.5 * ds));
    }
    c.v += Math.max(-6 * dt, Math.min(2.2 * dt, vt - c.v)); c.brake = vt < c.v - .3 || stop && c.v < 2;
    if (c.axis === 'v') c.y += c.dir * c.v * dt; else c.x += c.dir * c.v * dt;
    if (dist <= RW) startTurn(c);
  } else {
    vt = Math.min(vt, c.rb ? 6 : c.plan === 's' ? c.cv : 6.5); c.v += Math.max(-6 * dt, Math.min(2.2 * dt, vt - c.v)); c.brake = false;
    c.s = Math.min(c.len, c.s + c.v * dt); let k = 1; while (k < c.cum.length - 1 && c.cum[k] < c.s) k++;
    const A = c.poly[k - 1], Bp = c.poly[k], f = (c.s - c.cum[k - 1]) / (c.cum[k] - c.cum[k - 1]);
    c.x = A[0] + (Bp[0] - A[0]) * f; c.y = A[1] + (Bp[1] - A[1]) * f; c.h = Math.atan2(Bp[0] - A[0], Bp[1] - A[1]);
    if (c.s >= c.len) { const ci = c.ni, cj = c.nj; c.mode = 'lane'; c.axis = c.nax; c.dir = c.ndir; c.L = c.nL; c.h = c.nh; c.ni = c.axis === 'v' ? ci : ci + c.dir; c.nj = c.axis === 'v' ? cj + c.dir : cj; c.plan = c.amb ? 's' : pick(); c.go = false; c.wt = 0; }
  }
}

/* ---------- фізика гравця ---------- */
function update(dt) {
  S.time += dt; S.blink = (S.blink + dt) % .9; S.shake = Math.max(0, S.shake - dt * 1.5); S.flash = Math.max(0, S.flash - dt * 2.5);
  const man = S.mode === 'manual', up = keys.ArrowUp ? 1 : 0, dn = keys.ArrowDown ? 1 : 0;
  let thr, br, d;
  if (man) { thr = up; br = dn; d = S.gear === -1 ? -1 : S.gear > 0 ? 1 : 0; const t = keys.Shift ? 1 : 0; S.clutch += (t - S.clutch) * Math.min(1, dt * (t > S.clutch ? 12 : 2.5)); }
  else { if (dn && S.speed < .5 && !up) S.ag = 'R'; if (up && S.speed > -.5) S.ag = 'D'; thr = S.ag === 'D' ? up : dn; br = S.ag === 'D' ? dn : up; d = S.ag === 'R' ? -1 : 1; S.clutch = 0; S.gear = S.ag; }
  const sp = Math.abs(S.speed), eng = 1 - S.clutch;
  const gn_ = man ? (S.gear === -1 ? 'R' : S.gear) : S.ag === 'R' ? 'R' : sp < 22 ? 1 : sp < 42 ? 2 : sp < 65 ? 3 : sp < 95 ? 4 : 5, wr = d ? sp * K[gn_] : 0;
  let drive = 0;
  if (S.on) {
    const free = 900 + thr * 5600;
    const tg = d ? (man ? free + (wr - free) * Math.max(0, (eng - .3) / .7) : Math.max(900 + thr * 900, wr)) : free;
    S.rpm += (tg - S.rpm) * Math.min(1, dt * 7);
    if (man && d && eng > .92 && wr < 550) { S.on = false; toast('Двигун заглох! Стисни зчеплення й запусти (I)', 'bad'); }
    const f = man ? Math.min(1, Math.max(0, (eng - .25) / .35)) : 1;
    if (d && S.rpm < 6600 && !S.hb) drive = thr * AC_[gn_] * S.car.acc * (S.dmg > 70 ? .5 : 1) * f * (.55 + .45 * Math.min(1, S.rpm / 2500));
    if (S.hb && thr && d && eng > .5 && can('hbw', 4)) toast('Ручник піднято! Опусти його (Пробіл)', 'bad');
  } else S.rpm += (0 - S.rpm) * Math.min(1, dt * 4);
  let a = d * drive;
  if (!man && S.on && !thr && !br && !S.hb && sp < 6 && S.ag === 'D') a += 3.5;
  let dec = 1.5 + sp * .03 + br * 38 * (onIce(S.x, S.y) ? .2 : slip() ? (S.season === 2 ? .55 : .6) : 1) + (S.hb ? 30 : 0);
  if (d && eng > .5 && !thr) dec += S.on ? (man ? 3 : 1) : 20;
  if (!onRoad(S.x, S.y) && !offOk(S.x, S.y)) dec += Math.min(12, 1 + sp * .6);
  S.speed += a * dt; S.speed -= Math.sign(S.speed) * Math.min(dec * dt, Math.abs(S.speed));
  if (S.speed < -15) S.speed = -15; if (d >= 0 && S.speed < 0 && man) S.speed = 0;
  const v = S.speed / 3.6, ts = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
  S.steer += (ts - S.steer) * Math.min(1, dt * (ts ? 3 : 5));
  S.ph0 = S.h; S.h += v / S.car.wb * Math.tan(S.steer * S.car.st * (1 - Math.min(.65, Math.abs(v) / 30)) * (slip() && sp > 35 ? .7 : 1)) * dt;
  S.px = S.x; S.py = S.y; S.x += Math.sin(S.h) * v * dt; S.y += Math.cos(S.h) * v * dt;
  if (S.sL) S.lastL = S.time;
  if (onBuilding(S.x, S.y)) { S.x = S.px; S.y = S.py; burst(S.x + Math.sin(S.h) * 2, S.y + Math.cos(S.h) * 2, 25); S.speed = -S.speed * .3; S.shake = 1; S.flash = 1; thud(); fine(10, 'Зіткнення з перешкодою!', 'bld', 2); hurt(15); }
  // ШІ
  while (!EX && cars.length < 15) newCar(cars.length < 12 && !S.started);
  S.started = true;
  buildStatics();
  const veh = cars.concat([PL()], peds.filter(p => !p.hit).map(p => ({ x: p.x, y: p.y, l: .8, w: .6, ped: 1 })), STAT.filter(o => o.ob), TP);
  for (let i = cars.length - 1; i >= 0; i--) { const c = cars[i]; aiStep(c, dt, veh); if (c.crt < 0 || Math.hypot(c.x - S.x, c.y - S.y) > 340 || (c.stk > 25 && Math.hypot(c.x - S.x, c.y - S.y) > 60)) cars.splice(i, 1); }
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) { const a2 = cars[i], b2 = cars[j]; if (!a2.amb && !b2.amb && (!a2.cr || !b2.cr) && hit(a2, b2)) { crashCar(a2); crashCar(b2); burst((a2.x + b2.x) / 2, (a2.y + b2.y) / 2, 22); thud(); } }
  const me = PL(), fx = Math.sin(S.h), fy = Math.cos(S.h), rx = Math.cos(S.h), ry = -Math.sin(S.h);
  for (const c of cars) {
    if (hit(me, c) && can('crash', 1.2)) {
      const ex = c.x - S.x, ey = c.y - S.y; crashCar(c); burst((c.x + S.x) / 2, (c.y + S.y) / 2, 30); S.shake = 1; S.flash = 1; thud();
      S.speed = -S.speed * .3; S.x -= Math.sign(ex) * .8; S.y -= Math.sign(ey) * .8; fine(15, 'ДТП! Зіткнення з авто!'); hurt(12 + sp * .3); if (c.cyc) fine(30, TY[c.ty].sco ? 'Збито самокатника!' : 'Збито велосипедиста!');
    }
    const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * rx + dy * ry;
    if (!c.amb && c.pf > 0 && f <= 0 && Math.abs(angd(c.h, S.h)) < .6 && r > 2.5 && r < 7 && S.time - S.lastL < 9 && sp > 5 && can('ovt', 10)) { S.score += 5; $('score').textContent = 'Бали: ' + S.score; toast('Обгін виконано правильно! +5', 'ok'); showQuiz('over'); }
    if (c.amb) {
      if (f < 0 && f > -30) S.ambSp = Math.max(S.ambSp, sp);
      if (c.pf < 0 && f >= 0 && Math.abs(angd(c.h, S.h)) < .6) { if (S.ambSp > 30) fine(15, 'Не поступився швидкій допомозі!'); else { S.score += 10; $('score').textContent = 'Бали: ' + S.score; toast('Дякуємо, що дали дорогу! +10', 'ok'); showQuiz('amb'); } S.ambSp = 0; }
    }
    c.pf = f;
  }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.s) p.vz -= 9 * dt; else { p.vx *= .98; p.vy *= .98; } p.l -= dt; if (p.l <= 0 || p.z < 0) parts.splice(i, 1); }
  rules(dt, sp); extra(dt, sp); extra2(dt, sp); upd5(dt, sp);
  if (S.sL || S.sR || S.haz) { if (S.blink < dt && AC) { } }
}
function rules(dt, sp) {
  const i = Math.round(S.x / B), j = Math.round(S.y / B), cx = i * B, cy = j * B, dxz = Math.abs(S.x - cx), dyz = Math.abs(S.y - cy);
  const inZ = dxz < RW && dyz < RW, dc = Math.hypot(S.x - cx, S.y - cy);
  if (!inZ && dc < 32) S.minSp = Math.min(S.minSp, sp);
  if (inZ && !S.inZ) {
    const ax = Math.abs(S.py - cy) > Math.abs(S.px - cx) ? 'v' : 'h', rl = rule(i, j, ax);
    S.ent = { i, j, h: S.h, sL: S.sL, sR: S.sR, rl };
    if ((rl === 'light' || rl === 'reg') && lightSt(i, j, ax) === 'r' && sp > 5) fine(10, 'Проїзд на заборонений сигнал!');
    if (rl === 'round' && busy(i, j, PL(), false) && sp > 6) fine(10, 'Не дав дорогу на колі!');
    if (rl === 'equal' && approachers(i, j, PL(), true)) fine(10, 'Не дав дорогу транспорту справа!');
    if ((rl === 'stop' || rl === 'yield') && approachers(i, j, PL(), false)) fine(10, 'Не дав дорогу на головній дорозі!', 'pr', 3);
    if (rl === 'stop' && S.minSp > 2) fine(10, 'Не зупинився перед знаком «Стоп»!');
  }
  if (!inZ && S.inZ && S.ent) {
    const dl = angd(S.h, S.ent.h);
    if (Math.abs(dl) > .7) { if (!(dl > 0 ? S.ent.sR : S.ent.sL)) fine(5, 'Поворот без поворотника!'); S.sL = S.sR = false; }
    showQuiz(Math.abs(dl) > 2.4 ? 'uturn' : dl < -.7 ? 'left' : S.ent.rl);
    S.minSp = 99; S.ent = null;
  }
  S.inZ = inZ;
  if (!inZ && sp > 3) {
    let wrong = false;
    if (dxz < RW) { if (Math.abs(Math.cos(S.h)) > .7) wrong = (S.x - cx) * Math.sign(Math.cos(S.h)) < -.2; }
    else if (dyz < RW) { if (Math.abs(Math.sin(S.h)) > .7) wrong = (S.y - cy) * -Math.sign(Math.sin(S.h)) < -.2; }
    if (wrong && (!(S.sL || S.time - S.lastL < 6) || segKind(S.x, S.y))) { S.tLane += dt; if (S.tLane > 1.5) fine(5, 'Рух по зустрічній смузі!', 'ln', 6); } else S.tLane = 0;
  }
  const pri = Math.round(S.x / B), prj = Math.floor(S.y / B), prx = S.x - pri * B, pry = S.y - prj * B, inPk = hs(pri, prj, 60) > .8 && prx > RW + .2 && prx < RW + 3.6 && pry > 66 && pry < 90;
  if (!onRoad(S.x, S.y) && !offOk(S.x, S.y) && sp > 3) fine(5, 'Рух по тротуару!', 'sw', 4);
  if (rule(i, j, 'v') === 'round' && dc < 3.6) { S.x = S.px; S.y = S.py; S.speed *= -.3; hurt(10); fine(10, 'Заїзд на острівець кола!', 'isl', 3); }
  if (!EX && inPk && sp < 1 && S.hb && !done['p' + pri + ',' + prj] && prx > RW + .8 && prx < RW + 3.2 && pry > 74.5 && pry < 80.5 && (Math.abs(angd(S.h, 0)) < .3 || Math.abs(angd(S.h, PI)) < .3)) { done['p' + pri + ',' + prj] = 1; S.score += 15; $('score').textContent = 'Бали: ' + S.score; toast('Ідеальна паралельна парковка між авто! +15', 'ok'); showQuiz('park'); }
  const lim = curLimit(); if (lim !== S.lim) { S.lim = lim; $('limitSign').textContent = lim; if (lim === 20) { toast('Шкільна зона! Максимум 20 км/год'); showQuiz('school'); } else if (lim === 30) { toast('Дорожні роботи: 30 км/год. Об’їдь огородження з лівим поворотником (Q)'); showQuiz('works'); } }
  if (sp > lim + 10) { S.tSp += dt; if (S.tSp > 3) fine(5, 'Перевищення швидкості (ліміт ' + lim + ')!', 'sp', 5); } else S.tSp = 0;
  if (rule(i, j, 'v') === 'reg' && dc < 45 && can('regt', 40)) toast('Регулювальник: руки в сторони — стоп тим, хто спереду/позаду; рука вгору — усім стоп');
  if (S.speed < -.5 && S.time % 1 < dt) { }
  if (sp > 5 && !S.belt) fine(2, 'Пристебни ремінь!', 'belt', 10);
  if (night() > .5 && !S.lights && sp > 10) fine(3, 'Увімкни ближнє світло (L)!', 'lt', 10);
  if (raining() && !S.wipers && sp > 10 && can('wp', 20)) toast('Дощ! Увімкни двірники (V)');
  const bay = inBay(S.x, S.y);
  const slot = Math.floor((S.y - Math.floor(S.y / B) * B - 25) / 3.25);
  if (!EX && bay && sp < 1 && S.hb && !done[bay + slot] && slot % 2 === 1 && (Math.abs(angd(S.h, PI / 2)) < .35 || Math.abs(angd(S.h, -PI / 2)) < .35)) { done[bay + slot] = 1; const rv = S.time - S.revT < 10; S.score += rv ? 15 : 10; $('score').textContent = 'Бали: ' + S.score; toast(rv ? 'Паркування задом між авто! +15' : 'Припарковано між авто! +10', 'ok'); showQuiz('park'); }
}

/* ---------- 3D рендер ---------- */
let CX, CY, CZ, SIN, COS, FOC, W2, HOR, X, L, FOGD = 360, FOGC = [185, 210, 235];
function proj(P) {
  const t = P.map(p => { const dx = p[0] - CX, dy = p[1] - CY; return [dx * COS - dy * SIN, p[2] - CZ, dx * SIN + dy * COS]; }), o = [];
  for (let i = 0; i < t.length; i++) { const a = t[i], b = t[(i + 1) % t.length], ai = a[2] >= .2, bi = b[2] >= .2; if (ai) o.push(a); if (ai !== bi) { const k = (.2 - a[2]) / (b[2] - a[2]); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, .2]); } }
  return o.length < 3 ? null : o.map(p => [W2 + p[0] / p[2] * FOC, HOR - p[1] / p[2] * FOC]);
}
function fill(p, c) { X.fillStyle = c; X.beginPath(); p.forEach((q, k) => k ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); X.fill(); }
const flat = (P, c) => { const p = proj(P); if (p) fill(p, c); };
const rect = (x0, y0, x1, y1, c, z = 0) => flat([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c);
function fogc(rgb, sh, d) { const t = Math.min(1, d / FOGD) ** 1.4, f = FOGC; return 'rgb(' + rgb.map((v, k) => Math.round(v * sh * (1 - t) + f[k] * t)) + ')'; }
function box(cx, cy, yw, w, l, z0, z1, rgb, bias, win) {
  if (tunSolid(cx, cy)) return;
  const s = Math.sin(yw), c = Math.cos(yw), hw = w / 2, hl = l / 2;
  const C = (a, b) => [cx + c * a * hw + s * b * hl, cy - s * a * hw + c * b * hl];
  for (const [p, q, nx, ny] of [[[-1, 1], [1, 1], s, c], [[1, 1], [1, -1], c, -s], [[1, -1], [-1, -1], -s, -c], [[-1, -1], [-1, 1], -c, s]]) {
    const a = C(...p), b = C(...q), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if ((CX - mx) * nx + (CY - my) * ny <= 0) continue;
    const pp = proj([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]]); if (!pp) continue;
    const d = Math.hypot(CX - mx, CY - my) + bias; L.push({ d, p: pp, c: fogc(rgb, .75 + .25 * (nx * .5 + ny * .8), d) });
    if (win && d < 230) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), H1 = z1 - z0, near = d < 70, rows = Math.max(1, Math.min(near ? 10 : 6, Math.floor((H1 - 1.5) / 3.2))), fh = (H1 - 1.6) / rows, cols = near ? Math.max(1, Math.min(12, Math.round(len / 3.6))) : 1, ni = night() > .3;
      const pl = (t0, t1, za, zb, col, bb) => { const q = proj([[a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, za], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, za], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, zb], [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, zb]]); if (q) L.push({ d: d - bb, p: q, c: col }); };
      pl(0, 1, z0, z0 + Math.min(1.1, H1 * .2), fogc([rgb[0] * .6, rgb[1] * .6, rgb[2] * .66], 1, d), .04);
      if (H1 > 6) pl(0, 1, z1 - .7, z1, fogc(rgb.map(v => Math.min(255, v * 1.14 + 6)), 1, d), .04);
      for (let r = 0; r < rows; r++) for (let cc = 0; cc < cols; cc++) {
        const za = z0 + 1.3 + r * fh, zb = za + fh * .58; if (zb > z1 - .8) continue;
        const t0 = near ? (cc + .16) / cols : .06, t1 = near ? (cc + .84) / cols : .94, lit = ni && hs(Math.round(mx) + cc * 3, Math.round(my) + r, 3) > .45;
        pl(t0, t1, za, zb, fogc(lit ? [255, 225, 130] : [60 + ((r + cc) % 3) * 8, 88, 118], 1, d), .06);
        if (near && fh > 2) pl(t0 - .02, t1 + .02, za - .14, za, fogc([225, 225, 225], 1, d), .05);
      }
    }
  }
}
function bill(wx, wy, wz, fn) { if (tunSolid(wx, wy)) return; const dx = wx - CX, dy = wy - CY, f = dx * SIN + dy * COS; if (f < .8 || f > 260) return; const r = dx * COS - dy * SIN, k = FOC / f; L.push({ d: f, f: () => fn(W2 + r * k, HOR + (CZ - wz) * k, k) }); }
function circ(x, y, r, c) { X.fillStyle = c; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); }
function txt(t, x, y, s, c) { X.fillStyle = c; X.font = 'bold ' + s + 'px sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(t, x, y); }
function glow(x, y, r, c) { X.globalCompositeOperation = 'lighter'; const g2 = X.createRadialGradient(x, y, 0, x, y, r); g2.addColorStop(0, c); g2.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g2; X.fillRect(x - r, y - r, r * 2, r * 2); X.globalCompositeOperation = 'source-over'; }
function tri(x, cy, r) { X.fillStyle = '#d00'; X.beginPath(); X.moveTo(x, cy - r * 1.1); X.lineTo(x + r * 1.15, cy + r * .9); X.lineTo(x - r * 1.15, cy + r * .9); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x, cy - r * .6); X.lineTo(x + r * .75, cy + r * .6); X.lineTo(x - r * .75, cy + r * .6); X.fill(); }
function sign(t, x, y, k) {
  const r = .42 * k, h = 2.4 * k; if (r < 1.5) return;
  X.fillStyle = '#888'; X.fillRect(x - r * .06, y - h, r * .12, h); const cy = y - h - r * .3;
  if (t.startsWith('limit')) { circ(x, cy, r, '#d00'); circ(x, cy, r * .72, '#fff'); txt(t.slice(5), x, cy, r * .85, '#000'); }
  else if (t === 'stop') { X.fillStyle = '#d00'; X.beginPath(); for (let q = 0; q < 8; q++) { const a = PI / 8 + q * PI / 4; X.lineTo(x + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08); } X.fill(); txt('STOP', x, cy, r * .6, '#fff'); }
  else if (t === 'yield') { X.fillStyle = '#d00'; X.beginPath(); X.moveTo(x - r * 1.1, cy - r * .85); X.lineTo(x + r * 1.1, cy - r * .85); X.lineTo(x, cy + r); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x - r * .6, cy - r * .5); X.lineTo(x + r * .6, cy - r * .5); X.lineTo(x, cy + r * .5); X.fill(); }
  else if (t === 'prio') { X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x, cy - r * 1.3); X.lineTo(x + r * 1.3, cy); X.lineTo(x, cy + r * 1.3); X.lineTo(x - r * 1.3, cy); X.fill(); X.fillStyle = '#f5c400'; X.beginPath(); X.moveTo(x, cy - r); X.lineTo(x + r, cy); X.lineTo(x, cy + r); X.lineTo(x - r, cy); X.fill(); }
  else if (t === 'equal') { tri(x, cy, r); X.strokeStyle = '#000'; X.lineWidth = r * .16; X.beginPath(); X.moveTo(x - r * .4, cy - r * .1); X.lineTo(x + r * .4, cy + r * .6); X.moveTo(x + r * .4, cy - r * .1); X.lineTo(x - r * .4, cy + r * .6); X.stroke(); }
  else if (t === 'school') { tri(x, cy, r); txt('🚸', x, cy + r * .25, r * .8, '#000'); }
  else if (t === 'rail') { tri(x, cy, r); txt('🚆', x, cy + r * .25, r * .8, '#000'); }
  else if (t === 'cross') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x - r * .75, cy + r * .75); X.lineTo(x + r * .75, cy + r * .75); X.lineTo(x, cy - r * .75); X.fill(); txt('🚶', x, cy + r * .2, r * .8, '#000'); }
  else if (t === 'nopark') { circ(x, cy, r, '#1b5fd0'); circ(x, cy, r * .85, '#d00'); circ(x, cy, r * .75, '#1b5fd0'); X.strokeStyle = '#d00'; X.lineWidth = r * .18; X.beginPath(); X.moveTo(x - r * .6, cy - r * .6); X.lineTo(x + r * .6, cy + r * .6); X.moveTo(x + r * .6, cy - r * .6); X.lineTo(x - r * .6, cy + r * .6); X.stroke(); }
  else if (t === 'parking') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); txt('P', x, cy, r * 1.4, '#fff'); }
  else if (t === 'works') { tri(x, cy, r); txt('🚧', x, cy + r * .25, r * .8, '#000'); }
  else if (t === 'round') { circ(x, cy, r, '#1b5fd0'); txt('↻', x, cy, r * 1.4, '#fff'); }
  else if (t === 'bus' || t === 'tram') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); txt(t === 'bus' ? '🚌' : '🚋', x, cy, r * 1.2, '#fff'); }
  else if (t === 'station') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); txt('⛽', x, cy, r * 1.2, '#fff'); }
}
function lightB(st, x, y, k) {
  const w = .22 * k, h = 3.4 * k; if (w < 1) return; X.fillStyle = '#555'; X.fillRect(x - w * .1, y - h, w * .2, h); X.fillStyle = '#111'; X.fillRect(x - w, y - h - w * 3.2, w * 2, w * 6);
  circ(x, y - h - w * 2.2, w * .7, st === 'r' ? '#f22' : '#400'); circ(x, y - h, w * .7, st === 'y' ? '#fd0' : '#440'); circ(x, y - h + w * 2.2, w * .7, st === 'g' ? '#2f4' : '#040');
  if (nightV > .3) { const c = st === 'r' ? '255,40,40' : st === 'y' ? '255,210,0' : st === 'g' ? '40,255,80' : null; if (c) glow(x, y - h + (st === 'r' ? -2.2 : st === 'y' ? 0 : 2.2) * w, w * 4, 'rgba(' + c + ',.6)'); }
}
function regB(st, x, y, k) {
  if (k < 8) return; X.strokeStyle = '#223a6a'; X.lineWidth = Math.max(2, .12 * k); X.beginPath(); X.moveTo(x - .12 * k, y); X.lineTo(x - .1 * k, y - .85 * k); X.moveTo(x + .12 * k, y); X.lineTo(x + .1 * k, y - .85 * k); X.stroke();
  X.fillStyle = '#eee'; X.fillRect(x - .22 * k, y - 1.5 * k, .44 * k, .7 * k); circ(x, y - 1.67 * k, .12 * k, '#e8b896');
  X.strokeStyle = '#eee'; X.lineWidth = Math.max(2, .09 * k); X.beginPath(); const sy = y - 1.42 * k;
  if (st === 'r') { X.moveTo(x - .22 * k, sy); X.lineTo(x - .9 * k, sy); X.moveTo(x + .22 * k, sy); X.lineTo(x + .9 * k, sy); }
  else if (st === 'y') { X.moveTo(x - .22 * k, sy); X.lineTo(x - .3 * k, y - .9 * k); X.moveTo(x + .22 * k, sy); X.lineTo(x + .35 * k, y - 2.3 * k); }
  else { X.moveTo(x - .22 * k, sy); X.lineTo(x - .28 * k, y - .85 * k); X.moveTo(x + .22 * k, sy); X.lineTo(x + .28 * k, y - .85 * k); }
  X.stroke();
}
function pedB(p, x, y, k) {
  const Hh = [1.75, 1.15, 1.6, .5, 1.7][p.k] * k; if (Hh < 5) return;
  if (p.k === 3) { const sw = Math.sin(p.ph * 2) * .1 * Hh; X.fillStyle = p.col; X.fillRect(x - .5 * Hh, y - .65 * Hh, Hh, .4 * Hh); circ(x + .5 * Hh, y - .75 * Hh, .22 * Hh, p.col); X.strokeStyle = p.col; X.lineWidth = Math.max(1, .08 * Hh); X.beginPath(); X.moveTo(x - .4 * Hh, y - .3 * Hh); X.lineTo(x - .4 * Hh + sw, y); X.moveTo(x + .4 * Hh, y - .3 * Hh); X.lineTo(x + .4 * Hh - sw, y); X.stroke(); return; }
  if (p.k === 4) { X.fillStyle = '#d98cb3'; X.fillRect(x + .25 * Hh, y - .45 * Hh, .35 * Hh, .3 * Hh); circ(x + .32 * Hh, y - .1 * Hh, .07 * Hh, '#222'); circ(x + .55 * Hh, y - .1 * Hh, .07 * Hh, '#222'); }
  if (p.hit) { X.fillStyle = p.col; X.fillRect(x - Hh * .4, y - .15 * Hh, Hh * .8, .15 * Hh); return; }
  const sd = Array.from(String(p.col)).reduce((q, ch) => q + ch.charCodeAt(0), 0), sw = Math.sin(p.ph) * .13 * Hh, hip = y - .5 * Hh, sh = y - .82 * Hh, skin = ['#e8b896', '#c98f6a', '#8d5a3c'][sd % 3], hair = p.k === 2 ? '#bbb' : ['#2a1a10', '#5a3a1a', '#c9a14a', '#161616', '#7a2e1a'][sd % 5], pants = ['#2b3350', '#3a3a40', '#5a4632', '#1f3a4a'][sd % 4];
  X.fillStyle = 'rgba(0,0,0,.22)'; X.beginPath(); X.ellipse(x, y, .3 * Hh, .06 * Hh, 0, 0, TAU); X.fill();
  X.lineWidth = Math.max(1.5, .1 * Hh); X.strokeStyle = pants; X.beginPath(); X.moveTo(x - .05 * Hh, hip); X.lineTo(x - .05 * Hh + sw, y); X.moveTo(x + .05 * Hh, hip); X.lineTo(x + .05 * Hh - sw, y); X.stroke();
  X.fillStyle = '#161616'; X.fillRect(x - .1 * Hh + sw, y - .03 * Hh, .1 * Hh, .035 * Hh); X.fillRect(x - sw, y - .03 * Hh, .1 * Hh, .035 * Hh);
  X.fillStyle = p.col; X.fillRect(x - .14 * Hh, sh, .28 * Hh, hip - sh); X.fillStyle = 'rgba(0,0,0,.18)'; X.fillRect(x - .14 * Hh, hip - .06 * Hh, .28 * Hh, .06 * Hh);
  if (sd % 3 === 0) { X.fillStyle = '#3b2a20'; X.fillRect(x + .12 * Hh, sh + .12 * Hh, .14 * Hh, .22 * Hh); }
  X.strokeStyle = p.col; X.beginPath(); X.moveTo(x - .13 * Hh, sh + .03 * Hh); X.lineTo(x - .15 * Hh - sw * .8, hip); X.moveTo(x + .13 * Hh, sh + .03 * Hh); X.lineTo(x + .15 * Hh + sw * .8, hip); X.stroke();
  circ(x - .15 * Hh - sw * .8, hip + .01 * Hh, .035 * Hh, skin); circ(x + .15 * Hh + sw * .8, hip + .01 * Hh, .035 * Hh, skin);
  circ(x, y - .93 * Hh, .085 * Hh, skin); X.fillStyle = hair; X.beginPath(); X.arc(x, y - .945 * Hh, .088 * Hh, PI, 0); X.fill();
  if (sd % 7 === 0) { X.fillStyle = '#c0392b'; X.fillRect(x - .1 * Hh, y - 1.02 * Hh, .2 * Hh, .035 * Hh); }
  if (raining() && S.season !== 2 && sd % 2 === 0) { X.fillStyle = ['#c0392b', '#2a6cf0', '#222'][sd % 3]; X.beginPath(); X.arc(x, y - 1.08 * Hh, .38 * Hh, PI, 0); X.fill(); X.strokeStyle = '#333'; X.lineWidth = Math.max(1, .02 * Hh); X.beginPath(); X.moveTo(x, y - 1.08 * Hh); X.lineTo(x, y - .8 * Hh); X.stroke(); }
}
function cycB(c, x, y, k) { if (TY[c.ty].sco) { X.strokeStyle = '#222'; X.lineWidth = Math.max(1.5, .07 * k); X.beginPath(); X.moveTo(x - .35 * k, y - .12 * k); X.lineTo(x + .3 * k, y - .12 * k); X.lineTo(x + .38 * k, y - 1.15 * k); X.stroke(); circ(x - .35 * k, y - .1 * k, .1 * k, '#111'); circ(x + .32 * k, y - .1 * k, .1 * k, '#111'); pedB({ k: 0, col: 'rgb(' + c.col + ')', ph: 0 }, x, y - .15 * k, k); return; } X.strokeStyle = '#222'; X.lineWidth = 2; X.beginPath(); X.ellipse(x, y - .35 * k, .07 * k, .35 * k, 0, 0, TAU); X.stroke(); pedB({ k: 0, col: c.col.length ? 'rgb(' + c.col + ')' : '#c33', ph: S.time * 5 }, x, y - .3 * k, k * .9); }
function treeB(x, y, k) { if (k < 1.5) return; X.fillStyle = 'rgba(0,0,0,.2)'; X.beginPath(); X.ellipse(x, y, 1.3 * k, .25 * k, 0, 0, TAU); X.fill(); X.fillStyle = '#5a3a1a'; X.fillRect(x - .12 * k, y - 2.2 * k, .24 * k, 2.2 * k); const tc = S.season === 2 ? ['#e8eef0', '#fff', '#d5dde0'] : S.season === 1 ? ['#c4631a', '#e0932b', '#a8421a'] : ['#2d7a35', '#3a8f42', '#276b30']; circ(x, y - 3 * k, 1.5 * k, tc[0]); circ(x - .8 * k, y - 2.5 * k, 1.05 * k, tc[1]); circ(x + .8 * k, y - 2.6 * k, 1.05 * k, tc[2]); circ(x - .3 * k, y - 3.7 * k, .9 * k, tc[1]); circ(x + .4 * k, y - 3.4 * k, .7 * k, tc[0]); circ(x - .5 * k, y - 3.9 * k, .5 * k, 'rgba(255,255,255,.1)'); }
function lampB(x, y, k) { if (k < 1.5) return; X.fillStyle = '#3a3a3e'; X.fillRect(x - .1 * k, y - .35 * k, .2 * k, .35 * k); X.fillRect(x - .055 * k, y - 5.5 * k, .11 * k, 5.2 * k); X.fillRect(x - .055 * k, y - 5.5 * k, .62 * k, .1 * k); X.fillStyle = nightV > .25 ? '#ffe9a8' : '#cfcfd4'; X.fillRect(x + .4 * k, y - 5.45 * k, .32 * k, .12 * k); if (nightV > .25) glow(x + .55 * k, y - 5.4 * k, 2.4 * k, 'rgba(255,220,140,.7)'); }
function camB(x, y, k) { const r = .4 * k; if (r < 1.5) return; X.fillStyle = '#777'; X.fillRect(x - r * .08, y - 3.2 * k, r * .16, 3.2 * k); X.fillStyle = '#ccc'; X.fillRect(x - r * 1.3, y - 3.2 * k - r, r * 2.6, r * 1.4); circ(x, y - 3.2 * k - r * .3, r * .45, '#112'); circ(x + r * .8, y - 3.2 * k - r * .6, r * .15, S.time % 1 < .5 ? '#f33' : '#600'); }
let nightV = 0;
function carItems(c, mini) {
  { const tb = tubeAt(c.x, c.y, 5); if (tb && tb !== tubeAt(CX, CY, -1)) return; }
  const T = TY[c.ty], s = Math.sin(c.h), co = Math.cos(c.h);
  let col = c.col; if (T.sbus) col = [245, 200, 20]; if (T.taxi) col = [235, 200, 30]; if (T.police) col = [235, 235, 240]; if (T.amb) col = [245, 245, 245];
  if (!mini) for (const sx of [-1, 1]) for (const sy of [-.62, .62]) box(c.x + co * sx * c.w * .5 + s * sy * c.l * .5, c.y - s * sx * c.w * .5 + co * sy * c.l * .5, c.h, .28, .75, 0, .6, [12, 12, 14], .2);
  box(c.x, c.y, c.h, c.w * .8, c.l * .9, .15, .45, [20, 20, 22], 0);
  box(c.x, c.y, c.h, c.w, c.l, .35, T.b, col, -.3);
  if (T.t) { const m = c.l * ((T.a + T.c) / 2 - .5); box(c.x + s * m, c.y + co * m, c.h, c.w * .88, c.l * (T.c - T.a), T.b, T.t, [80, 110, 140], -.6); }
  { const pr = (a, b, w, l, z0, z1, rgb, bi) => box(c.x + s * b + co * a, c.y + co * b - s * a, c.h, w, l, z0, z1, rgb, bi), hl = c.l / 2;
    if (!mini) flat(corners({ x: c.x, y: c.y, h: c.h, w: c.w + .5, l: c.l + .5 }).map(p => [p[0], p[1], .03]), 'rgba(0,0,0,.3)');
    if (T.t) { const m = c.l * ((T.a + T.c) / 2 - .5); box(c.x + s * m, c.y + co * m, c.h, c.w * .84, c.l * (T.c - T.a) * .9, T.t - .05, T.t + .06, col.map(v => v * .9 | 0), -.9); }
    pr(0, hl, c.w * .96, .2, .22, .42, [42, 42, 48], -1.3); pr(0, -hl, c.w * .96, .2, .22, .42, [42, 42, 48], -1.3);
    if (!mini) { pr(0, hl + .07, .5, .04, .3, .4, [245, 245, 250], -1.5); pr(0, -hl - .07, .5, .04, .3, .4, [245, 245, 250], -1.5); if (T.t) { pr(0, hl + .03, c.w * .5, .05, .42, .58, [24, 24, 28], -1.2); for (const e of [-1, 1]) pr(e * (c.w / 2 + .1), c.l * .12, .14, .2, .9, 1, [36, 36, 40], -1); } } }
  if (T.taxi) box(c.x, c.y, c.h, .5, .3, T.t, T.t + .2, [250, 250, 200], -.8);
  if (T.police) box(c.x, c.y, c.h, .7, .25, T.t, T.t + .18, [30, 80, 230], -.8);
  if (T.amb) { box(c.x, c.y, c.h, c.w * 1.02, c.l * .5, 1, 1.3, [220, 30, 30], -.4); const bl = (S.time * 6 | 0) % 2; box(c.x, c.y, c.h, 1.2, .35, T.b, T.b + .2, bl ? [255, 40, 40] : [40, 80, 255], -.8); }
  if (T.sbus && c.stp > 0) { const bl = (S.time * 4 | 0) % 2; box(c.x, c.y, c.h, 1.8, .3, T.b, T.b + .25, bl ? [255, 150, 0] : [110, 60, 0], -.8); }
  if (T.t === 0 && T.l > 7) box(c.x + s * c.l * .46, c.y + co * c.l * .46, c.h, c.w * .9, .1, 1.2, T.b - .3, [70, 90, 110], -.5);
  const lc = (sx, sy, front) => {
    const px = c.x + s * c.l / 2 * sy + co * sx * c.w * .38, py = c.y + co * c.l / 2 * sy - s * sx * c.w * .38;
    box(px, py, c.h, .35, .12, .5, .75, front ? [255, 250, 200] : (c.brake ? [255, 40, 40] : [150, 20, 20]), -1);
    if (!mini && (nightV > .2 || foggy())) bill(px, py, .65, (x, y, k) => glow(x, y, (front ? .9 : c.brake ? .8 : .45) * k, front ? 'rgba(255,245,200,.8)' : 'rgba(255,40,40,.6)'));
  };
  if (!(c.dmg > 40)) lc(-1, 1, true); if (!(c.dmg > 70)) lc(1, 1, true); lc(-1, -1, false); lc(1, -1, false);
  if (c.dmg > 20) box(c.x + s * c.l * .46, c.y + co * c.l * .46, c.h, c.w * .6, .5, .5, T.b, [35, 35, 40], -1.2);
}
function bld(x, y, w, l, h, col, seed, wn) {
  box(x, y, 0, w, l, 0, h, col, 0, wn); box(x, y, 0, w + .6, l + .6, h, h + .6, [col[0] * .8 | 0, col[1] * .8 | 0, col[2] * .85 | 0], -.5);
  if (Math.hypot(x - CX, y - CY) < 160) { const q = hs(seed, h | 0, 74); box(x + (q - .5) * w * .5, y + (hs(seed, 5, 75) - .5) * l * .5, 0, 3, 2.2, h + .6, h + 1.8, [150, 152, 158], -.7); if (h > 25) box(x, y, 0, .5, .5, h + .6, h + 6 + q * 6, [190, 190, 195], -.8); }
}
function district(i, j, x0, x1, y0, y1, mx, my, sp, m1, m2, bc, bc2, wn) {
  const dk = dist_(i, j), cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
  if (dk === 'private') { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const hx = x0 + 20 + a * (x1 - x0 - 40), hy = y0 + 20 + b * (y1 - y0 - 40), r1 = hs(i + a, j + b, 70), big = hs(i + a, j + b, 71) > .6, w = big ? 18 : 11 + r1 * 3, d = big ? 15 : 9 + r1 * 2, hh = big ? 8 + r1 * 3 : 4.5 + r1 * 2, rc = [[140, 60, 50], [70, 90, 120], [90, 110, 70], [110, 80, 60]][(a + b * 2 + i + j + 40) % 4]; box(hx, hy, 0, w, d, 0, hh, BCOLS[(a * 2 + b + i + 50) % 5], 0, false); box(hx, hy, 0, w + 1.5, d + 1.5, hh, hh + 1.2, rc, -.5); box(hx, hy, 0, w * .6, d * .6, hh + 1.2, hh + 2.4 + (big ? 1.2 : 0), rc, -.6); if (hs(i + a, j + b, 73) > .5) box(hx + w * .5 + 3, hy, 0, 5, 6, 0, 3, [190, 190, 185], 0); } return; }
  if (dk === 'industry') { box(cxm, cym - 18, 0, x1 - x0 - 10, 30, 0, 8 + m1 * 6, [150, 152, 158], 0, false); box(cxm, cym + 22, 0, 30, 24, 0, 10 + m2 * 6, [135, 140, 150], 0, false); box(x1 - 10, y1 - 10, 0, 5, 5, 0, 30 + m1 * 15, [140, 70, 55], 0, false); return; }
  const hm = dk === 'center' ? 40 : 10, hv = dk === 'center' ? 70 : 40, CCs = [[120, 150, 175], [150, 165, 185], [95, 120, 145], [170, 175, 185]], c1 = dk === 'center' ? CCs[(hs(i, j, 3) * 4) | 0] : bc, c2 = dk === 'center' ? CCs[(hs(i, j, 4) * 4) | 0] : bc2;
  const sd = i * 7 + j;
  if (sp) { bld(cxm - 20, my, 36, y1 - y0, hm + m1 * hv, c1, sd, wn); bld(cxm + 20, my, 36, y1 - y0, hm + m2 * hv, c2, sd + 1, wn); }
  else { bld(mx, cym - 20, x1 - x0, 36, hm + m1 * hv, c1, sd, wn); bld(mx, cym + 20, x1 - x0, 36, hm + m2 * hv, c2, sd + 1, wn); }
}
function skyline(w, h, foc, yaw, fog, wet) {
  const mix = (r, g, b, t) => 'rgb(' + [r, g, b].map((v, q) => Math.round(v * (1 - t) + FOGC[q] * t)) + ')';
  if (!fog && !wet) { const sx = W2 + angd(2.2, yaw) * foc; if (Math.abs(sx - W2) < w) glow(sx, HOR - h * .3, h * .16, 'rgba(255,240,190,.55)'); }
  X.fillStyle = mix(95, 125, 110, .55); X.beginPath(); X.moveTo(0, HOR);
  for (let x = 0; x <= w; x += 12) { const an = yaw + (x - W2) / foc; X.lineTo(x, HOR - h * (.035 + .02 * Math.sin(an * 3 + 1) + .014 * Math.sin(an * 8.1))); }
  X.lineTo(w, HOR); X.fill();
  for (let x = 0; x < w; x += 10) { const an = yaw + (x - W2) / foc, q = hs(Math.floor(an * 24), 3, 77), bh = h * (.02 + q * q * .075); X.fillStyle = mix(120 + q * 30, 130 + q * 25, 150 + q * 20, .62); X.fillRect(x, HOR - bh, 10.5, bh); }
}
function render(cx2, w, h, cam, foc, mini) {
  X = cx2; CX = cam.x; CY = cam.y; CZ = cam.z; SIN = Math.sin(cam.yaw); COS = Math.cos(cam.yaw); FOC = foc; W2 = w / 2; HOR = h * (cam.hor || .5); L = [];
  const fog = foggy(), wet = raining(), nf = night(), sn = S.season, tk = segKind(CX, CY) === 'tunnel'; nightV = nf;
  FOGD = fog ? 90 : 360; FOGC = fog ? [195, 200, 205] : wet ? [170, 180, 195] : [185, 210, 235];
  const R = mini ? 2 : 4, ci = Math.round(CX / B), cj = Math.round(CY / B), rc = sn === 2 ? '#6b6f78' : wet ? '#363940' : '#4b4b50';
  const sk = X.createLinearGradient(0, 0, 0, HOR); sk.addColorStop(0, fog ? '#b9bec4' : wet ? '#7f8fa3' : '#4f9be8'); sk.addColorStop(1, fog ? '#d3d6d8' : wet ? '#b9c4cf' : '#c4e4ff'); X.fillStyle = sk; X.fillRect(0, 0, w, HOR);
  if (!mini && !fog) for (let q = 0; q < 6; q++) { const sx = W2 + angd(q * 1.1 + .3, cam.yaw) * foc; if (Math.abs(sx - W2) > w) continue; const cy = HOR - h * (.2 + (q % 3) * .07); X.fillStyle = wet ? 'rgba(110,120,135,.9)' : 'rgba(255,255,255,.85)'; for (let m = 0; m < 4; m++) { X.beginPath(); X.ellipse(sx + (m - 1.5) * 34, cy + (m % 2) * 6, 40, 14, 0, 0, TAU); X.fill(); } }
  if (!mini) skyline(w, h, foc, cam.yaw, fog, wet);
  X.fillStyle = sn === 2 ? '#dfe6ea' : sn === 1 ? '#7a7458' : wet ? '#58645a' : '#6a7a64'; X.fillRect(0, HOR, w, h - HOR);
  for (let i = ci - R; i < ci + R; i++) for (let j = cj - R; j < cj + R; j++) {
    const x0 = i * B + RW, x1 = (i + 1) * B - RW, y0 = j * B + RW, y1 = (j + 1) * B - RW;
    rect(x0, y0, x1, y1, sn === 2 ? '#cfd6da' : '#a8a8a8'); { const cc = sn === 2 ? '#f2f5f7' : '#d8d8d3'; rect(x0, y0, x1, y0 + .35, cc, .012); rect(x0, y1 - .35, x1, y1, cc, .012); rect(x0, y0, x0 + .35, y1, cc, .012); rect(x1 - .35, y0, x1, y1, cc, .012); } const wi_ = isWater(i, j) ? 4.5 : 12; rect(x0 + wi_, y0 + wi_, x1 - wi_, y1 - wi_, isWater(i, j) ? '#2f78b5' : sn === 2 ? '#eef3f6' : sn === 1 ? '#9a8a3a' : '#4f8a45', .01);
  }
  for (let i = ci - R; i <= ci + R; i++) rect(i * B - RW, CY - 360, i * B + RW, CY + 360, rc, .02);
  for (let j = cj - R; j <= cj + R; j++) rect(CX - 360, j * B - RW, CX + 360, j * B + RW, rc, .02);
  if (!mini) {
    for (let j = cj - 2; j <= cj + 2; j++) if (hs(j, 0, 30) > .72) { for (const e of [-.75, .75]) rect(CX - 140, j * B + e - .07, CX + 140, j * B + e + .07, '#9a9a9a', .05); for (let i = ci - 2; i <= ci + 2; i++) bill(i * B + B / 2, j * B + RW + 1.2, 0, (x, y, k) => sign('tram', x, y, k)); }
    for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
      const cx = i * B, cy = j * B, dd = Math.hypot(cx - CX, cy - CY);
      if (rule(i, j, 'v') === 'round' && dd < 150) { const ring = (r, z, c) => flat(Array.from({ length: 20 }, (_, k) => [cx + Math.sin(k * TAU / 20) * r, cy + Math.cos(k * TAU / 20) * r, z]), c); ring(3.9, .05, '#c8c8c8'); ring(3.4, .06, sn === 2 ? '#eef3f6' : '#4f8a45'); }
      if (hs(i, j, 22) > .93 && Math.hypot(cx - CX, cy + 60 - CY) < 220) tunnel5(cx, cy);
      if (isWater(i - 1, j) && isWater(i, j) && dd < 170) { const by0 = cy + RW, by1 = cy + B - RW; for (const e of [-1, 1]) box(cx + e * (RW + .4), (by0 + by1) / 2, 0, .3, by1 - by0, 0, 1.1, [200, 200, 205], 0); }
      if (hs(i, j, 50) > .9 && dd < 150) { bill(cx + RW + 1.2, cy + 28, 0, (x, y, k) => sign('works', x, y, k)); bill(cx + RW + 1.2, cy + 34, 0, (x, y, k) => sign('limit30', x, y, k)); bill(cx - RW - 1.2, cy + 94, 0, (x, y, k) => sign('works', x, y, k)); bill(cx - RW - 1.2, cy + 88, 0, (x, y, k) => sign('limit30', x, y, k)); }
      if (hs(i, j, 31) > .8 && dd < 130) { box(cx + RW + 1.3, cy + 52, 0, 1.4, 4, 0, 2.4, [170, 195, 210], 0); bill(cx + RW + .8, cy + 47, 0, (x, y, k) => sign('bus', x, y, k)); }
      if (hs(i, j, 60) > .8 && dd < 130) { for (const yy of [74.2, 80.7]) rect(cx + RW + .8, cy + yy, cx + RW + 3.2, cy + yy + .15, '#fff', .04); rect(cx + RW + .8, cy + 74.2, cx + RW + .95, cy + 80.85, '#fff', .04); bill(cx + RW + .8, cy + 68, 0, (x, y, k) => sign('parking', x, y, k)); }
      for (const e of [-1, 1]) { rect(cx + e * (RW - .5) - .15, cy + RW, cx + e * (RW - .5) + .15, cy + B - RW, '#eee', .03); rect(cx + RW, cy + e * (RW - .5) - .15, cx + B - RW, cy + e * (RW - .5) + .15, '#eee', .03); }
      for (let t = SL + 2; t < B - SL - 2; t += 8) { rect(cx - .1, cy + t, cx + .1, cy + t + 3, '#fff', .03); rect(cx + t, cy - .1, cx + t + 3, cy + .1, '#fff', .03); }
      if (dd < 120) for (let q = 0; q < 4; q++) {
        const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), rx = Math.cos(hd), ry = -Math.sin(hd);
        const P = (a, b, z = .04) => [cx - dx * a + rx * b, cy - dy * a + ry * b, z];
        flat([P(SL + .5, .2), P(SL + .5, 6.8), P(SL - .1, 6.8), P(SL - .1, .2)], '#fff');
        for (let s = -5; s < 5; s++) flat([P(RW + 2, s * 1.3 + .1), P(RW + 2, s * 1.3 + 1.1), P(RW + 5.5, s * 1.3 + 1.1), P(RW + 5.5, s * 1.3 + .1)], '#e8e8e8');
      }
      if (hs(i, j, 1) > .6 && dd < 130) { rect(cx + RW + .5, cy + 25, cx + RW + 6.5, cy + 38, '#3a3a3e', .03); for (let k = 0; k <= 4; k++) rect(cx + RW + .5, cy + 25 + k * 3.25 - .08, cx + RW + 6.5, cy + 25 + k * 3.25 + .08, '#fff', .04); bill(cx + RW + .8, cy + 24, 0, (x, y, k) => sign('parking', x, y, k)); }
      if (hs(i, j, 7) > .82 && dd < 150) {
        rect(cx - RW - 8, cy + 25, cx - RW - .5, cy + 38, '#6b6f72', .03); rect(cx - RW - 8, cy + 25, cx - RW - 7.7, cy + 38, '#e8c200', .04);
        box(cx - RW - 4.2, cy + 31.5, 0, 7, 13, 4.3, 4.7, [215, 40, 40], 0); for (const sy of [26, 37]) box(cx - RW - 7.4, cy + sy, 0, .3, .3, 0, 4.3, [200, 200, 200], 0); for (const sy of [29, 34]) box(cx - RW - 4.2, cy + sy, 0, .6, .6, 0, 1.3, [240, 200, 40], 0);
        bill(cx - RW - 1, cy + 22, 0, (x, y, k) => sign('station', x, y, k));
      }
      if (hs(i, j, 9) > .93 && dd < 140) {
        const y0 = cy + 60, xa = (i - 1) * B + RW, xb = (i + 1) * B - RW, a = Math.max(xa, CX - 70), b = Math.min(xb, CX + 70);
        rect(xa, y0 - 1.8, xb, y0 + 1.8, '#7a746b', .03); for (let x = Math.ceil(a / 1.2) * 1.2; x < b; x += 1.2) rect(x, y0 - 1.3, x + .4, y0 + 1.3, '#5a4632', .04);
        rect(xa, y0 - .83, xb, y0 - .67, '#aaa', .05); rect(xa, y0 + .67, xb, y0 + .83, '#aaa', .05);
        const closed = xingClosed(i, j), bl = S.time % 1 < .5;
        for (const e of [-1, 1]) {
          const px = cx + e * (RW + .5), py = y0 - e * 3; box(px, py, 0, .25, .25, 0, 1.6, [200, 200, 200], 0);
          if (closed) box(cx + e * RW / 2, py, PI / 2, .15, RW, 1.5, 1.7, bl ? [235, 235, 235] : [225, 40, 40], 0); else box(px, py, 0, .12, .12, 1.6, 3.4, [225, 40, 40], 0);
          if (closed) bill(px, py, 1.9, (x, y, k) => glow(x, y, 1.2 * k, bl ? 'rgba(255,40,40,.9)' : 'rgba(80,0,0,.4)'));
        }
        bill(cx + RW + 1.5, y0 - 30, 0, (x, y, k) => sign('rail', x, y, k));
        const tf = trainFront(i, j); if (tf !== null) for (let k = 0; k < 4; k++) { const tx = tf - 6 - 13 * k; if (tx > xa && tx < xb) box(tx, y0, PI / 2, 3, 12, .6, 3.6, k ? [60, 90, 70] : [190, 40, 40], 0); }
      }
    }
  }
  for (let i = ci - R; i < ci + R; i++) for (let j = cj - R; j < cj + R; j++) {
    const mx = (i + .5) * B, my = (j + .5) * B; if (Math.hypot(mx - CX, my - CY) > (mini ? 170 : 340) || railB(i, j) || tunB(i, j) || isWater(i, j)) continue;
    const x0 = i * B + RW + 12, x1 = (i + 1) * B - RW - 12, y0 = j * B + RW + 12, y1 = (j + 1) * B - RW - 12, sp = hs(i, j, 2) > .5, m1 = hs(i, j, 3), m2 = hs(i, j, 4), sch = hs(i, j, 8) > .88;
    const bc = sch ? [245, 215, 90] : BCOLS[(hs(i, j, 5) * 5) | 0], bc2 = BCOLS[(hs(i, j, 6) * 5) | 0], wn = !mini;
    if (!lotB(i, j) && !parkB(i, j)) district(i, j, x0, x1, y0, y1, mx, my, sp, m1, m2, bc, bc2, wn);
    if (sch && !mini && Math.hypot(mx - CX, my - CY) < 160) for (const [px, py] of [[i * B + RW + 1.5, j * B + RW + 1.5], [(i + 1) * B - RW - 1.5, j * B + RW + 1.5], [i * B + RW + 1.5, (j + 1) * B - RW - 1.5], [(i + 1) * B - RW - 1.5, (j + 1) * B - RW - 1.5]]) { bill(px, py, 0, (x, y, k) => sign('school', x, y, k)); bill(px + 1.8, py + 1.8, 0, (x, y, k) => sign('limit20', x, y, k)); }
  }
  for (const c of cars) { if (Math.hypot(c.x - CX, c.y - CY) < (mini ? 150 : 260)) { if (c.cyc) bill(c.x, c.y, 0, (x, y, k) => cycB(c, x, y, k)); else carItems(c, mini); } }
  for (const o of STAT) if (Math.hypot(o.x - CX, o.y - CY) < 140) { if (o.ob) box(o.x, o.y, 0, o.w, o.l, 0, 1, (o.y / 5 | 0) % 2 ? [235, 120, 20] : [240, 240, 240], 0); else if (o.lot && Math.hypot(o.x - CX, o.y - CY) > 45) box(o.x, o.y, o.h, o.w, o.l, .2, 1.3, o.col, 0); else carItems(o, mini); }
  for (const t of trams) for (let k = 0; k < 3; k++) { const tx = t.x - t.dir * k * 8.6; box(tx, t.y, PI / 2, 2.4, 8.4, .5, 3.4, k ? [235, 235, 240] : [215, 45, 45], 0); box(tx, t.y, PI / 2, 2.46, 8.2, 1.6, 2.6, [60, 85, 115], -.5); }
  if (S.pol) { carItems(S.pol.car, mini); if (!mini) bill(S.pol.x, S.pol.y, 0, (x, y, k) => regB('y', x, y, k)); }
  if (S.view === 2 && !mini) carItems({ x: S.x, y: S.y, h: S.h, ty: S.car.ty, w: S.car.w, l: S.car.l, col: S.car.col, brake: !!keys.ArrowDown, dmg: S.dmg }, false);
  if (!mini) for (const b of birds) bill(b.x, b.y, b.z, (x, y, k) => { X.strokeStyle = '#777'; X.lineWidth = 1.5; const wv = b.fl ? .12 * k : 0; X.beginPath(); X.moveTo(x - .15 * k, y - wv); X.lineTo(x, y + .05 * k); X.lineTo(x + .15 * k, y - wv); X.stroke(); circ(x, y, .07 * k + .5, '#888'); });
  if (!mini) {
    for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
      const cx = i * B, cy = j * B;
      for (let q = 0; q < 4; q++) {
        const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), rx = Math.cos(hd), ry = -Math.sin(hd), ax = Math.abs(dx) > .5 ? 'h' : 'v', rl = rule(i, j, ax);
        const px = cx - dx * (SL + 1) + rx * (RW + 1.2), py = cy - dy * (SL + 1) + ry * (RW + 1.2);
        if (rl === 'light') { const st = lightSt(i, j, ax), face = (CX - cx) * -dx + (CY - cy) * -dy > 0; bill(px, py, 0, (x, y, k) => lightB(face ? st : '', x, y, k)); }
        else if (rl === 'reg') { if (q === 0) { const st = lightSt(i, j, 'v'); bill(cx + RW + 1.5, cy + RW + 1.5, 0, (x, y, k) => regB(st, x, y, k)); } }
        else bill(px, py, 0, (x, y, k) => sign(rl, x, y, k));
        const t2 = ['limit50', 'nopark', 'cross', 'limit50'][(hs(i, j, q) * 4) | 0];
        bill(cx - dx * (SL + 26) + rx * (RW + 1.2), cy - dy * (SL + 26) + ry * (RW + 1.2), 0, (x, y, k) => sign(t2, x, y, k));
        if (hs(i, j, 11 + q) > .85) bill(cx - dx * (SL + 55) + rx * (RW + 1.5), cy - dy * (SL + 55) + ry * (RW + 1.5), 0, camB);
      }
    }
    for (let i = ci - 2; i < ci + 2; i++) for (let j = cj - 2; j < cj + 2; j++) {
      if (railB(i, j) || tunB(i, j) || lotB(i, j)) continue; const x0 = i * B + RW + 4, x1 = (i + 1) * B - RW - 4, y0 = j * B + RW + 4, y1 = (j + 1) * B - RW - 4;
      for (let t = 0; t < 5; t++) { const a = x0 + 10 + t * (x1 - x0 - 20) / 4, b = y0 + 10 + t * (y1 - y0 - 20) / 4; for (const [px, py] of [[a, y0], [a, y1], [x0, b], [x1, b]]) { if (Math.hypot(px - CX, py - CY) > 120) continue; bill(px, py, 0, (t + i + j) % 2 ? ((t * 7 + i * 3 + j) % 3 === 0 ? firB : treeB) : lampB); } }
    }
    for (const p of peds) bill(p.x, p.y, 0, (x, y, k) => pedB(p, x, y, k));
    for (const p of parts) bill(p.x, p.y, p.z, (x, y, k) => { if (p.s) circ(x, y, .1 * k + .5, '#ffb030'); else { X.globalAlpha = Math.max(0, p.l / p.m); circ(x, y, (.3 + (1 - p.l / p.m) * .9) * k, '#777'); X.globalAlpha = 1; } });
  }
  world5(mini, ci, cj); city6(mini, ci, cj);
  L.sort((a, b) => b.d - a.d).forEach(o => o.p ? fill(o.p, o.c) : o.f());
  if (fog) { X.fillStyle = 'rgba(200,204,208,.22)'; X.fillRect(0, 0, w, h); }
  if (nf > 0) { X.fillStyle = 'rgba(4,8,30,' + .7 * nf + ')'; X.fillRect(0, 0, w, h); }
  if (tk) { X.fillStyle = 'rgba(0,0,0,.45)'; X.fillRect(0, 0, w, h); }
  if (S.lights && !mini) beams(w, h, nf);
  if (!mini && wet && sn !== 2) { X.fillStyle = 'rgba(190,200,215,.15)'; X.fillRect(0, 0, w, h); X.strokeStyle = 'rgba(200,215,255,.5)'; X.beginPath(); for (let i = 0; i < (S.wipers ? 30 : 110); i++) { const x = Math.random() * w, y = Math.random() * h; X.moveTo(x, y); X.lineTo(x - 4, y + 14); } X.stroke(); }
  if (!mini && S.wipers) { const an = PI * (.15 + .7 * (.5 + .5 * Math.sin(S.time * 5))); X.strokeStyle = '#000'; X.lineWidth = 5; X.beginPath(); X.moveTo(w * .5, h); X.lineTo(w * .5 + Math.cos(PI + an) * h * .8, h + Math.sin(PI + an) * h * .8); X.stroke(); }
  if (!mini) screen5(w, h);
}


/* ---------- тунель v5.1: пагорб + труба; все полігони йдуть у відсортований список L ---------- */
function tq(a, b, c, d, rgb, sh, bias) {
  const p = proj([a, b, c, d]); if (!p) return;
  const dd = Math.hypot(CX - (a[0] + b[0] + c[0] + d[0]) / 4, CY - (a[1] + b[1] + c[1] + d[1]) / 4) + (bias || 0);
  L.push({ d: dd, p, c: fogc(rgb, sh, dd) });
}
function tqs(a, b, c, d, rgb, sh, nu, nv, vr, bias) {
  const P = (u, v) => [0, 1, 2].map(k => (1 - u) * (1 - v) * a[k] + u * (1 - v) * b[k] + u * v * c[k] + (1 - u) * v * d[k]);
  for (let p = 0; p < nu; p++) for (let q = 0; q < nv; q++) { const t = 1 + (hs(p * 3 + a[0] | 0, q * 5 + a[1] | 0, 12) - .5) * (vr || 0); tq(P(p / nu, q / nv), P((p + 1) / nu, q / nv), P((p + 1) / nu, (q + 1) / nv), P(p / nu, (q + 1) / nv), rgb, sh * t, bias); }
}
const tubeAt = (x, y, m) => { const i = Math.round(x / B), j = Math.floor(y / B), ry = y - j * B; return hs(i, j, 22) > .93 && Math.abs(x - i * B) < RW + .3 && ry > RW + 2 + m && ry < B - RW - 2 - m ? i + ',' + j : null; };
function tunnel5(cx, cy) {
  const y0 = cy + RW + 2, y1 = cy + B - RW - 2, H = 7, HC = 5.2, HW = B - RW, TW = 30;
  const inside = Math.abs(CX - cx) < RW + .3 && CY > y0 - 1 && CY < y1 + 1;
  const gr = S.season === 2 ? [225, 232, 236] : S.season === 1 ? [150, 125, 60] : [88, 135, 78];
  if (inside) {
    for (let y = y0, n = 0; y < y1; y += 6, n++) {
      const yb = Math.min(y + 6, y1), wc = n % 2 ? [150, 150, 156] : [160, 160, 166];
      for (const e of [-1, 1]) {
        const x = cx + e * RW;
        tq([x, y, 0], [x, yb, 0], [x, yb, .9], [x, y, .9], [60, 60, 66], .9);
        tq([x, y, .9], [x, yb, .9], [x, yb, 1.15], [x, y, 1.15], [225, 190, 50], 1);
        tq([x, y, 1.15], [x, yb, 1.15], [x, yb, HC], [x, y, HC], wc, .9);
      }
      tq([cx - RW, y, HC], [cx + RW, y, HC], [cx + RW, yb, HC], [cx - RW, yb, HC], [88, 88, 95], .8);
    }
    for (let y = y0 + 6; y < y1; y += 14) {
      tq([cx - .8, y, HC - .03], [cx + .8, y, HC - .03], [cx + .8, y + .6, HC - .03], [cx - .8, y + .6, HC - .03], [255, 245, 200], 1, -3);
      bill(cx, y, HC - .2, (x, yy, k) => glow(x, yy, 1.8 * k, 'rgba(255,230,160,.8)'));
    }
    return;
  }
  for (const e of [-1, 1]) {
    if ((CX - cx - e * HW) * e * H + CZ * (HW - TW) <= 0) continue;
    tqs([cx + e * HW, y0, 0], [cx + e * HW, y1, 0], [cx + e * TW, y1, H], [cx + e * TW, y0, H], gr, .85, 10, 6, .16, 0);
  }
  if (CZ > H) tqs([cx - TW, y0, H], [cx - TW, y1, H], [cx + TW, y1, H], [cx + TW, y0, H], gr, 1, 10, 6, .14, 0);
  for (const fy of [y0, y1]) {
    if (fy === y0 ? CY >= y0 : CY <= y1) continue;
    const cn = [140, 140, 146];
    tqs([cx - HW, fy, 0], [cx - RW, fy, 0], [cx - RW, fy, H], [cx - TW, fy, H], cn, .85, 6, 3, .08, 0);
    tqs([cx + RW, fy, 0], [cx + HW, fy, 0], [cx + TW, fy, H], [cx + RW, fy, H], cn, .85, 6, 3, .08, 0);
    tq([cx - RW, fy, HC], [cx + RW, fy, HC], [cx + RW, fy, H], [cx - RW, fy, H], [118, 118, 124], .85);
    tq([cx - RW, fy, 0], [cx + RW, fy, 0], [cx + RW, fy, HC], [cx - RW, fy, HC], [12, 12, 16], 1);
    tq([cx - RW - .5, fy, HC], [cx + RW + .5, fy, HC], [cx + RW + .5, fy, HC + .5], [cx - RW - .5, fy, HC + .5], [225, 190, 50], 1, -1);
    bill(cx, fy + (fy === y0 ? -.7 : .7), H + .1, (x, y, k) => { if (k < 1) return; X.fillStyle = '#14406e'; X.fillRect(x - 3 * k, y - 1.5 * k, 6 * k, 1.5 * k); txt('ТУНЕЛЬ', x, y - .75 * k, .72 * k, '#fff'); });
  }
}


/* ---------- v5.2: парковки, ТЦ, сквери, вивіски, ялинки, сюрпризи ---------- */
const lotB = (i, j) => hs(i, j, 61) > .78 && !railB(i, j) && !tunB(i, j) && !isWater(i, j) && !(hs(i, j, 8) > .88) && (dist_(i, j) === 'center' || dist_(i, j) === 'normal');
const mallB = (i, j) => lotB(i, j) && hs(i, j, 62) > .5;
const parkB = (i, j) => hs(i, j, 65) > .86 && !lotB(i, j) && !railB(i, j) && !tunB(i, j) && !isWater(i, j) && dist_(i, j) !== 'industry' && !(hs(i, j, 8) > .88);
function lotAt(x, y) { const i = Math.floor(x / B), j = Math.floor(y / B); if (!lotB(i, j)) return null; const mx = x - i * B, my = y - j * B; if (mx < RW || mx > B - RW || my < RW || my > B - RW) return null; return { i, j, mx, my }; }
function mallSolid(x, y) { const l = lotAt(x, y); return !!l && mallB(l.i, l.j) && l.mx > RW + 10 && l.mx < B - RW - 10 && l.my > B - RW - 44 && l.my < B - RW - 6; }
const LOTS = {};
function lotSpots(i, j) {
  const k = i + ',' + j; if (LOTS[k]) return LOTS[k];
  const a = [], x0 = i * B + RW, yb = (j + 1) * B - RW - (mallB(i, j) ? 52 : 0); let y = j * B + RW + 3, r = 0;
  while (y + 5 <= yb - 2) {
    for (let n = 0; n < 27; n++) { const x = x0 + 17 + 2.7 * n, o = hs(i * 31 + n, j * 17 + r, 63) > .2, q = hs(i * 13 + n, j * 7 + r, 64); a.push({ x, y: y + 2.5, n, o, c: o ? { x, y: y + 2.5, h: r % 2 ? PI : 0, l: 4.4, w: 1.8, v: 0, ty: q > .9 ? 2 : q > .72 ? 1 : 0, col: COLS[(q * 100 | 0) % 8], brake: false, dmg: 0, lot: 1 } : null }); }
    y += 5; if (r % 2 === 0) y += 6.5; r++;
  }
  return LOTS[k] = a;
}
function lotStat() { const ci = Math.floor(S.x / B), cj = Math.floor(S.y / B); for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) if (lotB(i, j)) for (const s of lotSpots(i, j)) if (s.c && Math.hypot(s.x - S.x, s.y - S.y) < 110) STAT.push(s.c); }
function firB(x, y, k) { if (k < 1.5) return; X.fillStyle = '#5a3a1a'; X.fillRect(x - .1 * k, y - .9 * k, .2 * k, .9 * k); const sn = S.season === 2; for (let q = 0; q < 4; q++) { const w = (1.5 - q * .3) * k, yb = y - (.8 + q * 1.3) * k; X.fillStyle = sn ? (q % 2 ? '#e8eef0' : '#cfdde0') : q % 2 ? '#1f5a34' : '#256b3c'; X.beginPath(); X.moveTo(x - w, yb); X.lineTo(x + w, yb); X.lineTo(x, yb - 1.9 * k); X.fill(); } }
const MALLN = ['ТРЦ «Галактика»', 'ТЦ «Мега-Сіті»', 'ТРЦ «Аврора»', 'ТЦ «Дніпро Молл»', 'ТРЦ «Оазис»'], MALLC = [[205, 90, 60], [70, 130, 190], [150, 70, 160], [60, 160, 120], [225, 175, 50]];
const SHOPS0 = [['🛒 Фреш Маркет', '#2e8b3d'], ['💊 Аптека 24', '#1f9d8b'], ['☕ Кав’ярня Лате', '#7a4a2b'], ['🍕 Піца Мама', '#c0392b'], ['📱 Техно-Лайф', '#2a6cf0'], ['👕 Модний Дім', '#8e44ad'], ['🥖 Пекарня', '#d98e2b'], ['🏦 Банк Захід', '#16467a'], ['💈 Барбершоп', '#333'], ['📚 Книгарня', '#a0522d']];
const SHOPS = SHOPS0.map(q => [q[0], q[1], [1, 3, 5].map(k => parseInt(q[1].substr(k, 2), 16))]);
function shopSign(s, x, y, k) { if (k < 1.3) return; const w = 6.6 * k, h = 1.15 * k; if (nightV > .25) glow(x, y - h / 2, 4.5 * k, s[1] + '88'); X.fillStyle = '#1a1a1e'; X.fillRect(x - w / 2 - .08 * k, y - h - .08 * k, w + .16 * k, h + .16 * k); X.fillStyle = s[1]; X.fillRect(x - w / 2, y - h, w, h); X.fillStyle = 'rgba(255,255,255,.16)'; X.fillRect(x - w / 2, y - h, w, h * .3); txt(s[0], x + .03 * k, y - h / 2 + .03 * k, .5 * k, 'rgba(0,0,0,.45)'); txt(s[0], x, y - h / 2, .5 * k, '#fff'); }
function shopFront(i, j, vert, f, t, side, n) {
  const sh = SHOPS[(hs(i * 7 + n, j * 5 + n, 66) * SHOPS.length) | 0], P = (tt, z, off) => vert ? [f + side * off, t + tt, z] : [t + tt, f + side * off, z], ni = night() > .3;
  const mid = P(4.5, 0, 0); if (Math.hypot(mid[0] - CX, mid[1] - CY) > 75 || ((vert ? CX : CY) - f) * side <= 0) return;
  tq(P(.8, .35, .06), P(8.2, .35, .06), P(8.2, 2.7, .06), P(.8, 2.7, .06), ni ? [255, 222, 150] : [70, 105, 135], 1, -1);
  tq(P(5.9, .05, .1), P(7.9, .05, .1), P(7.9, 2.5, .1), P(5.9, 2.5, .1), [38, 42, 52], 1, -1.5);
  for (let q = 0; q < 4; q++) tq(P(.4 + q * 2.1, 2.95, .08), P(2.5 + q * 2.1, 2.95, .08), P(2.5 + q * 2.1, 2.4, 1.5), P(.4 + q * 2.1, 2.4, 1.5), q % 2 ? [244, 244, 244] : sh[2], .95, -1.8);
  bill(mid[0] + (vert ? side * .4 : 0), mid[1] + (vert ? 0 : side * .4), 3.1, (x, y, k) => shopSign(sh, x, y, k));
}
function lotDraw(i, j, x0, x1, y0, y1, dd, mini) {
  const mall = mallB(i, j); rect(x0, y0, x1, y1, S.season === 2 ? '#9aa0a6' : '#3d3d42', .015);
  if (!mini && dd < 170) {
    for (const s of lotSpots(i, j)) if (Math.hypot(s.x - CX, s.y - CY) < 70) { rect(s.x - 1.41, s.y - 2.5, s.x - 1.29, s.y + 2.5, '#ddd', .025); if (s.n === 26) rect(s.x + 1.29, s.y - 2.5, s.x + 1.41, s.y + 2.5, '#ddd', .025); }
    for (let y = y0 + 10; y < y1 - (mall ? 44 : 4); y += 24) for (const x of [x0 + 7, x1 - 7]) if (Math.hypot(x - CX, y - CY) < 100) bill(x, y, 0, lampB);
    if (Math.hypot(x0 - CX, y0 - CY) < 130) bill(x0 + 2, y0 + 3, 0, (x, y, k) => sign('parking', x, y, k));
  }
  if (!mall) return;
  const a = x0 + 10, b = x1 - 10, ya = y1 - 44, yb = y1 - 6, cm = (a + b) / 2, cn = (ya + yb) / 2, c = MALLC[(hs(i, j, 67) * 5) | 0], nm = MALLN[(hs(i, j, 68) * 5) | 0], dk = c.map(v => v * .72 | 0), lt = c.map(v => Math.min(255, v * 1.12 + 20)), ni = night();
  rect(a - 3, ya - 7, b + 3, ya, '#bdb6a6', .02);
  box(cm, cn, 0, b - a, yb - ya, 0, 14, c, 0, !mini); box(cm, cn, 0, b - a + 1.2, yb - ya + 1.2, 14, 15.2, dk, -.5);
  if (!mini && Math.hypot(cm - CX, cn - CY) < 170) { box(cm - 12, cn - 8, 0, 14, 10, 15.2, 17, [150, 152, 158], -.7); box(cm + 14, cn + 6, 0, 10, 8, 15.2, 16.5, [150, 152, 158], -.7); }
  if (CY < ya) {
    tqs([a, ya - .06, 0], [b, ya - .06, 0], [b, ya - .06, 9.5], [a, ya - .06, 9.5], ni > .3 ? [255, 225, 150] : [52, 92, 118], 1, 8, 2, .1, -2.5);
    tq([a, ya - .08, 9.5], [b, ya - .08, 9.5], [b, ya - .08, 11.4], [a, ya - .08, 11.4], lt, 1, -2.6);
    tq([a, ya - .08, 12.4], [b, ya - .08, 12.4], [b, ya - .08, 13.2], [a, ya - .08, 13.2], dk, 1, -2.6);
    if (!mini) for (let x = a + 1; x < b; x += 9) box(x, ya - .5, 0, 1.1, 1.1, 0, 9.6, [244, 244, 248], -1.6);
    tq([cm - 7, ya - .12, 0], [cm + 7, ya - .12, 0], [cm + 7, ya - .12, 4.6], [cm - 7, ya - .12, 4.6], ni > .3 ? [255, 240, 190] : [38, 70, 96], 1, -3.2);
    box(cm, ya - 3, 0, 18, 6, 5, 5.5, [236, 236, 240], -1.2); for (const e of [-8, 8]) box(cm + e, ya - 5.6, 0, .6, .6, 0, 5, [225, 225, 230], -1.3);
    bill(cm, ya - .8, 15.5, (x, y, k) => { if (k < .8) return; const w = 16 * k, h = 2.8 * k; if (ni > .25) glow(x, y - h / 2, 11 * k, 'rgba(255,225,150,.45)'); X.fillStyle = '#0d0d12'; X.fillRect(x - w / 2 - .15 * k, y - h - .15 * k, w + .3 * k, h + .3 * k); X.fillStyle = 'rgb(' + c + ')'; X.fillRect(x - w / 2, y - h, w, h); txt(nm, x, y - h / 2, 1.05 * k, '#fff'); });
  }
  if (!mini) for (const fx of [a + 2, b - 2]) { box(fx, ya - 5, 0, .15, .15, 0, 9, [200, 200, 205], -1); box(fx + .7, ya - 5, 0, 1.3, .06, 7.6, 8.9, c, -1.2); }
}
function parkDraw(i, j, x0, x1, y0, y1, dd, mini) {
  const a = x0 + 12, b = x1 - 12, c = y0 + 12, d = y1 - 12, mx = (a + b) / 2, my = (c + d) / 2, sn = S.season;
  rect(a, c, b, d, sn === 2 ? '#eef3f6' : sn === 1 ? '#9a8a3a' : '#4f8a45', .02); rect(mx - 1.2, c, mx + 1.2, d, '#cdbf94', .025); rect(a, my - 1.2, b, my + 1.2, '#cdbf94', .025);
  flat(Array.from({ length: 18 }, (_, k) => [mx + 18 + Math.cos(k * TAU / 18) * 11, my + 18 + Math.sin(k * TAU / 18) * 8, .03]), '#2f78b5');
  if (mini || dd > 150) return;
  for (let x = a + 5; x < b; x += 10) for (const y of [c, d]) box(x, y, 0, 10, .2, 0, 1, [235, 235, 235], 0);
  for (let y = c + 5; y < d; y += 10) for (const x of [a, b]) box(x, y, 0, .2, 10, 0, 1, [235, 235, 235], 0);
  box(mx, my, 0, 3, 3, 0, .7, [200, 200, 205], 0);
  bill(mx, my, .8, (x, y, k) => { if (k < 2) return; X.strokeStyle = 'rgba(180,220,255,.9)'; X.lineWidth = Math.max(1, .12 * k); X.beginPath(); X.moveTo(x, y); X.lineTo(x, y - 1.6 * k); X.stroke(); circ(x, y - 1.7 * k, .2 * k, '#cfe8ff'); });
  for (const [bx, by] of [[6, -2.5], [-6, 2.5], [2.5, 6], [-2.5, -6]]) box(mx + bx, my + by, bx ? 0 : PI / 2, 2.2, .7, 0, .5, [110, 70, 40], 0);
  for (let p = 0; p < 5; p++) for (let q = 0; q < 5; q++) { const x = a + 8 + p * 16, y = c + 8 + q * 16; if (Math.abs(x - mx) < 4 || Math.abs(y - my) < 4 || Math.hypot(x - mx - 18, y - my - 18) < 14 || Math.hypot(x - CX, y - CY) > 100) continue; bill(x, y, 0, (p + q) % 3 === 0 ? firB : treeB); }
}
function city6(mini, ci, cj) {
  const mr = mini ? 150 : 300;
  for (let i = ci - 3; i <= ci + 3; i++) for (let j = cj - 3; j <= cj + 3; j++) {
    const x0 = i * B + RW, x1 = (i + 1) * B - RW, y0 = j * B + RW, y1 = (j + 1) * B - RW, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dd = Math.hypot(mx - CX, my - CY);
    if (dd > mr) continue;
    if (lotB(i, j)) lotDraw(i, j, x0, x1, y0, y1, dd, mini);
    else if (parkB(i, j)) parkDraw(i, j, x0, x1, y0, y1, dd, mini);
    else if (!mini && dd < 120 && !railB(i, j) && !tunB(i, j) && !isWater(i, j) && !(hs(i, j, 8) > .88) && ['center', 'normal'].includes(dist_(i, j))) {
      const sp = hs(i, j, 2) > .5;
      if (sp) for (let y = y0 + 14, n = 0; y + 9 < y1 - 12; y += 10, n++) { shopFront(i, j, true, mx - 38, y, -1, n); shopFront(i, j, true, mx + 38, y, 1, n + 9); }
      else for (let x = x0 + 14, n = 0; x + 9 < x1 - 12; x += 10, n++) { shopFront(i, j, false, my - 38, x, -1, n); shopFront(i, j, false, my + 38, x, 1, n + 9); }
    }
  }
  if (DR.car && Math.hypot(DR.car.x - CX, DR.car.y - CY) < 220) { carItems(DR.car, mini); const d = doorObj(); box(d.x, d.y, d.h, .12, 1.1, .35, 1.15, DR.car.col, -.5); }
}
/* ---------- сюрпризи: двері припаркованого авто і різке гальмування ---------- */
const DR = { car: null, t0: 0, open: 0, warned: false };
function doorObj() { const c = DR.car, f = [Math.sin(c.h), Math.cos(c.h)], r = [Math.cos(c.h), -Math.sin(c.h)], a = DR.open, L1 = 1.1, hx = c.x + f[0] * c.l * .1 - r[0] * c.w / 2, hy = c.y + f[1] * c.l * .1 - r[1] * c.w / 2, vx = -f[0] * L1 * Math.cos(a) - r[0] * L1 * Math.sin(a), vy = -f[1] * L1 * Math.cos(a) - r[1] * L1 * Math.sin(a); return { x: hx + vx / 2, y: hy + vy / 2, h: Math.atan2(vx, vy), l: L1, w: .3 }; }
function doorEvent() {
  const f = [Math.sin(S.h), Math.cos(S.h)], vert = Math.abs(f[1]) > Math.abs(f[0]); let x, y, h;
  if (vert) { x = Math.round(S.x / B) * B + (f[1] > 0 ? 1 : -1) * 5.9; y = S.y + f[1] * 55; h = f[1] > 0 ? 0 : PI; } else { y = Math.round(S.y / B) * B - (f[0] > 0 ? 1 : -1) * 5.9; x = S.x + f[0] * 55; h = f[0] > 0 ? PI / 2 : -PI / 2; }
  const u = ((vert ? y : x) % B + B) % B; if (u < 22 || u > B - 22 || !onRoad(x, y) || segKind(x, y) || railB(Math.floor(x / B), Math.floor(y / B))) return;
  DR.car = { x, y, h, l: 4.4, w: 1.8, v: 0, ty: 0, col: COLS[Math.random() * 8 | 0], brake: false, dmg: 0 }; DR.t0 = 0; DR.open = 0; DR.warned = false; DR.born = S.time;
}
function slamEvent() {
  const f = [Math.sin(S.h), Math.cos(S.h)]; let best = null, bd = 99;
  for (const c of cars) { if (c.cr || c.cyc || TY[c.ty].amb) continue; const dx = c.x - S.x, dy = c.y - S.y, fw = dx * f[0] + dy * f[1], lat = Math.abs(dx * f[1] - dy * f[0]); if (fw > 14 && fw < 45 && lat < 2.6 && Math.abs(angd(c.h, S.h)) < .6 && fw < bd) { best = c; bd = fw; } }
  if (best) { best.slam = S.time + 2.6; toast('⚠ Попереду різко гальмують!', 'bad'); }
}
function surprises(dt, sp) {
  for (const c of cars) if (c.slam) { if (c.slam > S.time) { c.v = Math.max(0, c.v - 16 * dt); c.brake = true; } else c.slam = 0; }
  if (!S.nextSu) S.nextSu = S.time + 35;
  if (S.time > S.nextSu && sp > 20 && !EX && !S.pol && !lotAt(S.x, S.y)) { S.nextSu = S.time + 50 + Math.random() * 60; if (Math.random() < .5 && !DR.car) doorEvent(); else slamEvent(); }
  const c = DR.car; if (!c) return;
  const dx = S.x - c.x, dy = S.y - c.y, dist = Math.hypot(dx, dy);
  if (dist < 24) { DR.open = Math.min(1.25, DR.open + dt * 2.6); if (!DR.warned) { DR.warned = true; toast('🚪 Водій відчинив двері!', 'bad'); } }
  if (S.time - DR.born > 70 || (dist > 30 && dx * Math.sin(S.h) + dy * Math.cos(S.h) > 0)) { DR.car = null; return; }
  const hit = o => obb(PL(), o) && (o !== c || true);
  if (hit(c) || hit(doorObj())) { const hard = Math.abs(S.speed); S.x = S.px; S.y = S.py; S.h = S.ph0; S.speed *= -.2; if (can('dorhit', 1.5)) { S.shake = Math.min(1, .3 + hard / 20); S.flash = S.shake * .8; thud(); if (hard > 4) hurt(Math.min(20, 3 + hard * .5)); fine(10, 'Зіткнення з авто / відчиненими дверима!'); } }
}

/* ---------- приладова панель ---------- */
function gauge(c, cx, cy, r, max, val, step, lab, red, unit) {
  c.fillStyle = '#0b0f14'; c.strokeStyle = '#666'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
  const a0 = .75 * PI, a1 = 2.25 * PI;
  for (let v = 0; v <= max; v += step) { const a = a0 + (a1 - a0) * v / max; c.strokeStyle = red && v >= red ? '#e33' : '#ddd'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .82, cy + Math.sin(a) * r * .82); c.lineTo(cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); c.stroke(); c.fillStyle = '#ddd'; c.font = '11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab ? v / 1000 : v, cx + Math.cos(a) * r * .68, cy + Math.sin(a) * r * .68); }
  c.fillStyle = '#9ab'; c.fillText(unit, cx, cy + r * .5);
  const a = a0 + (a1 - a0) * Math.min(val, max) / max; c.strokeStyle = '#f33'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * .85, cy + Math.sin(a) * r * .85); c.stroke(); c.fillStyle = '#ccc'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
}
const gc = $('gauges').getContext('2d');
let stnTxt = '';
function nearStn() {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B); let best = null;
  for (let i = ci - 5; i <= ci + 5; i++) for (let j = cj - 5; j <= cj + 5; j++) if (hs(i, j, 7) > .82) { const x = i * B - RW - 4.2, y = j * B + 31.5, d = Math.hypot(x - S.x, y - S.y); if (!best || d < best.d) best = { d, a: Math.atan2(x - S.x, y - S.y) }; }
  if (!best) return ''; const rel = (angd(best.a, S.h) + TAU) % TAU; return '⛽ АЗС: ' + Math.round(best.d) + ' м ' + ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'][Math.round(rel / (PI / 4)) % 8];
}
function drawDash() {
  gc.clearRect(0, 0, 420, 190); gauge(gc, 105, 100, 80, 200, Math.abs(S.speed), 20, false, 0, 'км/год'); gauge(gc, 315, 100, 70, 8000, S.rpm, 1000, true, 6500, '×1000 об/хв');
  gc.font = '18px sans-serif'; gc.textAlign = 'center'; gc.textBaseline = 'middle'; const bl = S.blink < .45;
  gc.fillStyle = (S.sL || S.haz) && bl ? '#3f3' : '#232'; gc.fillText('◀', 150, 18); gc.fillStyle = (S.sR || S.haz) && bl ? '#3f3' : '#232'; gc.fillText('▶', 270, 18);
  gc.fillStyle = S.lights ? '#3cf' : '#223'; gc.fillText('💡', 190, 18); gc.fillStyle = S.belt ? '#232' : '#f33'; gc.fillText('🔒', 230, 18);
  gc.fillStyle = S.hb ? '#f33' : '#322'; gc.fillText('(P)', 210, 165); gc.fillStyle = S.on ? '#232' : '#fa0'; gc.fillText('ENG', 150, 165);
  gc.fillStyle = '#fff'; gc.font = 'bold 34px sans-serif'; gc.fillText(S.mode === 'manual' ? (S.gear === -1 ? 'R' : S.gear === 0 ? 'N' : S.gear) : S.ag, 210, 110);
  gc.fillStyle = '#333'; gc.fillRect(160, 176, 100, 10); gc.fillStyle = S.fuel < 8 ? '#f33' : '#3c3'; gc.fillRect(160, 176, 100 * S.fuel / S.car.fuel, 10); gc.fillStyle = '#fff'; gc.font = '10px sans-serif'; gc.fillText('⛽ ' + S.fuel.toFixed(0) + ' л', 210, 181);
  gc.fillStyle = '#333'; gc.fillRect(280, 176, 100, 10); gc.fillStyle = S.dmg > 60 ? '#f33' : '#fa0'; gc.fillRect(280, 176, S.dmg, 10); gc.fillStyle = '#fff'; gc.fillText('🔧 ' + S.dmg.toFixed(0) + '%', 330, 181);
  $('wheel').style.transform = 'rotate(' + S.steer * 140 + 'deg)';
}

/* =====================================================================
   ВЕРСІЯ 5: меню ситуацій, екзамен з паркування, СТО і поломки,
   пробки, самокати, документи, лід і листя, життя міста, звуки
   ===================================================================== */
const walkers = [], flakes = [];
let EX = null;
S.br = { hl: false, hr: false, glass: false, bumper: false, pull: false };
const BRN = { hl: 'ліва фара', hr: 'права фара', glass: 'лобове скло', bumper: 'бампер', pull: 'розвал (тягне вбік)' };
const rnd_ = a => a[Math.random() * a.length | 0];

/* ---------- місця, куди можна заїхати з дороги ---------- */
const cell = (x, y) => { const i = Math.round(x / B), j = Math.floor(y / B); return { i, j, rx: x - i * B, ry: y - j * B }; };
const hasSTO = (i, j) => hs(i, j, 80) > .85 && !(hs(i, j, 9) > .93);
function inSTO(x, y) { const c = cell(x, y); return hasSTO(c.i, c.j) && c.rx < -RW - .3 && c.rx > -RW - 8.5 && c.ry >= 66 && c.ry <= 80; }
function inPar(x, y) { const c = cell(x, y); return hs(c.i, c.j, 60) > .8 && c.rx > RW - .2 && c.rx < RW + 3.8 && c.ry > 64 && c.ry < 92; }
function offOk(x, y) {
  if (lotAt(x, y)) return true;
  const c = cell(x, y), edge = c.ry >= 23 && c.ry <= 40;
  if (inPar(x, y) || inSTO(x, y)) return true;
  if (hs(c.i, c.j, 1) > .6 && edge && c.rx > RW - .2 && c.rx < RW + 7) return true;
  return hs(c.i, c.j, 7) > .82 && edge && c.rx < -RW + .2 && c.rx > -RW - 8.5;
}

/* ---------- точні зіткнення з нерухомими перешкодами (прямокутники) ---------- */
function corners(a) { const s = Math.sin(a.h), c = Math.cos(a.h), w = a.w / 2, l = a.l / 2; return [[-w, l], [w, l], [w, -l], [-w, -l]].map(([r, f]) => [a.x + c * r + s * f, a.y - s * r + c * f]); }
function obb(a, b) {
  if (Math.hypot(a.x - b.x, a.y - b.y) > (a.l + b.l) / 2 + 1) return false;
  const A = corners(a), Bc = corners(b);
  for (const h of [a.h, a.h + PI / 2, b.h, b.h + PI / 2]) {
    const ux = Math.sin(h), uy = Math.cos(h), p = A.map(q => q[0] * ux + q[1] * uy), r = Bc.map(q => q[0] * ux + q[1] * uy);
    if (Math.max(...p) < Math.min(...r) || Math.max(...r) < Math.min(...p)) return false;
  }
  return true;
}
function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); }
function gapTo(a, b) { const A = corners(a), Bc = corners(b); let m = 99; for (let k = 0; k < 4; k++) for (let n = 0; n < 4; n++) m = Math.min(m, segDist(A[k], Bc[n], Bc[(n + 1) % 4]), segDist(Bc[k], A[n], A[(n + 1) % 4])); return m; }

/* ---------- лід ---------- */
const iceAt = (i, k, ax) => hs(i, k, ax ? 90 : 91) > .8;
function onIce(x, y) {
  if (S.season !== 2) return false;
  const i = Math.round(x / B), j = Math.round(y / B);
  if (Math.abs(x - i * B) < RW) { const k = Math.floor(y / 24); return iceAt(i, k, true) && y - k * 24 < 10; }
  if (Math.abs(y - j * B) < RW) { const k = Math.floor(x / 24); return iceAt(j, k, false) && x - k * 24 < 10; }
  return false;
}

/* ---------- звуки ---------- */
function tone(f, d, ty, v, delay, f2) {
  if (!AC || S.mute) return;
  try { const o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime + (delay || 0); o.type = ty || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a); a.connect(AC.destination); o.start(t); o.stop(t + d); } catch (e) { }
}
function noise(d, freq, v, type) {
  if (!AC || S.mute) return;
  try { const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), q = b.getChannelData(0); for (let k = 0; k < n; k++) q[k] = (Math.random() * 2 - 1) * (1 - k / n); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = b; f.type = type || 'bandpass'; f.frequency.value = freq; a.gain.value = v; s.connect(f); f.connect(a); a.connect(AC.destination); s.start(); } catch (e) { }
}
const volAt = (x, y, m) => Math.max(0, 1 - Math.hypot(x - S.x, y - S.y) / (m || 90));
function honk(x, y) { const v = .09 * volAt(x, y); if (v < .005) return; const f = 330 + Math.random() * 140; for (const t of [0, .28]) { tone(f, .2, 'sawtooth', v, t); tone(f * 1.26, .2, 'square', v * .5, t); } }
function tramBell(x, y) { const v = .12 * volAt(x, y); for (const t of [0, .22]) { tone(1320, .3, 'sine', v, t); tone(1980, .2, 'sine', v * .4, t); } }
function glassSnd() { for (let k = 0; k < 7; k++) tone(2200 + Math.random() * 3000, .12, 'triangle', .05, k * .03); noise(.35, 5000, .25, 'highpass'); }
function barkSnd(x, y) { const v = .14 * volAt(x, y, 40); if (v < .01) return; for (const t of [0, .25]) tone(480, .12, 'sawtooth', v, t, 220); }

/* ---------- пасажир ---------- */
function chat(key, list, wait) { return; if (EX || !can('c_' + key, wait) || !can('c_any', 5)) return; say(rnd_(list)); }
function passenger(dt, sp) {
  const accel = (sp - (S.sp0 || 0)) / Math.max(dt, .001); S.sp0 = sp;
  if (accel < -28 && sp > 12 && S.shake < .1) { chat('brake', ['Ой! Гальмуй плавніше!', 'Моя кава!', 'Попереджай, коли так гальмуєш!'], 15); if (can('screech', 2.5)) noise(.45, 1700, .12); }
  if (Math.abs(S.steer) > .75 && sp > 32) chat('turn', ['Мене заносить на повороті!', 'Тихіше на поворотах!'], 18);
  if (S.horn && sp < 60) chat('horn', ['Навіщо сигналити? У місті це лише для запобігання ДТП.', 'Ой, голосно!'], 25);
  if (night() > .6 && sp > 5) chat('night', ['Вже темно. Перевір фари.', 'Вночі місто таке гарне!'], 200);
  if (raining() && S.season !== 2 && sp > 5) chat('rain', ['Дощить... Тримай більшу дистанцію.', 'Дорога мокра, гальмівний шлях довший.'], 120);
  if (S.season === 2 && sp > 20) chat('snow', ['Зима! Тільки без різких рухів.', 'Обережно, десь може бути лід.'], 150);
  if (S.season === 1 && sp > 5) chat('leaf', ['Яке гарне листя! Але мокре листя слизьке.'], 220);
  if (onIce(S.x, S.y) && sp > 15) chat('ice', ['Ми на льоду! Не смикай кермо!', 'Ожеледь! Тихенько...'], 14);
  if (sp < .5 && S.on && !S.pol) { S.idle = (S.idle || 0) + dt; if (S.idle > 35) { S.idle = 0; chat('idle', ['Ми ще довго стоятимемо?', 'Може, вже поїдемо?'], 60); } } else S.idle = 0;
  if (S.dmg > 40) chat('dmg', ['Щось стукає під капотом. Поїхали на СТО.', 'Машині потрібен ремонт.'], 70);
  const c = cell(S.x, S.y), d = dist_(Math.floor(S.x / B), c.j);
  if (d !== S.dist) { S.dist = d; if (can('dist', 12)) { toast('📍 ' + DN[d]); chat('d_' + d, [DSAY[d]], 90); } }
}
const DN = { center: 'Центр', private: 'Приватний сектор', normal: 'Спальний район', industry: 'Промзона', water: 'Набережна' };
const DSAY = { center: 'Ми в центрі. Які висотки!', private: 'Приватний сектор. Тут можуть вибігти собаки.', normal: 'Спальний район. Обережно біля дворів.', industry: 'Промзона. Тут багато вантажівок.', water: 'Набережна! Подивись, яка вода.' };

/* ---------- поломки і СТО ---------- */
function breakPart(n) {
  if (n < 8) return;
  const free = Object.keys(S.br).filter(k => !S.br[k]); if (!free.length || Math.random() > Math.min(.9, n / 22)) return;
  const k = rnd_(free); S.br[k] = true; if (k === 'hl' || k === 'hr' || k === 'glass') glassSnd();
  setTimeout(() => toast('🔧 Поломка: ' + BRN[k] + '. Потрібне СТО', 'bad'), 900);
}
const broken = () => Object.keys(S.br).filter(k => S.br[k]);
function service(dt, sp) {
  if (!inSTO(S.x, S.y) || sp > 1) return;
  if (S.dmg <= 0 && !broken().length) { if (can('stook', 12)) toast('СТО: авто справне', 'ok'); return; }
  if (S.on) { if (can('stoeng', 4)) toast('СТО: заглуши двигун (I), щоб почати ремонт'); return; }
  S.rep = (S.rep || 0) + dt; S.dmg = Math.max(0, S.dmg - 14 * dt);
  if (can('ratchet', .5)) noise(.09, 900 + Math.random() * 900, .18);
  if (S.rep > 2) { S.rep = 0; const b = broken()[0]; if (b) { S.br[b] = false; toast('🔧 Відремонтовано: ' + BRN[b], 'ok'); } else if (S.dmg > 0) toast('Ремонт кузова...', 'ok'); }
  if (S.dmg <= 0 && !broken().length) { toast('✅ СТО: авто як нове!', 'ok'); say('Тепер машина як нова!'); }
}
function nearSTO() {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B); let best = null;
  for (let i = ci - 6; i <= ci + 6; i++) for (let j = cj - 6; j <= cj + 6; j++) if (hasSTO(i, j)) { const x = i * B - RW - 4, y = j * B + 73, d = Math.hypot(x - S.x, y - S.y); if (!best || d < best.d) best = { d, a: Math.atan2(x - S.x, y - S.y) }; }
  if (!best) return ''; const rel = (angd(best.a, S.h) + TAU) % TAU; return ' · 🔧 СТО: ' + Math.round(best.d) + ' м ' + ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'][Math.round(rel / (PI / 4)) % 8];
}

/* ---------- телепорт до ситуацій ---------- */
function findCell(pred) {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B);
  for (let r = 1; r < 90; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && pred(ci + a, cj + b)) return [ci + a, cj + b];
  return null;
}
const clean = (i, j) => !railB(i - 1, j) && !(hs(i, j, 9) > .93) && !tunB(i - 1, j) && !tunB(i, j);
const quiet = (i, j) => clean(i, j) && !(hs(i, j, 50) > .9) && rule(i, j, 'v') !== 'round';
function tp(x, y, h) {
  S.tpN = (S.tpN || 0) + 1; $('pass').style.opacity = 0;
  Object.assign(S, { x, y, px: x, py: y, h, speed: 0, steer: 0, inZ: false, ent: null, minSp: 99, pol: null, started: false, ambSp: 0, tLane: 0, tSp: 0, sL: false, sR: false, haz: false, k0: segKind(x, y), dist: dist_(Math.floor(x / B), Math.floor(y / B)) });
  S.nextAcc = S.time + 90; S.nextPol = S.time + 110; S.nextAmb = S.time + 70; S.nextJ = S.time + 25;
  cars.length = 0; trams.length = 0; TP = []; peds.length = 0; birds.length = 0; walkers.length = 0; parts.length = 0;
  if (S.mode === 'manual') { S.gear = 0; S.hb = true; } else { S.ag = 'D'; S.hb = false; }
}
function mkCar(ty, x, y, h, o) {
  const T = TY[ty], ax = Math.abs(Math.cos(h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(h)) : Math.sign(Math.sin(h)), p = ax === 'v' ? y : x, idx = Math.round((ax === 'v' ? x : y) / B), nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  const c = Object.assign({ ty, cyc: !!T.cyc, sbus: !!T.sbus, w: T.w, l: T.l, col: rnd_(COLS), cv: T.v, x, y, h, v: 0, axis: ax, dir, L: ax === 'v' ? x : y, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0 }, o); cars.push(c); return c;
}
function spawnJam(x, y) {
  mkCar(0, x, y + 30, .5, { cr: true, crt: 28 }); mkCar(2, x + .6, y + 36, -.6, { cr: true, crt: 28 });
  for (let k = 0; k < 5; k++) mkCar([0, 1, 2, 3, 6][k], x, y + 22 - k * 7.5, 0, { cv: 4, jam: 1 });
  toast('🚗🚗🚗 Пробка через ДТП! Увімкни Q і обережно об’їдь ліворуч', 'bad');
}
const SITS = [
  ['par', '🅿️ Екзамен: паралельна парковка'], ['bay', '🅿️ Екзамен: заднім ходом між авто'], ['round', '↻ Кругове перехрестя'], ['tram', '🚋 Трамвай і зупинка'],
  ['works', '🚧 Дорожні роботи'], ['sbus', '🚌 Шкільний автобус'], ['bikes', '🚲 Велосипедист і самокат'], ['jam', '🚗 Пробка і аварія'],
  ['police', '👮 Поліція: документи'], ['tunnel', '🚇 Тунель'], ['bridge', '🌉 Міст'], ['sto', '🔧 СТО (ремонт)'], ['gas', '⛽ АЗС'],
  ['center', '🏙 Центр'], ['private', '🏡 Приватний сектор'], ['industry', '🏭 Промзона'], ['water', '🌊 Набережна']
];
function goSit(id) {
  EX = null; $('exam').hidden = true;
  const at = (pred, fn) => { const c = findCell(pred); if (!c) { toast('Поруч не знайдено такого місця', 'bad'); return false; } fn(c[0] * B, c[1] * B, c[0], c[1]); return true; };
  const north = (cx, y) => tp(cx + LN, y, 0);
  if (id === 'par') startExam('par');
  else if (id === 'bay') startExam('bay');
  else if (id === 'round') at((i, j) => rule(i, j, 'v') === 'round' && clean(i, j) && clean(i, j - 1) && !(hs(i, j, 50) > .9) && !(hs(i, j - 1, 50) > .9), (cx, cy) => { north(cx, cy - 48); toast('Попереду коло: дай дорогу тим, хто вже на ньому'); });
  else if (id === 'tram') at((i, j) => hs(j, 0, 30) > .72 && quiet(i, j - 1) && clean(i, j), (cx, cy) => { north(cx, cy - 34); trams.push({ x: cx - 75, y: cy, dir: 1, v: 6, st: 0 }); toast('🚋 Трамвай зліва! Пропусти його перед коліями'); setTimeout(() => showQuiz('tram', true), 7000); });
  else if (id === 'works') at((i, j) => hs(i, j, 50) > .9 && clean(i, j) && rule(i, j, 'v') !== 'round', (cx, cy) => north(cx, cy + 20));
  else if (id === 'sbus') at(quiet, (cx, cy) => { north(cx, cy + 14); mkCar(9, cx + LN, cy + 40, 0, { bt: .3, cv: 7 }); toast('🚌 Шкільний автобус: біля нього не швидше 20 км/год'); });
  else if (id === 'bikes') at(quiet, (cx, cy) => { north(cx, cy + 14); mkCar(10, cx + LN + 2.2, cy + 34, 0, { cv: 4 }); mkCar(11, cx + LN + 2.2, cy + 52, 0, { cv: 5 }); toast('🚲🛴 Тримай боковий інтервал'); });
  else if (id === 'jam') at((i, j) => quiet(i, j) && quiet(i, j + 1), (cx, cy) => { north(cx, cy + 20); spawnJam(cx + LN, cy + 45); });
  else if (id === 'police') at(quiet, (cx, cy) => { north(cx, cy + 15); const x = cx + RW + .8, y = cy + 62; S.pol = { x, y, done: false, car: { ty: 7, w: 1.85, l: 4.6, col: [235, 235, 240], x: x + 1.8, y: y + 7, h: 0, brake: false, dmg: 0 } }; toast('👮 Інспектор показує жезлом: зупинись біля нього!', 'bad'); });
  else if (id === 'tunnel') at((i, j) => hs(i, j, 22) > .93 && !railB(i, j - 1) && !railB(i, j) && !tunB(i - 1, j - 1) && !(hs(i, j - 1, 50) > .9), (cx, cy) => north(cx, cy - 24));
  else if (id === 'bridge') at((i, j) => isWater(i - 1, j) && isWater(i, j) && clean(i, j) && clean(i, j - 1), (cx, cy) => north(cx, cy - 24));
  else if (id === 'sto') at((i, j) => hasSTO(i, j) && quiet(i, j), (cx, cy) => { tp(cx - LN, cy + 100, PI); toast('СТО праворуч: заїдь на синій майданчик і заглуши двигун'); });
  else if (id === 'gas') at((i, j) => hs(i, j, 7) > .82 && quiet(i, j), (cx, cy) => { tp(cx - LN, cy + 60, PI); toast('АЗС праворуч: заїдь і заглуши двигун'); });
  else at((i, j) => dist_(i, j) === id && dist_(i - 1, j) === id && clean(i, j) && (id !== 'water' || (isWater(i, j) && !isWater(i - 1, j))), (cx, cy) => { north(cx, cy + 20); toast('📍 ' + DN[id]); say(DSAY[id]); });
}
function openSit() { if (!S.run || !$('quiz').hidden) return; const o = $('sit'); o.hidden = !o.hidden; S.paused = !o.hidden; }
function closeSit() { $('sit').hidden = true; S.paused = false; }
function tow() {
  const c = findCell((i, j) => hasSTO(i, j) && quiet(i, j)); if (!c) return;
  closeSit(); EX = null; $('exam').hidden = true; tp(c[0] * B - RW - 4, c[1] * B + 73, PI); S.on = false;
  S.score -= 10; $('score').textContent = 'Бали: ' + S.score; toast('Евакуатор доставив авто на СТО (−10)');
}

/* ---------- екзамен з паркування ---------- */
function startExam(type, same) {
  const c = same ? same : type === 'par' ? findCell((i, j) => hs(i, j, 60) > .8 && quiet(i, j) && !(hs(i, j, 80) > .85)) : findCell((i, j) => hs(i, j, 1) > .6 && quiet(i, j));
  if (!c) return;
  const [i, j] = c, cx = i * B, cy = j * B;
  tp(cx + (type === 'par' ? 6 : 5.6), cy + (type === 'par' ? 66 : 18), 0); S.dmg = Math.min(S.dmg, 60); S.fuel = Math.max(S.fuel, 10);
  if (S.mode === 'auto') { S.on = true; S.rpm = 900; }
  EX = { type, i, j, t: 0, moves: 0, dir: 0, rev: false, res: null, hold: 0 };
  $('exam').hidden = false; examText();
}
function examText() {
  if (!EX) return;
  const p = EX.type === 'par';
  const steps = p ? ['Увімкни правий поворотник (E).', 'Порівняйся з переднім припаркованим авто.', 'Задом: кермо праворуч, заїжджай у проміжок.', 'Коли авто під кутом близько 45°, крути ліворуч і вирівнюйся.', 'Стань у зеленій зоні та підніми ручник (Пробіл).']
    : ['Увімкни правий поворотник (E).', 'Проїдь трохи далі за вільне місце.', 'Поверни ліворуч, носом від місця.', 'Задом: кермо праворуч, заїжджай між авто.', 'Стань рівно в зеленій зоні та підніми ручник (Пробіл).'];
  $('exText').innerHTML = '<b>' + (p ? 'Паралельна парковка' : 'Задом між двома авто') + '</b><ol>' + steps.map(s => '<li>' + s + '</li>').join('') + '</ol><div id="exStat"></div>';
}
function zones(type, i, j) {
  const cx = i * B, cy = j * B;
  return type === 'par' ? [[cx + RW + .5, cy + 73.75, cx + RW + 3.8, cy + 81.55]] : [1, 3].map(k => [cx + RW + .3, cy + 25 + k * 3.25 - .2, cx + RW + 6.8, cy + 25 + (k + 1) * 3.25 + .2]);
}
function parkedOK() {
  const me = corners(PL()), hd = EX.type === 'par' ? [0] : [-PI / 2];
  if (!hd.some(h => Math.abs(angd(S.h, h)) < (EX.type === 'par' ? .17 : .2))) return false;
  return zones(EX.type, EX.i, EX.j).some(z => me.every(p => p[0] >= z[0] && p[0] <= z[2] && p[1] >= z[1] && p[1] <= z[3]));
}
function examEnd(ok, msg) {
  if (!EX || EX.res) return;
  EX.res = ok ? 'ok' : 'bad'; $('exStat').innerHTML = '<b class="' + EX.res + '">' + (ok ? '✅ СКЛАДЕНО. ' : '❌ НЕ СКЛАДЕНО. ') + msg + '</b>';
  $('exAgain').textContent = '🔁 Ще раз';
  if (ok) { const pts = EX.moves <= 3 ? 20 : 10; S.score += pts; toast('Екзамен складено! +' + pts, 'ok'); say('Клас! Припарковано як на екзамені!'); tone(660, .15, 'sine', .1); tone(880, .3, 'sine', .1, .16); }
  else { toast(msg, 'bad'); say('Нічого, спробуй ще раз!'); }
  $('score').textContent = 'Бали: ' + S.score;
}
function examStep(dt, sp) {
  if (!EX || EX.res) return;
  EX.t += dt;
  const d = S.speed > .6 ? 1 : S.speed < -.6 ? -1 : 0;
  if (d && d !== EX.dir) { EX.dir = d; EX.moves++; if (d < 0) EX.rev = true; }
  $('exStat').textContent = '⏱ ' + Math.max(0, 150 - EX.t | 0) + ' с · маневрів: ' + EX.moves;
  if (EX.t > 150) return examEnd(false, 'Час вийшов.');
  if (Math.hypot(S.x - EX.i * B, S.y - EX.j * B - 55) > 75) return examEnd(false, 'Ти виїхав із зони екзамену.');
  if (S.hb && sp < .5 && EX.moves) { EX.hold += dt; if (EX.hold > .7) { if (!parkedOK()) { if (can('exh', 4)) toast('Ще не в зеленій зоні або стоїш криво. Опусти ручник і поправ.', 'bad'); } else if (!EX.rev) examEnd(false, 'Треба заїжджати заднім ходом.'); else examEnd(true, 'Маневрів: ' + EX.moves + ', час: ' + (EX.t | 0) + ' с.'); } } else EX.hold = 0;
}
function sensors(sp) {
  S.near = 99; if (sp > 12) return;
  const me = PL(); for (const o of STAT.concat(cars)) if (Math.hypot(o.x - S.x, o.y - S.y) < 9) S.near = Math.min(S.near, gapTo(me, o));
  if ((S.speed < -.3 || EX && !EX.res && sp > .3) && S.near < 1.5 && can('pdc', Math.max(.12, S.near * .45))) tone(S.near < .35 ? 1850 : 1500, S.near < .35 ? .2 : .07, 'square', .05);
}
function drawTop() {
  const cv = $('top'), show = !!EX || (S.run && (S.speed < -.3 || S.time - S.revT < 2) && S.near < 4);
  cv.hidden = !show; if (!show) return;
  const c = cv.getContext('2d'), k = 9, s = Math.sin(S.h), co = Math.cos(S.h), W_ = cv.width, H_ = cv.height;
  const P = (x, y) => { const dx = x - S.x, dy = y - S.y; return [W_ / 2 + (dx * co - dy * s) * k, H_ / 2 - (dx * s + dy * co) * k]; };
  const poly = (pts, f, st) => { c.beginPath(); pts.forEach((p, n) => { const q = P(p[0], p[1]); n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = 2; c.stroke(); } };
  c.fillStyle = '#2b2f36'; c.fillRect(0, 0, W_, H_);
  const i = Math.round(S.x / B); poly([[i * B - RW, S.y - 30], [i * B + RW, S.y - 30], [i * B + RW, S.y + 30], [i * B - RW, S.y + 30]], '#4b4b50');
  poly([[i * B - .1, S.y - 30], [i * B + .1, S.y - 30], [i * B + .1, S.y + 30], [i * B - .1, S.y + 30]], '#ddd');
  if (EX) for (const z of zones(EX.type, EX.i, EX.j)) poly([[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]], 'rgba(46,204,113,.28)', '#2ecc71');
  for (const o of STAT.concat(cars)) if (Math.hypot(o.x - S.x, o.y - S.y) < 18) poly(corners(o), o.ob ? '#e67e22' : '#8b95a5');
  const me = PL(); poly(corners(me), '#e74c3c', '#fff');
  const fx = S.x + s * me.l * .28, fy = S.y + co * me.l * .28; poly(corners({ x: fx, y: fy, h: S.h, w: me.w * .75, l: .5 }), '#9fd3ff');
  /* траєкторія коліс за поточного кута керма */
  if (Math.abs(S.speed) < 15) { const dir = S.speed < -.1 || S.ag === 'R' && S.mode === 'auto' || S.gear === -1 ? -1 : 1; let x = S.x, y = S.y, h = S.h; const tr = [[], []]; for (let n = 0; n < 14; n++) { h += dir * .35 / S.car.wb * Math.tan(S.steer * S.car.st); x += Math.sin(h) * dir * .35; y += Math.cos(h) * dir * .35; const ex = x + Math.sin(h) * dir * me.l / 2, ey = y + Math.cos(h) * dir * me.l / 2; for (const e of [0, 1]) tr[e].push(P(ex + Math.cos(h) * (e - .5) * me.w, ey - Math.sin(h) * (e - .5) * me.w)); } c.strokeStyle = '#ffd83f'; c.lineWidth = 1.5; for (const t of tr) { c.beginPath(); t.forEach((q, n) => n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); } }
  if (S.near < 3) { c.fillStyle = S.near < .35 ? '#f55' : S.near < .9 ? '#fa0' : '#7dff9a'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillText(S.near.toFixed(1) + ' м', W_ / 2, H_ - 8); }
}

/* ---------- перевірка документів ---------- */
function polCheck() {
  if (!S.run) return;
  S.paused = true; $('qq').textContent = '👮 «Доброго дня! Пред’явіть, будь ласка, документи.» Обери, що треба показати:'; $('qe').textContent = '';
  const docs = [['🪪 Посвідчення водія', 1], ['📄 Свідоцтво про реєстрацію авто (техпаспорт)', 1], ['🛡 Поліс обов’язкового страхування (поліс автоцивілки)', 1], ['📘 Паспорт сусіда', 0], ['🧾 Чек з АЗС', 0]].sort(() => Math.random() - .5);
  const box = $('qo'); box.innerHTML = ''; const bt = docs.map(d => { const b = document.createElement('button'); b.textContent = d[0]; b.onclick = () => b.classList.toggle('pick'); box.appendChild(b); return b; });
  const go = document.createElement('button'); go.textContent = '➡ Передати інспектору'; go.className = 'give'; box.appendChild(go);
  go.onclick = () => {
    const ok = docs.every((d, n) => !!d[1] === bt[n].classList.contains('pick'));
    bt.forEach((b, n) => { b.disabled = true; b.classList.add(docs[n][1] ? 'right' : b.classList.contains('pick') ? 'wrong' : 'dim'); }); go.remove();
    const notes = []; let pen = 0;
    if (!S.belt) { notes.push('ремінь не пристебнутий'); pen += 10; }
    if (S.br.hl || S.br.hr) { notes.push('розбита фара'); pen += 5; }
    S.score += (ok ? 10 : -10) - pen; $('score').textContent = 'Бали: ' + S.score;
    $('qe').textContent = (ok ? '✅ Документи в порядку, +10. ' : '❌ Не той набір документів, −10. ') + (notes.length ? 'Інспектор зауважив: ' + notes.join(', ') + ' (−' + pen + '). ' : '') + 'Щасливої дороги!';
    $('qc').hidden = false;
  };
  $('qc').hidden = true; $('qc').onclick = () => { $('quiz').hidden = true; S.paused = false; if (S.score <= 0) { S.run = false; $('end').hidden = false; } };
  $('quiz').hidden = false;
}

/* ---------- перехожі на тротуарах ---------- */
function newWalker() {
  const i = Math.round(S.x / B) + (Math.random() * 3 | 0) - 1, sd = Math.random() < .5 ? 1 : -1, r = Math.random();
  const y = S.y + (walkers.length < 20 && !S.started ? (Math.random() - .5) * 150 : (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 70));
  const k = r < .15 ? 4 : r < .25 ? 2 : r < .37 ? 1 : 0, dir = Math.random() < .5 ? 1 : -1;
  const w = { x: i * B + sd * (RW + (Math.random() < .5 ? 1.9 : 4.8) + Math.random() * 1.6), y, dir, k, sp: [1.2, 1.5, .7, 0, 1][k], col: rnd_(['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1', '#16a085', '#34495e']), ph: Math.random() * 6, dog: r > .72 && r < .86 };
  if (!isWalkable(w.x, w.y)) return; walkers.push(w);
}
const onWater = (x, y) => { const i = Math.floor(x / B), j = Math.floor(y / B), a = x - i * B, b = y - j * B, e = RW + 4; return isWater(i, j) && a > e && a < B - e && b > e && b < B - e; };
const isWalkable = (x, y) => !onWater(x, y) && !onRoad(x, y) && !offOk(x, y) && !onBuilding(x, y);
function walk(dt, sp) {
  for (let n = 0; n < 4 && walkers.length < 22; n++) newWalker();
  for (let n = walkers.length - 1; n >= 0; n--) {
    const w = walkers[n]; if (Math.abs(w.y - S.y) > 140 || Math.abs(w.x - S.x) > 190) { walkers.splice(n, 1); continue; }
    const ny = w.y + w.dir * w.sp * dt; if (isWalkable(w.x, ny)) { w.y = ny; w.ph += dt * w.sp * 4; } else w.dir *= -1;
    if (w.dog && Math.hypot(w.x - S.x, w.y - S.y) < 14 && (S.horn || sp > 25) && can('bark', 7)) barkSnd(w.x, w.y);
    if (sp > 2 && Math.hypot(w.x - S.x, w.y - S.y) < 1.5) { walkers.splice(n, 1); S.speed *= .2; S.shake = 1; S.flash = 1; thud(); hurt(8); fine(40, 'Наїзд на пішохода на тротуарі!'); }
  }
}

/* ---------- щокадрове оновлення v5 ---------- */
function upd5(dt, sp) {
  walk(dt, sp); passenger(dt, sp); surprises(dt, sp); service(dt, sp); sensors(sp); examStep(dt, sp);
  if (S.br.pull && sp > 8) S.h += .018 * dt * Math.min(1, sp / 40);
  if (onIce(S.x, S.y) && sp > 18) { S.h += Math.sin(S.time * 4) * .22 * dt * Math.min(1, sp / 50) * (1 + Math.abs(S.steer) * 2); if (can('icet', 20)) toast('🧊 Ожеледь! Без різких рухів', 'bad'); }
  for (const c of cars) {
    if (c.sbus && c.stp > 0 && sp > 20 && Math.hypot(c.x - S.x, c.y - S.y) < 11 && can('sbf', 12)) { fine(15, 'Занадто швидко біля шкільного автобуса!'); showQuiz('bus', true); }
    if (c.jam && c.v < .5 && Math.random() < dt * .08 && can('jamh', 2.5)) honk(c.x, c.y);
  }
  for (const t of trams) { const d = Math.hypot(t.x - S.x, t.y - S.y); if (d < 45 && t.v > 2 && (t.x - S.x) * -t.dir > 0 && can('bell', 6)) tramBell(t.x, t.y); }
}

/* ---------- малювання v5: світ ---------- */
function world5(mini, ci, cj) {
  if (mini) return;
  const sn = S.season;
  for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
    const cx = i * B, cy = j * B, dd = Math.hypot(cx - CX, cy + 60 - CY);
    if (dd > 170) continue;
    if (hasSTO(i, j)) {
      rect(cx - RW - 8.5, cy + 66, cx - RW, cy + 80, '#34506e', .035); for (const y of [66, 79.75]) rect(cx - RW - 8.5, cy + y, cx - RW, cy + y + .25, '#ffd83f', .045);
      box(cx - RW - 11, cy + 73, 0, 4, 15, 0, 4.2, [70, 110, 160], 0); box(cx - RW - 8.95, cy + 73, 0, .2, 6, 0, 3, [40, 45, 55], -1);
      bill(cx - RW - 1, cy + 83, 0, (x, y, k) => { if (k < 3) return; X.fillStyle = '#888'; X.fillRect(x - .05 * k, y - 2.6 * k, .1 * k, 2.6 * k); X.fillStyle = '#14406e'; X.fillRect(x - .9 * k, y - 3.5 * k, 1.8 * k, 1 * k); txt('🔧 СТО', x, y - 3 * k, .42 * k, '#fff'); });
    }
    if (hs(j, 0, 30) > .72) {
      const sx = cx + B / 2, sy = cy + RW + 1.6, tr = trams.find(t => t.st > 0 && Math.abs(t.x - sx) < 4 && Math.abs(t.y - cy) < 1);
      rect(sx - 5, cy + RW + .4, sx + 5, cy + RW + 3, '#c9b458', .04); box(sx, sy + 2.2, PI / 2, 1.2, 7, 2.5, 2.7, [60, 130, 160], 0); for (const e of [-3.3, 3.3]) box(sx + e, sy + 2.6, 0, .15, .15, 0, 2.5, [80, 80, 90], 0);
      const wait = tr ? Math.max(0, Math.ceil((tr.st - 2) / 1.2)) : 4;
      for (let n = 0; n < wait; n++) bill(sx - 3 + n * 1.8, sy + .3 + (n % 2) * .6, 0, (x, y, k) => pedB({ k: n === 2 ? 2 : 0, col: ['#c0392b', '#2980b9', '#27ae60', '#8e44ad'][n], ph: 0 }, x, y, k));
    }
    const dk = dist_(i, j);
    if (dk === 'water' && dd < 150) {
      if (isWater(i, j)) {
        for (const x of [cx + RW + 4.3, cx + B - RW - 4.3]) for (let y = cy + RW + 4.5; y < cy + B - RW - 4.5; y += 4) if (Math.hypot(x - CX, y - CY) < 80) { box(x, y, 0, .12, .12, 0, 1.05, [225, 225, 230], 0); box(x, y + 2, 0, .08, 4, .95, 1.05, [225, 225, 230], 0); }
        const bx = cx + 40 + 35 * Math.sin(S.time * .04 + i), by = cy + 35 + hs(i, j, 95) * 45; box(bx, by, PI / 2, 3, 9, 0, 1.1, [235, 235, 240], 0); box(bx, by, PI / 2, 2, 3.5, 1.1, 2.4, [60, 110, 180], -.4);
      }
    }
    if (dk === 'industry' && !railB(i, j) && !tunB(i, j) && dd < 190) {
      for (let n = 0; n < 5; n++) { const a = (S.time * .22 + n / 5) % 1; bill(cx + B - RW - 22 + a * 9, cy + B - RW - 22, 31 + hs(i, j, 3) * 15 + a * 16, (x, y, k) => { X.globalAlpha = .55 * (1 - a); circ(x, y, (1.5 + a * 5) * k, '#b8bcc0'); X.globalAlpha = 1; }); }
      for (let n = 0; n < 3; n++) box(cx + RW + 6.5, cy + 45 + n * 7, 0, 2.4, 6, 0, 2.5, [[170, 70, 40], [40, 100, 140], [70, 120, 70]][n], 0);
    }
    if (dk === 'private' && !railB(i, j) && !tunB(i, j) && dd < 120) for (let y = cy + RW + 12.5; y < cy + B - RW - 14; y += 5) for (const x of [cx + RW + 11.5, cx - RW - 11.5]) if (Math.hypot(x - CX, y - CY) < 70) box(x, y + 2, 0, .15, 3.6, 0, 1.2, [150, 105, 60], 0);
    if (dk === 'center' && dd < 190 && !railB(i, j) && !tunB(i, j) && !lotB(i, j) && !parkB(i, j)) box(cx + B / 2, cy + B / 2, 0, 2, 2, 0, 135, [180, 200, 220], 0);
  }
  /* лід, калюжі листя */
  if (sn) {
    const i0 = Math.round(CX / B), j0 = Math.round(CY / B);
    if (sn === 2) {
      for (let k = Math.floor((CY - 70) / 24); k < (CY + 70) / 24; k++) if (iceAt(i0, k, true)) { rect(i0 * B - RW + .6, k * 24, i0 * B + RW - .6, k * 24 + 10, 'rgba(190,230,255,.55)', .045); rect(i0 * B + 1.5, k * 24 + 3, i0 * B + 5, k * 24 + 4, 'rgba(255,255,255,.7)', .046); }
      for (let k = Math.floor((CX - 70) / 24); k < (CX + 70) / 24; k++) if (iceAt(j0, k, false)) rect(k * 24, j0 * B - RW + .6, k * 24 + 10, j0 * B + RW - .6, 'rgba(190,230,255,.55)', .045);
      for (let y = Math.floor((CY - 45) / 4) * 4; y < CY + 45; y += 4) for (const e of [-1, 1]) { const x = i0 * B + e * (RW + .35); if (!offOk(x, y)) box(x, y, 0, .7, 2.6 + hs(y, e) * 1.5, 0, .22 + hs(e, y) * .25, [240, 246, 250], 0); }
    } else for (let y = Math.floor((CY - 40) / 1.3) * 1.3; y < CY + 40; y += 1.3) { const q = Math.round(y / 1.3), x = i0 * B + (hs(q, i0, 96) > .5 ? 1 : -1) * (4.8 + hs(q, i0, 97) * 4.5), z = .22; rect(x, y, x + z, y + z, ['#d9831f', '#b5451b', '#e0b42b'][(hs(q, i0, 98) * 3) | 0], .05); }
  }
  for (const w of walkers) if (Math.hypot(w.x - CX, w.y - CY) < 100) {
    bill(w.x, w.y, 0, (x, y, k) => pedB(w, x, y, k));
    if (w.dog) bill(w.x + .8, w.y + w.dir * .9, 0, (x, y, k) => pedB({ k: 3, col: '#a0713f', ph: w.ph }, x, y, k));
  }
  for (const c of cars) if (c.sbus && Math.hypot(c.x - CX, c.y - CY) < 90) {
    const s = Math.sin(c.h), co = Math.cos(c.h), back = (CX - c.x) * s + (CY - c.y) * co < 0, e = (back ? -1 : 1) * (c.l / 2 + .15), px = c.x + s * e, py = c.y + co * e;
    const was = L.length; bill(px, py, 0, (x, y, k) => { if (k < 4) return; tri(x, y - 2.15 * k, .5 * k); txt('🚸', x, y - 2.0 * k, .4 * k, '#000'); X.fillStyle = '#111'; X.fillRect(x - 1.15 * k, y - 1.55 * k, 2.3 * k, .38 * k); txt('ШКІЛЬНИЙ АВТОБУС', x, y - 1.36 * k, .2 * k, '#ffd83f'); });
    if (L.length > was) L[L.length - 1].d -= 4;
  }
  /* вм'ятини власного авто (вид ззовні) */
  if (S.view === 2 && S.dmg > 8) { const s = Math.sin(S.h), co = Math.cos(S.h), n = Math.min(7, 1 + (S.dmg / 14 | 0)); for (let k = 0; k < n; k++) { const e = k % 2 ? 1 : -1, f = (hs(k, 3) - .5) * S.car.l * .8; box(S.x + co * e * S.car.w * .5 + s * f, S.y - s * e * S.car.w * .5 + co * f, S.h, .09, .35 + hs(k, 5) * .6, .5, .65 + hs(k, 7) * .3, [45, 30, 30], -1.6); } if (S.br.bumper) box(S.x - s * (S.car.l / 2 + .15), S.y - co * (S.car.l / 2 + .15), S.h + .22, S.car.w, .2, .2, .42, [25, 25, 28], -1.8); }
}

/* ---------- малювання v5: поверх сцени ---------- */
function screen5(w, h) {
  if (S.season) {
    const snow = S.season === 2, n = snow ? 130 : 22;
    while (flakes.length < n) flakes.push({ x: Math.random(), y: Math.random(), s: .5 + Math.random(), p: Math.random() * 7 });
    flakes.length = n; const mv = Math.abs(S.speed) / 200;
    for (const f of flakes) {
      if (!S.paused) { f.y += (snow ? .0028 : .002) * f.s + mv * .004 * (f.y - .35); f.x += Math.sin(S.time * 2 + f.p) * .0012 + mv * .008 * (f.x - .5) - S.steer * mv * .006; if (f.y > 1 || f.x < 0 || f.x > 1) { f.x = Math.random(); f.y = Math.random() * .4; } }
      if (snow) circ(f.x * w, f.y * h, 1 + f.s * 1.3, 'rgba(255,255,255,.85)'); else { X.fillStyle = ['#d9831f', '#b5451b', '#e0b42b'][(f.p | 0) % 3]; X.beginPath(); X.ellipse(f.x * w, f.y * h, 6 * f.s, 3 * f.s, S.time * 2 + f.p, 0, TAU); X.fill(); }
    }
  }
  if (S.br.glass && S.view === 0) {
    const cx = w * .7, cy = h * .33; X.strokeStyle = 'rgba(235,245,255,.75)'; X.lineWidth = 1.3;
    for (let r = 0; r < 11; r++) { let a = r * TAU / 11 + hs(r, 1), x = cx, y = cy; X.beginPath(); X.moveTo(x, y); for (let q = 0; q < 4; q++) { const d = h * (.04 + hs(r, q) * .05); a += (hs(q, r) - .5) * .7; x += Math.cos(a) * d; y += Math.sin(a) * d; X.lineTo(x, y); } X.stroke(); }
    for (const rr of [h * .045, h * .1]) { X.beginPath(); for (let r = 0; r <= 11; r++) { const a = r * TAU / 11 + .3, d = rr * (.75 + hs(r % 11, rr | 0) * .5); r ? X.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : X.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } X.stroke(); }
  }
  if (S.dmg > 55 && S.view !== 2) for (let n = 0; n < 7; n++) { const a = (S.time * .35 + n / 7) % 1; X.fillStyle = 'rgba(120,120,120,' + .28 * (1 - a) + ')'; X.beginPath(); X.arc(w * (.45 + hs(n, 2) * .1), h * (1 - a * .45), 12 + a * 45, 0, TAU); X.fill(); }
}
/* світло фар окремо для лівої і правої */
function beams(w, h, nf) {
  X.globalCompositeOperation = 'lighter';
  const a = .1 + .3 * nf + (S.high ? .15 : 0), top = S.high ? .15 : .1, gr = X.createLinearGradient(0, h, 0, HOR); gr.addColorStop(0, 'rgba(255,240,170,' + a + ')'); gr.addColorStop(1, 'rgba(255,240,170,0)'); X.fillStyle = gr;
  for (const [on, x0, x1, t0, t1] of [[!S.br.hl, .1, .5, .5 - top, .5], [!S.br.hr, .5, .9, .5, .5 + top]]) if (on) { X.beginPath(); X.moveTo(w * x0, h); X.lineTo(w * x1, h); X.lineTo(w * t1, HOR); X.lineTo(w * t0, HOR); X.fill(); }
  X.globalCompositeOperation = 'source-over';
}

/* ---------- меню ситуацій ---------- */
for (const [id, name] of SITS) { const b = document.createElement('button'); b.textContent = name; b.onclick = () => { closeSit(); goSit(id); }; $('sitList').appendChild(b); }
$('sitBtn').onclick = e => { openSit(); e.target.blur(); };
$('sitClose').onclick = closeSit;
$('sitTow').onclick = tow;
$('muteBtn').onclick = e => { toggleMute(); e.target.blur(); };
$('exAgain').onclick = e => { if (EX) startExam(EX.type, [EX.i, EX.j]); e.target.blur(); };
$('exExit').onclick = () => { EX = null; $('exam').hidden = true; };
function toggleMute() { S.mute = !S.mute; if (AC) S.mute ? AC.suspend() : AC.resume(); $('muteBtn').textContent = S.mute ? '🔇 Звук (M)' : '🔊 Звук (M)'; }
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyT') openSit(); else if (e.code === 'KeyM') toggleMute(); });

/* ---------- цикл ---------- */
let W = 0, H = 0, last = 0, fr = 0;
function resize() { W = sc.width = sc.clientWidth; H = sc.height = sc.clientHeight; }
addEventListener('resize', resize);
function loop(t) {
  const dt = Math.max(0, Math.min(.05, (t - last) / 1000 || 0)); last = t; fr++;
  if (S.run && !S.paused) update(dt);
  if (W) {
    const s = Math.sin(S.h), c = Math.cos(S.h), sh = S.shake * .25, rnd = () => (Math.random() - .5) * sh;
    const cam = S.view === 2 ? { x: S.x - s * 10 + rnd(), y: S.y - c * 10 + rnd(), z: 3.6, yaw: S.h, hor: .3, foc: Math.min(W * .8, H * 1.3) } : S.view === 1 ? { x: S.x + s * 2.2 + rnd(), y: S.y + c * 2.2 + rnd(), z: .95, yaw: S.h } : { x: S.x - c * .4 + s * .3 + rnd(), y: S.y + s * .4 + c * .3 + rnd(), z: S.car.ch + rnd() * .5, yaw: S.h };
    $('cab').classList.toggle('ext', S.view === 2);
    render(g, W, H, cam, cam.foc || W * .8, false);
    drawDash(); drawTop(); const fl = $('flash'); fl.style.background = S.dazzle > S.flash ? '#fff' : '#f22'; fl.style.opacity = Math.max(S.flash * .5, S.dazzle * .8);
    render($('mC').getContext('2d'), 240, 60, { x: S.x, y: S.y, z: 1.25, yaw: S.h + PI }, 150, true);
    render($('mL').getContext('2d'), 90, 70, { x: S.x - c * 1, y: S.y + s * 1, z: 1.1, yaw: S.h + PI + .35 }, 70, true);
    render($('mR').getContext('2d'), 90, 70, { x: S.x + c * 1, y: S.y - s * 1, z: 1.1, yaw: S.h + PI - .35 }, 70, true);
    document.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('on', !!(b.dataset.a === 'engine' ? S.on : S[b.dataset.a])));
    if (fr % 20 === 0) stnTxt = nearStn() + nearSTO() + (broken().length ? ' · ⚠ ' + broken().map(k => BRN[k]).join(', ') : '');
    $('hint').textContent = (S.mode === 'manual' ? 'Механіка: Shift — зчеплення, 1–5 / 0 / R · ' : 'Автомат: ↑ вперед, ↓ гальмо/назад · ') + stnTxt;
    $('wx').textContent = (night() > .5 ? '🌙 ' : '☀️ ') + ['', '🍂 ', '❄️ '][S.season] + (raining() ? (S.season === 2 ? '🌨 сніг (слизько)' : '🌧 дощ (слизько)') : foggy() ? '🌫 туман' : S.season === 2 ? 'ожеледь' : '');
    if (AC) {
      osc.frequency.value = 30 + S.rpm / 22; gn.gain.value = S.on ? .05 + (keys.ArrowUp ? .05 : 0) : 0; S.o2.frequency.value = (30 + S.rpm / 22) / 2; hgn.gain.value = S.horn ? .045 : 0; S.h2.gain.value = S.horn ? .035 : 0;
      const am = cars.find(q => q.amb); sgn.gain.value = am ? Math.max(0, .05 * (1 - Math.hypot(am.x - S.x, am.y - S.y) / 220)) : 0; sosc.frequency.value = 800 + 300 * Math.sin(S.time * 6); ngn.gain.value = raining() && S.season !== 2 ? .07 : 0; if (raining() && S.season !== 2 && Math.random() < .12) tone(2500 + Math.random() * 2500, .02, 'sine', .015);
      if (S.paused) { gn.gain.value = 0; hgn.gain.value = 0; S.h2.gain.value = 0; sgn.gain.value = 0; ngn.gain.value = 0; }
    }
  }
  requestAnimationFrame(loop);
}
function start(mode) {
  S.mode = mode; S.run = true; S.fuel = S.car.fuel; $('menu').hidden = true; resize(); audioInit();
  if (mode === 'manual') { S.gear = 0; S.hb = true; toast('Пристебни ремінь (B), Shift + I — запуск, 1 — передача, зніми ручник (Пробіл)'); }
  else { S.on = true; S.rpm = 900; toast('Пристебни ремінь (B) і їдь: ↑ вперед'); }
}
document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.season = +b.dataset.s; document.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('sel', x === b)); });
document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.car = CARS[+b.dataset.c]; document.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('sel', x === b)); });
$('startM').onclick = () => start('manual'); $('startA').onclick = () => start('auto');
resize(); requestAnimationFrame(loop);
