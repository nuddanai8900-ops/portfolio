// The table tops. Each is drawn once, 2000 x 1250 units, and used as a background.
// name, swatch, base colour, colour of the big IQ, text colour when tidy, how to draw it
const SURFACES = (() => {
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = seed => { // smooth noise, 0 to 1
    const r = rnd(seed), g = Array.from({length: 4096}, r), f = t => t * t * (3 - 2 * t);
    return (x, y) => {
      const X = Math.floor(x), Y = Math.floor(y), a = f(x - X), b = f(y - Y), at = (i, j) => g[((i & 63) + (j & 63) * 64)];
      return (at(X, Y) * (1 - a) + at(X + 1, Y) * a) * (1 - b) + (at(X, Y + 1) * (1 - a) + at(X + 1, Y + 1) * a) * b;
    };
  };

  function mat(c) {
    c.fillStyle = '#0d5c4d'; c.fillRect(0, 0, 2000, 1250);
    const line = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    for (const [step, a, w] of [[25, .09, 1], [125, .34, 1.6]]) {
      c.strokeStyle = `rgba(214,240,190,${a})`; c.lineWidth = w;
      for (let x = 0; x <= 2000; x += step) line(x, 0, x, 1250);
      for (let y = 0; y <= 1250; y += step) line(0, y, 2000, y);
    }
    c.strokeStyle = 'rgba(214,240,190,.34)'; c.lineWidth = 1.6;
    line(375, 1250, 1625, 0); line(375, 0, 1625, 1250);
    c.beginPath(); c.arc(1000, 625, 500, 0, 7); c.stroke(); c.beginPath(); c.arc(1000, 625, 250, 0, 7); c.stroke();
    c.fillStyle = 'rgba(214,240,190,.75)'; c.font = '600 17px "Instrument Sans",Arial';
    for (let i = 1; i < 16; i++) c.fillText(i * 5, i * 125 + 5, 1240);
    for (let i = 1; i < 10; i++) c.fillText(50 - i * 5, 6, i * 125 - 5);
  }

  function tatami(c) {
    const r = rnd(7), n = noise(5);
    const one = (x, y, w, h, flat) => { // one mat: fine rush lines, cloth along the long sides
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      c.fillStyle = flat ? '#cdbf82' : '#c4b878'; c.fillRect(x, y, w, h);
      const L = flat ? h : w;
      for (let i = 0; i < L; i += 3.2) {
        const v = n(i * .06, flat ? 1 : 9) - .5; c.fillStyle = v > 0 ? `rgba(255,248,200,${v * .5})` : `rgba(92,84,30,${-v * .55})`;
        flat ? c.fillRect(x, y + i, w, 2.3) : c.fillRect(x + i, y, 2.3, h);
      }
      for (let i = 0; i < 900; i++) { // single darker rushes
        c.fillStyle = `rgba(110,100,40,${r() * .16})`; const a = x + r() * w, b = y + r() * h, l = 40 + r() * 160; flat ? c.fillRect(a, b, l, 2) : c.fillRect(a, b, 2, l);
      }
      const band = (bx, by, bw, bh) => { // the cloth edge, with a woven pattern
        c.fillStyle = '#1d3a36'; c.fillRect(bx, by, bw, bh); c.fillStyle = 'rgba(206,176,92,.75)';
        const n = Math.max(bw, bh) / 34; for (let i = 0; i < n; i++) { const p = i * 34 + 17, px = bw > bh ? bx + p : bx + bw / 2, py = bw > bh ? by + bh / 2 : by + p; c.beginPath(); c.moveTo(px, py - 9); c.lineTo(px + 9, py); c.lineTo(px, py + 9); c.lineTo(px - 9, py); c.fill(); }
      };
      if (flat) { band(x, y, w, 34); band(x, y + h - 34, w, 34); } else { band(x, y, 34, h); band(x + w - 34, y, 34, h); }
      c.strokeStyle = 'rgba(40,36,10,.55)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore();
    };
    one(0, 0, 1375, 625, true); one(1375, 0, 625, 1250, false); one(0, 625, 1375, 625, true);
  }

  function pixels(c, w, h, f) {
    const s = document.createElement('canvas'); s.width = w; s.height = h; const x = s.getContext('2d'), d = x.createImageData(w, h), p = d.data;
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) { const q = f(k, j); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; p[i + 3] = 255; }
    x.putImageData(d, 0, 0); c.drawImage(s, 0, 0, 2000, 1250);
  }
  function walnut(c) {
    const n = noise(11), m = noise(23);
    pixels(c, 1200, 750, (x, y) => {
      const b = Math.floor(y / 150), o = b * 37.3, l = (y % 150) / 150; // five boards
      const bend = n(x * .0016 + o, y * .013 + o) * 5 + n(x * .006 + o, y * .06) * .5;
      const ring = Math.abs((bend * 1.5) % 1 - .5) * 2, fine = m(x * .02 + o, y * .9), tone = .78 + n(b * 9.7, 3) * .4;
      const v = (.68 + ring * .15 + fine * .24) * tone * (l < .012 ? .45 : 1);
      return [124 * v, 76 * v, 48 * v];
    });
  }
  function steel(c) {
    const n = noise(3), m = noise(17);
    pixels(c, 1200, 750, (x, y) => {
      const v = 176 + (n(x * .006, y * .95) - .5) * 38 + (m(x * .03, y * .5) - .5) * 14 + Math.cos((x - 260) / 210) * 16;
      return [v * .985, v, v * 1.03];
    });
  }
  function platform(c) {
    const r = rnd(9);
    c.fillStyle = '#8e9297'; c.fillRect(0, 0, 2000, 1250);
    for (let i = 0; i < 26000; i++) { c.fillStyle = r() > .5 ? `rgba(255,255,255,${r() * .2})` : `rgba(20,24,30,${r() * .24})`; const s = 1 + r() * 2.6; c.fillRect(r() * 2000, r() * 1250, s, s); }
    c.strokeStyle = 'rgba(30,34,40,.34)'; c.lineWidth = 3; for (let x = 0; x <= 2000; x += 250) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1250); c.stroke(); } for (let y = 125; y < 1250; y += 250) { c.beginPath(); c.moveTo(0, y); c.lineTo(2000, y); c.stroke(); }
    c.fillStyle = '#f4f4f0'; c.fillRect(0, 1056, 2000, 26);
    for (let x = 0; x < 2000; x += 125) { // the yellow bumps that say: stand back
      c.fillStyle = '#f2b705'; c.fillRect(x + 1.5, 880, 122, 125);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const X = x + 14.500 + i * 24, Y = 894.500 + j * 24; c.fillStyle = '#b98500'; c.beginPath(); c.arc(X + 1.5, Y + 2.5, 8, 0, 7); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(X, Y, 7.5, 0, 7); c.fill(); }
    }
    c.fillStyle = '#2a2d33'; c.fillRect(0, 1200, 2000, 50); c.fillStyle = '#5d6168'; c.fillRect(0, 1192, 2000, 9);
  }

  return [
    ['Yellow', '#ffc700', '#ffc700', '#0b0b0c', '#0b0b0c', null],
    ['Cutting mat', 'repeating-linear-gradient(#ffffff44 0 1px,transparent 1px 7px),repeating-linear-gradient(90deg,#ffffff44 0 1px,transparent 1px 7px),#0d5c4d', '#0d5c4d', '#d6f0be', '#eefadf', mat],
    ['Tatami', 'linear-gradient(#1d3a36 0 24%,transparent 24%),#cdbf82', '#c9bc7e', 'rgba(29,58,54,.9)', '#16302c', tatami],
    ['Walnut', 'repeating-linear-gradient(4deg,#6d4128 0 3px,#8a5636 3px 7px)', '#7a4a2f', 'rgba(20,8,2,.62)', '#fff3e4', walnut],
    ['Steel', 'linear-gradient(100deg,#8d9198,#e3e6ea 45%,#92969e)', '#aeb2b8', 'rgba(24,27,34,.86)', '#14161b', steel],
    ['Platform', 'linear-gradient(#8e9297 0 40%,#f2b705 40% 68%,#8e9297 68%)', '#8e9297', '#f4f4f0', '#0b0b0c', platform]
  ];
})();
