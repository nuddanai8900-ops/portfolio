{
  const $ = (s, r = document) => r.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement, table = $('#table'), world = $('#world'), ghost = $('#ghost'), W = 2664, H = 1388, TOP = [2400, 1250]; // the size of the table, and of the pictures of its top
  let surface = 1, u = 1, deep = H, tall = false, flow = false, camY = 0, moved = 0, top = 100, bits = false, tidy = false, lifted = null;
  const coarse = matchMedia('(pointer:coarse)').matches; // a phone or tablet
  // Where you look. Tidied up on a phone (flow) the page is long and the phone scrolls it by itself, which is the smoothest there is. Otherwise the table is moved by hand
  const cam = {x: 0, get y() { return flow ? -table.scrollTop : camY; }, set y(v) { if (flow) table.scrollTop = -v; else camY = v; }}; table.addEventListener('scroll', () => moved = performance.now(), {passive: true});
  const deepEl = $('#deep'); let phone, pad, reader, punch, face, dot = 3; // dot: in 8-bit, how many screen dots one picture dot takes
  const things = [], FIRST = 1; // the table top visitors see first: its place in surfaces.js, counted from 0

  // ---------- What lies on the table: kind, name, x, y, tilt ----------
  const plan = [
    ['sticker', 'torii', 2148, 1194, -9], ['sticker', 'shink', 2308, 1250, 7], ['sticker', 'sushi', 1664, 1152, -10], ['sticker', 'onigiri', 569, 116, 10],
    ['sticker', 'ferris', 817, 1241, 8], ['sticker', 'maple', 120, 1241, -14], ['sticker', 'kakigori', 659, 1246, 6], ['sticker', 'lantern', 1979, 1218, 8],
    ['sticker', 'ramen', 1369, 1269, -7], ['sticker', 'castle', 313, 1236, 6], ['sticker', 'sake', 1821, 1160, -6], ['sticker', 'dice', 501, 1254, 11],
    ['card', 'titanium', 209, 568, 6], ['card', 'silk', 2422, 777, -7], ['card', 'glacier', 2432, 1048, 5], ['card', 'chrome', 1672, 133, -6],
    ['ticket', 'sumi', 1451, 1009, 6], ['ticket', 'take', 1061, 1053, -5], ['ticket', 'sakura', 226, 923, -6], ['ticket', 'neon', 1044, 218, 5],
    ['card', 'underglow', 663, 1031, -6], ['reader', '', 2430, 429, 4], ['ticket', 'momiji', 218, 232, -7], ['phone', '', 554, 534, -4],
    ['pad', '', 2040, 547, -4], ['card', 'akai', 2011, 162, 6], ['card', 'face', 1688, 382, -4], ['card', 'prism', 1959, 922, 7],
    ['punch', '', 914, 556, 12], ['coin', '5', 1507, 1258, 0], ['coin', '100', 729, 102, 14], ['coin', '50', 2236, 261, -10],
    ['pass', '', 1350, 463, 0]
  ];
  const size = {ticket: [240, 323.5], card: [290, 183], phone: [262, 560], reader: [238, 352], pad: [324, 383], punch: [196, 280], coin: [84, 84], sticker: [118, 118], slip: [172, 190], bitp: [34, 34], pass: [288, 450]};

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
  // Swipe's categories, and a made-up month
  const CAT = {Food: '#b3331f', Groceries: '#3a7d3f', Transport: '#2b6cb0', Shopping: '#1f7a78'}, SPENT = {Food: 31240, Groceries: 14820, Transport: 9600, Shopping: 23000}, LIMIT = 200000;
  const CELL = [640, 404]; // the size of one card in the film of all cards
  const FONT = '"Instrument Sans","Helvetica Neue",Arial,sans-serif';
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  const copy = i => { const c = sheet(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; };
  const inPlace = o => things.filter(s => s.host === o);
  // Every piece is one picture with its shadow already in it: how far down it falls, how soft, its colour. So moving a piece never draws anything again
  const SHADE = {ticket: [[9, 8, 'rgba(30,15,0,.34)']], card: [[9, 8, 'rgba(30,15,0,.42)']], pass: [[22, 15, 'rgba(25,34,52,.28)'], [4, 3, 'rgba(20,26,40,.3)']], bitp: [[2, 2, 'rgba(30,15,0,.3)']]}, DEEP = {ticket: [[24, 16, 'rgba(25,38,60,.26)'], [3, 3, 'rgba(20,30,50,.3)']], card: [[30, 17, 'rgba(25,38,60,.34)'], [3, 3, 'rgba(20,30,50,.35)']]};
  const shades = o => root.classList.contains('clear') && DEEP[o.kind] || SHADE[o.kind] || [], edge = o => Math.max(0, ...shades(o).map(([d, b]) => Math.ceil(d + b * 2.6)));
  const own = a => a.getContext ? a : copy(a); // a picture you can cut a hole in
  function paint(o) {
    const size = (o.host || o).s; inPlace(o).forEach(s => { s.e.hidden = s.on2 !== o.side; if (!bits && s.ps !== o.s) paint(s); }); o.ps = size; if (bits) return paintBits(o);
    if (o.side && !o.rear) o.rear = o.back(); const art = o.side ? o.rear : o.art, v = o.cv; if (!v || !art) return;
    if (o === phone) { v.width = art.width; v.height = art.height; v.getContext('2d').drawImage(art, 0, 0); return; }
    const p = edge(o), k = Math.min(Math.max(art.width / o.w, o.live ? 1000 / o.w : 0), u * devicePixelRatio * Math.max(1, size)), w = Math.round((o.w + 2 * p) * k), h = Math.round((o.h + 2 * p) * k), g = v.getContext('2d'), flat = o.kind === 'card', key = [w, h, p].join(); o.e.style.setProperty('--p', p * u + 'px');
    if (!flat || o.key !== key) {
      o.key = key; if (v.width !== w || v.height !== h) { v.width = w; v.height = h; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); } g.setTransform(w / (o.w + 2 * p), 0, 0, h / (o.h + 2 * p), 0, 0); g.imageSmoothingQuality = 'high';
      const far = w * 2 / k, body = x => { if (flat) { g.fillStyle = '#0c0d13'; g.beginPath(); g.roundRect(p + x, p, o.w, o.h, o.w * .045); g.fill(); } else g.drawImage(art, p + x, p, o.w, o.h); };
      for (const [d, b, c] of shades(o)) { g.shadowColor = c; g.shadowBlur = b * k * 2; g.shadowOffsetX = far * k; g.shadowOffsetY = d * k; body(-far); } g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; body(0);
    }
    if (flat) face_(o, g, p, art);
  }
  function face_(o, g, p, art) { // what is printed on a card, over a moment of its film
    g.save(); g.beginPath(); g.roundRect(p, p, o.w, o.h, o.w * .045); g.clip(); g.globalCompositeOperation = 'source-atop';
    if (o.live) { const i = REEL.indexOf(o.name), big = o === lifted && hd.ready && hd.readyState > 1; if (big) g.drawImage(hd, p, p, o.w, o.h); else if (reel.readyState > 1 && !calm) g.drawImage(reel, i % 4 * CELL[0], Math.floor(i / 4) * CELL[1], ...CELL, p, p, o.w, o.h); else if (o.still) g.drawImage(o.still, p, p, o.w, o.h); }
    g.drawImage(art, p, p, o.w, o.h); g.restore();
  }
  function paintBits(o) {
    const know = {ticket: () => ({story: story[o.name]}), card: () => ({words: metal[o.name], mood: {feel, blink, gaze}, dots: o.dots}), sticker: () => ({word: word[o.name][1]}), pad: () => ({...till(), dn: o.dn, black: o.e.classList.contains('black')}), punch: () => ({hit: o.hit}), bitp: () => ({shape: BITS.dots((c, n) => stamp(c, o.name, n / 2, n / 2, n * .96, 0), 11, rgb(BITS.theme[o.name][0]))}),
      reader: () => ({top: $('.c', o.e).textContent, sum: $('b', o.e).textContent.slice(3), state: $('.s', o.e).textContent, ok: o.e.classList.contains('ok'), near: o.e.classList.contains('near')})}[o.kind];
    const b = BITS.paint(o, know ? know() : {}), c = b.c; for (const [x, y, name] of o.holes || []) { c.globalCompositeOperation = 'destination-out'; c.save(); if (o.side) { c.translate(b.w, 0); c.scale(-1, 1); } c.drawImage(BITS.dots((c, n) => stamp(c, name, n / 2, n / 2, n * .98, 0), 21, [0, 0, 0]), Math.round(x * b.w - 10.5), Math.round(y * b.h - 10.5)); c.restore(); }
    let t = o.cv; if (!t) { t = o.bc = o.bc || document.createElement('canvas'); if (!t.parentNode) { t.className = 'bc'; o.e.prepend(t); } } const f = o.home ? 2 : 0, g = t.getContext('2d'); t.width = b.w + f; t.height = b.h + f; o.key = '';
    if (f && !o.host) { g.drawImage(b.cv, 2, 2); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(5,5,20,.36)'; g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'source-over'; } g.drawImage(b.cv, 0, 0);
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function lines(c, text, x, y, w, lh) { // centred, wrapped
    let row = ''; for (const t of text.split(' ')) { if (row && c.measureText(row + ' ' + t).width > w) { c.fillText(row, x, y); y += lh; row = t; } else row = row ? row + ' ' + t : t; } c.fillText(row, x, y); return y + lh;
  }
  function cardArt(img, name) {
    const k = name === 'face' ? 1 : 1.2, a = sheet(1000 * k, 631 * k), c = a.getContext('2d'); c.scale(k, k); c.beginPath(); c.roundRect(0, 0, 1000, 631, 45); c.clip(); if (name === 'face') { c.fillStyle = '#0c0d13'; c.fillRect(0, 0, 1000, 631); if (img) c.drawImage(img, -5, -5, 1010, 641); } c.fillStyle = '#fff'; c.font = '600 62px ' + FONT; c.textBaseline = 'top';
    c.fillText(name === 'silk' || name === 'glacier' ? 'Debit' : 'Credit', 62, 58); c.textAlign = 'right'; c.fillText('•••• 1234', 938, 58);
    if (name !== 'face') { c.translate(62, 172); c.scale(1.72, 1.72); c.fillStyle = '#c3c8d6'; c.beginPath(); c.roundRect(0, 0, 74, 57, 12); c.fill(); c.strokeStyle = '#5b6072'; c.lineWidth = 2.6; c.stroke(new Path2D('M0 19h24v19H0M74 19H50v19h24M24 0v57M50 0v57')); }
    return a;
  }
  function cardRear(img, name) {
    const k = 1.2, a = sheet(1000 * k, 631 * k), c = a.getContext('2d'); c.scale(k, k); c.beginPath(); c.roundRect(0, 0, 1000, 631, 45); c.clip(); if (name === 'face') { c.fillStyle = '#0c0d13'; c.fillRect(0, 0, 1000, 631); }
    if (img && name === 'face') { c.save(); c.translate(1000, 0); c.scale(-1, 1); c.drawImage(img, -5, -5, 1010, 641); c.restore(); } c.fillStyle = 'rgba(8,9,14,.5)'; c.fillRect(0, 0, 1000, 631);
    c.fillStyle = '#050609'; c.fillRect(0, 62, 1000, 128); c.fillStyle = '#eef0f8'; c.fillRect(62, 240, 640, 92); c.fillStyle = '#15172e'; c.font = 'italic 600 44px ' + FONT; c.textBaseline = 'middle'; c.fillText('Swipe', 86, 288); c.textAlign = 'right'; c.font = '600 40px ' + FONT; c.fillText('888', 680, 288);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = '700 74px ' + FONT; c.fillText(metal[name][0], 60, 460); c.font = '500 38px ' + FONT; c.fillText(metal[name][1], 62, 528); return a;
  }
  function ticketRear(o) {
    const w = o.art.width, h = o.art.height, a = sheet(w, h), c = a.getContext('2d');
    c.save(); c.translate(w, 0); c.scale(-1, 1); c.drawImage(o.art, 0, 0); c.restore(); // same outline, notches and holes
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = paper[o.name]; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.05)'; const k = w / 890; for (let y = -w; y < h; y += 46 * k) { c.save(); c.translate(0, y); c.rotate(.6); c.fillRect(0, 0, w * 2, 16 * k); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.4)'; for (let x = 44 * k; x < w - 40 * k; x += 22 * k) c.fillRect(x, h * .5 - 2 * k, 10 * k, 4 * k);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `700 ${w * .1}px ${FONT}`; const y = lines(c, story[o.name][0], w / 2, h * .22, w * .8, w * .108);
    c.font = `500 ${w * .052}px ${FONT}`; lines(c, story[o.name][1], w / 2, h * .62, w * .76, w * .074); stamp(c, o.name, w / 2, h * .87, w * .13, 0); return a;
  }
  // The name pass: a card in a see-through holder
  const STRIPES = ['#c7252b', '#e07b1f', '#3d8b37', '#15808a', '#2f6fb0', '#3f4bb5', '#c23a78', '#d6218f', '#22211f'], BACK = [ // fun facts: colour, headline, the line under it. bits.js has them shorter
    ['#ff8f7d', 'Not a programmer', 'Made two apps anyway.'], ['#ffc65c', 'Built an app for one trip', 'Most people just pack a bag.'],
    ['#74d9b4', 'Made a bank card cry', 'Another one has fish in it.'], ['#a5b2ff', 'Hides things', 'Press 8 on the keypad, 8 times.']];
  function passArt(rear) {
    const a = sheet(1152, 1800), c = a.getContext('2d'), box = (x, y, w, h, q) => { c.beginPath(); c.roundRect(x, y, w, h, q); }; c.scale(4, 4); c.textBaseline = 'alphabetic';
    c.save(); c.beginPath(); c.roundRect(1, 1, 286, 448, 28); c.roundRect(113, 15, 62, 16, 8); c.clip('evenodd'); c.fillStyle = 'rgba(240,245,250,.66)'; c.fillRect(0, 0, 288, 450); c.restore(); // the holder, with a real slot for the clip
    c.lineWidth = 2.4; c.strokeStyle = '#fff'; box(2.2, 2.2, 283.6, 445.6, 27); c.stroke(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(90,110,135,.45)'; box(113, 15, 62, 16, 8); c.stroke();
    c.save(); box(15, 46, 258, 389, 14); c.clip(); c.fillStyle = rear ? '#101322' : '#fffdf7'; c.fillRect(0, 0, 288, 450);
    STRIPES.forEach((f, i) => { c.fillStyle = f; c.fillRect(15 + i * 258 / 9, rear ? 425 : 237, 258 / 9 + .5, 10); });
    if (rear) {
      c.fillStyle = '#fff'; c.font = '700 36px ' + FONT; c.letterSpacing = '-.7px'; c.fillText('Hi, I’m IQ.', 33, 108); c.letterSpacing = '0px';
      BACK.forEach(([f, h, t], i) => { const y = 158 + i * 68; c.fillStyle = f; c.font = '700 19px ' + FONT; c.fillText(h, 34, y); c.fillStyle = 'rgba(255,255,255,.82)'; c.font = '500 14px ' + FONT; c.fillText(t, 34, y + 23); });
    } else {
      shiba(c, 15, 46, 258, 191);
      c.font = '700 122px ' + FONT; c.letterSpacing = '-5px'; c.fillStyle = '#101322'; c.fillText('IQ', 29, 356); c.letterSpacing = '0px'; c.font = '600 18px ' + FONT; c.fillText('Designer of', 36, 393); c.fillText('Kippu and Swipe', 36, 416);
    }
    c.restore(); const g = c.createLinearGradient(0, 0, 288, 450); [[0, .5], [.34, .1], [.343, 0], [.7, 0], [.703, .13], [.86, .02]].forEach(([p, v]) => g.addColorStop(p, `rgba(255,255,255,${v * (rear ? .35 : 1)})`)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, 288, 450); return a;
  }
  // Its strap hangs from the top edge of the table and follows the pass wherever it goes
  let pass, sway = 0, swing = 0, lastX = null, hang = null, until = 0, looping = false;
  const strapEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); strapEl.id = 'strap'; strapEl.setAttribute('aria-hidden', 'true'); world.append(strapEl);
  function strap() {
    if (!pass) return; const o = pass, moving = performance.now() < until; let x = o.x, y = o.y, s = o.s, r = rad(o.r);
    if (moving) { const m = new DOMMatrix(getComputedStyle(o.e).transform); s = Math.hypot(m.a, m.b); r = Math.atan2(m.b, m.a); [x, y] = bits ? [m.e / u + o.w * s / 2, m.f / u + o.h * s / 2] : [m.e / u + o.w / 2, m.f / u + o.h / 2]; } // halfway a move only the browser knows where it is
    const goal = lifted === o ? x : tidy && o.slot ? o.slot[0] : o.home[0]; hang = hang === null || calm ? goal : hang + (goal - hang) * (moving ? .16 : 1); if (lastX !== null && !calm) swing += Math.max(-26, Math.min(26, x - lastX)) * .5; lastX = x;
    const spot = (px, py) => { const [a, b] = spin((px - .5) * o.w * s, (py - .5) * o.h * s, r); return [x + a, y + b]; }, a = [hang, -Math.max(0, cam.y) / u - 70], b = spot(.5, .035), up = spin(0, -1, r), d = Math.max(40, Math.hypot(a[0] - b[0], a[1] - b[1]) * .45), n = v => (v * u).toFixed(2);
    const frame = pts => { const m = 60 * s * u, d = devicePixelRatio, lo = i => Math.floor((Math.min(...pts.map(p => p[i])) * u - m) * d) / d, x0 = lo(0), y0 = lo(1), w = Math.ceil(Math.max(...pts.map(p => p[0])) * u + m - x0), h = Math.ceil(Math.max(...pts.map(p => p[1])) * u + m - y0); strapEl.setAttribute('viewBox', `${x0} ${y0} ${w} ${h}`); strapEl.setAttribute('width', w); strapEl.setAttribute('height', h); strapEl.style.transform = `translate(${x0}px,${y0}px)`; };
    strapEl.style.zIndex = o.e.style.zIndex; const c1 = [b[0] + up[0] * d - sway * .5, b[1] + up[1] * d], c2 = [a[0] - sway, a[1] + d]; frame([a, b, c1, c2]);
    if (bits) { // the same line in dots: a square brush that only stands on whole dots
      const q = 3 * u, w = Math.max(1, Math.round(s)), D = q * w, N = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) * u / D * 1.6) + 2, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, k = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3], f = j => Math.round((k[0] * b[j] + k[1] * c1[j] + k[2] * c2[j] + k[3] * a[j]) * u / D) * D; pts.push([f(0), f(1)]); }
      const run = z => pts.map(([X, Y]) => `M${X - z * D} ${Y - z * D}h${2 * z * D}v${2 * z * D}h${-2 * z * D}z`).join(''), [X, Y] = pts[0]; strapEl.innerHTML = `<g shape-rendering="crispEdges"><path fill="rgba(5,5,20,.36)" transform="translate(${6 * u} ${6 * u})" d="${run(8)}"/><path fill="#0d0b1e" d="${run(8)}"/><path fill="#3a3f8f" d="${run(7)}"/><path fill="#8fa2ff" d="${pts.filter((_, i) => i % 9 === 6).map(([X, Y]) => `M${X - 2 * D} ${Y - 2 * D}h${4 * D}v${4 * D}h${-4 * D}z`).join('')}"/><path fill="#0d0b1e" d="M${X - 9 * D} ${Y - 14 * D}h${18 * D}v${10 * D}h${-18 * D}zM${X - 4 * D} ${Y - 5 * D}h${8 * D}v${9 * D}h${-8 * D}z"/><path fill="#c3cad6" d="M${X - 8 * D} ${Y - 13 * D}h${16 * D}v${8 * D}h${-16 * D}zM${X - 3 * D} ${Y - 5 * D}h${2 * D}v${8 * D}h${-2 * D}zM${X + D} ${Y - 5 * D}h${2 * D}v${8 * D}h${-2 * D}z"/><path fill="#fff" d="M${X - 8 * D} ${Y - 13 * D}h${16 * D}v${2 * D}h${-16 * D}z"/></g>`; return;
    }
    if (!strapEl.querySelector('textPath')) strapEl.innerHTML = '<defs><path id="base"/><linearGradient id="steel"><stop offset="0" stop-color="#8d96a3"/><stop offset=".3" stop-color="#f7f9fb"/><stop offset=".55" stop-color="#aab3bf"/><stop offset=".8" stop-color="#eef1f5"/><stop offset="1" stop-color="#7d8794"/></linearGradient></defs><g class="sh"><use href="#base" stroke-width="1.35"/><use href="#base" stroke-width="1.18"/><use href="#base" stroke-width="1"/></g><path id="lace" stroke="#0c0f1d"/><use href="#lace" class="in"/><text dy=".34em"><textPath href="#lace">' + '<tspan dx=".9em" fill="#fff">Kippu</tspan><tspan dx=".9em" fill="#8fa2ff">Swipe</tspan>'.repeat(16) + '</textPath></text><g class="clip"><rect x="-13" y="-24" width="26" height="37" rx="12" fill="none" stroke="url(#steel)" stroke-width="7.5"/><rect x="-29" y="-46" width="58" height="28" rx="5" fill="url(#steel)"/></g>';
    const lace = strapEl.querySelector('#lace'), z = s * u; const line = `M${n(b[0])} ${n(b[1])}C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(a[0])} ${n(a[1])}`; lace.setAttribute('d', line); strapEl.querySelector('#base').setAttribute('d', line); strapEl.querySelector('.sh').setAttribute('transform', `translate(0 ${n(8)})`); strapEl.style.setProperty('--w', 50 * z + 'px'); strapEl.querySelector('textPath').setAttribute('startOffset', 44 * z); strapEl.querySelector('.clip').setAttribute('transform', `translate(${n(b[0])} ${n(b[1])}) rotate(${r * 180 / Math.PI}) scale(${z})`);
  }
  function follow(ms = 0) { // keeps drawing while the pass glides or the strap still sways
    until = Math.max(until, performance.now() + ms); if (looping) return; looping = true;
    const step = () => { swing = (swing - sway * .06) * .9; sway += swing; strap(); if (performance.now() < until || Math.abs(sway) + Math.abs(swing) > .4) return requestAnimationFrame(step); sway = swing = 0; looping = false; strap(); }; requestAnimationFrame(step);
  }
  function stickerRear(o) {
    const w = o.art.width, h = o.art.height, a = sheet(w, h), c = a.getContext('2d'); c.translate(w, 0); c.scale(-1, 1); c.drawImage(o.art, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#f3efe6'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; if (o.name === 'torii') c.fillRect(w * .22, h * .2, w * .56, h * .7); c.fillStyle = '#15172e'; c.textAlign = 'center'; const [j, e] = word[o.name], m = h * (o.name === 'dice' ? .42 : .56);
    const k = w / 220; let f = 60 * k; do c.font = `700 ${f -= 2 * k}px ${FONT}`; while (c.measureText(j).width > w * .5); c.fillText(j, w * (o.name === 'dice' ? .36 : .5), m); f = 30 * k; do c.font = `600 ${f -= k}px ${FONT}`; while (c.measureText(e).width > w * .46); c.fillText(e, w * (o.name === 'dice' ? .36 : .5), m + f * 1.3); return a;
  }

  // ---------- Making the things ----------
  function add(kind, name, x, y, r) {
    const e = document.createElement('div'), [w, h] = bits ? BITS.size[kind].map(n => n * 3) : size[kind], o = {e, kind, name, x, y, r: bits ? 0 : r, w, h, nw: size[kind][0], nh: size[kind][1], s: 1, side: 0, home: [x, y, r, 1], vx: 0, vy: 0, vr: 0};
    e.className = 'it ' + kind; e.style.zIndex = ++top; build[kind](o); world.append(e); things.push(o); hold(o); fitOne(o); if (bits) paint(o);
    if (kind !== 'bitp') { e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', label[kind]?.(name) || kind); e.addEventListener('keydown', k => { if (k.target === e && (k.key === 'Enter' || k.key === ' ')) { k.preventDefault(); tap(o); } }); }
    return o;
  }
  const label = {ticket: n => 'Ticket: ' + story[n][0], card: n => metal[n][0] + ' card', sticker: n => word[n][1] + ' sticker', phone: () => 'Phone with Kippu', reader: () => 'Card reader', pad: () => 'Keypad', punch: () => 'Hole punch', coin: n => n + ' yen coin', slip: () => 'Receipt', pass: () => 'Name pass: IQ, designer of Kippu and Swipe'};
  // In 8-bit nothing is tilted and everything lands on whole dots, so no dot is ever cut in two
  const snap = (v, o) => { const k = o.held ? 1 / devicePixelRatio : 3 * u; return Math.round(v * u / k) * k; };
  // An iPhone draws a thing at its own size and then stretches the picture, which blurs it. So a thing that lies larger than normal is made larger (z, by CSS zoom) and hardly stretched at all
  const at = o => { const z = o.z || 1; return bits ? `translate(${snap(o.x - o.w * o.s / 2, o) / z}px,${snap(o.y - o.h * o.s / 2, o) / z}px) scale(${o.s / z})` : `translate(${o.x * u / z - o.w * u / 2}px,${o.y * u / z - o.h * u / 2}px) rotate(${o.r}deg) scale(${o.s / z})`; };
  function grow(o, z) { if ((o.z || 1) === z) return; o.z = z; o.e.style.transition = ''; o.e.style.zoom = z === 1 ? '' : z; o.e.style.transform = at(o); o.e.offsetWidth; }
  function land(o) { if (o.host) return; grow(o, o.s > 1.02 ? o.s : 1); if (!bits && o.cv && o !== phone && o.ps !== o.s) paint(o); }
  function move(o) { o.e.style.transform = at(o); if (o === pass) follow(); if (o === reader) things.forEach(s => s.on && ride(s)); }
  function fitOne(o) { o.e.style.width = o.w * u + 'px'; o.e.style.height = o.h * u + 'px'; move(o); if (!bits && o.art && o.seen !== u) { o.seen = u; paint(o); } }
  function glide(o, x, y, r, s, ms = 480, ease = 'cubic-bezier(.2,.8,.2,1)') {
    if (bits) { r = 0; ease = 'steps(9)'; } Object.assign(o, {x, y, r, s, vx: 0, vy: 0, vr: 0}); clearTimeout(o.gl); if (!calm) o.e.style.transition = `transform ${ms}ms ${ease}`; move(o); if (o === pass) follow(calm ? 0 : ms + 60); o.gl = setTimeout(() => { o.e.style.transition = ''; land(o); }, ms + 20); return new Promise(r => setTimeout(r, calm ? 0 : ms));
  }
  const canvas = o => o.e.append(o.cv = document.createElement('canvas'));
  const font = document.fonts.load('600 36px "Instrument Sans"').catch(() => {});
  const paper0 = (food, sum) => { const d = new Date(); return {food, sum, day: d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}), time: d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'})}; };
  const paperText = p => `<span>${p.food}</span><b>RM ${p.sum}</b><span>Credit •••• 1234</span><span>${p.day}, ${p.time}</span><span>Thank you</span>`;
  const build = {
    ticket(o) { canvas(o); o.back = () => ticketRear(o); Promise.all([load(`${coarse ? 'img/m' : 'img'}/t-${o.name}.webp`), font]).then(([i]) => { if (i) { o.art = i; paint(o); } }); },
    card(o) { o.live = o.name !== 'face'; canvas(o); Promise.all([load(o.name === 'face' ? 'img/display.webp' : coarse ? `img/m/c-${o.name}.webp` : `img/${o.name}.webp`), font]).then(([i]) => { o.still = i; o.art = cardArt(i, o.name); o.back = () => cardRear(i, o.name); if (o.name === 'face') { o.plain = o.art; o.art = sheet(1000, 631); face = o; look(); } paint(o); }); },
    sticker(o) { canvas(o); Promise.all([load(`img/s-${o.name}.webp`), font]).then(([i]) => { if (!i) return; o.art = i; o.back = () => stickerRear(o); o.nh = o.nw * i.height / i.width; if (!bits) { o.h = o.nh; fitOne(o); } paint(o); }); },
    phone(o) { phone = o; o.i = 0; canvas(o); const v = o.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; o.e.append(v); v.addEventListener('playing', () => { if (lifted === o) v.classList.add('on'); }); screen(0); },
    coin(o) {
      const n = o.name, gold = n === '5', a = gold ? '#e3b04a' : '#cfd3da', b = gold ? '#b17f1f' : '#9298a4', plain = n === '100';
      o.e.innerHTML = `<svg viewBox="0 0 100 100"><path fill-rule="evenodd" fill="${b}" d="M50 0a50 50 0 1 1 0 100a50 50 0 1 1 0-100${plain ? '' : 'M50 36a14 14 0 1 0 0 28a14 14 0 1 0 0-28'}z"/><path fill-rule="evenodd" fill="${a}" d="M50 5a45 45 0 1 1 0 90a45 45 0 1 1 0-90${plain ? '' : 'M50 32a18 18 0 1 0 0 36a18 18 0 1 0 0-36'}z"/><text x="50" y="${plain ? 63 : 88}" text-anchor="middle" font-family="Instrument Sans,Arial" font-weight="700" font-size="${plain ? 38 : 21}" fill="${b}">${gold ? '五円' : n}</text>${plain ? '' : `<path d="M22 32q28-20 56 0" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`}</svg>`;
    },
    pad(o) { // Swipe's own keypad, part by part
      const line = (d, w, v = 66, t = 5) => `<svg viewBox="0 0 ${v} ${v}" style="--w:${w}" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
      const flag = '<svg class="fg" viewBox="0 0 512 512" aria-hidden="true"><path fill="#eee" d="M0 0h512v512H0z"/><path fill="#d80027" d="M0 64h512v64H0Zm0 128h512v64H0Zm0 128h512v64H0Zm0 128h512v64H0Z"/><path fill="#0052b4" d="M0 0h256v256H0Z"/><path fill="#ffda44" d="M142 78a78 78 0 1 0 58 134 63 63 0 0 1-30 7 63 63 0 1 1 30-119 78 78 0 0 0-58-22m46 33-11 24-26-6 12 23-21 17 26 5v26l20-16 20 16v-26l26-5-21-17 12-23-26 6z"/></svg>';
      const icon = {Food: 'M8 32H58C58 46 48 55 33 55S8 46 8 32ZM22 22C18 16 26 14 22 8M34 22C30 16 38 14 34 8M46 22C42 16 50 14 46 8', Groceries: 'M6 28H60L54 56H12ZM20 28L28 10M46 28L38 10M24 38V47M33 38V47M42 38V47', Transport: 'M8 44V34L16 30L22 18H44L52 30L58 34V44ZM16 30H52M20 44A5 5 0 1 0 20 54A5 5 0 1 0 20 44M46 44A5 5 0 1 0 46 54A5 5 0 1 0 46 44', Shopping: 'M12 22H54L58 58H8ZM23 30V18C23 5 43 5 43 18V30'};
      o.e.innerHTML = `<i class="lt"></i><i class="fr"></i><output><small></small><b></b><span class="lights">${'<i></i>'.repeat(36)}</span></output><div class="row"><button data-k="cur" aria-label="Currency, ringgit">${flag}<span>RM</span>${line('M2.5 4.75 7 9.25l4.5-4.5', 14, 14, 2.4)}</button><button data-k="cam" aria-label="Add a photo of a receipt">${line('M8 22H20L25 14H41L46 22H58V52H8ZM33 27A9 9 0 1 0 33 45A9 9 0 1 0 33 27', 24)}</button>`
        + Object.keys(icon).map(k => `<button class="cat" data-k="${k}" style="--c:${CAT[k]}" aria-label="Pay for ${k.toLowerCase()}">${line(icon[k], 22)}</button>`).join('') + '</div><div class="keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'].map((k, i) => `<button data-k="${k}" style="--gx:${i % 3 * 50}%;--gy:${Math.floor(i / 3) * 33}%"${k === 'del' ? ' aria-label="Delete"' : ''}><span>${k === 'del' ? line('M22 15H54A5 5 0 0 1 59 20V46A5 5 0 0 1 54 51H22L7 33ZM31 26L45 40M45 26L31 40', 27) : k}</span></button>`).join('') + '</div>';
      const press = (b, on) => { b.classList.toggle('dn', on); o.dn = on ? b.dataset.k : ''; if (bits) paint(o); };
      o.e.querySelectorAll('button').forEach(b => {
        b.addEventListener('pointerdown', e => { if (e.button) return; e.stopPropagation(); key(b.dataset.k); press(b, true); });
        for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => b.classList.contains('dn') && press(b, false));
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); key(b.dataset.k); } });
      }); pad = o; show();
    },
    reader(o) { reader = o; o.e.innerHTML = '<div class="slot"></div><p><span class="c">Food</span><b>RM 18.50</b><span class="s">Ready</span></p><div class="leds"><i></i><i></i><i></i><i></i></div><div class="here">Tap here</div><div class="roll"></div>'; },
    punch(o) { // a conductor's hand punch: two grips, a joint, two jaws, and a tag so nobody has to guess
      punch = o;
      const arm = (side, dark) => `<g class="${side}"><g${side === 'l' ? ' transform="matrix(-1 0 0 1 220 0)"' : ''}><path d="M112 122C140 150 164 186 158 262" fill="none" stroke="${dark ? '#8b919d' : '#b4bac6'}" stroke-width="25" stroke-linecap="round"/><path d="M150 176c10 26 11 54 8 86" fill="none" stroke="${dark ? '#a3141a' : '#d8232a'}" stroke-width="35" stroke-linecap="round"/><path d="M158 184c7 22 8 44 6 66" fill="none" stroke="#ff7d7d" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M112 14h16a22 22 0 0 1 22 22v30q0 30-24 52l-18 12z" fill="${dark ? '#9ba1ad' : '#c9ced8'}"/><path d="M144 38v26q0 24-18 42" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></g></g>`;
      const soft = side => `<g class="${side}"><g transform="${side === 'l' ? 'matrix(-1 0 0 1 220 0)' : ''}">${[[16, .07], [8, .09], [0, .12]].map(([m, a]) => `<g stroke="rgba(30,15,0,${a})" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 12)"><path d="M112 122C140 150 164 186 158 262" stroke-width="${27 + m}"/><path d="M118 28h10a8 8 0 0 1 8 8v30q0 22-18 40z" fill="rgba(30,15,0,${a})" stroke-width="${26 + m}"/></g>`).join('')}</g></g>`;
      o.e.innerHTML = `<svg viewBox="-90 -10 320 365">${soft('l')}${soft('r')}<path d="M84 190q26-26 52 0" fill="none" stroke="#6d7480" stroke-width="6"/>${arm('l', true)}${arm('r')}<circle cx="110" cy="122" r="21" fill="#e6e9ef"/><circle cx="110" cy="122" r="21" fill="none" stroke="#7d8492" stroke-width="4"/><path d="M99 122h22" stroke="#7d8492" stroke-width="5" stroke-linecap="round"/><path d="M62 262q-14 14-30 6" fill="none" stroke="#5a3d22" stroke-width="3"/><g transform="rotate(-16 14 290)"><path d="M-62 262H22l16 16v14l-16 16H-62z" fill="#fff6df"/><circle cx="25" cy="285" r="5" fill="#5a3d22"/><text x="-53" y="281" font-family="Instrument Sans,Arial" font-size="17" font-weight="700" fill="#0b0b0c">Ticket</text><text x="-53" y="300" font-family="Instrument Sans,Arial" font-size="17" font-weight="700" fill="#0b0b0c">punch</text></g></svg>`;
    },
    pass(o) { pass = o; canvas(o); font.then(() => Promise.all(['700', '500'].map(w => document.fonts.load(w + ' 36px "Instrument Sans"').catch(() => {})))).then(() => { o.art = passArt(); o.back = () => passArt(true); paint(o); }); },
    slip(o) { o.e.innerHTML = paperText(o.name); },
    bitp(o) { canvas(o); o.art = sheet(80, 80); const c = o.art.getContext('2d'); c.fillStyle = paper[o.name]; stamp(c, o.name, 40, 40, 76, 0); paint(o); }
  };

  // ---------- Living cards ----------
  // One film holds the moving light of all seven cards, side by side. Every card shows its own piece of it.
  // Pick a card up and it gets its own, sharper film, at the same moment of the loop
  const REEL = ['titanium', 'silk', 'glacier', 'chrome', 'underglow', 'akai', 'prism'], reel = document.createElement('video'), hd = document.createElement('video'), small = sheet(97, 61);
  for (const v of [reel, hd]) { v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.setAttribute('aria-hidden', 'true'); } reel.id = 'reel'; hd.id = 'hd'; if (!coarse) reel.src = 'film/cards.mp4'; document.body.append(reel, hd); // a film outside the page may be put to sleep
  const seen = o => { const x = cam.x + o.x * u, y = cam.y + o.y * u, r = 200 * u * o.s; return x > -r && y > -r && x < innerWidth + r && y < innerHeight + r; };
  // On a computer all the cards move. On a phone they lie still and only the one in your hand moves, so scrolling has nothing to wait for
  const clock = coarse ? hd : reel; let round = 0, drawnAt = 0;
  function light() {
    if (clock.readyState < 2) return; for (const o of coarse ? [lifted] : things) if (o?.live && (seen(o) || o === lifted)) {
      const i = REEL.indexOf(o.name), at = [i % 4 * CELL[0], Math.floor(i / 4) * CELL[1], ...CELL];
      if (bits) { const c = small.getContext('2d', {willReadFrequently: true}); c.drawImage(reel, ...at, 0, 0, 97, 61); o.dots = BITS.few(c.getImageData(0, 0, 97, 61), o.name); paint(o); } else if (o.art) paint(o);
    }
  }
  const awake = () => !calm && !document.hidden && !sheetEl.classList.contains('on');
  const every = f => clock.requestVideoFrameCallback ? clock.requestVideoFrameCallback(f) : requestAnimationFrame(f);
  function beat() { const me = ++round, step = () => { if (me !== round) return; const t = performance.now(); if (t - drawnAt > (bits ? 118 : 30) && !turning) { drawnAt = t; light(); } if (!clock.paused) every(step); }; step(); }
  function wake() { const held = lifted?.live && !bits; if (!awake()) { reel.pause(); hd.pause(); return; } if (clock.paused && (!coarse || held)) clock.play().then(beat).catch(() => {}); if (!coarse && held) hd.play().catch(() => {}); } // asleep when nobody can see it; a phone that saves power keeps the still picture
  addEventListener('visibilitychange', wake); addEventListener('pointerup', wake); setInterval(wake, 1500);
  function sharp(o) { // the film of the card in your hand
    if (coarse && hd.card && hd.ready) { hd.card.still = sheet(1000, 631); hd.card.still.getContext('2d').drawImage(hd, 0, 0, 1000, 631); hd.card.from0 = hd.currentTime; } // a phone puts it back just as it was, and goes on from there next time
    hd.ready = false; hd.card = null; hd.pause(); if (!o?.live || bits || calm) return; hd.card = o; hd.src = `film/c-${o.name}.mp4`; hd.onplaying = () => { hd.currentTime = coarse ? o.from0 || 0 : (reel.currentTime + .05) % (reel.duration || 1); hd.onplaying = null; hd.onseeked = () => { hd.ready = lifted === o; }; }; hd.play().then(() => { if (coarse) beat(); }).catch(() => {});
  }

  // ---------- Pick a thing up and look at it ----------
  function lift(o) {
    if (lifted || o.busy) return; lifted = o; o.on = false; o.from = tidy ? o.slot : [o.x, o.y, o.r, 1]; o.oldZ = o.e.style.zIndex; o.e.style.zIndex = 900001; world.classList.add('held'); $('#bar').hidden = $('#tops').hidden = true; $('#hand').hidden = false;
    $('#turn').hidden = !(o.kind === 'phone' || o.kind === 'card' || o.kind === 'ticket' || o.kind === 'sticker' || o === pass); $('#see').hidden = o === pass; $('#turn').textContent = o === phone ? 'Next screen' : 'Turn over';
    const app = ['card', 'slip'].includes(o.kind) ? 'swipe' : 'kippu'; $('#see').textContent = app === 'kippu' ? 'See Kippu' : 'See Swipe'; $('#see').dataset.see = app;
    const vw = innerWidth / u, vh = (innerHeight - 90) / u, max = {sticker: 380, slip: 420, card: 720}[o.kind] || 1e4, fits = Math.min(.86 * vw / o.w, .9 * vh / o.h, max / u / Math.max(o.w, o.h)) * (o === pass ? .88 : 1), s = bits ? Math.max(1, Math.floor(fits * dot)) / dot : fits;
    grow(o, Math.max(1, s)); glide(o, -cam.x / u + innerWidth / u / 2, -cam.y / u + vh / 2 + (o === pass ? vh * .05 : 4 / u), 0, s, 520); $('#dim').style.transform = `translate(${-cam.x}px,${-cam.y}px)`; if (o.cv && o !== phone) paint(o);
    if (o === phone) { screen(o.i, true); done('phone'); } if (o === pass) done('pass'); if (o === face) mood('happy'); if (o.live) sharp(o);
  }
  function letGo(o) { lifted = null; sharp(); world.classList.remove('held'); $('#bar').hidden = $('#tops').hidden = false; $('#hand').hidden = true; if (o === phone) { o.v.pause(); o.v.classList.remove('on'); } if (o === face) mood(''); }
  function putBack() { const o = lifted; if (!o) return; letGo(o); if (o === pass && o.side) { o.side = 0; paint(o); } const [x, y, r, s] = o.from; o.busy = true; glide(o, x, y, r, s, 420).then(() => { o.busy = false; o.e.style.zIndex = o.oldZ; if (o.cv && o !== phone) paint(o); if (o === pass) strap(); }); }
  function turn(o) {
    if (o === phone) return screen((o.i + 1) % clips.length, true);
    if (o.turning || !o.back) return; if (o.kind === 'ticket' && !o.side) o.rear = ticketRear(o);
    o.turning = true; const T = at(o), pose = d => bits ? `${T} translateX(50%) scaleX(${1 - Math.abs(d) / 91}) translateX(-50%)` : `${T} perspective(1400px) rotateY(${d}deg)`, a = (from, to, ease) => o.e.animate([{transform: pose(from)}, {transform: pose(to)}], {duration: calm ? 1 : 190, easing: bits ? 'steps(4)' : ease}).finished;
    a(0, 90, 'ease-in').then(() => { o.side = 1 - o.side; paint(o); return a(-90, 0, 'ease-out'); }).finally(() => o.turning = false);
  }
  function screen(i, play) {
    phone.i = i; if (bits) paint(phone); const [n, colour] = clips[i], v = phone.v; load(`film/p-${n}.jpg`).then(im => { if (phone.i !== i || !im) return; phone.art = im; paint(phone); v.classList.remove('on'); if (play && !calm && !bits) { v.src = `film/p-${n}.mp4`; v.play().catch(() => {}); } });
    if (surface === 0) world.style.setProperty('--mat', colour);
  }
  $('#turn').addEventListener('click', () => turn(lifted)); $('#back').addEventListener('click', putBack); addEventListener('keydown', e => { if (e.key === 'Escape' && !shut()) putBack(); });
  $('#dim').addEventListener('pointerdown', e => { e.stopPropagation(); putBack(); });

  // ---------- The page of a project, over the table ----------
  const sheetEl = $('#sheet'); let from;
  document.querySelectorAll('[data-see],#see').forEach(b => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = 'work.html#' + b.dataset.see; f.title = b.textContent; $('iframe', sheetEl)?.remove(); sheetEl.prepend(f); sheetEl.dataset.see = b.dataset.see; sheetEl.inert = false; sheetEl.classList.add('on'); from = b; setTimeout(() => { if (sheetEl.classList.contains('on')) $('#table').style.visibility = 'hidden'; }, 700); $('#close').focus({preventScroll: true}); }));
  function shut() { if (!sheetEl.classList.contains('on')) return false; $('#table').style.visibility = ''; sheetEl.classList.remove('on'); sheetEl.inert = true; const f = $('iframe', sheetEl); setTimeout(() => f?.remove(), calm ? 0 : 600); from?.focus({preventScroll: true}); return true; }
  $('#close').addEventListener('click', shut);

  // One rule: things are picked up, tools show what they do
  function tap(o) {
    if (o.host) o = o.host; if (lifted === o) return turn(o); if (lifted) return putBack();
    if (o === reader) return showPay(); if (o === punch) return showPunch(); if (o === pad) { pad.e.classList.toggle('black'); paint(pad); return; } if (o.kind === 'bitp') return; // Swipe has two cases: frosted and black
    if (o.kind === 'coin') { o.e.classList.remove('flip'); o.e.offsetWidth; o.e.classList.add('flip'); return; }
    lift(o);
  }

  // ---------- Drag, throw, drop ----------
  const point = e => [(e.clientX - cam.x) / u, (e.clientY - cam.y) / u];
  function hold(o) {
    o.e.addEventListener('pointerdown', d => {
      if (d.button || o.busy || d.target.closest('.it') !== o.e || o.host?.busy) return; if (tall && tidy && d.pointerType !== 'mouse' && !lifted) { o.tapOnly = true; return; } // let the finger scroll the tidy page
      d.stopPropagation(); o.e.setPointerCapture(d.pointerId); clearTimeout(o.gl); if (lifted !== o) { o.e.style.transition = ''; if (!o.host) raise(o); }
      o.held = true; o.vx = o.vy = o.vr = 0; if (o === face && !lifted) mood('oh'); const start = tidy ? o.slot : [o.x, o.y, o.r, 1];
      let lx = d.clientX, ly = d.clientY, lt = d.timeStamp, far = 0, [px, py] = point(d), ax = px - o.x, ay = py - o.y;
      const drag = m => {
        if (m.pointerId !== d.pointerId) return; const dt = Math.max(m.timeStamp - lt, 1), dx = (m.clientX - lx) / u, dy = (m.clientY - ly) / u; far += Math.hypot(dx, dy) * u; lx = m.clientX; ly = m.clientY; lt = m.timeStamp;
        if (lifted === o) { if (far < 8) return; letGo(o); raise(o); o.e.style.transition = ''; o.s = 1; grow(o, 1); [o.x, o.y] = point(m); ax = ay = 0; if (o.cv && o !== phone) paint(o); }
        if (far < 4) return; o.on = false; if (o.host) { peel(o); [px, py] = point(m); ax = px - o.x; ay = py - o.y; }
        o.vx = .6 * o.vx + .4 * dx / dt * 16; o.vy = .6 * o.vy + .4 * dy / dt * 16; const t = (ax * dy - ay * dx) * (o.w > 200 ? .0009 : .002); if (!bits && !tidy && o !== punch && o !== pad && o !== reader) { o.r += t; o.vr = .6 * o.vr + .4 * t; }
        o.x += dx; o.y += dy; move(o); if (o.kind === 'card' && reader.e.classList.contains('near') !== onReader(o)) { reader.e.classList.toggle('near'); if (bits) paint(reader); } if (o === punch) aim();
      };
      const up = e => {
        if (e.pointerId !== d.pointerId) return; o.held = false; if (bits) move(o); for (const [n, f] of on) removeEventListener(n, f); if (reader.e.classList.contains('near')) { reader.e.classList.remove('near'); if (bits) paint(reader); } ghost.hidden = true;
        if (e.type === 'pointerup' && far < 7) { if (o === face && !lifted) mood(''); return tap(o); } if (o === face) mood('');
        if (o.kind === 'sticker') { const h = under([o.x, o.y], sticky); if (h) return stick(o, h); if (o.s !== 1 && !tidy) glide(o, o.x, o.y, o.r, 1, 200); if (tidy) return settle(); }
        if (o.kind === 'card' && onReader(o)) return pay(o, start); if (o === punch) { const t = under(tip()); if (t) { bite(t); if (tidy) setTimeout(() => glide(o, ...start), 350); return; } }
        if (tidy) return glide(o, ...o.slot); if (e.timeStamp - lt < 80 && !calm) { if (o === face && Math.hypot(o.vx, o.vy) > 14) mood('dizzy', 1800); slide(o); }
      };
      const on = [['pointermove', drag], ['pointerup', up], ['pointercancel', up]]; for (const [n, f] of on) addEventListener(n, f); // on the window, because a sticker changes place in the page while you hold it
    });
  }
  const raise = o => { o.e.style.zIndex = top += 2; if (o === reader) things.forEach(s => { if (s.on) s.e.style.zIndex = top += 1; }); };
  function slide(o) {
    if (o.held || lifted === o || o.busy || o.host) return; o.x += o.vx; o.y += o.vy; o.r += o.vr; o.vx *= .93; o.vy *= .93; o.vr *= .93;
    if (o.x < 0 || o.x > W) { o.vx *= -.5; o.x = Math.min(Math.max(o.x, 0), W); } if (o.y < 0 || o.y > H) { o.vy *= -.5; o.y = Math.min(Math.max(o.y, 0), H); }
    move(o); if (Math.abs(o.vx) + Math.abs(o.vy) > .2) requestAnimationFrame(() => slide(o));
  }

  // ---------- Stickers stick ----------
  const sticky = ['ticket', 'card', 'phone', 'pad', 'reader', 'slip', 'pass'];
  function stick(o, h) { // from now on it belongs to that thing: it moves, turns over and gets picked up with it
    const [x, y] = spin((o.x - h.x) / h.s, (o.y - h.y) / h.s, -rad(h.r)); Object.assign(o, {host: h, on2: h.side, x: x + h.w / 2, y: y + h.h / 2, r: o.r - h.r, s: 1, vx: 0, vy: 0, vr: 0}); h.e.append(o.e); o.e.style.zIndex = 5; move(o); if (bits) paint(o); done('stick');
    if (!calm) o.e.animate([{scale: 1.22}, {scale: .96}, {scale: 1}], {duration: 200, easing: bits ? 'steps(3)' : 'ease-out'}); if (tidy) settle();
  }
  function peel(o) {
    const h = o.host, [x, y] = spin((o.x - h.w / 2) * h.s, (o.y - h.h / 2) * h.s, rad(h.r)); Object.assign(o, {host: null, x: h.x + x, y: h.y + y, r: o.r + h.r, s: h.s}); world.append(o.e); o.e.style.zIndex = lifted ? 900002 : top += 2; move(o); if (bits) paint(o);
  }
  function settle() { slots(); things.forEach(o => { if (!o.on && !o.busy && !o.host && o !== lifted && !o.held) glide(o, ...o.slot); }); }

  // ---------- Pay: type an amount, put a card on the reader ----------
  let cents = 0, eights = 0, busy = false, cat = 'Food', note = '', scan = 0, spent = {...SPENT};
  const rad = a => a * Math.PI / 180, spin = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const money = c => (c / 100).toLocaleString('en', {minimumFractionDigits: 2}), ask = () => { const m = money(cents || 1850); $('b', reader.e).textContent = 'RM ' + m; $('.c', reader.e).textContent = cat; if (bits) paint(reader); return m; };
  const onReader = o => Math.abs(o.x - reader.x) < 150 * reader.s && Math.abs(o.y - reader.y) < 220 * reader.s;
  const spot = (x, y) => { const [a, b] = spin(x * reader.s, y * reader.s, rad(reader.r)); return [reader.x + a, reader.y + b]; };
  const ride = s => { [s.x, s.y] = spot(0, -reader.h / 2 + 18 - s.h / 2); s.r = reader.r; s.s = reader.s; s.e.style.transform = at(s); };
  function till() { // what Swipe's display says: 36 lights for the whole limit, the largest category first, white for this purchase
    const used = Object.values(spent).reduce((a, b) => a + b), lights = []; Object.entries(spent).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => { for (let i = 0; i < Math.max(1, Math.round(v / LIMIT * 36)); i++) lights.push(CAT[k]); });
    if (cents) for (let i = 0; i < Math.max(1, Math.round(cents / LIMIT * 36)) && lights.length < 36; i++) lights.push('#fff'); if (scan) for (let i = 0; i < 36; i++) lights[i] = Math.abs(i - scan) < 3 ? '#fff' : '';
    return {label: scan ? 'Reading your receipt' : cents ? 'This purchase, RM' : note || 'Left to spend, RM', sum: money(cents || LIMIT - used), lights, typed: !!cents};
  }
  function show() {
    if (!pad) return; const t = till(), b = $('b', pad.e); $('small', pad.e).textContent = t.label; b.textContent = t.sum; b.classList.toggle('typ', t.typed);
    pad.e.querySelectorAll('.lights i').forEach((e, i) => e.style.background = !t.lights[i] ? '' : t.lights[i] === '#fff' ? '#fff' : `color-mix(in srgb,${t.lights[i]} 82%,#fff)`); if (bits) paint(pad);
  }
  function key(k) {
    if (busy || scan) return; note = ''; if (k === 'cur') return show(); if (k === 'cam') return photo();
    if (CAT[k]) { cat = k; ask(); return showPay(); } // type the amount, tap what it was for, and it pays
    if (k === 'del') cents = Math.floor(cents / 10); else { const n = cents * (k === '00' ? 100 : 10) + +k; if (n < 1e8) cents = n; }
    eights = k === '8' ? eights + 1 : 0; if (eights === 8) { eights = 0; cents = 0; setBits(!bits); done('eight'); } show(); ask();
  }
  function photo() { // reads a made-up receipt
    const t0 = performance.now(), run = t => { scan = 1 + (t - t0) / 28 % 38; if (t - t0 < (calm ? 1 : 1500)) { show(); return requestAnimationFrame(run); } scan = 0; cents = [1240, 3680, 860][photo.n = ((photo.n ?? -1) + 1) % 3]; cat = ['Food', 'Groceries', 'Transport'][photo.n]; show(); ask(); }; requestAnimationFrame(run);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function pay(o, back) {
    if (busy) return glide(o, ...back); busy = o.busy = true; const sum = ask();
    const old = things.find(s => s.on); if (old) { old.on = false; const n = things.filter(s => s.kind === 'slip').length; if (tidy) { slots(); glide(old, ...old.slot); } else glide(old, reader.x + (n % 2 ? 190 : -190), reader.y - 120 + n * 18, 12 - n * 7, 1, 500); } // tear off the last one
    raise(reader); o.e.style.zIndex = top += 2; await glide(o, ...spot(0, 118), reader.r, bits ? reader.s : tidy ? Math.min(o.s, .8) : .8, 360); await wait(140);
    reader.e.classList.add('ok'); $('.s', reader.e).textContent = 'Approved'; const paid = cents || 1850; spent[cat] += paid; if (Object.values(spent).reduce((a, b) => a + b) > LIMIT) { spent = {...SPENT}; note = 'Card paid'; } else note = `RM ${sum} added to ${cat}`; cents = 0; show(); if (bits) paint(reader);
    const text = paper0(cat, sum), roll = $('.roll', reader.e); roll.innerHTML = `<div class="slip">${paperText(text)}</div>`; if (bits) { const e = roll.firstChild; paintBits({kind: 'slip', name: text, e}); } // the paper rises out of the slot
    const rise = roll.firstChild.animate([{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: calm ? 1 : 950, easing: bits ? 'steps(21)' : 'cubic-bezier(.25,.7,.3,1)', fill: 'forwards'}).finished;
    await wait(550); glide(o, ...back, 520).then(() => o.busy = false); await rise;
    const slips = things.filter(s => s.kind === 'slip'); if (slips.length > 3) { inPlace(slips[0]).forEach(s => { peel(s); if (!tidy) glide(s, ...s.home); }); slips[0].e.remove(); things.splice(things.indexOf(slips[0]), 1); }
    const s = add('slip', text, 0, 0, 0); s.on = true; ride(s); slots(); roll.innerHTML = ''; done('pay'); // now it is loose paper, held by the slot until you take it
    await wait(500); reader.e.classList.remove('ok'); $('.s', reader.e).textContent = 'Ready'; busy = false; cat = 'Food'; ask();
  }
  function showPay() { if (busy) return; const c = things.filter(o => o.kind === 'card' && !o.busy).sort((a, b) => Math.hypot(a.x - reader.x, a.y - reader.y) - Math.hypot(b.x - reader.x, b.y - reader.y))[0]; pay(c, tidy ? c.slot : [c.x, c.y, c.r, 1]); }

  // ---------- Punch a ticket ----------
  const tip = () => { const [x, y] = spin(0, -punch.h * .5 * punch.s, rad(punch.r)); return [punch.x + x, punch.y + y]; };
  const inside = (t, [x, y], m = 0) => { const p = spin(x - t.x, y - t.y, -rad(t.r)); return Math.abs(p[0]) < t.w * t.s / 2 - m && Math.abs(p[1]) < t.h * t.s / 2 - m ? [p[0] / t.s, p[1] / t.s] : null; };
  const under = (p, kinds = ['ticket']) => (lifted ? [lifted] : things).filter(t => kinds.includes(t.kind) && inside(t, p, kinds.length > 1 ? 0 : 12)).sort((a, b) => b.e.style.zIndex - a.e.style.zIndex)[0];
  function aim() { // where the hole will go
    const p = tip(), t = under(p); ghost.hidden = !t; if (!t) return; ghost.style.transform = `translate(${(p[0] - 32) * u}px,${(p[1] - 32) * u}px) rotate(${t.r}deg) scale(${t.s})`; if (ghost.name === t.name + bits) return; ghost.name = t.name + bits; ghost.width = ghost.height = bits ? 21 : 120; const c = ghost.getContext('2d'); if (bits) c.drawImage(BITS.dots((c, n) => stamp(c, t.name, n / 2, n / 2, n * .98, 0), 21, [0, 0, 0]), 0, 0); else { c.fillStyle = 'rgba(0,0,0,.5)'; stamp(c, t.name, 60, 60, 116, 0); }
  }
  function bite(t) {
    const jaw = h => { punch.hit = h; punch.e.classList.toggle('hit', h); if (bits) paint(punch); }; jaw(true); setTimeout(jaw, 190, false); const p = tip(), q = inside(t, p, 12); if (!q) return; t.art &&= own(t.art); const [x, y] = q, k = t.art ? t.art.width / t.w : 1; (t.holes = t.holes || []).push([(t.side ? -x : x) / t.w + .5, y / t.h + .5, t.name]);
    for (const [art, flip] of [[t.art, false], [t.rear, true]]) if (art) { const c = art.getContext('2d'); c.globalCompositeOperation = 'destination-out'; const X = (x + t.w / 2) * k; stamp(c, t.name, (t.side ? !flip : flip) ? art.width - X : X, (y + t.h / 2) * k, 64 * k, 0, t.side ? !flip : flip); c.globalCompositeOperation = 'source-over'; } paint(t);
    for (const s of inPlace(t)) { // the hole goes through a sticker too
      const [a, b] = spin(x + t.w / 2 - s.x, y + t.h / 2 - s.y, -rad(s.r)); if (s.on2 !== t.side || Math.hypot(a, b) > 100 || !s.art) continue; s.art = own(s.art); const n = s.art.width / s.w; (s.holes = s.holes || []).push([a / s.w + .5, b / s.h + .5, t.name]);
      for (const c of [s.art, s.rear].filter(Boolean).map(a => a.getContext('2d'))) { const back = c.canvas === s.rear; c.globalCompositeOperation = 'destination-out'; stamp(c, t.name, back ? s.art.width - (a + s.w / 2) * n : (a + s.w / 2) * n, (b + s.h / 2) * n, 64 * n, back ? rad(s.r) : -rad(s.r), back); c.globalCompositeOperation = 'source-over'; } paint(s);
    }
    const old = things.filter(b => b.kind === 'bitp'); if (old.length > 11) { old[0].e.remove(); things.splice(things.indexOf(old[0]), 1); }
    const b = add('bitp', t.name, p[0], p[1], Math.random() * 360); if (tidy) { slots(); glide(b, ...b.slot, 700); } else { b.vx = (Math.random() - .5) * 16; b.vy = 9 + Math.random() * 7; b.vr = bits ? 0 : 9; calm || slide(b); } done('punch');
  }
  async function showPunch() { // goes to the nearest ticket, punches it, comes back
    if (punch.busy) return; punch.busy = true; const back = tidy ? punch.slot : [punch.x, punch.y, punch.r, 1], p = tip(), t = under(p) || things.filter(o => o.kind === 'ticket').sort((a, b) => Math.hypot(a.x - p[0], a.y - p[1]) - Math.hypot(b.x - p[0], b.y - p[1]))[0];
    raise(punch); const [tx, ty] = spin((Math.random() - .5) * 120 * t.s, (.2 + Math.random() * .14) * t.h * t.s, rad(t.r)), [hx, hy] = spin(0, -punch.h * .5 * punch.s, rad(punch.r));
    raise(t); raise(punch); await glide(punch, t.x + tx - hx, t.y + ty - hy, punch.r, punch.s, 520); bite(t); await wait(420); await glide(punch, ...back, 520); punch.busy = false;
  }

  // ---------- The face card watches you ----------
  let feel = '', blink = false, gaze = [0, 0], moodT;
  const quiet = () => !coarse || performance.now() - moved > 250; // never look around while the table moves under a finger
  function mood(m, ms) { feel = m; look(); clearTimeout(moodT); if (ms) moodT = setTimeout(() => mood(''), ms); }
  function look() {
    if (!face) return; if (bits) { if (!face.side) paint(face); return; } const K = coarse && lifted !== face ? .5 : 1, c = face.art.getContext('2d'), s = 17, X = 500 + (feel ? 0 : gaze[0] * s), Y = 338 + (feel ? 0 : gaze[1] * s); if (face.art.width !== 1000 * K) { face.art.width = 1000 * K; face.art.height = Math.round(631 * K); } c.setTransform(K, 0, 0, K, 0, 0); c.clearRect(0, 0, 1000, 631); c.drawImage(face.plain, 0, 0); const g = (performance.now() / 1000 % 14) / 14 * 1900 - 450, band = c.createLinearGradient(g - 210, 0, g + 210, 170); band.addColorStop(0, '#fff0'); band.addColorStop(.5, '#ffffff14'); band.addColorStop(1, '#fff0'); c.fillStyle = band; c.beginPath(); c.roundRect(0, 0, 1000, 631, 45); c.fill(); c.fillStyle = feel === 'dizzy' ? '#ff8d5c' : feel ? '#8df0c8' : '#f2f3f8'; const dot = (x, y) => c.fillRect(X + x * s - 7, Y + y * s - 7, 14, 14);
    for (const q of [-7, 7]) {
      if (feel === 'dizzy') for (let i = -2; i <= 2; i++) { dot(q + i, i); if (i) dot(q + i, -i); }
      else if (feel === 'happy') { dot(q - 2, 1); dot(q - 1, 0); dot(q, -1); dot(q + 1, 0); dot(q + 2, 1); }
      else for (let x = -1; x < 2; x++) for (let y = blink ? 0 : feel === 'oh' ? -3 : -2; y <= (blink ? 0 : 2); y++) dot(q + x, y);
    }
    if (feel === 'oh') { for (let x = -1; x < 2; x++) for (const y of [6, 7, 8]) if (x || y !== 7) dot(x, y); } else if (feel === 'dizzy') for (let x = -4; x < 5; x++) dot(x, 7 + (x & 1)); else for (let x = -3; x < 4; x++) dot(x, Math.abs(x) > 2 ? 6 : 7);
    if (feel === 'happy') for (let x = -2; x < 3; x++) dot(x, 8); if (!face.side) paint(face);
  }
  if (!calm) { const spots = [[0, 0], [-2, 0], [0, 0], [2, 0], [1, -1], [0, 0], [-1, 1]]; let n = 0; setInterval(() => { if (!feel && awake() && quiet()) { gaze = spots[++n % spots.length]; look(); } }, 2300); setInterval(() => { if (!bits && awake() && face && (coarse ? face === lifted : seen(face) || face === lifted)) look(); }, 66); }
  if (!calm) setInterval(() => { if (feel || document.hidden || !awake() || !quiet()) return; blink = true; look(); setTimeout(() => { blink = false; look(); }, 140); }, 3600);

  // ---------- Tidy up: a place for everything, nothing on top of anything ----------
  function slots() {
    if (bits) return bitSlots(); const Z = 1.11, U = u * Z, V = innerWidth / U, x0 = tall ? 0 : -cam.x / U, y0 = tall ? 0 : -cam.y / U, pick = k => things.filter(o => o.kind === k), put = (o, x, y, s) => o.slot = [x * Z, y * Z, 0, s * Z]; // everything may be a little larger than when it lies about
    const grid = (list, x, y, w, cols, gap, h) => { if (!list.length) return y; const cw = (w - gap * (cols - 1)) / cols, s = cw / list[0].w, rh = (h || list[0].h * s) + gap; list.forEach((o, i) => put(o, x + (i % cols) * (cw + gap) + cw / 2, y + Math.floor(i / cols) * rh + (rh - gap) / 2, Math.min(s, (rh - gap) / o.h))); return y + Math.ceil(list.length / cols) * rh; };
    const name = (id, x, y) => $(id).style.transform = `translate(${x * U}px,${y * U}px)`, five = pick('ticket'), cards = pick('card'), stick = pick('sticker').filter(o => !o.host), coins = pick('coin'), slips = pick('slip').filter(s => !s.on), dots = pick('bitp');
    if (tall) {
      const m = 34, w = V - m * 2, col = V > 900 ? 5 : 3; let y = 74 / U; name('#kippu', m - 8, y); const go = $('#kippu button'), free = V - m - (m - 8 + (go.offsetLeft + go.offsetWidth) / U), hs = Math.min(.42, (free - 34) / pass.w); put(pass, V - m - pass.w * hs / 2, y + 14 + pass.h * hs / 2, hs); y = grid(five, m, y + 250, w, col, 28) + 34;
      const ph = Math.min(1.05, w * .46 / phone.w); put(phone, m + phone.w * ph / 2, y + phone.h * ph / 2, ph); const rx = m + phone.w * ph + 44, rw = w - phone.w * ph - 44; const sc = [3, 4, 6].find(n => 12 / n * rw / n < phone.h * ph * .64) || 6; grid(stick, rx, y, rw, sc, 24, rw / sc - 24); const ry = y + 12 / sc * (rw / sc) + 6, left = phone.h * ph - (ry - y) - 10, ps = Math.min(.8, left / punch.h);
      put(punch, rx + rw * .4, ry + punch.h * ps / 2, ps); coins.forEach((o, i) => put(o, rx + rw - 30, ry + 32 + i * 86, .7)); dots.forEach((o, i) => put(o, rx + 14 + (i % 6) * 34, y + phone.h * ph + 34 + Math.floor(i / 6) * 34, .8));
      y += phone.h * ph + 110; name('#swipe', m - 8, y); y = grid(cards, m, y + 250, w, V > 900 ? 4 : 2, 28) + 200; const rs = Math.min(1, (w - 44) / (reader.w + pad.w)); put(reader, m + reader.w * rs / 2, y + reader.h * rs / 2, rs); put(pad, V - m - pad.w * rs / 2, y + pad.h * rs / 2 - 40, rs);
      y += pad.h * rs; slips.forEach((o, i) => put(o, m + 80 + i * (w - 160) / 3, y + 80, .85)); y += slips.length ? 190 : 0; deep = (y + 110 / U) * Z;
    } else {
      const B = innerHeight / U - 92 / U, m = Math.max(40, V * .025), wide = V - m * 2, K = wide * .525, S = wide - K - 90, sx = x0 + m + K + 90, t = y0 + 50; name('#kippu', x0 + m - 8, t); name('#swipe', sx - 8, t); put(pass, x0 + V / 2, y0 + 52 + pass.h * .24, .48); // your name hangs between the two
      const r1 = t + 245, a = grid(five, x0 + m, r1, K, 5, 28), r2 = a + 26, h2 = y0 + B - r2, ps = h2 / phone.h; put(phone, x0 + m + phone.w * ps / 2, r2 + h2 / 2, ps);
      const bx = x0 + m + phone.w * ps + 48, us = Math.min(.92, (h2 - 124) / punch.h); put(punch, bx + 112 * us + 14, r2 + punch.h * us / 2, us); coins.forEach((o, i) => put(o, bx + 40 + i * 92, y0 + B - 42, .85)); dots.forEach((o, i) => put(o, bx + 16 + (i % 7) * 34, y0 + B - 104 + Math.floor(i / 7) * 30 - (dots.length > 7 ? 14 : 0), .8));
      const gx = bx + 300, gw = x0 + m + K - gx, gh = (h2 - 52) / 3; grid(stick, gx, r2, gw, 4, 26, gh);
      grid(cards, sx, r1, S, 4, 28); const c2 = r1 + 2 * ((S - 84) / 4 * cards[0].h / cards[0].w + 28), full = y0 + B - c2 - 22, qs = Math.min(1.05, full / (reader.h + 172)); put(reader, sx + reader.w * qs / 2, y0 + B - reader.h * qs / 2, qs);
      const as = Math.min(full / pad.h, 1.08, (S - reader.w * qs - 172) / pad.w); put(pad, sx + reader.w * qs + 50 + pad.w * as / 2, y0 + B - pad.h * as / 2, as); slips.forEach((o, i) => put(o, x0 + V - m - o.w * .31, y0 + B - 70 - i * 132, .62)); deep = H;
    }
    world.style.setProperty('--h', flow ? Math.max(deep, innerHeight / u) : Math.max(tidy ? deep : H, H));
  }
  // The same in 8-bit, counted in dots. Every thing gets the same dot size; the largest one that fits
  function bitPlan() {
    const d = devicePixelRatio, least = Math.ceil(1.5 * d); for (let q = Math.floor(6 * d); q >= least; q--) { const V = innerWidth * d / q, B = (innerHeight - 80) * d / q; if (B >= 404 && V >= 908) return {q, V, B}; }
    const q = Math.max(1, Math.min(Math.floor(innerWidth * d / 226), Math.round(2.2 * d))); return {q, V: innerWidth * d / q, stack: true};
  }
  function bitSlots() {
    const {q, V, B, stack} = bitPlan(), s = q / dot, k = 3 * s, x0 = tall ? 0 : -cam.x / u, y0 = tall ? 0 : -cam.y / u, pick = n => things.filter(o => o.kind === n), D = o => BITS.size[o.kind];
    const put = (o, x, y) => o.slot = [x0 + (Math.round(x) + D(o)[0] / 2) * k, y0 + (Math.round(y) + D(o)[1] / 2) * k, 0, s], name = (id, x, y) => $(id).style.transform = `translate(${snap(x0 + x * k, {})}px,${snap(y0 + y * k, {})}px)`;
    const five = pick('ticket'), cards = pick('card'), stick = pick('sticker').filter(o => !o.host), coins = pick('coin'), slips = pick('slip').filter(s => !s.on), dots = pick('bitp'); world.style.setProperty('--n', q / devicePixelRatio + 'px'); world.style.setProperty('--m', Math.min(q, Math.floor((innerWidth - 24) * devicePixelRatio / 272)) / devicePixelRatio + 'px');
    const flow = (list, x, y, w, gap) => { let X = x, h = 0; for (const o of list) { const [a, b] = D(o); if (X > x && X + a > x + w) { X = x; y += h + gap; h = 0; } put(o, X, y); X += a + gap; h = Math.max(h, b); } return y + h; };
    if (stack) {
      const m = Math.max(8, Math.floor((V - Math.min(V - 16, 620)) / 2)), w = V - m * 2, big = w > 330; let y = Math.ceil((innerWidth > 900 ? 40 : 90) * devicePixelRatio / q); if (w > 560) put(pass, m + w - 96, y + 6); else { put(pass, (V - 96) / 2, y + 12); y += 190; } name('#kippu', m, y); y = Math.max(flow(five, m, y + 54, w > 560 ? w - 116 : w, 10), w > 560 ? y + 156 : 0) + 18; put(phone, m, y); const x = m + 100;
      put(punch, x, y); coins.forEach((o, i) => put(o, x + 80, y + 2 + i * 40)); dots.forEach((o, i) => put(o, x + (i % 6) * 18, y + 126 + Math.floor(i / 6) * 18)); y = big ? Math.max(y + 187, flow(stick, x + 132, y, w - 232, 14)) : flow(stick, m, y + 205, w, 14);
      y += 40; name('#swipe', m, y); y = flow(cards, m, y + 54, w, 10) + 76; put(pad, m, y); put(reader, m + 108 + (big ? 24 : 12), y); if (big) slips.forEach((o, i) => put(o, m + 236 + i * 72, y)); y += 128; if (!big && slips.length) { slips.forEach((o, i) => put(o, m + i * 70, y + 14)); y += 77; } deep = (y + 20) * k + 90 / u;
    } else {
      const K = 440, S = 311, free = V - K - S, x = Math.floor(Math.max(18, (free - 132) / 2)), X = V - x - S, t = Math.floor(Math.min(20, 8 + (B - 404) / 3)), a = t + 50, foot = Math.floor(B - 5), low = foot - 187; name('#kippu', x, t); name('#swipe', X, t); put(pass, (x + K + X - 10 - 96) / 2, 24);
      five.forEach((o, i) => put(o, x + i * 90, a)); put(phone, x, low); put(punch, x + 112, low); coins.forEach((o, i) => put(o, x + 102 + i * 38, low + 159)); dots.forEach((o, i) => put(o, x + 102 + (i % 6) * 18, low + 106 + Math.floor(i / 6) * 18)); stick.forEach((o, i) => put(o, x + 236 + (i % 4) * 55, low + Math.floor(i / 4) * 66));
      cards.forEach((o, i) => put(o, X + (i % 3) * 107, a + Math.floor(i / 3) * 71)); put(pad, X, foot - 128); put(reader, X + 232, foot - 117); slips.forEach((o, i) => put(o, X + 142, foot - 128 + i * 26)); deep = H;
    }
    world.style.setProperty('--h', flow ? Math.max(deep, innerHeight / u) : Math.max(tidy ? deep : H, H));
  }
  const shape = () => { tall = bits ? !!bitPlan().stack : innerWidth / innerHeight < 1.2; const f = coarse && tidy && tall; if (f === flow) return; const y = cam.y; if (flow) table.scrollTop = 0; flow = f; table.classList.toggle('flow', f); if (!f) camY = y; };
  function sort() {
    tidy = !tidy; shape(); table.classList.toggle('tidy', tidy); $('#sort').textContent = tidy ? 'Mess it up' : 'Tidy up';
    if (tidy) { things.forEach(o => { if (!o.host) o.mess = [o.x, o.y, bits ? o.tilt || 0 : o.r, 1]; }); if (!tall) { cam.x = clampX((innerWidth - W * u) / 2); cam.y = 0; } else { cam.x = cam.y = 0; } ground(); see(); slots(); }
    else { world.style.setProperty('--h', H); deep = H; cam.x = clampX(innerWidth < 700 ? innerWidth / 2 - pass.home[0] * u : cam.x); cam.y = homeY(); cam.y = clampY(cam.y); ground(); see(); }
    things.forEach((o, i) => {
      if (o.on || o.busy || o.host) return; // paper made while it was tidy has no old place, so it lands near where it came from
      const near = o.kind === 'slip' ? [2255 + i % 3 * 55, 466 + i % 4 * 44, i % 5 * 8 - 16, 1] : o.kind === 'bitp' ? [880 + i * 71 % 300, 800 + i * 37 % 60, i * 50, 1] : o.home;
      glide(o, ...(tidy ? o.slot : o.mess || near), 800);
    });
  }
  $('#sort').addEventListener('click', sort);

  // ---------- 8-bit: the same table, drawn again in dots ----------
  let turning = false;
  async function setBits(b) {
    if (turning) return; turning = true; await Promise.all([BITS.ready, ...['8px "Press Start"', '16px "VT323"'].map(f => document.fonts.load(f).catch(() => {}))]);
    const open = calm ? () => {} : await blocks(b ? '8-BIT MODE!' : 'SEE YOU!'); if (lifted) { const o = lifted; letGo(o); [o.x, o.y, o.r, o.s] = o.from; o.e.style.zIndex = o.oldZ; }
    bits = b; root.classList.toggle('bits', b);
    for (const o of things) {
      clearTimeout(o.gl); o.e.style.transition = ''; o.vx = o.vy = o.vr = 0; if (b) { o.tilt = tidy && !o.host ? o.mess?.[2] || 0 : o.r; o.r = 0; } else { o.r = tidy && !o.host ? 0 : o.tilt || 0; }
      const w = o.w, h = o.h; [o.w, o.h] = b ? BITS.size[o.kind].map(n => n * 3) : [o.nw, o.nh]; inPlace(o).forEach(s => { s.x *= o.w / w; s.y *= o.h / h; });
    }
    look(); fit(); lay(surface); things.forEach(paint); if (b) show(); if (phone) screen(phone.i); hint(); open(); turning = false;
  }
  function blocks(text) { // blocks fill the screen, the look changes behind them, and they fall away, as in Swipe
    const cv = document.createElement('canvas'), n = 24, cols = Math.ceil(innerWidth / Math.max(innerWidth, innerHeight) * n), size = innerWidth / cols, rows = Math.ceil(innerHeight / size), g = 12; cv.id = 'blocks'; cv.width = cols * g; cv.height = rows * g; cv.style.height = rows * size + 'px'; document.body.append(cv);
    const c = cv.getContext('2d'), order = Array.from({length: cols * rows}, (_, i) => i).sort(() => Math.random() - .5), hot = ['#ff004d', '#ffec27', '#29adff', '#00e436']; let k = 0;
    const words = () => { const b = BITS.brush(text.length * 8, 8), z = Math.max(1, Math.floor(cv.width * .8 / b.w)), x = Math.round((cv.width - b.w * z) / 2), y = Math.round((cv.height - 8 * z) / 2); c.imageSmoothingEnabled = false; b.T(text, 0, 0, '#0d0b1e'); c.drawImage(b.cv, x + z, y + z, b.w * z, 8 * z); b.T(text, 0, 0, '#ffec27'); c.drawImage(b.cv, x, y, b.w * z, 8 * z); };
    const go = (ms, f, end) => { const t0 = performance.now(); k = 0; const step = t => { const to = Math.min(order.length, Math.ceil((t - t0) / ms * order.length)); for (; k < to; k++) f(order[k] % cols, Math.floor(order[k] / cols), k); k < order.length ? requestAnimationFrame(step) : end(); }; requestAnimationFrame(step); };
    return new Promise(done => go(420, (x, y, i) => { c.fillStyle = i % 11 ? (x + y) % 2 ? '#1a1838' : '#13112b' : hot[i % 4]; c.fillRect(x * g, y * g, g, g); }, () => { words(); done(() => setTimeout(() => go(420, (x, y) => c.clearRect(x * g, y * g, g, g), () => cv.remove()), 650)); }));
  }

  // ---------- Hints ----------
  const hints = [['pass', 'Who is IQ?'], ['pay', 'Pay with a card'], ['punch', 'Punch a ticket'], ['stick', 'Stick a sticker'], ['phone', 'Pick up the phone'], ['eight', 'Press 8 eight times']], did = new Set();
  function done(k) { did.add(k); hint(); }
  function hint() { const h = bits ? ['', 'Back to normal'] : hints.find(h => !did.has(h[0])); $('#hint').hidden = !h; if (h) $('#hint').textContent = h[1]; }
  $('#hint').addEventListener('click', async () => { // take me there and show me
    if (bits) return setBits(false); const h = hints.find(h => !did.has(h[0])); if (!h) return; if (h[0] === 'stick') return showStick(); const o = {pass, pay: reader, punch, phone, eight: pad}[h[0]]; await pan(innerWidth / 2 - o.x * u, innerHeight / 2 - o.y * u);
    if (o === pad) o.e.animate([{}, {transform: at(o) + ' scale(1.07)'}, {}], {duration: calm ? 1 : 500}); else tap(o);
  });

  async function showStick() { // a sticker walks over to a ticket and sticks to it
    const o = things.find(o => o.name === 'maple' && !o.host) || things.find(o => o.kind === 'sticker' && !o.host), t = things.find(o => o.name === 'sakura'); if (!o) return done('stick'); await pan(innerWidth / 2 - t.x * u, innerHeight / 2 - t.y * u);
    raise(t); raise(o); const [x, y] = spin(66 * t.s, 74 * t.s, rad(t.r)); await glide(o, t.x + x, t.y + y, 12, 1, 620); stick(o, t);
  }

  // ---------- Look around: drag the table itself ----------
  // The pieces lie between y 24 and 1340. They stay clear of the buttons below and, on narrow screens, of the row above.
  const room = () => { const up = innerWidth > 900 ? 16 : 84; return [up, innerHeight - up - 84]; };
  const homeY = () => { const [up, high] = room(); return up - 24 * u + (high - 1316 * u) / 2; };
  const messY = y => { const [up, high] = room(), a = up - 24 * u, b = up + high - 1340 * u; return b >= a - 1 ? homeY() : Math.min(a, Math.max(b, y)); };
  const ground = () => { const g = Math.max(innerWidth / TOP[0], innerHeight / TOP[1], W * u / TOP[0]), y = tidy ? 0 : homeY(), st = world.style; st.setProperty('--g', g + 'px'); st.setProperty('--gx', (W * u - TOP[0] * g) / 2 + 'px'); st.setProperty('--gy', Math.min(0, (innerHeight - TOP[1] * g) / 2) - Math.max(0, y) + 'px'); };
  const clampX = x => W * u < innerWidth ? (innerWidth - W * u) / 2 : Math.min(0, Math.max(innerWidth - W * u, x)), clampY = y => !tidy ? messY(y) : Math.min(0, Math.max(innerHeight - Math.max(deep, innerHeight / u) * u, y)), limX = x => tidy && tall ? 0 : clampX(x), see = () => { const d = devicePixelRatio, [x, y] = bits ? [Math.round(cam.x * d) / d, flow ? 0 : Math.round(cam.y * d) / d] : [cam.x, flow ? 0 : cam.y]; moved = performance.now(); world.style.transform = `translate3d(${x}px,${y}px,0)`; if (deepEl.className) deepEl.style.transform = `translate(${(x - (innerWidth - W * u) / 2) * -.07}px,${(y - (innerHeight - H * u) / 2) * -.07}px)`; };
  function pan(x, y) { x = limX(x); y = clampY(y); if (flow) { table.scrollTo({top: -y, behavior: calm ? 'instant' : 'smooth'}); return new Promise(r => setTimeout(r, calm || Math.abs(cam.y - y) < 2 ? 0 : 600)); } return new Promise(r => { const step = () => { cam.x += (x - cam.x) * (calm ? 1 : .16); cam.y += (y - cam.y) * (calm ? 1 : .16); see(); if (Math.abs(cam.x - x) + Math.abs(cam.y - y) > .6) requestAnimationFrame(step); else r(); }; step(); }); }
  let flick = 0;
  table.addEventListener('pointerdown', d => {
    if (d.button || d.target.closest('button')) return; const me = ++flick, o = things.find(o => o.tapOnly); if (o) o.tapOnly = false; table.setPointerCapture(d.pointerId); let lx = d.clientX, ly = d.clientY, lt = d.timeStamp, vx = 0, vy = 0, far = 0;
    const drag = m => { const dt = Math.max(m.timeStamp - lt, 1), dx = m.clientX - lx, dy = m.clientY - ly; far += Math.hypot(dx, dy); if (flow) { lx = m.clientX; ly = m.clientY; return; } vx = .6 * vx + .4 * dx / dt * 16; vy = .6 * vy + .4 * dy / dt * 16; cam.x = limX(cam.x + dx); cam.y = clampY(cam.y + dy); lx = m.clientX; ly = m.clientY; lt = m.timeStamp; see(); };
    const up = e => { for (const [n, f] of on) table.removeEventListener(n, f); if (o && far < 7 && e.type === 'pointerup') return tap(o); if (flow) return; const go = () => { if (me !== flick || Math.abs(vx) + Math.abs(vy) < .3) return; cam.x = limX(cam.x + vx); cam.y = clampY(cam.y + vy); vx *= .95; vy *= .95; see(); requestAnimationFrame(go); }; if (!calm) go(); };
    const on = [['pointermove', drag], ['pointerup', up], ['pointercancel', up]]; for (const [n, f] of on) table.addEventListener(n, f);
  });
  table.addEventListener('wheel', e => { if (lifted || flow) return; flick++; cam.x = limX(cam.x - e.deltaX); cam.y = clampY(cam.y - e.deltaY); see(); }, {passive: true});
  function fit() {
    const mid = cam.set ? (innerWidth / 2 - cam.x) / u : innerWidth < 700 ? 1350 : W / 2; if (lifted) { const o = lifted; letGo(o); [o.x, o.y, o.r, o.s] = o.from; o.e.style.zIndex = o.oldZ; }
    u = Math.min(Math.max(innerWidth / W, innerHeight / H), room()[1] / 1316); if (bits) { const d = devicePixelRatio, k = 3 * u * d; dot = Math.max(Math.floor(k) >= k * .84 ? Math.floor(k) : Math.round(k), Math.ceil(1.3 * d)); u = dot / 3 / d; } world.style.setProperty('--u', u + 'px'); shape(); cam.x = limX(innerWidth / 2 - mid * u); cam.y = clampY(tidy && tall ? cam.y : tidy ? 0 : homeY()); cam.set = true; ground();
    if (tidy) { slots(); things.forEach(o => { if (!o.on && !o.host && !o.busy) [o.x, o.y, o.r, o.s] = o.slot; }); } see(); things.forEach(o => { grow(o, 1); fitOne(o); if (!o.on) land(o); });
  }

  // ---------- Table tops ----------
  const drawn = {};
  function lay(i) {
    surface = i; const [, , base, ink, draw, under] = SURFACES[i], st = world.style; st.setProperty('--mat', i ? base : clips[phone ? phone.i : 0][1]); table.style.setProperty('--ink', ink); table.style.setProperty('--mat', base);
    const [W, H] = TOP, sharp = innerWidth > 900 ? Math.min(2, Math.max(1, Math.max(innerWidth / W, innerHeight / H) * devicePixelRatio)) : 1; // drawn finer for a 4K screen
    const print = (draw, type, k = 1) => { const c = sheet(W * k, H * k), g = c.getContext('2d'); g.scale(k, k); draw(g); return new Promise(r => c.toBlob(b => r(`url(${URL.createObjectURL(b)})`), type, .9)); };
    if (draw && !drawn[i]) drawn[i] = under ? Promise.all([print(under, 'image/jpeg'), print(draw, 'image/png', sharp)]) : print(draw, 'image/jpeg', sharp);
    root.classList.toggle('clear', !!under); deepEl.className = under ? 'on' : ''; see(); if (!bits) things.forEach(o => { if (o.cv && o !== phone) paint(o); });
    if (bits) { const [n, f] = BITS.tile[SURFACES[i][0]] || [16, b => b.r(0, 0, 16, 16, base)], b = BITS.brush(n, n); f(b); st.setProperty('--tile', `url(${b.cv.toDataURL()})`); st.setProperty('--tw', n); }
    Promise.resolve(draw ? drawn[i] : 'none').then(v => { if (surface !== i) return; st.setProperty('--top', under ? 'none' : v); if (under) { st.setProperty('--under', v[0]); st.setProperty('--shine', v[1]); } }); [...$('#tops').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  }
  $('#tops').innerHTML = SURFACES.map(s => `<button aria-label="${s[0]}" title="${s[0]}" style="--s:${s[1]}"></button>`).join(''); [...$('#tops').children].forEach((b, i) => b.addEventListener('click', () => lay(i)));

  addEventListener('gesturestart', e => e.preventDefault()); // iPhone: no pinch either
  fit(); plan.forEach(p => add(...p)); hint(); lay(FIRST); addEventListener('resize', fit);
  window.things = things; // lets the check scripts find things
}
