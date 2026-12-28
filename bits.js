// The table in 8-bit. Every thing is drawn here from scratch, on its own small grid.
// One picture dot is always 3 table units, so all things share the same dot size.
const BITS = (() => {
  const K = '#0d0b1e', W = '#ffffff', CREAM = '#e4dcc3', SAND = '#b9ae90', NAVY = '#15132e', SLATE = '#4c4a63';
  const size = {ticket: [80, 108], card: [97, 61], phone: [87, 187], reader: [79, 117], pad: [108, 128], punch: [67, 95], coin: [28, 28], sticker: [39, 39], slip: [57, 63], bitp: [11, 11], pass: [96, 150]};
  const small = {}, big = {};
  ('A 010101111101101|B 110101110101110|C 011100100100011|D 110101101101110|E 111100110100111|F 111100110100100|G 011100101101011|H 101101111101101|I 11111|J 001001001101010|K 101101110101101|L 100100100100111|M 1000111011101011000110001|N 10011101101110011001|O 010101101101010|P 110101110100100|Q 010101101110011|R 110101110101101|S 011100010001110|T 111010010010010|U 101101101101111|V 101101101101010|W 1000110001101011101110001|X 101101010101101|Y 101101010010010|Z 111001010100111|' +
   '0 111101101101111|1 010110010010111|2 110001010100111|3 110001010001110|4 101101111001001|5 111100110001110|6 011100111101111|7 111001010010010|8 111101111101111|9 111101111001110|. 00001|, 0000000110|: 01010|- 000000111000000|\' 11000|? 110001010000010|! 11101|/ 001001010100100|* 0000111100|+ 000010111010000|° 1111000000|> 0010000010111110001000100').split('|').forEach(g => small[g[0]] = g.slice(2));
  const hex = '386cc6c6fec6c600fcc6c6fcc6c6fc003c66c0c0c0663c00f8ccc6c6c6ccf800fec0c0fcc0c0fe00fec0c0fcc0c0c0003e60c0cec6663e00c6c6c6fec6c6c6007e18181818187e000606060606c67c00c6ccd8f0f8dcce006060606060607e00c6eefed6d6c6c600c6e6f6decec6c6007cc6c6c6c6c67c00fcc6c6c6fcc0c0007cc6c6c6decc7a00fcc6c6cef8dcce007cc6c07c06c67c007e18181818181800c6c6c6c6c6c67c00c6c6c6ee7c381000d6d6d6d6feee4400c6c66c386cc6c6006666663c18181800fe0e1c3870e0fe00384cc6c6c66438001838181818187e007cc60e3c78e0fe007e0c183c06c67c001c3c6cccfe0c0c00fcc0fc0606c67c003c60c0fcc6c67c00fec60c183030300078c4e4789e867c007cc6c67e060c78000000000000303000000000000030306000303000303000000000007e0000000030303000000000007cfec60c380038003838383030003000020408102040800070d8d870dacc7e000018187e18180000';
  [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:-'?!/&+"].forEach((c, i) => big[c] = Array.from({length: 8}, (_, y) => parseInt(hex.substr(i * 16 + y * 2, 2), 16)));
  big['>'] = [0x10, 0x18, 0xfc, 0xfe, 0xfc, 0x18, 0x10, 0]; big['°'] = [0x60, 0x90, 0x90, 0x60, 0, 0, 0, 0];

  let art = null; const ready = new Promise(r => { const i = new Image(); i.onload = () => { art = i; r(); }; i.onerror = r; i.src = 'img/8bit.png'; });
  const pic = {}; 'torii shink sushi onigiri ferris maple kakigori lantern ramen castle sake dice'.split(' ').forEach((n, i) => pic['s-' + n] = [i * 39, 0, 39, 39]);
  'train frame wheel plane wine sushi sun temple'.split(' ').forEach((n, i) => pic[n] = [i * 20, 39, 20, 20]); pic.open = [300, 59, 67, 95]; pic.shut = [368, 59, 67, 95];
  'prism akai silk underglow titanium chrome glacier face'.split(' ').forEach((n, i) => pic['c-' + n] = [i % 4 * 97, 156 + Math.floor(i / 4) * 61, 97, 61]);

  // ---------- A small brush ----------
  function brush(w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const b = {cv, c, w, h,
      r(x, y, w, h, f) { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); return b; },
      cut(x, y, w, h) { c.clearRect(x, y, w, h); return b; },
      step(x, y, w, h, n) { for (let i = 0; i < n; i++) { const k = n === 1 ? 1 : [0, 1, 2, 3, 5][n - i] ?? n - i; for (const X of [x, x + w - k]) { b.cut(X, y + i, k, 1); b.cut(X, y + h - 1 - i, k, 1); } } return b; }, // corners go in steps
      box(x, y, w, h, f, n = 1, line) { if (line) b.box(x - 1, y - 1, w + 2, h + 2, line, n); c.fillStyle = f; for (let i = 0; i < n; i++) { const k = [0, 1, 2, 4][n - i]; c.fillRect(x + k, y + i, w - 2 * k, 1); c.fillRect(x + k, y + h - 1 - i, w - 2 * k, 1); } c.fillRect(x, y + n, w, h - 2 * n); return b; },
      pic(n, x, y) { if (art) c.drawImage(art, ...pic[n], Math.round(x), Math.round(y), pic[n][2], pic[n][3]); return b; },
      t(s, x, y, f, al = 0) { s = String(s).toUpperCase(); c.fillStyle = f; x = Math.round(x - wide(s) * al); for (const q of s) { const g = small[q]; if (!g) { x += 3; continue; } const w = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === '1') c.fillRect(x + i % w, y + Math.floor(i / w), 1, 1); x += w + 1; } return b; },
      T(s, x, y, f, al = 0, sy = 1, sx = 1) { s = String(s).toUpperCase(); c.fillStyle = f; x = Math.round(x - Wide(s) * sx * al); for (const q of s) { const g = big[q]; if (g) for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (g[j] & 128 >> i) c.fillRect(x + i * sx, y + j * sy, sx, sy); x += (q === ' ' ? 5 : '.,:\''.includes(q) ? 5 : 8) * sx; } return b; },
      spr(rows, x, y, cols) { rows.split('/').forEach((r, j) => [...r].forEach((q, i) => cols[q] && b.r(x + i, y + j, 1, 1, cols[q]))); return b; },
      rows(s, x, y, f, max, lh, T) { let row = ''; const put = () => { T ? b.T(row, x, y, f, .5) : b.t(row, x, y, f, .5); y += lh; }; for (const q of s.split(' ')) { const n = row ? row + ' ' + q : q; if (row && (T ? Wide(n) : wide(n)) > max) { put(); row = q; } else row = n; } put(); return y; }
    }; return b;
  }
  const wide = s => { let x = 0; for (const q of String(s).toUpperCase()) x += small[q] ? small[q].length / 5 + 1 : 3; return x - 1; };
  const Wide = s => { let x = 0; for (const q of String(s)) x += ' .,:\''.includes(q) ? 5 : 8; return x - 1; };

  // ---------- Tickets ----------
  const theme = {momiji: ['#8a1f24', '#6d1519', '#ff9a80', '#d0242e', '#fff8e8', '#34110f'], sakura: ['#6b2f4d', '#54233c', '#ffa6c6', '#d2447a', '#fff4f8', '#3a1428'], take: ['#2a5434', '#1f4028', '#b4ea6e', '#3f8f3c', '#fafbe8', '#12281a'], neon: ['#331a66', '#26114f', '#ff78c8', '#e02c98', '#ece2ff', '#1c0d3a'], sumi: ['#35322f', '#272422', '#ff6448', '#c53a22', '#fff8e8', '#221f1d']};
  const trip = {momiji: ['Train', 'in 1 h', ['KYOTO', '> TOKYO'], '10:32', 'Arrives 12:45', 'train', ['Car', '11'], 'KT1032', '17'], sakura: ['Entry', 'in 8 h', ['RIVERSIDE', 'GALLERY'], '16:00', 'Today', 'frame', ['Guests', '2'], 'RG4821', '15'], take: ['Entry', 'in 1 h', ['THEME', 'PARK'], '09:00', 'Today', 'wheel', ['Guests', '2'], 'TP0900', '18'], neon: ['Flight', 'in 8 h', ['FLIGHT', 'HOME'], '16:00', 'Today', 'plane', ['Leave', '13:00'], 'HM1600', '20'], sumi: ['Dinner', 'in 11 h', ['MOON', 'BAR'], '20:30', 'Tonight', 'wine', ['Guests', '2'], 'MB2030', '19']};
  const TEAR = 63;
  function ticketShape(b) { b.step(0, 0, 80, 108, 3); [[0, 4], [1, 4], [2, 3], [3, 2]].forEach(([i, k]) => { for (const X of [0, 80 - k]) { b.cut(X, TEAR - 1 - i, k, 1); b.cut(X, TEAR + i, k, 1); } }); return b; }
  function ticketFace(b, n) {
    const [top, dark, acc, btn, body, ink] = theme[n], [kind, soon, title, time, sub, icon, info, code, day] = trip[n];
    b.r(0, 0, 80, TEAR, top).r(0, TEAR, 80, 108 - TEAR, body); for (let y = 14; y < TEAR; y += 4) for (let x = (y / 4 & 1) * 4; x < 80; x += 8) b.r(x, y + 1, 2, 1, dark).r(x - 1, y + 2, 1, 1, dark).r(x + 2, y + 2, 1, 1, dark);
    b.t(kind, 5, 4, W).t(soon, 75, 4, W, 1).r(5, 11, 70, 1, dark).T(title[0], 5, 15, W).T(title[1], 5, 25, W).t(sub, 5, 36, acc).T(time, 5, 44, acc, 0, 2).pic(icon, 56, 36);
    for (let x = 6; x < 74; x += 3) b.r(x, TEAR - 1, 2, 1, body);
    b.t('Date', 5, 68, btn).t(day + ' Apr', 5, 76, ink).t(info[0], 38, 68, btn).t(info[1], 38, 76, ink);
    b.spr('...11111.../.11.....11./.1.......1./1.........1/1.......1.1/1......1..1/1.1...1...1/1..1.1....1/.1..1....1./.11.....11./...11111...', 66, 67, {1: btn}); // used
    let x = 5, q = 7 + code.charCodeAt(0) * 31 + code.charCodeAt(2); while (x < 74) { q = q * 16807 % 2147483647; const w = 1 + q % 3 % 2, g = 1 + (q >> 5) % 2; b.r(x, 84, Math.min(w, 75 - x), 7, ink); x += w + g; }
    b.box(5, 94, 34, 10, btn, 1).r(6, 103, 32, 1, 'rgba(0,0,0,.28)').t('Booking', 22, 96, W, .5).t(code, 75, 97, ink, 1);
  }
  function ticketBack(b, n, story) {
    const [top, dark, acc] = theme[n]; b.r(0, 0, 80, 108, top); for (let y = 0; y < 108; y += 4) for (let x = (y / 4 & 1) * 4; x < 80; x += 8) b.r(x, y + 1, 2, 1, dark).r(x - 1, y + 2, 1, 1, dark).r(x + 2, y + 2, 1, 1, dark);
    for (let x = 6; x < 74; x += 3) b.r(x, TEAR - 1, 2, 1, acc); const t = story[0].replace(/\.$/, '').toUpperCase(), n0 = (() => { let k = 1, row = ''; for (const q of t.split(' ')) { const m = row ? row + ' ' + q : q; if (row && Wide(m) > 74) { k++; row = q; } else row = m; } return k; })();
    b.rows(t, 40.5, Math.round(30 - n0 * 5), W, 74, 10, true); b.rows(story[1], 40, 70, acc, 72, 8);
  }

  // ---------- The name pass ----------
  // Half a shiba with a paw up on the edge, from its left ear to the middle of its nose. The other half is the same, mirrored and in the shade
  const DOG = `...........OO.....................
..........OOOO....................
..........OOOOO...................
.........OOOOOOO..................
.........OOOOOOOO.................
.........OOOPOOOOO................
.........OOOPPOOOOO.......OOOOOOOO
.........OOOPPPOOOOOOOOOOOOOOOOOOO
........OOOOPPPPOOOOOOOOOOOOOOOOOO
........OOOPPPPPOOOOOOOOOOOOOOOOOO
........OOOPPPPOOOOOOOOOOOOOOOOOOO
........OOOPPPOOOOOOOOOOOOOOOOOOOO
........OOOPPPOOOOOOOOOOOOOOOOOOOO
.......OOOOPPOOOOOOOOOOOOOOOOOOOOO
.......OOOOPPOOOOOOCCCOOOOOOOOOOOO
.......OOOOPOOOOOOCCCCCOOOOOOOOOOO
.......OOOOOOOOOOOCCCCCOOOOOOOOOOO
.......OOOOOOOOOOOCCCCCOOOOOOOOOOO
......OOOOOOOOOOOOOCCCOOOOOOOOOOOO
......OOOOOOOOOOOOOOOOOOOOOOOOOOOO
......OOOOOOOOOOOOOOOOOOOOOOOOOOOO
......OOOOOOOOOOOOCCCCCOOOOOOOOOOO
......OOOOOOOOOCCCCCCCCCCCOOOOOOOO
.....OOOOOOOOCCCCCCCCCCCCCCCOOOOOO
.....OOOOOOCCCCCCCKKKKCCCCCCCOOOOO
.....OOOOOCCCCCCCKKKKKKCCCCCCCOOOO
.....OOOOCCCCCCCCKKKKKKCCCCCCCCOOO
.....OOOCCCCCCCCCKKKKKKCCCCCCCCCOO
.....OOCCCCCCCCCCKKKKKKCCCCCCCCCOO
.....OOCCCCCCCCCCCKKKKCCCCCCCCCCCO
......OCCCCCCCCCCCCCCCCCCCCCCCCCCC
...SSSSSSSSSCCCCCCCCCCCCCCCCCCCCCC
..WWWWWWWWWSSCCCCCCCCCCCCCCCCCCCCC
.WWWWWWWWWWWSSCCCCCCCCCCCCCCCCKKKK
.WWWWWWWWWWWWSCCCCCCCCCCCCCCCKKKKK
WWWWWWWWWWWWWSSCCCCCCCCCCCCCCKKKKK
WWWWWWWWWWWWWWSCCCCCCCCCCCCCCKKKKK
WWWWWWWWWWWWWWSCCCCCCCCCCCCCCCKKKK
WWWWWWWWWWWWWWSCCCCCCCCCCCCCCCCKKK
WWWWWWWWWWWWWWSCCCCCCCCCCCCCCCCCCK
WWWWSWWWWSWWWWSCCCCCCCCCCCCCCCCCCC
WWWWSWWWWSWWWWSCCCCCCCCCCCCCCCCCCC
WWWWSWWWWSWWWWSCCCCCCCCCCCCCCCCCCC
WWWWSWWWWSWWWWSCCCCCCCCCCCCCCCCCCC
WWWWSWWWWSWWWWSCCCCCCCCCCCCCCCCCCC
WWWWSWWWWSWWWWSCCCCCCCCCCCCCCCCCCC`.split('\n').map(r => r + [...r].reverse().join('').replace(/O/g, 'o').replace(/C/g, 'c')).join('/');
  const holder = (b, f) => b.box(0, 0, 96, 150, '#8fa0b5', 3).box(1, 1, 94, 148, '#ffffff', 3).box(2, 2, 92, 146, '#dce6ef', 3).cut(38, 5, 20, 5).r(37, 4, 22, 1, '#8fa0b5').r(37, 10, 22, 1, '#8fa0b5').r(37, 4, 1, 7, '#8fa0b5').r(58, 4, 1, 7, '#8fa0b5').box(5, 16, 86, 129, f, 2);
  const nine = (b, y) => ['#c7252b', '#e07b1f', '#3d8b37', '#15808a', '#2f6fb0', '#3f4bb5', '#c23a78', '#d6218f', '#22211f'].forEach((f, i) => b.r(5 + Math.round(i * 86 / 9), y, Math.round((i + 1) * 86 / 9) - Math.round(i * 86 / 9), 4, f));
  function passFace(b) {
    holder(b, '#fff8e8'); const disc = (x, y, R, f) => { for (let j = -R; j < R; j++) { const w = Math.round(Math.sqrt(R * R - (j + .5) ** 2)); const a = Math.max(5, x - w), z = Math.min(91, x + w); if (y + j > 15 && y + j < 80) b.r(a, y + j, z - a, 1, f); } };
    b.box(5, 16, 86, 64, '#2a9489', 2).r(5, 76, 86, 4, '#2a9489'); disc(48, 56, 31, '#35a89c');
    b.spr(DOG, 14, 34, {O: '#f3a552', o: '#e58f38', C: '#fffaf0', c: '#efe3cd', W: '#fffaf0', P: '#f7c9a8', K: '#231a17', S: '#cdb68e'});
    nine(b, 80); b.T('IQ', 12, 90, '#101322', 0, 4, 4).t('Designer of', 12, 127, '#101322').t('Kippu and Swipe', 12, 135, '#101322');
  }
  function passBack(b) {
    holder(b, '#101322'); nine(b, 141); b.T("Hi, I'm IQ.", 11, 26, W);
    [['#ff8f7d', 'Not a programmer', 'Made 2 apps anyway'], ['#ffc65c', 'Left thumb only', 'So buttons sit low'], ['#74d9b4', 'Wants mock-ups', 'Steel? Walnut? No.'], ['#a5b2ff', 'Hides things', 'Press 8, 8 times']].forEach(([f, h, t], i) => b.t(h, 11, 45 + i * 23, f).t(t, 11, 54 + i * 23, '#e9ecff'));
  }

  // ---------- Cards ----------
  const CHIP = '.11111111111./1111211121111/1111211121111/2222211122222/1111211121111/2222211122222/1111211121111/1111211121111/.11111111111.';
  // The moving light of a card, in a handful of colours and with an even pattern of dots, like the drawn cards
  const PAL = {'prism': '0b0b12 1c1c28 2f1c50 5a2bb0 2458e0 1fa0c0 30c060 c8d040 f0a030 e04030', 'akai': '0b0b10 17171d 26262e 5a1410 a01c14 e03020 ff6038', 'silk': '04102c 0a2a78 1048b8 2878f0 60a8ff a8d4ff', 'underglow': '16161e 24242e 34343f 30c060 20b0c0 3060f0 a040f0 f04090 f07030 e0c040', 'titanium': '34353b 4a4b52 65666e 84858e a8a9b2 d0d1d8', 'chrome': '08080c 1c1c26 3a3a4a 68687c a4a4b8 ececf6', 'glacier': '0c1424 1c3050 34587c 5c88b0 94bcdc e0f2ff'}, tint = {}, near = {}, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function few(d, n) {
    const p = tint[n] = tint[n] || PAL[n].split(' ').map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))), known = near[n] = near[n] || new Int8Array(32768).fill(-1), a = d.data, fit = v => v < 0 ? 0 : v > 255 ? 31 : v >> 3;
    for (let y = 0, i = 0; y < d.height; y++) for (let x = 0; x < d.width; x++, i += 4) {
      const t = (BAY[(y & 3) * 4 + (x & 3)] / 15 - .5) * 46, r = fit(a[i] + t), g = fit(a[i + 1] + t), b = fit(a[i + 2] + t), k = r << 10 | g << 5 | b; let q = known[k];
      if (q < 0) { let best = 1e9; p.forEach((c, j) => { const e = 2 * (c[0] - r * 8 - 4) ** 2 + 4 * (c[1] - g * 8 - 4) ** 2 + 3 * (c[2] - b * 8 - 4) ** 2; if (e < best) { best = e; q = j; } }); known[k] = q; }
      [a[i], a[i + 1], a[i + 2]] = p[q]; a[i + 3] = 255;
    } return d;
  }
  function card(b, n, side, words, mood, dots) {
    if (dots) b.c.putImageData(dots, 0, 0); else b.pic('c-' + n, 0, 0); const light = n === 'silk' || n === 'glacier', lab = light ? 'DEBIT' : 'CREDIT';
    if (side) { b.r(0, 0, 97, 61, 'rgba(8,8,18,.55)').r(0, 6, 97, 12, '#050510').r(6, 23, 62, 9, '#f2efe4').t('Swipe', 9, 25, K).t('888', 66, 25, K, 1); const long = Wide(words[0]) > 88; if (long) { const [p, q] = words[0].split(' '); b.T(p, 5, 36, W).T(q, 5 + p.length * 8 + 2, 36, W); } else b.T(words[0], 6, 35, W); b.rows2(words[1], 6, 46, '#d4d6e6', 86); }
    else {
      const s = (f, x, y) => { b[f](f === 'T' ? lab : '** 1234', x + 1, y + 1, 'rgba(0,0,0,.6)', f === 'T' ? 0 : 1); b[f](f === 'T' ? lab : '** 1234', x, y, W, f === 'T' ? 0 : 1); }; s('T', 6, 6); s('t', 91, 7);
      if (n === 'face') face(b, mood); else b.spr(CHIP, 6, 19, {1: '#d5d9e4', 2: '#6d7388'});
    }
    b.r(0, 0, 97, 1, 'rgba(255,255,255,.35)').r(0, 0, 1, 61, 'rgba(255,255,255,.16)').r(0, 60, 97, 1, 'rgba(0,0,0,.5)').r(96, 0, 1, 61, 'rgba(0,0,0,.4)').step(0, 0, 97, 61, 3);
  }
  function face(b, m) { // the same face as the smooth card, in big dots
    const f = m.feel === 'dizzy' ? '#ff8d5c' : m.feel ? '#8df0c8' : W, [gx, gy] = m.feel ? [0, 0] : m.gaze || [0, 0], d = (x, y) => b.r(48 + (x + gx) * 2, 34 + (y + gy) * 2, 2, 2, f);
    for (const q of [-8, 7]) { if (m.feel === 'dizzy') for (let i = -2; i <= 2; i++) { d(q + i, i - 1); if (i) d(q + i, -i - 1); } else if (m.feel === 'happy') { d(q - 2, 0); d(q - 1, -1); d(q, -2); d(q + 1, -1); d(q + 2, 0); } else for (let x = -1; x < 2; x++) for (let y = m.blink ? 0 : m.feel === 'oh' ? -4 : -3; y <= (m.blink ? 0 : 1); y++) d(q + x, y); }
    if (m.feel === 'oh') { for (let x = -1; x < 1; x++) for (let y = 5; y < 8; y++) d(x, y); } else if (m.feel === 'dizzy') for (let x = -5; x < 5; x++) d(x, 6 + (x & 1)); else for (let x = -4; x < 4; x++) d(x, x < -3 || x > 2 ? 6 : 7); if (m.feel === 'happy') for (let x = -2; x < 2; x++) d(x, 8);
  }

  // ---------- The phone: four of Kippu's screens ----------
  const TABS = ['...1.../..111../.11111./1111111/.11.11./.11.11.', '......./1111111/11.1111/1111111/11.1111/1111111', '..111../.11111./.11.11./..111../...1.../...1...', '11...11/11...11/1111111/11.1.11/11...11/.......', '..111../.1...1./1111111/1111111/111.111/1111111'];
  function phone(b, i) {
    const T = theme[['momiji', 'sakura', 'sumi', 'neon'][i]], bg = ['#f8dcd2', '#fbe0ea', '#f1e6d2', '#1b1036'][i], ink = i === 3 ? W : '#2a1620', dim = i === 3 ? '#a797d8' : '#a07a80';
    b.r(0, 0, 87, 187, K).r(3, 3, 81, 181, bg).t('9:41', 8, 6, ink).r(74, 7, 6, 3, ink).box(32, 5, 23, 7, K, 1);
    const banner = (t, sky, hill, sun, pic, ps) => { b.r(6, 16, 75, 25, sky); for (let x = 0; x < 75; x += 2) b.r(6 + x, 30, 1, 1, hill); b.r(6, 32, 75, 9, hill); if (sun) b.box(...sun); if (pic) b.pic(pic, ...ps); b.T(t, 9 + 1, 30 + 1, 'rgba(0,0,0,.35)').T(t, 9, 30, W); };
    if (i === 0) { banner('BOOKINGS', '#e8705a', '#a82a2c', [60, 18, 11, 11, '#ffd9b0', 3]); b.t('Coming up', 7, 44, T[3]).r(7, 51, 36, 1, T[3]).t('+', 78, 44, dim, 1); const k = brush(80, 108); ticketFace(k, 'momiji'); ticketShape(k); b.c.drawImage(k.cv, 4, 55); }
    if (i === 1) { banner('BOOKINGS', '#e88aae', '#a83c6c', [60, 18, 11, 11, '#ffe6ee', 3]); b.t('Collection', 7, 44, T[3]).r(7, 51, 38, 1, T[3]).t('+', 78, 44, dim, 1).box(6, 56, 75, 104, W, 1).t('Japan', 10, 60, ink).t('14-20 Apr', 77, 60, dim, 1); [['frame', '15'], ['sushi', '15'], ['train', '17'], ['wheel', '18'], ['wine', '19'], ['plane', '20']].forEach(([p, d], k) => { const x = 9 + k % 3 * 24, y = 69 + Math.floor(k / 3) * 45; b.box(x, y, 21, 40, T[0], 1).pic(p, x, y + 2).t(d, x + 10.5, y + 24, W, .5).t('Apr', x + 10.5, y + 31, T[2], .5); for (let q = x + 1; q < x + 20; q += 2) b.r(q, y + 39, 1, 1, W); }); }
    if (i === 2) { banner('ROUTE', '#e6c9a0', '#b04428', [60, 18, 11, 11, '#d83a24', 3]); ['14', '15', '16', '17', '18'].forEach((d, k) => b.box(6 + k * 15, 45, 14, 11, k === 1 ? '#c83a24' : W, 1).t(d, 13 + k * 15, 48, k === 1 ? W : ink, .5)); b.box(6, 60, 75, 100, W, 1).T('5 STOPS', 10, 65, ink); b.r(13, 82, 2, 72, '#f2b705'); [['Kiyomizu', 'temple'], ['Pagoda'], ['Tea house'], ['Shrine'], ['Moon Bar']].forEach(([n], k) => { const y = 80 + k * 16; b.box(10, y, 8, 8, k ? '#c83a24' : K, 1).r(12, y + 2, 4, 4, W).t(n, 23, y + 2, ink); if (k < 4) b.r(23, y + 11, 54, 1, '#eadfc8'); }); b.pic('temple', 59, 74); }
    if (i === 3) { b.r(6, 16, 75, 25, '#3a1a78'); [[8, 12], [17, 8], [25, 15], [36, 10], [45, 17], [56, 11], [66, 14], [74, 9]].forEach(([x, h], k) => { b.r(x, 41 - h, 7, h, k & 1 ? '#5a2aa8' : '#6d34c0'); for (let y = 43 - h; y < 39; y += 3) b.r(x + 1 + y % 2, y, 1, 1, '#ffd23f').r(x + 4, y, 1, 1, '#ff78c8'); }); b.T('KYOTO', 10, 31, K).T('KYOTO', 9, 30, W); b.box(6, 45, 75, 63, '#2c1660', 1).t('Weather', 10, 49, '#b9a6f0').T('DRY AND', 10, 58, W).T('BRIGHT', 10, 67, W).T('9-20°', 10, 80, T[2], 0, 2).pic('sun', 57, 76).r(6, 101, 75, 59, '#ece2ff'); const L = [146, 138, 131, 133, 140, 145]; L.forEach((y, k) => { const x = 12 + k * 12; if (k) { const p = L[k - 1]; for (let q = 0; q < 12; q++) b.r(x - 12 + q, Math.round(p + (y - p) * q / 12), 1, 2, '#e02c98'); } b.box(x - 1, y - 1, 4, 4, '#e02c98', 1).t([12, 17, 20, 19, 15, 13][k], x + 1, y - 9, '#1c0d3a', .5); }); b.t('7 am', 9, 152, '#7a5fc0').t('10 pm', 78, 152, '#7a5fc0', 1); b.t('Today', 10, 106, '#1c0d3a'); }
    b.r(3, 164, 81, 20, i === 3 ? '#120a26' : W); const on = [1, 1, 2, 0][i]; TABS.forEach((s, k) => b.spr(s, 8 + k * 16, 168, {1: k === on ? T[3] : i === 3 ? '#6d5aa8' : '#c9aeb0'})); b.r(30, 180, 27, 1, i === 3 ? '#a797d8' : K);
    b.step(0, 0, 87, 187, 4); for (const [x, y] of [[3, 3], [82, 3], [3, 182], [82, 182]]) b.r(x, y, 2, 2, K);
  }

  // ---------- Keypad, reader and paper ----------
  const shell = (b, w, h, a, lo, hi) => b.box(0, 0, w, h, K, 3).box(1, 1, w - 2, h - 2, lo, 3).box(1, 1, w - 2, h - 5, a, 3).r(4, 1, w - 8, 1, hi).r(1, 4, 1, h - 11, hi);
  const ICON = {Food: '.1..1..1./1..1..1../........./111111111/.1111111./..11111..', Groceries: '..1...1../.1.....1./111111111/.1.1.1.1./.1.1.1.1./..11111..', Transport: '..11111../.1.....1./111111111/111111111/.11...11./.11...11.', Shopping: '...111.../..1...1../.1111111./.1111111./.1111111./.1111111.', cam: '...111.../111111111/111...111/11.111.11/111...111/111111111'};
  function key(b, x, y, w, h, dn, face, lo, hi) { b.box(x, y, w, h, K, 1); if (dn) b.r(x + 1, y + 2, w - 2, h - 3, hi); else b.r(x + 1, y + 1, w - 2, h - 4, face).r(x + 1, y + 1, w - 2, 1, hi).r(x + 1, y + h - 3, w - 2, 2, lo); return dn ? 1 : 0; }
  function pad(b, s) {
    s.black ? shell(b, 108, 128, '#7b7c88', '#4f505a', '#b9bac6') : shell(b, 108, 128, CREAM, SAND, '#fffbe9'); b.box(6, 6, 96, 29, NAVY, 2, K).t(wide(s.label) > 88 ? s.label.replace('RM ', '').replace('added to', 'in') : s.label, 11, 10, '#a9a6d8');
    Wide(s.sum) < 88 ? b.T(s.sum, 11, 18, '#ffec27') : b.t(s.sum, 11, 20, '#ffec27'); for (let i = 0; i < 28; i++) b.r(11 + i * 3 + 1, 29, 2, 3, s.lights[Math.floor(i * 36 / 28)] || '#34315c');
    const k0 = s.dn === 'cur'; let d = key(b, 6, 38, 24, 12, k0, SLATE, '#35334a', '#7a789a'); b.r(9, 41 + d, 5, 5, W).r(9, 41 + d, 3, 3, '#1c4fc0').r(12, 42 + d, 2, 1, '#e8304f').r(9, 44 + d, 5, 1, '#e8304f').r(10, 42 + d, 1, 1, '#ffd23f').t('RM', 17, 41 + d, W);
    [['cam', SLATE, '#35334a', '#7a789a'], ['Food', '#c83a22', '#8a2010', '#ff7a5c'], ['Groceries', '#3a8d40', '#22602a', '#74cc72'], ['Transport', '#2b6cc0', '#1a4888', '#6aaaf4'], ['Shopping', '#1f8a86', '#126058', '#5cc8c0']].forEach(([n, a, lo, hi], i) => { const x = 32 + i * 14, d = key(b, x, 38, 14 - (i < 4 ? 1 : 0), 12, s.dn === n, a, lo, hi); b.spr(ICON[n], x + 2, 41 + d, {1: W}); });
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'].forEach((n, i) => { const x = 6 + i % 3 * 33, y = 53 + Math.floor(i / 3) * 18, del = n === 'del', d = key(b, x, y, 30, 16, s.dn === n, del ? '#ffa300' : SLATE, del ? '#b86a00' : '#35334a', del ? '#ffd37a' : '#7a789a'); del ? b.spr('...1..../..11..../.1111111/11111111/.1111111/..11..../...1....', x + 11, y + 4 + d, {1: K}) : b.T(n, x + 15.5, y + 4 + d, s.dn === n ? K : W, .5); });
  }
  function reader(b, s) {
    shell(b, 79, 117, CREAM, SAND, '#fffbe9'); b.box(8, 4, 63, 4, K, 1); b.box(6, 13, 67, 47, s.ok ? '#0a7a42' : NAVY, 2, K); if (s.ok) for (let y = 14; y < 59; y += 2) b.r(7, y, 65, 1, '#0c8a4c');
    b.t(s.top, 39.5, 17, '#d8d6f4', .5).t('RM', 39.5, 27, '#ffec27', .5); Wide(s.sum) < 64 ? b.T(s.sum, 40, 35, '#ffec27', .5) : b.t(s.sum, 39.5, 37, '#ffec27', .5); b.t(s.state, 39.5, 51, W, .5);
    for (let i = 0; i < 4; i++) b.r(16 + i * 13, 65, 8, 3, s.ok ? '#00e436' : '#8d836a').r(16 + i * 13, 65, 8, 1, s.ok ? '#9dffb0' : '#a89d80');
    b.box(6, 74, 67, 36, s.near ? '#3c4fd0' : '#3a3950', 2, K); [12, 17, 22, 56, 61, 66].forEach((x, i) => b.r(x, 78, 1, 28, i % 3 === (i < 3 ? 2 : 0) ? '#8a88a8' : '#5c5a78')); b.t('Tap here', 39.5, 90, W, .5);
  }
  function slip(b, d) {
    b.r(0, 0, 57, 63, '#fffaf0').t(d.food, 5, 6, '#7a705a').T(d.sum, 5, 15, K); if (Wide(d.sum) > 50) b.r(4, 14, 53, 10, '#fffaf0').t('RM ' + d.sum, 5, 17, K); else if (Wide(d.sum) < 37) b.t('RM', 52, 17, '#7a705a', 1); for (let x = 5; x < 52; x += 3) b.r(x, 26, 2, 1, '#c9bda0');
    b.t('Credit * 1234', 4, 31, K).t(d.day, 5, 39, K).t(d.time, 52, 39, K, 1).t('Thank you', 28.5, 51, '#7a705a', .5); for (let x = 0; x < 57; x += 4) b.cut(x, 61, 2, 2).cut(x + 1, 61, 1, 1);
  }
  function coin(b, n) {
    const gold = n === '5', a = gold ? '#f4b942' : '#d3d8e2', lo = gold ? '#a86a12' : '#7f8798', hi = gold ? '#ffe89a' : '#ffffff'; const ring = (R, f) => { for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) if (Math.hypot(x - 13.5, y - 13.5) < R) b.r(x, y, 1, 1, f); };
    ring(14, K); ring(13, lo); b.c.save(); b.c.translate(-1, -1); ring(12, a); b.c.restore(); for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) { const d = Math.hypot(x - 13.5, y - 13.5); if (d > 10.6 && d < 11.6 && x + y < 22) b.r(x, y, 1, 1, hi); }
    if (n === '100') b.t('100', 14, 11, lo, .5); else { for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) { const d = Math.hypot(x - 13.5, y - 13.5); if (d < 4.7) b.r(x, y, 1, 1, lo); if (d < 3.7) b.cut(x, y, 1, 1); } b.t(n, 14, 19, lo, .5); }
  }

  // ---------- One dot-sized version of the punch shapes ----------
  function dots(shape, n, colour) { const b = brush(n, n); b.c.fillStyle = '#000'; shape(b.c, n); const d = b.c.getImageData(0, 0, n, n), p = d.data; for (let i = 0; i < p.length; i += 4) { const on = p[i + 3] > 110; [p[i], p[i + 1], p[i + 2]] = colour; p[i + 3] = on ? 255 : 0; } b.c.putImageData(d, 0, 0); return b.cv; }

  // The table tops: little tiles that repeat
  const tile = {
    Yellow: [16, b => b.r(0, 0, 16, 16, '#ffc700').r(0, 0, 8, 8, '#ffd02e').r(8, 8, 8, 8, '#ffd02e')],
    'Cutting mat': [40, b => { b.r(0, 0, 40, 40, '#0f6b58'); for (let i = 0; i < 40; i += 8) b.r(i, 0, 1, 40, '#157563').r(0, i, 40, 1, '#157563'); b.r(0, 0, 40, 1, '#4d9c86').r(0, 0, 1, 40, '#4d9c86'); }],
    'Clear plastic': [160, b => { // the insides of a see-through console
      b.r(0, 0, 160, 160, '#d7dee8').r(0, 0, 160, 1, '#f1f5f9').r(0, 0, 1, 160, '#f1f5f9').r(0, 159, 160, 1, '#bfc9d7').r(159, 0, 1, 160, '#bfc9d7').box(12, 12, 76, 58, '#b3d8ce', 2); const w = '#cfe8e1'; b.r(20, 20, 30, 1, w).r(50, 20, 1, 16, w).r(50, 36, 26, 1, w).r(18, 60, 50, 1, w).r(68, 46, 1, 15, w).r(68, 46, 10, 1, w).r(18, 28, 1, 24, w);
      for (const [x, y] of [[76, 36], [78, 46], [18, 52], [18, 60]]) b.r(x - 1, y - 1, 3, 3, '#ead9ab'); for (let i = 0; i < 6; i++) b.r(26 + i * 3, 33, 1, 17, '#eef3f7'); b.box(25, 35, 18, 13, '#97a3b3', 1).box(104, 16, 38, 52, '#e8edf3', 2).r(105, 19, 36, 8, '#f4cdb3').r(110, 36, 18, 1, '#c3ccd8').r(110, 40, 12, 1, '#c3ccd8');
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5); if (d < 24) b.r(24 + x, 94 + y, 1, 1, d > 22 ? '#bac4d1' : d > 18 ? '#e8edf3' : d > 8 ? '#a9b4c3' : '#bac4d1'); } for (let i = 0; i < 7; i++) b.r(104 + i * 3, 68, 2, 91, i ? '#f3d9c2' : '#eebcb6');
    }],
    Platform: [80, b => { b.r(0, 0, 80, 80, '#8a90a0'); let q = 5; for (let i = 0; i < 260; i++) { q = q * 16807 % 2147483647; b.r(q % 80, (q >> 8) % 80, 1, 1, q & 64 ? '#9ba1b0' : '#7b8192'); } b.r(0, 0, 80, 1, '#6d7384').r(0, 0, 1, 80, '#6d7384').r(40, 0, 1, 80, '#6d7384').r(0, 40, 80, 20, '#ffc42e'); for (let x = 0; x < 80; x += 10) for (let y = 40; y < 60; y += 10) b.r(x + 3, y + 3, 5, 5, '#c08a00').r(x + 2, y + 2, 5, 5, '#ffe066'); b.r(0, 60, 80, 1, '#6d7384').r(0, 64, 80, 3, W); }]
  };

  return {
    size, ready, dots, brush, tile, theme, few,
    paint(o, s) { // s: what table.js knows and the picture needs
      const [w, h] = size[o.kind], b = brush(w, h); b.rows2 = (t, x, y, f, max) => { let row = ''; for (const q of t.split(' ')) { const n = row ? row + ' ' + q : q; if (row && wide(n) > max) { b.t(row, x, y, f); y += 8; row = q; } else row = n; } b.t(row, x, y, f); };
      const k = o.kind; if (k === 'ticket') { o.side ? ticketBack(b, o.name, s.story) : ticketFace(b, o.name); ticketShape(b); }
      if (k === 'card') card(b, o.name, o.side, s.words, s.mood, s.dots); if (k === 'phone') phone(b, o.i); if (k === 'pad') pad(b, s); if (k === 'reader') reader(b, s); if (k === 'slip') slip(b, o.name); if (k === 'coin') coin(b, o.name); if (k === 'punch') b.pic(s.hit ? 'shut' : 'open', 0, 0);
      if (k === 'sticker') { b.pic('s-' + o.name, 0, 0); if (o.side) { b.c.save(); b.c.globalCompositeOperation = 'source-atop'; b.r(1, 0, 38, 39, '#f6efdf'); b.c.restore(); const t = s.word.toUpperCase().split(' '), y = 20 - t.length * 3.5; t.forEach((q, i) => b.r(20 - wide(q) / 2 - 2, y + i * 7 - 1, wide(q) + 4, 8, '#f6efdf').t(q, 20, Math.round(y + i * 7), K, .5)); } }
      if (k === 'pass') o.side ? passBack(b) : passFace(b);
      if (k === 'bitp') b.c.drawImage(s.shape, 0, 0);
      return b;
    }
  };
})();
