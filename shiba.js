// IQ's icon: a shiba with its paws up on the edge. Flat shapes, light on its left half and shade on the right,
// like the pictures on Kippu's own icon. Drawn in a box of 258 x 191; icon.svg is the same drawing, bits.js has it in dots
function shiba(c, x, y, w, h) {
  const p = (f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); }, dot = (f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const both = f => { f(); c.save(); c.translate(258, 0); c.scale(-1, 1); f(); c.restore(); };
  const halves = (light, shade, d) => { p(light, d); c.save(); c.beginPath(); c.rect(129, 0, 129, 220); c.clip(); p(shade, d); c.restore(); };
  const CREAM = '#fffaf0', INK = '#231a17';
  c.save(); c.translate(x, y); c.scale(w / 258, h / 191); c.beginPath(); c.rect(0, 0, 258, 191); c.clip();
  c.fillStyle = '#2a9489'; c.fillRect(0, 0, 258, 191); dot('#35a89c', 129, 118, 92);
  c.save(); c.translate(129, 126); c.scale(1.12, 1.12); c.translate(-129, -96);
  halves('#f3a552', '#e9963f', 'M129 50C142 50 153 51 160 54L184 33Q191 28 194 36L203 88Q209 105 203 124C196 150 164 166 129 166C94 166 62 150 55 124Q49 105 55 88L64 36Q67 28 74 33L98 54C105 51 116 50 129 50Z'); // head and ears
  both(() => p('#f7c9a8', 'M73 48L87 60Q76 67 69 80Z'));
  halves(CREAM, '#f1e7d5', 'M129 112Q118 90 92 91Q66 94 54 112Q53 118 55 124C62 150 94 166 129 166C164 166 196 150 203 124Q205 118 204 112Q192 94 166 91Q140 90 129 112Z'); // cheeks and muzzle
  both(() => { dot(CREAM, 95, 80, 6.5); dot(INK, 95, 106, 7.5); }); p(INK, 'M116 124Q129 118 142 124Q143 134 129 140Q115 134 116 124Z'); c.restore();
  both(() => { p('#dccbab', 'M26 200V172Q26 150 49 150T76 172V200Z'); p(CREAM, 'M26 200V172Q26 152 48 152T70 172V200Z'); c.strokeStyle = '#d2bd98'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(new Path2D('M41 177v18M55 177v18')); }); // paws
  c.restore();
}
