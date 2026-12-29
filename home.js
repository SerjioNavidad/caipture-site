(() => {
  // Set the App Store link here on release day; the "coming soon" label then turns into Apple's badge.
  const APP_URL = 'https://apps.apple.com/app/id6825358822';
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, at) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); return e; };
  // iOS Safari shows :active press states only when the page listens for touches.
  document.addEventListener('touchstart', () => {}, { passive: true });
  const back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
  const setCount = (e, c) => { c = String(c); if (e.textContent === c) return; e.textContent = c; if (c && !calm) e.animate({ scale: [1.4, 1], opacity: [.3, 1] }, { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  if (APP_URL) { $('badge').href = APP_URL; $('badge').hidden = false; $('soon').hidden = true; }

  // Joints: 0 nose 1 neck 2 lSho 3 lElb 4 lWri 5 rSho 6 rElb 7 rWri 8 lHip 9 lKnee 10 lAnk 11 rHip 12 rKnee 13 rAnk
  const BONES = [[0,1],[1,2],[1,5],[2,3],[3,4],[5,6],[6,7],[2,8],[5,11],[8,11],[8,9],[9,10],[11,12],[12,13]];
  const RED = [255,75,66], AMB = [255,194,77], GRN = [61,220,132];
  const hue = q => { const [a, b, t] = q < .5 ? [RED, AMB, q * 2] : [AMB, GRN, q * 2 - 1]; return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`; };
  const skeleton = svg => {
    const lines = BONES.map(() => svg.appendChild(el('line', { 'stroke-width': 9, 'stroke-linecap': 'round' })));
    const dots = Array.from({ length: 14 }, () => svg.appendChild(el('circle', { r: 14, stroke: '#fff', 'stroke-width': 5 })));
    return (pts, q) => {
      BONES.forEach(([a, b], i) => { const l = lines[i], on = pts[a] && pts[b]; l.style.display = on ? '' : 'none'; if (!on) return;
        l.setAttribute('x1', pts[a][0]); l.setAttribute('y1', pts[a][1]); l.setAttribute('x2', pts[b][0]); l.setAttribute('y2', pts[b][1]); l.setAttribute('stroke', hue(Math.min(q[a], q[b]))); });
      pts.forEach((p, i) => { dots[i].style.display = p ? '' : 'none'; if (p) { dots[i].setAttribute('cx', p[0]); dots[i].setAttribute('cy', p[1]); dots[i].setAttribute('fill', hue(q[i])); } });
    };
  };

  /* ---------- Film ---------- */
  const film = $('film'), stage = film.firstElementChild, world = $('world'), frame = $('frame'), nav = $('nav');
  const caps = [...document.querySelectorAll('.cap')].map(e => ({ e, a: +e.dataset.in, b: +e.dataset.out }));
  const FIG = [[.511,.27],[.499,.311],[.567,.32],[.695,.366],[.815,.4],[.432,.303],[.385,.222],[.393,.134],[.517,.46],[.44,.583],[.359,.721],[.433,.465],[.509,.589],[.57,.695]].map(([x, y]) => [x * 768, y * 1376]);
  const ELB = [.363 * 768, .224 * 1376], WRI = [.496 * 768, .206 * 1376];
  const drawFig = skeleton($('bones'));
  let vw, vh, fr, tall, cur = -1;
  const measure = () => {
    vw = stage.clientWidth; vh = stage.clientHeight; tall = vw / vh <= .9;
    const cover = Math.max(vw / (tall ? 1250 : 2448), vh / 1376), z = cover * (tall ? 1 : 1.1);
    const h = tall ? Math.min(vh * .74, vw * .9 * 16 / 9) : vh * .86, w = h * 9 / 16;
    const cx = tall ? vw / 2 : clamp(vw * .62, vw - 1153 * z, 1295 * z), top = tall ? vh * .07 : vh * .06;
    fr = { w, h, x: cx - w / 2, y: top, cx, cy: top + h / 2, z, cover };
    for (const [k, v] of [['fx', fr.x], ['fy', fr.y], ['fw', w], ['fh', h]]) frame.style.setProperty('--' + k, v + 'px');
    cur = -1;
  };
  const draw = p => {
    // Camera: from his crooked close-up to a level, full-length frame.
    const t = calm ? 1 : span(p, .04, .2);
    const z = mix(fr.cover * (tall ? 2.05 : 2.2), fr.z, t), rot = mix(tall ? 6 : 7, 0, t);
    const wx = mix(1275, 1295, t), wy = mix(tall ? 520 : 500, Math.max(612, fr.cy / fr.z), t);
    const sx = mix(vw * (tall ? .56 : .74), fr.cx, t), sy = mix(vh * (tall ? .72 : .7), fr.cy, t);
    world.style.transform = `translate(${sx}px,${sy}px) rotate(${rot}deg) scale(${z}) translate(${-wx}px,${-wy}px)`;

    const h = span(p, .06, .15), hero = $('hero');
    hero.style.opacity = 1 - h; hero.style.visibility = h === 1 ? 'hidden' : '';
    $('title').style.fontStretch = mix(62, 100, span(p, 0, .12)) + '%';
    $('title').style.rotate = calm ? '' : mix(-3, 0, span(p, 0, .1)) + 'deg';

    const shut = p >= .775, arm = span(p, .47, .57);
    $('ghost').style.opacity = shut ? 0 : .62 * span(p, .2, .28) * (1 - .55 * span(p, .38, .44)) * (1 - span(p, .55, .6));
    const sw = span(p, .515, .545);
    $('match').style.opacity = sw; $('almost').style.opacity = 1 - span(p, .53, .55);
    $('bones').style.opacity = shut ? 0 : span(p, .37, .42);
    const pts = FIG.slice(); pts[6] = [mix(ELB[0], FIG[6][0], arm), mix(ELB[1], FIG[6][1], arm)]; pts[7] = [mix(WRI[0], FIG[7][0], arm), mix(WRI[1], FIG[7][1], arm)];
    const q = Array(14).fill(1); q[7] = arm; q[6] = mix(.35, 1, arm); drawFig(pts, q);

    const score = Math.round(mix(74, 97, arm)), st = $('status');
    st.textContent = arm > .97 ? 'Perfect' : (arm > .5 ? 'Good ' : 'Adjust pose ') + score + '%';
    st.className = 'status' + (arm > .97 ? ' ok' : arm > .5 ? ' mid' : '');
    const c = p < .64 || shut ? '' : 3 - Math.floor((p - .64) / .045); setCount($('count'), c ? Math.max(1, c) : '');

    $('flash').style.opacity = calm || !shut ? 0 : 1 - span(p, .775, .81);
    const out = span(p, .8, .9);
    frame.style.setProperty('--s', shut ? 1 : .6 * span(p, .17, .25));
    frame.style.setProperty('--ui', shut ? 0 : span(p, .17, .25));
    frame.style.setProperty('--b', (shut ? mix(0, tall ? 9 : 16, out) : 0) + 'px');
    const g = $('group'); g.style.transformOrigin = `${fr.cx}px ${fr.cy}px`;
    g.style.transform = shut && !calm ? `rotate(${mix(0, 3.5, out)}deg) scale(${mix(1, .9, out)})` : '';
    for (const { e, a, b } of caps) { const o = span(p, a, a + .025) * (1 - span(p, b, b + .02)); e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; e.style.transform = calm ? '' : `translateY(${(1 - span(p, a, a + .035)) * 40}px)`; }
  };
  let lastY = 0, last = 0;
  const navState = () => {
    const y = scrollY, end = film.offsetHeight - vh; nav.classList.toggle('light', y > end * .19);
    nav.classList.toggle('solid', y > end + vh * .6); nav.classList.toggle('away', y > end + 80 && y > lastY - 1); lastY = y;
  };
  const tick = now => {
    const k = 1 - Math.exp(-Math.min(100, now - last) / 90); last = now;
    const r = film.getBoundingClientRect(), goal = clamp(-r.top / (r.height - vh));
    const off = r.bottom <= 0; if (!off || cur !== goal) { const n = off || cur < 0 || calm ? goal : Math.abs(goal - cur) < .0004 ? goal : mix(cur, goal, k); if (n !== cur) { cur = n; draw(cur); } }
    requestAnimationFrame(tick);
  };
  measure(); addEventListener('resize', measure); addEventListener('scroll', navState, { passive: true }); navState(); requestAnimationFrame(tick);

  /* ---------- Your turn ---------- */
  const poses = fetch('/assets/poses.json?v=3').then(r => r.json());
  const NAMES = { 3: 'Left elbow', 4: 'Left hand', 6: 'Right elbow', 7: 'Right hand', 9: 'Left knee', 10: 'Left foot', 12: 'Right knee', 13: 'Right foot' };
  const KID = { 3: 4, 6: 7, 9: 10, 12: 13 };
  const ROUNDS = ['landmarks_stand_5', 'holidays_stand_2', 'landmarks_stand_7'];
  poses.then(all => {
    const svg = $('puppet'), cam = $('cam'), paint = skeleton(svg);
    let round = 0, goal, pts, busy = false, auto = false, run = 0;
    const hits = Object.keys(NAMES).map(k => { const c = svg.appendChild(el('circle', { class: 'hit', r: 62, tabindex: 0, role: 'button', 'aria-label': NAMES[k] })); c.k = +k; return c; });
    const dist = i => Math.hypot(pts[i][0] - goal[i][0], pts[i][1] - goal[i][1]);
    const quality = () => pts.map((_, i) => clamp(1.25 - dist(i) / 165));
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const refresh = () => {
      const q = quality(); paint(pts, q);
      hits.forEach(h => { h.setAttribute('cx', pts[h.k][0]); h.setAttribute('cy', pts[h.k][1]); });
      const s = Object.keys(NAMES).reduce((a, k) => a + q[k], 0) / 8, pct = Math.round(s * 100);
      $('score').textContent = pct; $('playTitle').style.fontStretch = mix(62, innerWidth > 1100 ? 100 : 118, clamp((s - .4) / .6)) + '%';
      return Object.keys(NAMES).every(k => q[k] > .86);
    };
    let held = null;
    const grab = k => { held = k; hits.forEach(h => { const on = h.k === k; if (on && !calm) h.animate({ scale: [.5, 1.12, 1] }, { duration: 260, easing: 'ease-out' }); h.classList.toggle('held', on); }); };
    const stop = () => { if (auto) { run++; auto = false; } };
    const move = (k, x, y) => { x = clamp(x, 20, 748); y = clamp(y, 20, 1356); const dx = x - pts[k][0], dy = y - pts[k][1], c = KID[k]; pts[k] = [x, y]; if (c) pts[c] = [pts[c][0] + dx, pts[c][1] + dy]; if (refresh()) shoot(); };
    const shoot = async () => {
      if (busy) return; busy = true; const me = ++run; $('playSay').textContent = 'Perfect. Hold it…';
      // The figure settles into the pose with a slight overshoot instead of jumping there.
      grab(null); const from = pts.map(p => p.slice()), t0 = performance.now();
      const settle = now => { if (me !== run) return; const t = calm ? 1 : clamp((now - t0) / 380), s = t === 1 ? 1 : back(t); pts = from.map((p, i) => [mix(p[0], goal[i][0], s), mix(p[1], goal[i][1], s)]); refresh(); if (t < 1) requestAnimationFrame(settle); };
      requestAnimationFrame(settle);
      for (const n of [3, 2, 1]) { setCount($('camCount'), n); await wait(620); if (me !== run) return; }
      $('camCount').textContent = ''; if (!calm) { $('camFlash').classList.remove('go'); void $('camFlash').offsetWidth; $('camFlash').classList.add('go'); }
      cam.classList.add('done'); $('playSay').textContent = 'Got it. That’s the photo.'; $('show').disabled = true; $('next').classList.remove('ghostbtn');
    };
    const load = () => {
      run++; busy = auto = false; grab(null); $('next').classList.add('ghostbtn'); const p = all.find(x => x.id === ROUNDS[round]);
      cam.classList.remove('done'); $('camCount').textContent = ''; $('show').disabled = false; $('playSay').textContent = 'Start with an arm.';
      $('camImg').src = `/assets/film/${p.id}.webp`; $('camImg').alt = p.n; $('camTag').textContent = p.n;
      goal = p.k.map(([x, y]) => [x * .768, y * 1.376]); pts = goal.map(q => q.slice());
      // Everyone starts the way people stand when a camera comes out: arms down.
      [[2, 3, 4, 1], [5, 6, 7, -1]].forEach(([s, e, w, side]) => { const dir = Math.sign(goal[2][0] - goal[5][0]) * side, L = Math.abs(goal[8][1] - goal[2][1]) * .56;
        pts[e] = [goal[s][0] + dir * 34, goal[s][1] + L]; pts[w] = [goal[s][0] + dir * 44, goal[s][1] + L * 1.95]; });
      refresh();
    };
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 768 / r.width, (e.clientY - r.top) * 1376 / r.height]; };
    svg.addEventListener('pointerdown', e => { if (busy || !e.target.classList.contains('hit')) return; stop(); const [x, y] = at(e);
      // Overlapping handles: take the closest joint, not the topmost one.
      grab(hits.reduce((a, b) => Math.hypot(pts[a.k][0] - x, pts[a.k][1] - y) <= Math.hypot(pts[b.k][0] - x, pts[b.k][1] - y) ? a : b).k);
      svg.setPointerCapture(e.pointerId); $('playSay').textContent = NAMES[held]; });
    svg.addEventListener('pointermove', e => { if (held !== null && !busy) move(held, ...at(e)); });
    for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, () => grab(null));
    svg.addEventListener('keydown', e => { const d = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }[e.key]; if (!d || busy || !('k' in e.target)) return; e.preventDefault(); stop(); move(e.target.k, pts[e.target.k][0] + d[0], pts[e.target.k][1] + d[1]); });
    $('show').onclick = () => { if (busy || auto) return; auto = true; const me = ++run, from = pts.map(p => p.slice()), t0 = performance.now();
      const go = now => { if (me !== run) return; const t = calm ? 1 : span((now - t0) / 1100, 0, 1); pts = from.map((p, i) => [mix(p[0], goal[i][0], t), mix(p[1], goal[i][1], t)]); refresh(); if (t < 1) requestAnimationFrame(go); else { auto = false; shoot(); } };
      requestAnimationFrame(go); };
    $('next').onclick = () => { round = (round + 1) % ROUNDS.length; load(); };
    load();
  });

  /* ---------- Library ---------- */
  poses.then(all => {
    const SETS = [['holidays', 'Holidays', 'Free until January 15.'], ['beach', 'Beach', 'Standing, sitting and lying by the sea.'], ['city', 'City', 'Times Square, Shibuya, Hong Kong neon, London, Dubai.'], ['landmarks', 'Landmarks', 'The Eiffel Tower, the Colosseum, Pisa, the Taj Mahal and more.'], ['pool', 'Pool', 'Infinity edges, rooftops, loungers and floating breakfasts.'], ['ski', 'Slopes', 'Skis, boards, chairlifts and après-ski.']];
    if (Date.now() > new Date(2027, 0, 16)) { SETS[0][2] = 'The Christmas market, the tree, a midnight toast.'; SETS.push(SETS.shift()); }
    const strip = $('strip'), tabs = $('tabs'); let opened = 0;
    const open = id => {
      const set = SETS.find(s => s[0] === id); $('poses').dataset.c = id; $('libNote').textContent = set[2];
      for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.c === id);
      strip.classList.toggle('again', opened++ > 0); // the full deal plays once, later switches are quick
      strip.replaceChildren(...all.filter(p => p.id.startsWith(id + '_')).map((p, i) => {
        const b = document.createElement('button'); b.className = 'pose'; b.style.aspectRatio = p.w + '/760'; b.style.setProperty('--i', Math.min(i, 8));
        const im = new Image(p.w, 760); im.loading = 'lazy'; im.alt = ''; im.draggable = false; im.src = `/assets/p/${p.id}.webp`;
        const s = el('svg', { viewBox: `0 0 ${p.w} 760`, 'aria-hidden': 'true' });
        for (const [a, z] of BONES) if (p.k[a] && p.k[z]) { const c = j => `${(p.k[j][0] * p.w / 1000).toFixed(1)} ${(p.k[j][1] * .76).toFixed(1)}`; s.append(el('path', { d: `M${c(a)}L${c(z)}`, pathLength: 1 })); }
        const n = document.createElement('span'); n.textContent = p.n; b.append(im, s, n);
        b.onclick = () => { const on = b.classList.contains('on'); strip.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.toggle('on', !on); };
        return b;
      })); strip.scrollLeft = 0;
    };
    SETS.forEach(([id, name]) => { const b = document.createElement('button'); b.dataset.c = id; b.append(name); const s = document.createElement('sup'); s.textContent = all.filter(p => p.id.startsWith(id + '_')).length; b.append(s); b.onclick = () => open(id); tabs.append(b); });
    open(SETS[0][0]);
    const by = d => { halt(); strip.scrollBy({ left: d * strip.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); };
    $('prev').onclick = () => by(-1); $('fwd').onclick = () => by(1);
    let sx = null, sl = 0, lx = 0, lt = 0, v = 0, fling = 0;
    const halt = () => cancelAnimationFrame(fling);
    for (const t of ['pointerdown', 'wheel']) strip.addEventListener(t, halt, { passive: true });
    strip.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { sx = lx = e.clientX; sl = strip.scrollLeft; lt = e.timeStamp; v = 0; } });
    addEventListener('pointermove', e => { if (sx === null) return; const d = e.clientX - sx; if (Math.abs(d) > 5) strip.classList.add('drag'); strip.scrollLeft = sl - d; const dt = e.timeStamp - lt; if (dt > 0) { v = mix(v, (lx - e.clientX) / dt, .5); lx = e.clientX; lt = e.timeStamp; } });
    addEventListener('pointerup', e => { if (sx === null) return; sx = null;
      if (!calm && e.timeStamp - lt < 80 && Math.abs(v) > .15) { let pos = strip.scrollLeft, prev = performance.now(); const glide = now => { const dt = Math.min(40, now - prev); prev = now; pos += v * dt; v *= Math.exp(-dt / 325); strip.scrollLeft = pos; if (Math.abs(v) > .02) fling = requestAnimationFrame(glide); }; halt(); fling = requestAnimationFrame(glide); }
       setTimeout(() => strip.classList.remove('drag')); });
  });

  const range = $('ownRange'), split = v => $('own').style.setProperty('--x', v + '%');
  let touched = calm;
  for (const t of ['pointerdown', 'keydown', 'input']) range.addEventListener(t, () => { touched = true; split(range.value); });
  // One short sweep shows that the line can be dragged.
  new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now();
    const sweep = now => { if (touched) return; const t = clamp((now - t0) / 1500); split(52 - 20 * Math.sin(t * Math.PI * 2) * (1 - t * .4)); if (t < 1) requestAnimationFrame(sweep); else split(range.value); };
    requestAnimationFrame(sweep); }, { threshold: .5 }).observe($('own'));
  const pv = document.querySelector('.priv .wide');
  new IntersectionObserver(([e]) => { pv.style.fontStretch = e.isIntersecting ? '100%' : '62%'; }, { threshold: .6 }).observe(pv);
})();
