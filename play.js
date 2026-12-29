// What you can touch on the Swipe page. work.html calls PLAY once and passes its own small helpers
const PLAY = ({$, all, calm, touch, film, veil, chip, beside}) => {
  const {CAT, SPENT, LIMIT, money} = PAY, wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DESIGN = {underglow: 'Underglow', silk: 'Silk', akai: 'Akai', prism: 'Prism', titanium: 'Titanium', glacier: 'Glacier', chrome: 'Liquid metal'};
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  // A card: a still picture, and its film on top while it is the one you look at
  const debit = n => n === 'silk' || n === 'glacier';
  const face = n => `<video muted loop playsinline preload="none" aria-hidden="true"></video><span>${debit(n) ? 'Debit' : 'Credit'}</span><span>•••• ${debit(n) ? 5678 : 1234}</span>${chip}`;
  function dress(e, n) { shine(e, false); e.dataset.n = n; e.innerHTML = face(n); e.style.backgroundImage = `url(img/m/c-${n}.webp)`; veil($('video', e)); }
  function shine(e, on) { const v = $('video', e); if (!v || calm) return; if (on) { if (!v.src) v.src = `film/c-${e.dataset.n}.mp4`; if (v.paused) film(v, true); } else if (!v.paused) film(v, false); }
  // Its film starts once the card has been in view for a moment, and stops out of sight. So it never starts or stops during a scroll you can see
  const lit = (box, card) => { let t; new IntersectionObserver(([x]) => { clearTimeout(t); if (!x.isIntersecting) shine(card(), false); else if (x.intersectionRatio > .6) t = setTimeout(() => shine(card(), true), touch ? 450 : 60); }, {threshold: [0, .65]}).observe(box); };

  // Follow a finger. A tap is a tap up to 6 pixels
  function hold(e, {start, move, end, tap}) {
    e.addEventListener('pointerdown', d => {
      if (d.button || start?.(d) === false) return; let far = false, last = [d.clientX, d.clientY, performance.now()], v = [0, 0]; e.setPointerCapture(d.pointerId);
      const go = m => { if (m.pointerId !== d.pointerId) return; const dx = m.clientX - d.clientX, dy = m.clientY - d.clientY, t = performance.now(), dt = Math.max(1, t - last[2]); v = [.6 * v[0] + .4 * (m.clientX - last[0]) / dt, .6 * v[1] + .4 * (m.clientY - last[1]) / dt]; last = [m.clientX, m.clientY, t]; if (!far && Math.hypot(dx, dy) < 6) return; far = true; move?.(dx, dy, m); };
      const stop = m => { if (m.pointerId !== d.pointerId) return; for (const [n, f] of L) e.removeEventListener(n, f); const lost = m.type === 'pointercancel'; if (!far && !lost) { end?.(0, 0, [0, 0], true); return tap?.(d); } end?.(m.clientX - d.clientX, m.clientY - d.clientY, v, lost); };
      const L = [['pointermove', go], ['pointerup', stop], ['pointercancel', stop]]; for (const [n, f] of L) e.addEventListener(n, f);
    });
  }
  const spring = (e, from, ms = 420) => { e.style.transform = ''; if (!calm) e.animate([{transform: from}, {transform: 'none'}], {duration: ms, easing: 'cubic-bezier(.2,1.2,.4,1)'}); };

  // ---------- Your turn: type an amount, flick a category up, put the card on the reader ----------
  const stage = $('#try .pic'), pad = $('.pad', stage), reader = $('.reader', stage), card = $('.kc', stage), say = $('#try .say'), bought = [];
  let cents = 0, eights = 0, busy = false, cat = 'Food', note = '', scan = 0, spent = {...SPENT}, bits = false, dn = '';
  pad.innerHTML = PAY.pad; reader.innerHTML = PAY.reader; dress(card, 'underglow'); lit(stage, () => card);
  const till = () => PAY.till(spent, cents, note, scan), ask = () => { $('b', reader).textContent = 'RM ' + money(cents || 1850); $('.c', reader).textContent = cat; dots(); };
  function show() {
    const t = till(), b = $('b', pad); $('small', pad).textContent = t.label; b.textContent = t.sum; b.classList.toggle('typ', t.typed);
    all('.lights i', pad).forEach((e, i) => e.style.background = !t.lights[i] ? '' : t.lights[i] === '#fff' ? '#fff' : `color-mix(in srgb,${t.lights[i]} 82%,#fff)`); dots();
  }
  function key(k) {
    if (busy || scan || k === 'cur') return; note = ''; if (k === 'cam') return photo();
    if (k === 'del') cents = Math.floor(cents / 10); else { const n = cents * (k === '00' ? 100 : 10) + +k; if (n < 1e8) cents = n; }
    eights = k === '8' ? eights + 1 : 0; if (eights === 8) { eights = 0; cents = 0; turn(!bits); } show(); ask();
    clearTimeout(key.t); if (cents && !calm) key.t = setTimeout(() => { $('.row', pad).classList.add('want'); setTimeout(() => $('.row', pad).classList.remove('want'), 800); }, 1400); // the categories nod: pick one
  }
  function photo() { // reads a made-up receipt
    const t0 = performance.now(), run = t => { scan = 1 + (t - t0) / 28 % 38; if (t - t0 < (calm ? 1 : 1500)) { show(); return requestAnimationFrame(run); } scan = 0; const i = photo.n = ((photo.n ?? -1) + 1) % 3; cents = [1240, 3680, 860][i]; cat = ['Food', 'Groceries', 'Transport'][i]; show(); ask(); }; requestAnimationFrame(run);
  }
  async function pick(k, b) { // the category flies from its key to the reader
    if (busy || scan) return; clearTimeout(key.t); const box = stage.getBoundingClientRect(), [ax, ay] = mid(b), [bx, by] = mid($('.c', reader)), e = document.createElement('div'); e.className = 'chip'; e.style.setProperty('--c', CAT[k]); e.innerHTML = PAY.icon(k);
    const at = (x, y, s, r) => `translate(${x - box.left}px,${y - box.top}px) scale(${s}) rotate(${r}deg)`; stage.append(e);
    if (!calm) await e.animate([{transform: at(ax, ay, .8, 0), easing: 'cubic-bezier(.2,.7,.5,1)'}, {transform: at((ax + bx) / 2, Math.max(box.top + 30, Math.min(ay, by) - 70), 1.25, -14), easing: 'cubic-bezier(.5,0,.8,.5)'}, {transform: at(bx, by, .7, 0)}], {duration: 520}).finished;
    e.remove(); cat = k; ask(); if (!calm) $('p', reader).animate([{transform: 'scale(1)'}, {transform: 'scale(1.05)'}, {transform: 'scale(1)'}], 240); if (!calm && !busy) card.animate([{transform: 'none'}, {transform: 'translateY(-9%)'}, {transform: 'none'}], {duration: 460, delay: 200, easing: 'ease-in-out'});
  }
  async function pay(from = 'none') { // the card goes to the reader, the reader says yes, the paper comes up
    if (busy) return spring(card, from); busy = true; clearTimeout(key.t); const sum = money(cents || 1850), paid = cents || 1850, [ax, ay] = mid(card), m = new DOMMatrix(getComputedStyle(card).transform), [bx, by] = mid($('.here', reader)), on = `translate(${m.e + bx - ax}px,${m.f + by - ay}px) scale(.86)`;
    card.style.transform = on; if (!calm) await card.animate([{transform: from}, {transform: on}], {duration: 300, easing: 'cubic-bezier(.3,.8,.4,1)'}).finished; await wait(140);
    reader.classList.remove('near'); reader.classList.add('ok'); $('.s', reader).textContent = 'Approved'; spent[cat] += paid; if (Object.values(spent).reduce((a, b) => a + b) > LIMIT) { spent = {...SPENT}; note = 'Card paid'; } else note = `RM ${sum} added to ${cat}`; cents = 0; show(); lamps();
    bought.push([cat, paid]); bill.by = DESIGN[card.dataset.n]; bill(); say.classList.add('done'); const text = PAY.paper0(cat, sum), roll = $('.roll', reader); roll.innerHTML = `<div class="slip">${PAY.paperText(text)}</div>`; const slip = roll.firstChild; if (debit(card.dataset.n)) slip.children[2].textContent = 'Debit •••• 5678'; if (bits) { slip.innerHTML = ''; slip.append(BITS.paint({kind: 'slip', name: text}, {}).cv); }
    const rise = slip.animate([{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: calm ? 1 : 950, easing: bits ? 'steps(21)' : 'cubic-bezier(.25,.7,.3,1)', fill: 'forwards'}).finished;
    await wait(550); spring(card, on, 520); await rise; await wait(900); reader.classList.remove('ok'); $('.s', reader).textContent = 'Ready'; cat = 'Food'; ask(); busy = false;
  }
  all('button', pad).forEach(b => {
    const k = b.dataset.k, press = on => { b.classList.toggle('dn', on); dn = on ? k : ''; dots(); };
    if (CAT[k]) hold(b, {start: () => { press(true); }, move: (dx, dy) => b.firstChild.style.setProperty('--up', clamp(dy, -40, 0) + 'px'), end: (dx, dy, v, none) => { press(false); b.firstChild.style.removeProperty('--up'); if (!none && dy < -14) pick(k, b); }, tap: () => pick(k, b)});
    else { // a scroll that starts on a key types nothing
      let old; b.addEventListener('pointerdown', e => { if (e.button) return; old = [cents, eights]; key(k); press(true); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => { if (!b.classList.contains('dn')) return; press(false); if (t === 'pointercancel' && k !== 'cam') { [cents, eights] = old; show(); ask(); } });
    }
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); CAT[k] ? pick(k, b) : key(k); } });
  });
  const over = (x, y) => { const r = reader.getBoundingClientRect(); return x > r.left - 30 && x < r.right + 30 && y > r.top - 20 && y < r.bottom + 10; };
  const near = on => { if (reader.classList.contains('near') !== on) { reader.classList.toggle('near', on); dots(); } };
  hold(card, {start: () => !busy, move: (dx, dy) => { card.style.transform = `translate(${dx}px,${dy}px) scale(1.04)`; const [x, y] = mid(card); near(over(x, y)); }, end: (dx, dy, v, none) => { const from = card.style.transform || 'none'; if (reader.classList.contains('near') && !none) pay(from); else { near(false); if (dx || dy || none) spring(card, from); } }, tap: () => pay()});
  reader.addEventListener('click', () => busy || pay()); reader.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); busy || pay(); } });

  // Press 8 eight times: the same three things in dots, as on the table (bits.js draws them)
  function dots() {
    if (!bits) return; const state = {top: $('.c', reader).textContent, sum: $('b', reader).textContent.slice(3), state: $('.s', reader).textContent, ok: reader.classList.contains('ok'), near: reader.classList.contains('near')};
    for (const [e, o, s] of [[pad, {kind: 'pad'}, {...till(), dn}], [reader, {kind: 'reader'}, state], [card, {kind: 'card', name: card.dataset.n, side: 0}, {}]]) { const c = BITS.paint(o, s).cv; c.className = 'bc'; $('.bc', e)?.remove(); e.prepend(c); }
  }
  const dot = () => { const [w, h] = [stage.clientWidth, stage.clientHeight], fit = innerWidth > 700 ? Math.min(h / 252, w * .32 / 108) : Math.min((w - 40) / 180, (h - 60) / 245); stage.style.setProperty('--u', Math.max(1, Math.floor(fit * devicePixelRatio)) / devicePixelRatio / 3 + 'px'); };
  async function turn(on) {
    if (on && !window.BITS) await new Promise(r => { const s = document.createElement('script'); s.src = 'bits.js'; s.onload = () => { window.BITS = BITS; r(); }; document.head.append(s); }); if (on) await BITS.ready;
    bits = on; stage.classList.toggle('bits', on); if (!busy) $('.roll', reader).innerHTML = ''; for (const e of [pad, reader, card]) on ? e.style.setProperty('--u', 'inherit') : e.style.removeProperty('--u'); if (on) dot(); else all('.bc', stage).forEach(c => c.remove()); show(); ask();
  }
  addEventListener('resize', () => bits && dot());

  // ---------- Pick yours: flick the top card away and the next one is there ----------
  const pile = $('#pick'), who = $('.who'), names = Object.keys(DESIGN), cards = names.map(n => { const e = document.createElement('div'); e.className = 'kc'; dress(e, n); return e; }); let top = 0;
  const rest = i => i > 3 ? 'none' : `translate(${[0, 1.2, -1.2, .6][i]}%,${i * 3}%) scale(${1 - i * .02}) rotate(${[0, 3.4, -2.8, 1.4][i]}deg)`, turnOf = e => (cards.indexOf(e) - top + cards.length) % cards.length;
  function lay(ms = 340) {
    cards.forEach(e => { const i = turnOf(e), to = rest(Math.min(i, 3)); if (e.flying) return; e.style.zIndex = 10 - i; e.style.visibility = i > 3 ? 'hidden' : ''; if (e.style.transform !== to) { const old = e.style.transform || to; e.style.transform = to; if (ms && !calm) e.animate([{transform: old}, {transform: to}], {duration: ms, easing: 'cubic-bezier(.2,.9,.3,1)'}); } });
    $('b', who).textContent = DESIGN[names[top]]; all('button', who).forEach((b, i) => i === top ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  }
  function choose(n, dir = 0, v = 0) { // dir: the side the card leaves to
    const old = cards[top]; if (n === top) return lay(); shine(old, false); top = n;
    if (dir && !calm) { // it slides off the pile and goes back in at the bottom
      const from = old.style.transform, out = `translate(${dir * old.offsetWidth * .74}px,${(old.dy || 0) * .6}px) rotate(${dir * 9}deg)`; old.flying = true; old.style.zIndex = 20;
      old.animate([{transform: from}, {transform: out}], {duration: clamp(300 - Math.abs(v) * 70, 170, 300), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards'}).finished.then(async a => { old.style.zIndex = 0; await old.animate([{transform: out}, {transform: rest(3)}], {duration: 300, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards'}).finished.then(b => { old.style.transform = rest(3); a.cancel(); b.cancel(); }); old.flying = false; lay(0); });
    }
    lay(); if (card.dataset.n !== names[n] && !busy) { dress(card, names[n]); dots(); } clearTimeout(choose.t); choose.t = setTimeout(() => shine(cards[top], true), 260);
  }
  for (const e of cards) {
    pile.append(e); const flick = (dx, v) => { const d = Math.sign(dx) || -1; choose((top + 1) % cards.length, d, v); };
    hold(e, {start: () => turnOf(e) === 0 && !e.flying, move: (dx, dy) => { e.dy = dy; e.style.transform = `translate(${dx}px,${dy}px) rotate(${dx * .035}deg)`; }, end: (dx, dy, v, none) => { if (!none && (Math.abs(dx) > e.offsetWidth * .22 || Math.abs(v[0]) > .45 && Math.abs(dx) > 14)) flick(dx, v[0]); else if (e.style.transform !== rest(0)) lay(); }, tap: () => { e.dy = 0; flick(-1, 0); }});
  }
  who.innerHTML = '<b></b><div>' + names.map(n => `<button type="button" aria-label="${DESIGN[n]}"></button>`).join('') + '</div>'; all('button', who).forEach((b, i) => b.addEventListener('click', () => { cards[top].dy = 0; choose(i, i > top ? -1 : 1); })); lay(0); lit(pile.parentNode, () => cards[top]);

  // ---------- The end of the receipt: what you bought here, and it tears off ----------
  const tail = $('#tail'), tear = $('#tear'), list = $('.bill');
  function bill() {
    if (!bought.length) return; list.hidden = false; const L = bought.slice(-6), more = bought.length - L.length;
    list.innerHTML = `<h2>Your receipt</h2><ol>${L.map(([k, c]) => `<li style="--c:${CAT[k]}"><i>${PAY.icon(k)}</i><span>${k}</span><b>${money(c)}</b></li>`).join('')}</ol><p class="sum"><span>${more ? `Total of ${bought.length}` : 'Total'}, RM</span><b>${money(bought.reduce((a, [, c]) => a + c, 0))}</b></p><p class="by">Paid with ${bill.by}</p>`;
  }
  let loose = false; const lamps = () => { const m = $('#machine'); m.classList.add('on'); clearTimeout(lamps.t); lamps.t = setTimeout(() => m.classList.remove('on'), 1700); };
  const hang = (p, side) => { tail.style.transformOrigin = side > 0 ? '100% 0' : '0 0'; tail.style.transform = p ? `rotate(${-side * p * 3.2}deg)` : ''; tail.classList.toggle('off', p > 0); };
  function rip(p, side) { // the rest of the tear by itself, then it drops a little and stays there
    loose = true; const from = tail.style.transform || 'none', drop = innerWidth > 700 ? 64 : 58, to = `translateY(${drop}px) rotate(${-side * 1.3}deg)`; tail.classList.add('off', 'free'); $('span', tear).textContent = 'Put it back'; lamps();
    hang(1, side); const full = tail.style.transform; if (!calm) tail.animate([{transform: from, easing: 'ease-in'}, {transform: full, offset: .45, easing: 'cubic-bezier(.3,.7,.3,1.3)'}, {transform: to}], {duration: 460 + 260 * (1 - p)}); tail.style.transform = to;
  }
  function back() { loose = false; const from = tail.style.transform; tail.style.transform = ''; tail.classList.remove('free'); $('span', tear).textContent = 'Tear here'; const end = () => loose || tail.classList.remove('off'); calm ? end() : tail.animate([{transform: from}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,.8,.3,1)'}).finished.then(end); }
  let part = 0, side = 1; hold(tear, {start: () => !loose, move: dx => { side = Math.sign(dx) || 1; part = clamp(Math.abs(dx) / (tail.offsetWidth * .55), 0, 1); hang(part, side); }, end: (dx, dy, v, none) => { if (!part) return; const p = part; part = 0; if (!none && (p > .45 || Math.abs(v[0]) > .6)) return rip(p, side); const from = tail.style.transform; hang(0, side); if (!calm) { tail.classList.add('off'); tail.animate([{transform: from}, {transform: 'none'}], 260).finished.then(() => loose || tail.classList.remove('off')); } }});
  tear.addEventListener('click', () => { if (performance.now() - tear.t < 300) return; loose ? back() : tail.classList.contains('off') || rip(0, 1); });
  tear.addEventListener('pointerup', () => { if (tail.classList.contains('off')) tear.t = loose && !part ? tear.t : performance.now(); }, true);

  // ---------- The cards beside the receipt: pick one up, put it on the reader or on the machine ----------
  for (const [e, n] of beside) hold(e, {
    start: () => { e.classList.add('up'); }, move: (dx, dy, m) => { e.style.transform = `translate(${dx}px,${dy}px) rotate(calc(var(--r)*.4)) scale(1.1)`; near(!busy && over(m.clientX, m.clientY)); const r = $('#machine').getBoundingClientRect(); $('#machine').classList.toggle('near', !reader.classList.contains('near') && m.clientY > r.top && m.clientX > r.left && m.clientX < r.right); },
    end: () => { const from = e.style.transform || 'rotate(var(--r))', hit = reader.classList.contains('near'), m = $('#machine'); if (m.classList.contains('near')) lamps(); m.classList.remove('near'); near(false); e.style.transform = ''; if (calm) return e.classList.remove('up'); e.animate([{transform: from}, {transform: 'rotate(var(--r))'}], {duration: 460, easing: 'cubic-bezier(.2,1.1,.4,1)'}).finished.then(() => e.classList.remove('up')); if (hit) { const i = names.indexOf(n); if (i >= 0) choose(i); pay(); } }
  });
  show(); ask();
};
