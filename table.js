{
  const $ = (s, r = document) => r.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement, table = $('#table'), world = $('#world'), ghost = $('#ghost'), W = 2000, H = 1250;
  let surface = 1, u = 1, cam = {x: 0, y: 0}, deep = H, tall = false, top = 100, bits = false, tidy = false, lifted = null;
  let phone, pad, reader, punch, face;
  const things = [], FIRST = 1; // the table top visitors see first: its place in surfaces.js, counted from 0

  // ---------- What lies on the table: kind, name, x, y, tilt ----------
  const plan = [
    ['sticker', 'torii', 78, 100, -10], ['sticker', 'shink', 700, 92, 9], ['sticker', 'sushi', 1218, 470, -12], ['sticker', 'onigiri', 490, 130, 12],
    ['sticker', 'ferris', 1935, 1040, 10], ['sticker', 'maple', 75, 1130, -18], ['sticker', 'kakigori', 1085, 1130, 8], ['sticker', 'lantern', 1925, 230, 8],
    ['sticker', 'ramen', 842, 905, -8], ['sticker', 'castle', 428, 1150, 6], ['sticker', 'sake', 1500, 650, 12], ['sticker', 'dice', 1330, 1165, 14],
    ['card', 'titanium', 165, 605, 14], ['card', 'silk', 1845, 735, -15], ['card', 'glacier', 1590, 1135, 9], ['card', 'chrome', 1035, 125, -7],
    ['ticket', 'sumi', 1790, 985, 11], ['ticket', 'take', 960, 960, -9], ['ticket', 'sakura', 190, 905, -8], ['ticket', 'neon', 985, 410, 8],
    ['card', 'underglow', 640, 1120, -9], ['reader', '', 1690, 470, 5],
    ['ticket', 'momiji', 245, 310, -9], ['phone', '', 610, 560, -6], ['pad', '', 1300, 845, -5],
    ['card', 'akai', 1345, 205, 10], ['card', 'face', 905, 690, -6], ['card', 'prism', 1462, 610, -13],
    ['punch', '', 405, 880, 24], ['coin', '5', 1115, 650, 0], ['coin', '100', 440, 470, 20], ['coin', '50', 1575, 900, -14]
  ];
  const size = {ticket: [240, 323.5], card: [290, 183], phone: [262, 560], reader: [238, 352], pad: [300, 418], punch: [196, 280], coin: [84, 84], sticker: [118, 118], slip: [172, 190], bitp: [34, 34]};

  // What is printed on the backs
  const story = {
    momiji: ['Every booking is a ticket.', 'Trains, flights, dinners. Each kind gets its own stamp.'], sakura: ['Been there? Punched.', 'The hole goes right through, in the shape of the theme.'],
    take: ['Torn, then kept.', 'The coloured half of a used ticket goes in the Collection.'], neon: ['Nine themes.', 'The ticket, the stamp and the hole all change with it.'], sumi: ['Two languages.', 'Japanese for the staff, English for you.']};
  const metal = {
    titanium: ['Titanium', 'Light fans out across the brushed grain'], silk: ['Silk', 'Slow folds of blue cloth'], glacier: ['Glacier', 'Light runs along the cracks in the ice'], chrome: ['Liquid metal', 'It never stops flowing'],
    underglow: ['Underglow', 'Colour runs round the frosted edge'], akai: ['Akai', 'Clouds drift across the sun'], face: ['Display', 'A little face that reacts to your spending'], prism: ['Prism', 'Ribbed glass bends the colours as they pass']};
  const word = {torii: ['鳥居', 'Shrine gate'], shink: ['新幹線', 'Bullet train'], sushi: ['寿司', 'Sushi'], onigiri: ['おにぎり', 'Rice ball'], ferris: ['観覧車', 'Ferris wheel'], maple: ['紅葉', 'Maple'], kakigori: ['かき氷', 'Shaved ice'], lantern: ['提灯', 'Lantern'], ramen: ['ラーメン', 'Ramen'], castle: ['お城', 'Castle'], sake: ['日本酒', 'Sake'], dice: ['サイコロ', 'Dice']};
  const paper = {momiji: '#7a1c20', take: '#24452c', sakura: '#57293f', neon: '#2a1650', sumi: '#2c2a28'};
  // Kippu's screens on the phone, and the colour each gives the plain table
  const clips = [['pile', '#ffc700'], ['ticket', '#f29ab8'], ['route', '#e4d8c3'], ['yen', '#e2449c']];

  // ---------- The punch shapes, one per theme, from Kippu ----------
  const holes = {
    momiji: 'M50 3l8 19 13-8-3 19 21-4-8 17 16 8-18 9 5 14-21-3-9 5 1 18h-10l1-18-9-5-21 3 5-14-18-9 16-8-8-17 21 4-3-19 13 8z', neon: 'M50 4l14 30 33 4-24 23 6 33-29-16-29 16 6-33L3 38l33-4z',
    petal: 'M50 52C30 39 29 17 42 5l8 8 8-8c13 12 12 34-8 47z', leaf: 'M50 96C35 70 36 36 50 4c14 32 15 66 0 92z',
    sumi: 'M31 26a19 19 0 1 0 38 0a19 19 0 1 0-38 0M54 43a19 19 0 1 0 38 0a19 19 0 1 0-38 0M45 69a19 19 0 1 0 38 0a19 19 0 1 0-38 0M17 69a19 19 0 1 0 38 0a19 19 0 1 0-38 0M8 43a19 19 0 1 0 38 0a19 19 0 1 0-38 0M32 50a18 18 0 1 0 36 0a18 18 0 1 0-36 0'};
  const turns = {sakura: ['petal', [0, 72, 144, 216, 288], 50, 50], take: ['leaf', [0, -46, 46], 50, 94]};
  function stamp(c, theme, x, y, s, tilt, mirror) {
    const [name, list, cx, cy] = turns[theme] || [theme, [0], 50, 50], p = new Path2D(holes[name]);
    list.forEach(a => { c.save(); c.translate(x, y); c.scale(mirror ? -1 : 1, 1); c.rotate(tilt); c.scale(s / 100, s / 100); c.translate(cx - 50, cy - 50); c.rotate(a * Math.PI / 180); c.translate(-cx, -cy); c.fill(p); c.restore(); });
  }

  // ---------- Pictures are drawn on canvases, so a hole is a real hole ----------
  const FONT = '"Instrument Sans","Helvetica Neue",Arial,sans-serif';
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  const copy = i => { const c = sheet(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; };
  const coarse = {sticker: .2, bitp: .25, phone: .15, ticket: .1, card: .085};
  function paint(o) {
    const art = o.side ? o.rear : o.art; if (!o.cv || !art) return;
    const k = bits ? coarse[o.kind] : 1; o.cv.width = Math.round(art.width * k); o.cv.height = Math.round(art.height * k); o.cv.getContext('2d').drawImage(art, 0, 0, o.cv.width, o.cv.height);
  }
  function lines(c, text, x, y, w, lh) { // centred, wrapped
    let row = ''; for (const t of text.split(' ')) { if (row && c.measureText(row + ' ' + t).width > w) { c.fillText(row, x, y); y += lh; row = t; } else row = row ? row + ' ' + t : t; } c.fillText(row, x, y); return y + lh;
  }
  function cardArt(img, name) {
    const a = sheet(1000, 631), c = a.getContext('2d'); c.beginPath(); c.roundRect(0, 0, 1000, 631, 45); c.clip(); c.fillStyle = '#0c0d13'; c.fillRect(0, 0, 1000, 631);
    if (img) c.drawImage(img, -5, -5, 1010, 641); c.fillStyle = '#fff'; c.font = '600 62px ' + FONT; c.textBaseline = 'top';
    c.fillText(name === 'silk' || name === 'glacier' ? 'Debit' : 'Credit', 62, 58); c.textAlign = 'right'; c.fillText('•••• 1234', 938, 58);
    if (name !== 'face') { c.translate(62, 172); c.scale(1.72, 1.72); c.fillStyle = '#c3c8d6'; c.beginPath(); c.roundRect(0, 0, 74, 57, 12); c.fill(); c.strokeStyle = '#5b6072'; c.lineWidth = 2.6; c.stroke(new Path2D('M0 19h24v19H0M74 19H50v19h24M24 0v57M50 0v57')); }
    return a;
  }
  function cardRear(img, name) {
    const a = sheet(1000, 631), c = a.getContext('2d'); c.beginPath(); c.roundRect(0, 0, 1000, 631, 45); c.clip(); c.fillStyle = '#0c0d13'; c.fillRect(0, 0, 1000, 631);
    if (img) { c.save(); c.translate(1000, 0); c.scale(-1, 1); c.drawImage(img, -5, -5, 1010, 641); c.restore(); } c.fillStyle = 'rgba(8,9,14,.5)'; c.fillRect(0, 0, 1000, 631);
    c.fillStyle = '#050609'; c.fillRect(0, 62, 1000, 128); c.fillStyle = '#eef0f8'; c.fillRect(62, 240, 640, 92); c.fillStyle = '#15172e'; c.font = 'italic 600 44px ' + FONT; c.textBaseline = 'middle'; c.fillText('Swipe', 86, 288); c.textAlign = 'right'; c.font = '600 40px ' + FONT; c.fillText('888', 680, 288);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = '700 74px ' + FONT; c.fillText(metal[name][0], 60, 460); c.font = '500 38px ' + FONT; c.fillText(metal[name][1], 62, 528); return a;
  }
  function ticketRear(o) {
    const w = o.art.width, h = o.art.height, a = sheet(w, h), c = a.getContext('2d');
    c.save(); c.translate(w, 0); c.scale(-1, 1); c.drawImage(o.art, 0, 0); c.restore(); // same outline, notches and holes
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = paper[o.name]; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = -w; y < h; y += 46) { c.save(); c.translate(0, y); c.rotate(.6); c.fillRect(0, 0, w * 2, 16); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.4)'; for (let x = 44; x < w - 40; x += 22) c.fillRect(x, h * .5 - 2, 10, 4);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `700 ${w * .1}px ${FONT}`; const y = lines(c, story[o.name][0], w / 2, h * .22, w * .8, w * .108);
    c.font = `500 ${w * .052}px ${FONT}`; lines(c, story[o.name][1], w / 2, h * .62, w * .76, w * .074); stamp(c, o.name, w / 2, h * .87, w * .13, 0); return a;
  }
  function stickerRear(o) {
    const w = o.art.width, h = o.art.height, a = sheet(w, h), c = a.getContext('2d'); c.translate(w, 0); c.scale(-1, 1); c.drawImage(o.art, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#f3efe6'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; if (o.name === 'torii') c.fillRect(w * .22, h * .2, w * .56, h * .7); c.fillStyle = '#15172e'; c.textAlign = 'center'; const [j, e] = word[o.name], m = h * (o.name === 'dice' ? .42 : .56);
    let f = 60; do c.font = `700 ${f -= 2}px ${FONT}`; while (c.measureText(j).width > w * .5); c.fillText(j, w * (o.name === 'dice' ? .36 : .5), m); f = 30; do c.font = `600 ${f -= 1}px ${FONT}`; while (c.measureText(e).width > w * .46); c.fillText(e, w * (o.name === 'dice' ? .36 : .5), m + f * 1.3); return a;
  }

  // ---------- Making the things ----------
  function add(kind, name, x, y, r) {
    const e = document.createElement('div'), [w, h] = size[kind], o = {e, kind, name, x, y, r, w, h, s: 1, side: 0, home: [x, y, r, 1], vx: 0, vy: 0, vr: 0};
    e.className = 'it ' + kind; e.style.zIndex = ++top; build[kind](o); world.append(e); things.push(o); hold(o); fitOne(o);
    if (kind !== 'bitp') { e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', label[kind]?.(name) || kind); e.addEventListener('keydown', k => { if (k.target === e && (k.key === 'Enter' || k.key === ' ')) { k.preventDefault(); tap(o); } }); }
    return o;
  }
  const label = {ticket: n => 'Ticket: ' + story[n][0], card: n => metal[n][0] + ' card', sticker: n => word[n][1] + ' sticker', phone: () => 'Phone with Kippu', reader: () => 'Card reader', pad: () => 'Keypad', punch: () => 'Hole punch', coin: n => n + ' yen coin', slip: () => 'Receipt'};
  const at = o => `translate(${(o.x - o.w / 2) * u}px,${(o.y - o.h / 2) * u}px) rotate(${o.r}deg) scale(${o.s})`;
  function move(o) { o.e.style.transform = at(o); if (o === reader) things.forEach(s => s.on && ride(s)); }
  function fitOne(o) { o.e.style.width = o.w * u + 'px'; o.e.style.height = o.h * u + 'px'; move(o); }
  function glide(o, x, y, r, s, ms = 480, ease = 'cubic-bezier(.2,.8,.2,1)') {
    Object.assign(o, {x, y, r, s, vx: 0, vy: 0, vr: 0}); clearTimeout(o.gl); if (!calm) o.e.style.transition = `transform ${ms}ms ${ease}`; move(o); o.gl = setTimeout(() => o.e.style.transition = '', ms + 20); return new Promise(r => setTimeout(r, calm ? 0 : ms));
  }
  const canvas = o => o.e.append(o.cv = document.createElement('canvas'));
  const font = document.fonts.load('600 36px "Instrument Sans"').catch(() => {});
  const paperText = (food, sum) => { const d = new Date(); return `<span>${food}</span><b>RM ${sum}</b><span>Credit •••• 1234</span><span>${d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})}, ${d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'})}</span><span>Thank you</span>`; };
  const build = {
    ticket(o) { canvas(o); Promise.all([load(`img/t-${o.name}.webp`), font]).then(([i]) => { if (i) { o.art = copy(i); paint(o); } }); },
    card(o) { canvas(o); Promise.all([load(`img/${o.name === 'face' ? 'display' : o.name}.webp`), font]).then(([i]) => { o.art = cardArt(i, o.name); o.rear = cardRear(i, o.name); if (o.name === 'face') { o.plain = o.art; o.art = sheet(1000, 631); face = o; look(); } paint(o); }); },
    sticker(o) { canvas(o); Promise.all([load(`img/s-${o.name}.webp`), font]).then(([i]) => { if (!i) return; o.art = copy(i); o.rear = stickerRear(o); o.h = o.w * i.height / i.width; fitOne(o); paint(o); }); },
    phone(o) { phone = o; o.i = 0; canvas(o); const v = o.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; o.e.append(v); v.addEventListener('playing', () => { if (lifted === o) v.classList.add('on'); }); screen(0); },
    coin(o) {
      const n = o.name, gold = n === '5', a = gold ? '#e3b04a' : '#cfd3da', b = gold ? '#b17f1f' : '#9298a4', plain = n === '100';
      o.e.innerHTML = `<svg viewBox="0 0 100 100"><path fill-rule="evenodd" fill="${b}" d="M50 0a50 50 0 1 1 0 100a50 50 0 1 1 0-100${plain ? '' : 'M50 36a14 14 0 1 0 0 28a14 14 0 1 0 0-28'}z"/><path fill-rule="evenodd" fill="${a}" d="M50 5a45 45 0 1 1 0 90a45 45 0 1 1 0-90${plain ? '' : 'M50 32a18 18 0 1 0 0 36a18 18 0 1 0 0-36'}z"/><text x="50" y="${plain ? 63 : 88}" text-anchor="middle" font-family="Instrument Sans,Arial" font-weight="700" font-size="${plain ? 38 : 21}" fill="${b}">${gold ? '五円' : n}</text>${plain ? '' : `<path d="M22 32q28-20 56 0" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`}</svg>`;
    },
    pad(o) {
      const glow = ['#4fd0c8', '#58b4f0', '#7f95ff', '#4fd0c8', '#a98bff', '#c77fd0', '#ef7fa5', '#f0a04e', '#f0a07e', '#7f95ff', '#c77fd0', '#ef7fa5'];
      o.e.innerHTML = '<output><small>This purchase, RM</small><b>0.00</b></output><div class="keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'].map((k, i) => `<button data-k="${k}" style="--k:${glow[i]}"${k === 'del' ? ' aria-label="Delete"' : ''}>${k === 'del' ? '<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/></svg>' : k}</button>`).join('') + '</div>';
      o.e.querySelectorAll('button').forEach(b => {
        b.addEventListener('pointerdown', e => { e.stopPropagation(); b.classList.add('dn'); key(b.dataset.k); });
        for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => b.classList.remove('dn'));
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); key(b.dataset.k); } });
      }); pad = o;
    },
    reader(o) { reader = o; o.e.innerHTML = '<div class="slot"></div><p><span>Food</span><b>RM 18.50</b><span class="s">Ready</span></p><div class="leds"><i></i><i></i><i></i><i></i></div><div class="here">Tap here</div><div class="roll"></div>'; },
    punch(o) { // a conductor's hand punch: two grips, a joint, two jaws, and a tag so nobody has to guess
      punch = o;
      const arm = (side, dark) => `<g class="${side}"><g${side === 'l' ? ' transform="matrix(-1 0 0 1 220 0)"' : ''}><path d="M112 122C140 150 164 186 158 262" fill="none" stroke="${dark ? '#8b919d' : '#b4bac6'}" stroke-width="25" stroke-linecap="round"/><path d="M150 176c10 26 11 54 8 86" fill="none" stroke="${dark ? '#a3141a' : '#d8232a'}" stroke-width="35" stroke-linecap="round"/><path d="M158 184c7 22 8 44 6 66" fill="none" stroke="#ff7d7d" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M112 14h16a22 22 0 0 1 22 22v30q0 30-24 52l-18 12z" fill="${dark ? '#9ba1ad' : '#c9ced8'}"/><path d="M144 38v26q0 24-18 42" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></g></g>`;
      o.e.innerHTML = `<svg viewBox="0 0 220 314"><path d="M84 190q26-26 52 0" fill="none" stroke="#6d7480" stroke-width="6"/>${arm('l', true)}${arm('r')}<circle cx="110" cy="122" r="21" fill="#e6e9ef"/><circle cx="110" cy="122" r="21" fill="none" stroke="#7d8492" stroke-width="4"/><path d="M99 122h22" stroke="#7d8492" stroke-width="5" stroke-linecap="round"/><path d="M62 262q-14 14-30 6" fill="none" stroke="#5a3d22" stroke-width="3"/><g transform="rotate(-16 14 290)"><path d="M-62 262H22l16 16v14l-16 16H-62z" fill="#fff6df"/><circle cx="25" cy="285" r="5" fill="#5a3d22"/><text x="-53" y="281" font-family="Instrument Sans,Arial" font-size="17" font-weight="700" fill="#0b0b0c">Ticket</text><text x="-53" y="300" font-family="Instrument Sans,Arial" font-size="17" font-weight="700" fill="#0b0b0c">punch</text></g></svg>`;
    },
    slip(o) { o.e.innerHTML = o.name; },
    bitp(o) { canvas(o); o.art = sheet(80, 80); const c = o.art.getContext('2d'); c.fillStyle = paper[o.name]; stamp(c, o.name, 40, 40, 76, 0); paint(o); }
  };

  // ---------- Pick a thing up and look at it ----------
  function lift(o) {
    if (lifted || o.busy) return; lifted = o; o.on = false; o.from = tidy ? o.slot : [o.x, o.y, o.r, 1]; o.oldZ = o.e.style.zIndex; o.e.style.zIndex = 900001; world.classList.add('held'); $('#bar').hidden = $('#tops').hidden = true; $('#hand').hidden = false;
    $('#turn').hidden = !(o.kind === 'phone' || o.kind === 'card' || o.kind === 'ticket' || o.kind === 'sticker'); $('#turn').textContent = o === phone ? 'Next screen' : 'Turn over';
    const app = ['card', 'slip'].includes(o.kind) ? 'swipe' : 'kippu'; $('#see').textContent = app === 'kippu' ? 'See Kippu' : 'See Swipe'; $('#see').dataset.see = app;
    const vw = innerWidth / u, vh = (innerHeight - 90) / u, max = {sticker: 380, slip: 420, card: 720}[o.kind] || 1e4, s = Math.min(.86 * vw / o.w, .9 * vh / o.h, max / u / Math.max(o.w, o.h));
    glide(o, -cam.x / u + innerWidth / u / 2, -cam.y / u + vh / 2 + 4 / u, 0, s, 520);
    if (o === phone) { screen(o.i, true); done('phone'); } if (o === face) mood('happy');
  }
  function letGo(o) { lifted = null; world.classList.remove('held'); $('#bar').hidden = $('#tops').hidden = false; $('#hand').hidden = true; if (o === phone) { o.v.pause(); o.v.classList.remove('on'); } if (o === face) mood(''); }
  function putBack() { const o = lifted; if (!o) return; letGo(o); const [x, y, r, s] = o.from; o.busy = true; glide(o, x, y, r, s, 420).then(() => { o.busy = false; o.e.style.zIndex = o.oldZ; }); }
  function turn(o) {
    if (o === phone) return screen((o.i + 1) % clips.length, true);
    if (o.turning || !(o.rear || o.kind === 'ticket')) return; if (o.kind === 'ticket' && !o.side) o.rear = ticketRear(o);
    o.turning = true; const T = at(o), a = (from, to, ease) => o.e.animate([{transform: `${T} perspective(1400px) rotateY(${from}deg)`}, {transform: `${T} perspective(1400px) rotateY(${to}deg)`}], {duration: calm ? 1 : 190, easing: ease}).finished;
    a(0, 90, 'ease-in').then(() => { o.side = 1 - o.side; paint(o); return a(-90, 0, 'ease-out'); }).finally(() => o.turning = false);
  }
  function screen(i, play) {
    phone.i = i; const [n, colour] = clips[i], v = phone.v; load(`film/p-${n}.jpg`).then(im => { if (phone.i !== i || !im) return; phone.art = im; paint(phone); v.classList.remove('on'); if (play && !calm && !bits) { v.src = `film/p-${n}.mp4`; v.play().catch(() => {}); } });
    if (surface === 0) world.style.setProperty('--mat', colour);
  }
  $('#turn').addEventListener('click', () => turn(lifted)); $('#back').addEventListener('click', putBack); addEventListener('keydown', e => { if (e.key === 'Escape' && !shut()) putBack(); });
  $('#dim').addEventListener('pointerdown', e => { e.stopPropagation(); putBack(); });

  // ---------- The page of a project, over the table ----------
  const sheetEl = $('#sheet'); let from;
  document.querySelectorAll('[data-see],#see').forEach(b => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = 'work.html#' + b.dataset.see; f.title = b.textContent; $('iframe', sheetEl)?.remove(); sheetEl.prepend(f); sheetEl.inert = false; sheetEl.classList.add('on'); from = b; $('#close').focus({preventScroll: true}); }));
  function shut() { if (!sheetEl.classList.contains('on')) return false; sheetEl.classList.remove('on'); sheetEl.inert = true; const f = $('iframe', sheetEl); setTimeout(() => f?.remove(), calm ? 0 : 600); from?.focus({preventScroll: true}); return true; }
  $('#close').addEventListener('click', shut);

  // One rule: things are picked up, tools show what they do
  function tap(o) {
    if (lifted === o) return turn(o); if (lifted) return putBack();
    if (o === reader) return showPay(); if (o === punch) return showPunch(); if (o === pad || o.kind === 'bitp') return;
    if (o.kind === 'coin') { o.e.classList.remove('flip'); o.e.offsetWidth; o.e.classList.add('flip'); return; }
    lift(o);
  }

  // ---------- Drag, throw, drop ----------
  const point = e => [(e.clientX - cam.x) / u, (e.clientY - cam.y) / u];
  function hold(o) {
    o.e.addEventListener('pointerdown', d => {
      if (d.button || o.busy) return; if (tall && tidy && d.pointerType !== 'mouse' && !lifted) { o.tapOnly = true; return; } // let the finger scroll the tidy page
      d.stopPropagation(); o.e.setPointerCapture(d.pointerId); clearTimeout(o.gl); if (lifted !== o) { o.e.style.transition = ''; raise(o); }
      o.held = true; o.vx = o.vy = o.vr = 0; if (o === face && !lifted) mood('oh'); const start = tidy ? o.slot : [o.x, o.y, o.r, 1];
      let lx = d.clientX, ly = d.clientY, lt = d.timeStamp, far = 0, [px, py] = point(d), ax = px - o.x, ay = py - o.y;
      const drag = m => {
        const dt = Math.max(m.timeStamp - lt, 1), dx = (m.clientX - lx) / u, dy = (m.clientY - ly) / u; far += Math.hypot(dx, dy) * u; lx = m.clientX; ly = m.clientY; lt = m.timeStamp;
        if (lifted === o) { if (far < 8) return; letGo(o); raise(o); o.e.style.transition = ''; o.s = 1; [o.x, o.y] = point(m); ax = ay = 0; }
        if (far < 4) return; o.on = false;
        o.vx = .6 * o.vx + .4 * dx / dt * 16; o.vy = .6 * o.vy + .4 * dy / dt * 16; const t = (ax * dy - ay * dx) * (o.w > 200 ? .0009 : .002); if (!tidy && o !== punch && o !== pad && o !== reader) { o.r += t; o.vr = .6 * o.vr + .4 * t; }
        o.x += dx; o.y += dy; move(o); if (o.kind === 'card') reader.e.classList.toggle('near', onReader(o)); if (o === punch) aim();
      };
      const up = e => {
        o.held = false; for (const [n, f] of on) o.e.removeEventListener(n, f); reader.e.classList.remove('near'); ghost.hidden = true;
        if (e.type === 'pointerup' && far < 7) { if (o === face && !lifted) mood(''); return tap(o); } if (o === face) mood('');
        if (o.kind === 'card' && onReader(o)) return pay(o, start); if (o === punch) { const t = under(tip()); if (t) { bite(t); if (tidy) setTimeout(() => glide(o, ...start), 350); return; } }
        if (tidy) return glide(o, ...o.slot); if (e.timeStamp - lt < 80 && !calm) { if (o === face && Math.hypot(o.vx, o.vy) > 14) mood('dizzy', 1800); slide(o); }
      };
      const on = [['pointermove', drag], ['pointerup', up], ['pointercancel', up]]; for (const [n, f] of on) o.e.addEventListener(n, f);
    });
  }
  const raise = o => { o.e.style.zIndex = top += 2; if (o === reader) things.forEach(s => { if (s.on) s.e.style.zIndex = top += 1; }); };
  function slide(o) {
    if (o.held || lifted === o || o.busy) return; o.x += o.vx; o.y += o.vy; o.r += o.vr; o.vx *= .93; o.vy *= .93; o.vr *= .93;
    if (o.x < 0 || o.x > W) { o.vx *= -.5; o.x = Math.min(Math.max(o.x, 0), W); } if (o.y < 0 || o.y > H) { o.vy *= -.5; o.y = Math.min(Math.max(o.y, 0), H); }
    move(o); if (Math.abs(o.vx) + Math.abs(o.vy) > .2) requestAnimationFrame(() => slide(o));
  }

  // ---------- Pay: type an amount, put a card on the reader ----------
  let cents = 0, eights = 0, busy = false;
  const rad = a => a * Math.PI / 180, spin = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const money = c => (c / 100).toLocaleString('en', {minimumFractionDigits: 2}), ask = () => { const m = money(cents || 1850); $('b', reader.e).textContent = 'RM ' + m; return m; };
  const onReader = o => Math.abs(o.x - reader.x) < 150 * reader.s && Math.abs(o.y - reader.y) < 220 * reader.s;
  const spot = (x, y) => { const [a, b] = spin(x * reader.s, y * reader.s, rad(reader.r)); return [reader.x + a, reader.y + b]; };
  const ride = s => { [s.x, s.y] = spot(0, -reader.h / 2 + 18 - s.h / 2); s.r = reader.r; s.s = reader.s; s.e.style.transform = at(s); };
  function key(k) {
    if (k === 'del') cents = Math.floor(cents / 10); else { const n = cents * (k === '00' ? 100 : 10) + +k; if (n < 1e8) cents = n; }
    eights = k === '8' ? eights + 1 : 0; if (eights === 8) { eights = 0; cents = 0; setBits(!bits); done('eight'); } $('b', pad.e).textContent = money(cents); if (!busy) ask();
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function pay(o, back) {
    if (busy) return glide(o, ...back); busy = o.busy = true; const sum = ask();
    const old = things.find(s => s.on); if (old) { old.on = false; const n = things.filter(s => s.kind === 'slip').length; if (tidy) { slots(); glide(old, ...old.slot); } else glide(old, reader.x + (n % 2 ? 190 : -190), reader.y - 120 + n * 18, 12 - n * 7, 1, 500); } // tear off the last one
    raise(reader); o.e.style.zIndex = top += 2; await glide(o, ...spot(0, 118), reader.r, tidy ? Math.min(o.s, .8) : .8, 360); await wait(140);
    reader.e.classList.add('ok'); $('.s', reader.e).textContent = 'Approved'; cents = 0; $('b', pad.e).textContent = '0.00';
    const text = paperText('Food', sum), roll = $('.roll', reader.e); roll.innerHTML = `<div class="slip">${text}</div>`; // the paper rises out of the slot
    const rise = roll.firstChild.animate([{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: calm ? 1 : 950, easing: 'cubic-bezier(.25,.7,.3,1)', fill: 'forwards'}).finished;
    await wait(550); glide(o, ...back, 520).then(() => o.busy = false); await rise;
    const slips = things.filter(s => s.kind === 'slip'); if (slips.length > 3) { slips[0].e.remove(); things.splice(things.indexOf(slips[0]), 1); }
    const s = add('slip', text, 0, 0, 0); s.on = true; ride(s); slots(); roll.innerHTML = ''; done('pay'); // now it is loose paper, held by the slot until you take it
    await wait(500); reader.e.classList.remove('ok'); $('.s', reader.e).textContent = 'Ready'; busy = false; ask();
  }
  function showPay() { if (busy) return; const c = things.filter(o => o.kind === 'card' && !o.busy).sort((a, b) => Math.hypot(a.x - reader.x, a.y - reader.y) - Math.hypot(b.x - reader.x, b.y - reader.y))[0]; pay(c, tidy ? c.slot : [c.x, c.y, c.r, 1]); }

  // ---------- Punch a ticket ----------
  const tip = () => { const [x, y] = spin(0, -punch.h * .5 * punch.s, rad(punch.r)); return [punch.x + x, punch.y + y]; };
  const inside = (t, [x, y], m = 0) => { const p = spin(x - t.x, y - t.y, -rad(t.r)); return Math.abs(p[0]) < t.w * t.s / 2 - m && Math.abs(p[1]) < t.h * t.s / 2 - m ? [p[0] / t.s, p[1] / t.s] : null; };
  const under = p => things.filter(t => t.kind === 'ticket' && t.art && inside(t, p, 12)).sort((a, b) => b.e.style.zIndex - a.e.style.zIndex)[0];
  function aim() { // where the hole will go
    const p = tip(), t = under(p); ghost.hidden = !t; if (!t) return; const c = ghost.getContext('2d'); c.clearRect(0, 0, 120, 120); c.fillStyle = 'rgba(0,0,0,.5)'; stamp(c, t.name, 60, 60, 116, 0); c.lineWidth = 3;
    ghost.style.transform = `translate(${(p[0] - 32) * u}px,${(p[1] - 32) * u}px) rotate(${t.r}deg) scale(${t.s})`;
  }
  function bite(t) {
    punch.e.classList.add('hit'); setTimeout(() => punch.e.classList.remove('hit'), 190); const p = tip(), q = inside(t, p, 12); if (!q) return; const [x, y] = q, k = t.art.width / t.w;
    for (const [art, flip] of [[t.art, false], [t.rear, true]]) if (art) { const c = art.getContext('2d'); c.globalCompositeOperation = 'destination-out'; const X = (x + t.w / 2) * k; stamp(c, t.name, (t.side ? !flip : flip) ? art.width - X : X, (y + t.h / 2) * k, 64 * k, 0, t.side ? !flip : flip); c.globalCompositeOperation = 'source-over'; } paint(t);
    const old = things.filter(b => b.kind === 'bitp'); if (old.length > 11) { old[0].e.remove(); things.splice(things.indexOf(old[0]), 1); }
    const b = add('bitp', t.name, p[0], p[1], Math.random() * 360); if (tidy) { slots(); glide(b, ...b.slot, 700); } else { b.vx = (Math.random() - .5) * 16; b.vy = 9 + Math.random() * 7; b.vr = 9; calm || slide(b); } done('punch');
  }
  async function showPunch() { // goes to the nearest ticket, punches it, comes back
    if (punch.busy) return; punch.busy = true; const back = tidy ? punch.slot : [punch.x, punch.y, punch.r, 1], p = tip(), t = under(p) || things.filter(o => o.kind === 'ticket').sort((a, b) => Math.hypot(a.x - p[0], a.y - p[1]) - Math.hypot(b.x - p[0], b.y - p[1]))[0];
    raise(punch); const [tx, ty] = spin((Math.random() - .5) * 120 * t.s, (.2 + Math.random() * .14) * t.h * t.s, rad(t.r)), [hx, hy] = spin(0, -punch.h * .5 * punch.s, rad(punch.r));
    raise(t); raise(punch); await glide(punch, t.x + tx - hx, t.y + ty - hy, punch.r, punch.s, 520); bite(t); await wait(420); await glide(punch, ...back, 520); punch.busy = false;
  }

  // ---------- The face card watches you ----------
  let feel = '', blink = false, moodT;
  function mood(m, ms) { feel = m; look(); clearTimeout(moodT); if (ms) moodT = setTimeout(() => mood(''), ms); }
  function look() {
    if (!face) return; const c = face.art.getContext('2d'), X = 500, Y = 338, s = 17; c.clearRect(0, 0, 1000, 631); c.drawImage(face.plain, 0, 0); c.fillStyle = feel === 'dizzy' ? '#ff8d5c' : feel ? '#8df0c8' : '#f2f3f8'; const dot = (x, y) => c.fillRect(X + x * s - 7, Y + y * s - 7, 14, 14);
    for (const q of [-7, 7]) {
      if (feel === 'dizzy') for (let i = -2; i <= 2; i++) { dot(q + i, i); if (i) dot(q + i, -i); }
      else if (feel === 'happy') { dot(q - 2, 1); dot(q - 1, 0); dot(q, -1); dot(q + 1, 0); dot(q + 2, 1); }
      else for (let x = -1; x < 2; x++) for (let y = blink ? 0 : feel === 'oh' ? -3 : -2; y <= (blink ? 0 : 2); y++) dot(q + x, y);
    }
    if (feel === 'oh') { for (let x = -1; x < 2; x++) for (const y of [6, 7, 8]) if (x || y !== 7) dot(x, y); } else if (feel === 'dizzy') for (let x = -4; x < 5; x++) dot(x, 7 + (x & 1)); else for (let x = -3; x < 4; x++) dot(x, Math.abs(x) > 2 ? 6 : 7);
    if (feel === 'happy') for (let x = -2; x < 3; x++) dot(x, 8); if (!face.side) paint(face);
  }
  if (!calm) setInterval(() => { if (feel || document.hidden) return; blink = true; look(); setTimeout(() => { blink = false; look(); }, 140); }, 3600);

  // ---------- Tidy up: a place for everything, nothing on top of anything ----------
  function slots() {
    const V = innerWidth / u, x0 = tall ? 0 : -cam.x / u, y0 = tall ? 0 : -cam.y / u, pick = k => things.filter(o => o.kind === k), put = (o, x, y, s) => o.slot = [x, y, 0, s];
    const grid = (list, x, y, w, cols, gap, h) => { const cw = (w - gap * (cols - 1)) / cols, s = cw / list[0].w, rh = (h || list[0].h * s) + gap; list.forEach((o, i) => put(o, x + (i % cols) * (cw + gap) + cw / 2, y + Math.floor(i / cols) * rh + (rh - gap) / 2, Math.min(s, (rh - gap) / o.h))); return y + Math.ceil(list.length / cols) * rh; };
    const name = (id, x, y) => $(id).style.transform = `translate(${x * u}px,${y * u}px)`, five = pick('ticket'), cards = pick('card'), stick = pick('sticker'), coins = pick('coin'), slips = pick('slip').filter(s => !s.on), dots = pick('bitp');
    if (tall) {
      const m = 34, w = V - m * 2, col = V > 900 ? 5 : 3; let y = 74 / u; name('#kippu', m - 8, y); y = grid(five, m, y + 230, w, col, 18) + 26;
      const ph = Math.min(1.05, w * .46 / phone.w); put(phone, m + phone.w * ph / 2, y + phone.h * ph / 2, ph); const rx = m + phone.w * ph + 30, rw = w - phone.w * ph - 30; const sc = [3, 4, 6].find(n => 12 / n * rw / n < phone.h * ph * .64) || 6; grid(stick, rx, y, rw, sc, 16, rw / sc - 16); const ry = y + 12 / sc * (rw / sc) + 6, left = phone.h * ph - (ry - y), ps = Math.min(.8, left / punch.h);
      put(punch, rx + rw * .42, ry + punch.h * ps / 2, ps); coins.forEach((o, i) => put(o, rx + rw - 34, ry + 40 + i * 72, .72)); dots.forEach((o, i) => put(o, rx + rw - 100 + (i % 2) * 30, ry + 10 + Math.floor(i / 2) * 32, .8));
      y += phone.h * ph + 70; name('#swipe', m - 8, y); y = grid(cards, m, y + 230, w, V > 900 ? 4 : 2, 20) + 190; const rs = Math.min(1, (w - 26) / (reader.w + pad.w)); put(reader, m + reader.w * rs / 2, y + reader.h * rs / 2, rs); put(pad, V - m - pad.w * rs / 2, y + pad.h * rs / 2 - 40, rs);
      y += pad.h * rs; slips.forEach((o, i) => put(o, m + 80 + i * (w - 160) / 3, y + 80, .85)); y += slips.length ? 190 : 0; deep = y + 110 / u;
    } else {
      const B = innerHeight / u - 92 / u, m = Math.max(40, V * .025), wide = V - m * 2, K = wide * .535, S = wide - K - 60, sx = x0 + m + K + 60, t = y0 + 60; name('#kippu', x0 + m - 8, t); name('#swipe', sx - 8, t);
      const r1 = t + 225, a = grid(five, x0 + m, r1, K, 5, 16), r2 = a + 34, h2 = y0 + B - r2, ps = h2 / phone.h; put(phone, x0 + m + phone.w * ps / 2, r2 + h2 / 2, ps);
      const bx = x0 + m + phone.w * ps + 24, us = Math.min(.92, (h2 - 88) / punch.h); put(punch, bx + 112 * us + 14, r2 + punch.h * us / 2, us); coins.forEach((o, i) => put(o, bx + 40 + i * 78, y0 + B - 42, .85)); dots.forEach((o, i) => put(o, bx + 20 + (i % 6) * 36, y0 + B - 118 + Math.floor(i / 6) * 32, .8));
      const gx = bx + 260, gw = x0 + m + K - gx, gh = (h2 - 32) / 3; grid(stick, gx, r2, gw, 4, 16, gh);
      grid(cards, sx, r1, S, 4, 14); const c2 = r1 + 2 * ((S - 42) / 4 * cards[0].h / cards[0].w + 14), full = y0 + B - c2 - 10, qs = Math.min(1.05, full / (reader.h + 172)); put(reader, sx + reader.w * qs / 2, y0 + B - reader.h * qs / 2, qs);
      const as = Math.min(full / pad.h, 1.08, (S - reader.w * qs - 130) / pad.w); put(pad, sx + reader.w * qs + 28 + pad.w * as / 2, y0 + B - pad.h * as / 2, as); slips.forEach((o, i) => put(o, x0 + V - m - o.w * .31, y0 + B - 70 - i * 132, .62)); deep = H;
    }
    world.style.setProperty('--h', Math.max(tidy ? deep : H, H));
  }
  function sort() {
    tidy = !tidy; tall = innerWidth / innerHeight < 1.2; table.classList.toggle('tidy', tidy); $('#sort').textContent = tidy ? 'Mess it up' : 'Tidy up';
    if (tidy) { things.forEach(o => o.mess = [o.x, o.y, o.r, 1]); if (!tall) { cam.x = clampX((innerWidth - W * u) / 2); cam.y = clampY((innerHeight - H * u) / 2); } else { cam.x = cam.y = 0; } see(); slots(); }
    else { world.style.setProperty('--h', H); deep = H; cam.x = clampX(innerWidth < 700 ? innerWidth / 2 - 1480 * u : cam.x); cam.y = clampY(cam.y); see(); }
    things.forEach((o, i) => {
      if (o.on || o.busy) return; // paper made while it was tidy has no old place, so it lands near where it came from
      const near = o.kind === 'slip' ? [1500 + i % 3 * 60, 300 + i % 4 * 40, i % 5 * 8 - 16, 1] : o.kind === 'bitp' ? [330 + i * 71 % 300, 1010 + i * 37 % 120, i * 50, 1] : o.home;
      glide(o, ...(tidy ? o.slot : o.mess || near), 800);
    });
  }
  $('#sort').addEventListener('click', sort);

  function setBits(b) { bits = b; root.classList.toggle('bits', b); things.forEach(paint); }

  // ---------- Hints ----------
  const hints = [['pay', 'Pay with a card'], ['punch', 'Punch a ticket'], ['phone', 'Pick up the phone'], ['eight', 'Press 8 eight times']], did = new Set();
  function done(k) { did.add(k); const h = hints.find(h => !did.has(h[0])); $('#hint').textContent = h ? h[1] : 'Your turn'; $('#hint').hidden = !h; }
  $('#hint').textContent = hints[0][1];
  $('#hint').addEventListener('click', async () => { // take me there and show me
    const h = hints.find(h => !did.has(h[0])); if (!h) return; const o = {pay: reader, punch, phone, eight: pad}[h[0]]; await pan(innerWidth / 2 - o.x * u, innerHeight / 2 - o.y * u);
    if (o === pad) o.e.animate([{}, {transform: at(o) + ' scale(1.07)'}, {}], {duration: calm ? 1 : 500}); else tap(o);
  });

  // ---------- Look around: drag the table itself ----------
  const clampX = x => Math.min(0, Math.max(innerWidth - W * u, x)), clampY = y => Math.min(0, Math.max(innerHeight - (tidy ? Math.max(deep, innerHeight / u) : H) * u, y)), limX = x => tidy && tall ? 0 : clampX(x), see = () => world.style.transform = `translate(${cam.x}px,${cam.y}px)`;
  function pan(x, y) { x = limX(x); y = clampY(y); return new Promise(r => { const step = () => { cam.x += (x - cam.x) * (calm ? 1 : .16); cam.y += (y - cam.y) * (calm ? 1 : .16); see(); if (Math.abs(cam.x - x) + Math.abs(cam.y - y) > .6) requestAnimationFrame(step); else r(); }; step(); }); }
  let flick = 0;
  table.addEventListener('pointerdown', d => {
    if (d.button || d.target.closest('button')) return; const me = ++flick, o = things.find(o => o.tapOnly); if (o) o.tapOnly = false; table.setPointerCapture(d.pointerId); let lx = d.clientX, ly = d.clientY, lt = d.timeStamp, vx = 0, vy = 0, far = 0;
    const drag = m => { const dt = Math.max(m.timeStamp - lt, 1), dx = m.clientX - lx, dy = m.clientY - ly; far += Math.hypot(dx, dy); vx = .6 * vx + .4 * dx / dt * 16; vy = .6 * vy + .4 * dy / dt * 16; cam.x = limX(cam.x + dx); cam.y = clampY(cam.y + dy); lx = m.clientX; ly = m.clientY; lt = m.timeStamp; see(); };
    const up = e => { for (const [n, f] of on) table.removeEventListener(n, f); if (o && far < 7 && e.type === 'pointerup') return tap(o); const go = () => { if (me !== flick || Math.abs(vx) + Math.abs(vy) < .3) return; cam.x = limX(cam.x + vx); cam.y = clampY(cam.y + vy); vx *= .95; vy *= .95; see(); requestAnimationFrame(go); }; if (!calm) go(); };
    const on = [['pointermove', drag], ['pointerup', up], ['pointercancel', up]]; for (const [n, f] of on) table.addEventListener(n, f);
  });
  table.addEventListener('wheel', e => { if (lifted) return; flick++; cam.x = limX(cam.x - e.deltaX); cam.y = clampY(cam.y - e.deltaY); see(); }, {passive: true});
  function fit() {
    const mid = cam.set ? (innerWidth / 2 - cam.x) / u : innerWidth < 700 ? 1480 : W / 2; if (lifted) { const o = lifted; letGo(o); [o.x, o.y, o.r, o.s] = o.from; o.e.style.zIndex = o.oldZ; }
    u = Math.max(innerWidth / W, innerHeight / H); world.style.setProperty('--u', u + 'px'); tall = innerWidth / innerHeight < 1.2; cam.x = limX(innerWidth / 2 - mid * u); cam.y = clampY(tidy && tall ? cam.y : (innerHeight - H * u) / 2); cam.set = true;
    if (tidy) { slots(); things.forEach(o => { if (!o.on) [o.x, o.y, o.r, o.s] = o.slot; }); } see(); things.forEach(fitOne);
  }

  // ---------- Table tops ----------
  const drawn = {};
  function lay(i) {
    surface = i; const [, , base, iq, ink, draw] = SURFACES[i], st = world.style; st.setProperty('--mat', i ? base : clips[phone ? phone.i : 0][1]); st.setProperty('--iq', iq); table.style.setProperty('--ink', ink); table.style.setProperty('--mat', base);
    if (draw && !drawn[i]) { const c = sheet(W, H); draw(c.getContext('2d')); drawn[i] = new Promise(r => c.toBlob(b => r(`url(${URL.createObjectURL(b)})`), 'image/jpeg', .9)); }
    Promise.resolve(draw ? drawn[i] : 'none').then(v => { if (surface === i) st.setProperty('--top', v); }); [...$('#tops').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  }
  $('#tops').innerHTML = SURFACES.map(s => `<button aria-label="${s[0]}" title="${s[0]}" style="--s:${s[1]}"></button>`).join(''); [...$('#tops').children].forEach((b, i) => b.addEventListener('click', () => lay(i)));

  fit(); plan.forEach(p => add(...p)); lay(FIRST); addEventListener('resize', fit);
  window.things = things; // lets the check scripts find things
}
