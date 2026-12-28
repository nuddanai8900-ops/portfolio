// The table tops. Each is drawn once, 2400 x 1250 units, and used as a background.
// name, swatch, base colour, colour of the big IQ, text colour when tidy, how to draw it, and what shows through it
const SURFACES = (() => {
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function mat(c) {
    c.fillStyle = '#0d5c4d'; c.fillRect(0, 0, 2400, 1250);
    const line = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    for (const [step, a, w] of [[25, .09, 1], [125, .34, 1.6]]) {
      c.strokeStyle = `rgba(214,240,190,${a})`; c.lineWidth = w;
      for (let x = 0; x <= 2400; x += step) line(x, 0, x, 1250);
      for (let y = 0; y <= 1250; y += step) line(0, y, 2400, y);
    }
    c.strokeStyle = 'rgba(214,240,190,.34)'; c.lineWidth = 1.6;
    line(575, 1250, 1825, 0); line(575, 0, 1825, 1250);
    c.beginPath(); c.arc(1200, 625, 500, 0, 7); c.stroke(); c.beginPath(); c.arc(1200, 625, 250, 0, 7); c.stroke();
    c.fillStyle = 'rgba(214,240,190,.75)'; c.font = '600 17px "Instrument Sans",Arial';
    for (let i = 1; i < 20; i++) c.fillText(i * 5, i * 125 + 5, 1240);
    for (let i = 1; i < 10; i++) c.fillText(50 - i * 5, 6, i * 125 - 5);
  }

  // Clear plastic, like a see-through game console. Two layers: the insides, and the plastic with its shine on top.
  // table.js moves the insides a little slower than the table, so you look down into it
  function insides(c) {
    c.scale(1.2, 1.2); const r = rnd(23), box = (x, y, w, h, q, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
    c.fillStyle = '#c3ccd6'; c.fillRect(0, 0, 2000, 1250);
    const board = (x, y, w, h) => { box(x + 10, y + 16, w, h, 26, 'rgba(40,55,75,.3)'); box(x, y, w, h, 26, '#4f9d8c'); c.strokeStyle = '#7cc2b0'; c.lineWidth = 3; c.beginPath(); c.roundRect(x + 9, y + 9, w - 18, h - 18, 18); c.stroke(); };
    const wires = (x, y, w, h, n) => { // copper lines that only turn by 45 degrees
      c.strokeStyle = 'rgba(178,232,214,.8)'; c.lineWidth = 3.4; c.lineJoin = 'round'; for (let i = 0; i < n; i++) { let a = x + r() * w, b = y + r() * h, d = Math.floor(r() * 8); c.beginPath(); c.moveTo(a, b); for (let k = 0; k < 4; k++) { const l = 30 + r() * 110; a = Math.min(Math.max(a + Math.cos(d * .7854) * l, x), x + w); b = Math.min(Math.max(b + Math.sin(d * .7854) * l, y), y + h); c.lineTo(a, b); d += r() > .5 ? 1 : -1; } c.stroke(); c.fillStyle = '#e8c56a'; c.beginPath(); c.arc(a, b, 6.500, 0, 7); c.fill(); c.fillStyle = '#4f9d8c'; c.beginPath(); c.arc(a, b, 2.600, 0, 7); c.fill(); }
    };
    const chip = (x, y, w, h) => { c.fillStyle = '#dfe5ec'; for (let i = 10; i < w - 8; i += 15) { c.fillRect(x + i, y - 9, 7, h + 18); } for (let i = 10; i < h - 8; i += 15) c.fillRect(x - 9, y + i, w + 18, 7); box(x, y, w, h, 5, '#2b323d'); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x + 14, y + 16, w * .5, 6); c.fillRect(x + 14, y + 30, w * .32, 6); c.beginPath(); c.arc(x + w - 16, y + h - 16, 5, 0, 7); c.fill(); };
    const parts = (x, y, w, h, n) => { for (let i = 0; i < n; i++) { const a = x + r() * w, b = y + r() * h, up = r() > .5; c.save(); c.translate(a, b); if (up) c.rotate(1.5708); box(-15, -7, 30, 14, 2, '#e3e8ee'); box(-8, -7, 16, 14, 0, ['#caa27a', '#30363f', '#d9b38a'][i % 3]); c.restore(); } };
    const ribbon = (x1, y1, x2, y2) => { for (let i = 0; i < 9; i++) { c.strokeStyle = i ? '#f0a35a' : '#e4574c'; c.lineWidth = 7; c.beginPath(); c.moveTo(x1 + i * 9, y1); c.bezierCurveTo(x1 + i * 9, y1 + 130, x2 + i * 9, y2 - 130, x2 + i * 9, y2); c.stroke(); } };
    board(90, 70, 800, 520); wires(130, 110, 720, 440, 46); parts(130, 110, 720, 440, 34); chip(330, 210, 190, 190); chip(640, 150, 120, 80); chip(180, 440, 130, 74);
    board(1130, 610, 790, 560); wires(1170, 650, 710, 480, 46); parts(1170, 650, 710, 480, 34); chip(1480, 800, 210, 150); chip(1240, 1000, 110, 90); chip(1740, 690, 100, 100);
    ribbon(780, 560, 1200, 660);
    box(1010, 90, 420, 330, 34, 'rgba(40,55,75,.25)'); box(1000, 76, 420, 330, 34, '#e9edf2'); box(1000, 76, 420, 66, 34, '#f28b4b'); c.fillStyle = '#e9edf2'; c.fillRect(1000, 122, 420, 26); c.fillStyle = '#aeb8c4'; c.font = '700 40px "Instrument Sans",Arial'; c.fillText('3.7 V', 1040, 232); c.fillRect(1040, 262, 230, 9); c.fillRect(1040, 286, 160, 9); // battery
    const disc = (x, y, R) => { c.fillStyle = 'rgba(40,55,75,.25)'; c.beginPath(); c.arc(x + 8, y + 14, R, 0, 7); c.fill(); for (const [q, f] of [[1, '#8f9aa8'], [.93, '#dfe5ec'], [.8, '#39424f'], [.42, '#525d6c'], [.36, '#697585']]) { c.fillStyle = f; c.beginPath(); c.arc(x, y, R * q, 0, 7); c.fill(); } }; // speakers
    disc(1700, 270, 165); disc(330, 910, 210); disc(830, 1010, 120);
    c.lineCap = 'round'; for (const [f, d] of [['#e4574c', 0], ['#2f3640', 16]]) { c.strokeStyle = f; c.lineWidth = 8; c.beginPath(); c.moveTo(500, 850 + d); c.bezierCurveTo(640, 700 + d, 640, 1130 + d, 740, 960 + d); c.stroke(); c.beginPath(); c.moveTo(1420, 180 + d); c.bezierCurveTo(1500, 120 + d, 1490, 330 + d, 1560, 300 + d); c.stroke(); }
  }
  function haze(c) { // plastic is never perfectly clear, so what lies under it is a little soft
    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = 2400; a.height = 1250; insides(a.getContext('2d')); b.width = 1200; b.height = 625; const d = b.getContext('2d'); d.imageSmoothingQuality = c.imageSmoothingQuality = 'high'; d.drawImage(a, 0, 0, 1200, 625);
    for (const [k, f] of [[600, 1], [480, .6]]) { const e = document.createElement('canvas'); e.width = k; e.height = k / 1.92; const g = e.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, k, k / 1.92); d.globalAlpha = f; d.drawImage(e, 0, 0, 1200, 625); }
    c.drawImage(b, 0, 0, 2400, 1250); c.fillStyle = 'rgba(226,235,244,.6)'; c.fillRect(0, 0, 2400, 1250);
  }
  function shine(c) {
    const line = (f, w, x1, y1, x2, y2) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    const g = c.createLinearGradient(0, 0, 2400, 1250); [[0, .5], [.16, .06], [.3, .3], [.301, .04], [.46, .02], [.52, .34], [.62, .3], [.621, .03], [.8, .02], [1, .26]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); c.fillStyle = g; c.fillRect(0, 0, 2400, 1250); // a window mirrored in it
    for (const x of [600, 1200, 1800]) { line('rgba(70,90,115,.2)', 3, x + 3, 40, x + 3, 1210); line('rgba(255,255,255,.85)', 3, x, 40, x, 1210); } // moulded ribs
    line('rgba(70,90,115,.2)', 3, 40, 628, 2360, 628); line('rgba(255,255,255,.85)', 3, 40, 625, 2360, 625);
    for (const [o, w, f] of [[26, 3, 'rgba(255,255,255,.95)'], [31, 3, 'rgba(70,90,115,.3)'], [10, 14, 'rgba(255,255,255,.4)']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.roundRect(o, o, 2400 - 2 * o, 1250 - 2 * o, 60 - o * .5); c.stroke(); } // the polished edge
    for (const [x, y] of [[84, 84], [2316, 84], [84, 1166], [2316, 1166], [1200, 625]]) { // screws in their posts
      const p = c.createRadialGradient(x, y, 20, x, y, 46); p.addColorStop(0, 'rgba(255,255,255,.75)'); p.addColorStop(.8, 'rgba(255,255,255,.35)'); p.addColorStop(1, 'rgba(70,90,115,.32)'); c.fillStyle = p; c.beginPath(); c.arc(x, y, 46, 0, 7); c.fill();
      const m = c.createLinearGradient(x - 24, y - 24, x + 24, y + 24); m.addColorStop(0, '#f6f8fa'); m.addColorStop(.5, '#a9b2bd'); m.addColorStop(1, '#dfe4ea'); c.fillStyle = m; c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,72,90,.5)'; c.lineWidth = 2; c.stroke(); c.lineCap = 'butt'; line('#4e5866', 7, x - 13, y - 9, x + 13, y + 9); line('#4e5866', 7, x + 9, y - 13, x - 9, y + 13);
    }
    const r = rnd(8); for (let i = 0; i < 46; i++) { const x = r() * 2400, y = r() * 1250, a = r() * 6.28, l = 14 + r() * 60; line(`rgba(255,255,255,${.15 + r() * .35})`, 1.2, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); } // hairline scratches
  }
  function platform(c) {
    const r = rnd(9);
    c.fillStyle = '#8e9297'; c.fillRect(0, 0, 2400, 1250);
    for (let i = 0; i < 31000; i++) { c.fillStyle = r() > .5 ? `rgba(255,255,255,${r() * .2})` : `rgba(20,24,30,${r() * .24})`; const s = 1 + r() * 2.6; c.fillRect(r() * 2400, r() * 1250, s, s); }
    c.strokeStyle = 'rgba(30,34,40,.34)'; c.lineWidth = 3; for (let x = 0; x <= 2400; x += 250) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1250); c.stroke(); } for (let y = 125; y < 1250; y += 250) { c.beginPath(); c.moveTo(0, y); c.lineTo(2400, y); c.stroke(); }
    c.fillStyle = '#f4f4f0'; c.fillRect(0, 1056, 2400, 26);
    for (let x = 0; x < 2400; x += 125) { // the yellow bumps that say: stand back
      c.fillStyle = '#f2b705'; c.fillRect(x + 1.5, 880, 122, 125);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const X = x + 14.500 + i * 24, Y = 894.500 + j * 24; c.fillStyle = '#b98500'; c.beginPath(); c.arc(X + 1.5, Y + 2.5, 8, 0, 7); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(X, Y, 7.5, 0, 7); c.fill(); }
    }
    c.fillStyle = '#2a2d33'; c.fillRect(0, 1200, 2400, 50); c.fillStyle = '#5d6168'; c.fillRect(0, 1192, 2400, 9);
  }

  return [
    ['Yellow', '#ffc700', '#ffc700', '#0b0b0c', '#0b0b0c', null],
    ['Cutting mat', 'repeating-linear-gradient(#ffffff44 0 1px,transparent 1px 7px),repeating-linear-gradient(90deg,#ffffff44 0 1px,transparent 1px 7px),#0d5c4d', '#0d5c4d', '#d6f0be', '#eefadf', mat],
    ['Clear plastic', 'linear-gradient(135deg,#ffffffd9 0 22%,#ffffff40 23% 50%,#ffffffb3 51% 64%,#ffffff33 65%),linear-gradient(90deg,#4f9d8c 55%,#f28b4b 55% 72%,#c3ccd6 72%)', '#d5dde5', 'rgba(24,32,46,.88)', '#151c28', shine, haze],
    ['Platform', 'linear-gradient(#8e9297 0 40%,#f2b705 40% 68%,#8e9297 68%)', '#8e9297', '#f4f4f0', '#0b0b0c', platform]
  ];
})();
