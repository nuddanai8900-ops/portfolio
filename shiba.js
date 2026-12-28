// IQ's shiba, in Kippu's style: flat shapes, no outlines, one subject in front of a moon.
// Drawn in a box of 258 x 191; bits.js has the same dog in dots
function shiba(c, x, y, w, h) {
  const p = (f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); }, dot = (f, x, y, a, b = a, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  const both = f => { f(); c.save(); c.translate(258, 0); c.scale(-1, 1); f(); c.restore(); };
  const FUR = '#eb9648', DEEP = '#d67a30', CREAM = '#fff3e0', INK = '#2a1a18';
  c.save(); c.translate(x, y); c.scale(w / 258, h / 191); c.beginPath(); c.rect(0, 0, 258, 191); c.clip();
  c.fillStyle = '#262d5c'; c.fillRect(0, 0, 258, 191); dot('#2f3870', 129, 100, 104); dot('#ffe3b0', 129, 100, 82); // the moon and its glow
  for (const [a, b, r] of [[22, 30, 1.8], [44, 74, 1.3], [16, 112, 1.5], [62, 18, 1.4], [204, 20, 1.6], [238, 48, 1.9], [226, 96, 1.3], [246, 128, 1.5]]) dot('#ffe3b0', a, b, r);
  p('#1b2147', 'M0 160q34-20 70-6t62-2 66 0 60 2v40H0z'); // hills
  p(DEEP, 'M66 200q0-44 63-44t63 44z'); p(CREAM, 'M98 200q0-34 31-34t31 34z'); // shoulders and chest
  both(() => { p(DEEP, 'M66 78Q58 34 70 22q6-5 13 1 18 15 31 34z'); p('#ffc9b3', 'M75 66q-4-24 1-32 13 11 21 24z'); }); // ears
  p(FUR, 'M129 42c44 0 68 24 70 58 2 38-28 66-70 66s-72-28-70-66c2-34 26-58 70-58z'); // head
  p(CREAM, 'M129 100c10-13 26-19 42-16 14 3 24 10 28 20 0 36-30 62-70 62s-70-26-70-62c4-10 14-17 28-20 16-3 32 3 42 16z'); // cheeks and muzzle
  p(FUR, 'M112 88q17-8 34 0-7 10-9 24h-16q-2-14-9-24z');
  both(() => { dot(CREAM, 101, 73, 9.5, 6, -.35); dot(INK, 97, 100, 8.2, 9.4); dot('#fff', 94.4, 96, 3); dot('#fff', 99.8, 103.6, 1.4); dot('#ff9f8d', 79, 119, 10, 6); }); // brows, eyes, blush
  p(INK, 'M118 113q11-6 22 0 2 9-11 14-13-5-11-14z'); dot('rgba(255,255,255,.45)', 125, 115, 3.6, 1.6, -.2); // nose
  p('#f0766a', 'M120 134h18v7a9 10 0 0 1-18 0z'); c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D('M129 126v6M111 131q3 8 10 7 7-1 8-6 1 5 8 6 7 1 10-7')); // a smile with a bit of tongue
  p('#c7252b', 'M76 160q53 26 106 0l4 13q-57 26-114 0z'); p('#a01b22', 'M121 178l-14 22h20z'); p('#d8323a', 'M124 177l22 0 10 23h-24z'); dot('#e2413f', 131, 178, 9, 8); // scarf
  c.restore();
}
