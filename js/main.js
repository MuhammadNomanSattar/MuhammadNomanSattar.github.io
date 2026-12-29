const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fit = (canvas) => {
  const d = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
  const c = canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  return { c, w, h };
};

/* Flow past a cylinder */
(() => {
  const canvas = document.getElementById('flow'), toggle = document.getElementById('flow-toggle');
  if (!canvas) return;
  const { W, H, R } = Flow, sim = Flow.create(62, 49);
  const raw = Uint8Array.from(atob(FLOW_STATE), ch => ch.charCodeAt(0));
  const saved = new Int8Array(raw.buffer);
  for (let i = 0; i < W * H; i++) { sim.ux[i] = saved[i] / 600; sim.uy[i] = saved[W * H + i] / 600; }
  sim.fill();

  // Drop the outer cells, where the inflow and outflow conditions show.
  const X0 = 3, VW = W - 8, VH = H - 2;
  const field = document.createElement('canvas'); field.width = VW; field.height = VH;
  const fctx = field.getContext('2d'), img = fctx.createImageData(VW, VH);
  const BASE = [226, 235, 236], TEAL = [13, 92, 99], PLUM = [138, 47, 95];
  let view, running = !still, visible = true, scale, oy;

  const draw = () => {
    const { ux, uy, solid } = sim;
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
      const i = (y + 1) * W + x + X0;
      const near = solid[i] || solid[i+1] || solid[i-1] || solid[i+W] || solid[i-W];
      const curl = near ? 0 : (uy[i+1] - uy[i-1]) - (ux[i+W] - ux[i-W]);
      const t = 1 - Math.exp(-Math.max(0, Math.abs(curl) - .002) * 38), to = curl > 0 ? PLUM : TEAL, p = (y * VW + x) * 4;
      for (let k = 0; k < 3; k++) img.data[p + k] = BASE[k] + (to[k] - BASE[k]) * t;
      img.data[p + 3] = 255;
    }
    fctx.putImageData(img, 0, 0);
    const { c, w, h } = view;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(field, 0, oy, VW * scale, VH * scale);
    c.beginPath(); c.arc((sim.cx - X0 + .5) * scale, (sim.cy - .5) * scale + oy, (R + 1.2) * scale, 0, 7);
    c.fillStyle = '#142c33'; c.fill();
  };
  const resize = () => { view = fit(canvas); scale = Math.max(view.w / VW, view.h / VH); oy = (view.h - VH * scale) / 2; draw(); };
  const label = () => { toggle.textContent = running ? 'Pause' : 'Play'; };

  let looping = false;
  const frame = () => {
    if (!running || !visible) { looping = false; return; }
    const end = performance.now() + 9;
    for (let n = 0; n < 5 && performance.now() < end; n++) sim.step();
    draw(); requestAnimationFrame(frame);
  };
  const start = () => { if (!looping && running && visible) { looping = true; requestAnimationFrame(frame); } };

  toggle.addEventListener('click', () => { running = !running; label(); start(); });
  canvas.addEventListener('click', (e) => {
    const b = canvas.getBoundingClientRect();
    const x = (e.clientX - b.left) / scale + X0, y = (e.clientY - b.top - oy) / scale + 1;
    sim.move(Math.round(Math.min(W - 60, Math.max(24, x))), Math.round(Math.min(H - R - 5, Math.max(R + 4, y))));
    draw();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(canvas);
  addEventListener('resize', resize);
  resize(); label(); start();
})();

/* Stochastic system under periodic forcing, Euler-Maruyama */
(() => {
  const canvas = document.getElementById('sde'), slider = document.getElementById('beta'), out = document.getElementById('beta-out');
  if (!canvas) return;
  const a = .5, b = .45, gamma = .4, eta = .35, A = .3, omega = 2 * Math.PI;
  const dt = .01, STEPS = 2000, PATHS = 12, LO = -.5, HI = 1.5;
  let noise;
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const redraw = () => { noise = Array.from({ length: PATHS }, () => Float32Array.from({ length: 2 * STEPS }, normal)); };
  const path = (beta, z) => {
    let T = .5, I = .4; const r = [T], s = Math.sqrt(dt);
    for (let n = 0; n < STEPS; n++) {
      const dT = (-a * T + gamma * I + A * Math.sin(omega * n * dt)) * dt + (z ? beta * T * s * z[2 * n] : 0);
      const dI = (-b * I + eta * T) * dt + (z ? beta * I * s * z[2 * n + 1] : 0);
      T += dT; I += dI; r.push(T);
    }
    return r;
  };
  const draw = () => {
    const beta = +slider.value, { c, w, h } = fit(canvas), L = 34, B = 26;
    out.textContent = beta.toFixed(2);
    const X = n => L + (w - L - 4) * n / STEPS, Y = v => 6 + (h - B - 6) * (HI - v) / (HI - LO);
    c.font = '15px "Alegreya Sans", sans-serif'; c.fillStyle = '#48616a'; c.strokeStyle = '#c3d1d4'; c.lineWidth = 1;
    c.textAlign = 'right'; c.textBaseline = 'middle';
    for (const v of [-.5, 0, .5, 1, 1.5]) { c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(w, Y(v)); c.stroke(); c.fillText(String(v).replace('-', '−'), L - 6, Math.max(9, Y(v))); }
    c.textBaseline = 'alphabetic';
    for (const t of [0, 5, 10, 15, 20]) { c.textAlign = t === 20 ? 'right' : 'center'; c.fillText(t, X(t * 100), h - 4); }
    c.save(); c.beginPath(); c.rect(L, 0, w - L, h - B + 2); c.clip(); c.lineJoin = 'round';
    const line = (r, colour, width) => { c.beginPath(); r.forEach((v, n) => { if (n % 4 === 0) c.lineTo(X(n), Y(v)); }); c.strokeStyle = colour; c.lineWidth = width; c.stroke(); };
    if (beta) noise.forEach(z => line(path(beta, z), 'rgba(138,47,95,.42)', 1.1));
    line(path(0), '#142c33', 2.4);
    c.restore();
  };
  slider.addEventListener('input', draw);
  document.getElementById('redraw').addEventListener('click', () => { redraw(); draw(); });
  addEventListener('resize', draw);
  redraw(); draw(); document.fonts.ready.then(draw);
})();
