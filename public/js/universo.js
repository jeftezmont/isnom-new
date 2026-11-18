/* Universo interactivo de la banda «Haz ruido». Canvas 2D, sin librerías.
   Adaptado del cosmos de cvltmag para vivir dentro de un bloque (no pantalla completa).
   Capas: (a) fondo pre-renderizado con neblina y polvo de estrellas; (b) estrellas vivas con profundidad;
   (c) destellos con cruz. El puntero mueve por parallax, repele y enciende estrellas; un clic lanza una onda.
   Quieto hasta que alguien lo toca: el clic lanza una onda de sonido que empuja las estrellas y hace latir el texto.
   Solo anima mientras hay interacción. Con prefers-reduced-motion queda un cuadro fijo. */
(() => {
  const el = document.querySelector('.universo');
  if (!el) return;
  const cv = el.querySelector('canvas');
  const ctx = cv.getContext('2d', { alpha: false });
  const titulo = el.querySelector('.haz-ruido');
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const quieto = () => rm.matches;

  const fondo = document.createElement('canvas'), fctx = fondo.getContext('2d');
  const COLORES = [ // [r,g,b, peso]
    [255, 255, 255, .46], [200, 222, 255, .34], [255, 196, 130, .14],
    [190, 170, 255, .03], [150, 240, 200, .02], [120, 200, 255, .01],
  ];
  const sprites = COLORES.map(([r, g, b]) => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.1, `rgba(${r},${g},${b},.95)`);
    gr.addColorStop(.22, `rgba(${r},${g},${b},.25)`); gr.addColorStop(.5, `rgba(${r},${g},${b},.05)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
  });

  let W = 0, H = 0, DPR = 1, movil = false, CX = 0, CY = 0, R = 0;
  let estrellas = [], destellos = [], ondas = [], raf = 0, reloj0 = performance.now(), tAcum = 0;
  let fx = -1e4, fy = -1e4, pxs = 0, pys = 0, ptx = 0, pty = 0;
  let visible = false;
  let semilla = 7; const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };
  const color = () => { let p = rnd(), i = 0; while (i < COLORES.length - 1 && (p -= COLORES[i][3]) > 0) i++; return i; };
  const tam = () => .35 + 2.1 * rnd() ** 7;

  function medir() {
    movil = innerWidth < 820 || matchMedia('(pointer: coarse)').matches;
    DPR = Math.min(devicePixelRatio || 1, movil ? 1.5 : 2);
    W = el.clientWidth; H = el.clientHeight;
    cv.width = fondo.width = Math.round(W * DPR); cv.height = fondo.height = Math.round(H * DPR);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    CX = W * .5; CY = H * .5; R = Math.min(W * .32, H * .9);
    semilla = 7; crearFondo(); crearEstrellas(); dibujar(performance.now());
  }

  function crearFondo() {
    const g = fctx;
    const base = g.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#04060a'); base.addColorStop(1, '#0a0d14'); g.fillStyle = base; g.fillRect(0, 0, W, H);
    const neb = (x, y, rx, ry, c) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(4,6,10,0)'); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
    neb(CX, CY, R * 1.7, R * .9, 'rgba(80,100,140,.14)');
    neb(CX * .55, CY * 1.1, R * .9, R * .6, 'rgba(110,80,160,.07)');
    neb(CX * 1.5, CY * .8, R * .8, R * .5, 'rgba(60,120,150,.06)');
    const n = Math.round(W * H / (movil ? 200 : 120));
    for (let i = 0; i < n; i++) {
      const centro = rnd() < .45;
      const x = centro ? CX + gauss() * R * 1.1 : rnd() * W, y = centro ? CY + gauss() * R * .45 : rnd() * H;
      const a = .06 + rnd() ** 3 * .5, c = COLORES[color()];
      g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`; g.fillRect(x, y, rnd() < .9 ? .8 : 1.3, rnd() < .9 ? .8 : 1.3);
    }
  }

  function nueva(x, y, z, extra) {
    return Object.assign({ x, y, z, s: tam(), c: color(), ph: rnd() * 6.28, tw: rnd() < .35 ? .6 + rnd() * 2.2 : 0, dx: 0, dy: 0, vx: 0, vy: 0, e: 0 }, extra);
  }
  function crearEstrellas() {
    estrellas = []; destellos = [];
    const k = (movil ? .5 : 1) * Math.min(1.2, (W * H) / (1440 * 520));
    const nCampo = Math.round(W * H / 3200 * (movil ? .55 : 1));
    for (let i = 0; i < nCampo; i++) estrellas.push(nueva(rnd() * W, rnd() * H, .2 + rnd() * .8));
    const nCum = Math.round(1700 * k);
    for (let i = 0; i < nCum; i++) {
      const lejos = rnd() < .45 ? 1.6 : .85;
      estrellas.push(nueva(CX + gauss() * R * 1.1 * lejos, CY + gauss() * R * .4 * lejos, .45 + rnd() * .55, { s: .5 + tam() * 1.1 }));
    }
    const nD = movil ? 4 : 8;
    for (let i = 0; i < nD; i++) {
      destellos.push(nueva(W * (.04 + rnd() * .92), H * (.08 + rnd() * .84), .8 + rnd() * .2, { s: 1.6 + rnd() * 1.4, c: rnd() < .55 ? 0 : (rnd() < .6 ? 1 : 2), L: 10 + rnd() * 18, tw: .3 + rnd() * .8 }));
    }
  }

  const RF = 150, VIDA = 2200;
  function lanzarOnda(x, y, fuerza, auto) {
    ondas.push({ x, y, t: performance.now(), f: fuerza, auto });
    if (ondas.length > 6) ondas.shift();
    if (titulo) { titulo.classList.remove('pulso'); void titulo.offsetWidth; titulo.classList.add('pulso'); }
  }

  function dibujar(ahora) {
    // Solo se mueve mientras hay interacción: puntero dentro, ondas vivas o estrellas que aún se acomodan.
    const quieta = quieto();
    const dentro = fx > -1e3;
    const auto = !quieta && visible && dentro; // el brillo de las estrellas solo corre con el puntero dentro
    if (auto) tAcum += Math.min(ahora - reloj0, 50); reloj0 = ahora;
    const t = tAcum / 1000;
    let vivo = !quieta && (dentro || ondas.length > 0 || Math.abs(ptx - pxs) + Math.abs(pty - pys) > .002);
    if (!quieta) { pxs += (ptx - pxs) * .06; pys += (pty - pys) * .06; }
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(fondo, 0, 0, W, H);
    ondas = ondas.filter(o => ahora - o.t < VIDA);

    // anillos de sonido, muy tenues
    if (!quieta) {
      ctx.globalCompositeOperation = 'lighter';
      for (const o of ondas) {
        const p = Math.max(0, (ahora - o.t) / VIDA), r = Math.max(0, (ahora - o.t) * .55);
        ctx.globalAlpha = (1 - p) * (o.auto ? .10 : .16);
        ctx.strokeStyle = '#cfe0ff'; ctx.lineWidth = o.auto ? 1 : 1.4;
        ctx.beginPath(); ctx.ellipse(o.x, o.y, r, r * (o.auto ? .55 : 1), 0, 0, 6.2832); ctx.stroke();
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    const pintar = (d, bx, by) => {
      let tx = 0, ty = 0, e = 0;
      if (!quieta) {
        const vx = bx - fx, vy = by - fy, dist = Math.hypot(vx, vy);
        if (dist < RF) { const f = 1 - dist / RF; tx = vx / (dist || 1) * f * f * 26 * d.z; ty = vy / (dist || 1) * f * f * 26 * d.z; e = f; }
        for (const o of ondas) {
          const r = Math.max(0, (ahora - o.t) * .55), vida = Math.min(1, 1 - (ahora - o.t) / VIDA);
          const sy = o.auto ? 1 / .55 : 1; // las ondas automáticas son elípticas, como la banda
          const wx = bx - o.x, wy = (by - o.y) * sy, wd = Math.hypot(wx, wy) || 1, banda = Math.abs(wd - r);
          if (banda < 46) { const f = (1 - banda / 46) * vida * o.f; tx += wx / wd * f * 22 * d.z; ty += (wy / sy) / wd * f * 22 * d.z; e = Math.max(e, f * .8); }
        }
        d.vx = (d.vx + (tx - d.dx) * .08) * .82; d.vy = (d.vy + (ty - d.dy) * .08) * .82;
        d.dx += d.vx; d.dy += d.vy; d.e += (e - d.e) * .15;
        if (Math.abs(d.vx) + Math.abs(d.vy) > .01 || d.e > .01) vivo = true;
      }
      const x = bx + d.dx, y = by + d.dy;
      if (x < -40 || y < -40 || x > W + 40 || y > H + 40) return;
      let a = .55 + .45 * d.z;
      if (d.tw && auto) a *= .65 + .35 * Math.sin(t * d.tw + d.ph);
      a = Math.min(1, a + d.e * .9);
      const s = d.s * (1 + d.e * 1.4) * (.6 + d.z * .5) * (movil ? .8 : 1);
      ctx.globalAlpha = a;
      if (s < .75 && d.e < .05) { const c = COLORES[d.c]; ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(x - .5, y - .5, 1, 1); }
      else { const q = s * 7; ctx.drawImage(sprites[d.c], x - q / 2, y - q / 2, q, q); }
    };
    for (const d of estrellas) pintar(d, d.x - pxs * 28 * d.z, d.y - pys * 16 * d.z);
    for (const d of destellos) {
      const bx = d.x - pxs * 34 * d.z, by = d.y - pys * 20 * d.z;
      pintar(d, bx, by);
      const x = bx + d.dx, y = by + d.dy, c = COLORES[d.c];
      const k = (!auto ? .85 : .6 + .4 * Math.sin(t * d.tw + d.ph)) * (1 + d.e), L = d.L * k;
      ctx.globalAlpha = Math.min(1, .35 * k); const hq = d.L * 2.2; ctx.drawImage(sprites[d.c], x - hq, y - hq, hq * 2, hq * 2);
      ctx.globalAlpha = Math.min(1, .45 * k);
      for (const [ux, uy, l] of [[1, 0, L], [0, 1, L * .8]]) {
        const g = ctx.createLinearGradient(x - ux * l, y - uy * l, x + ux * l, y + uy * l);
        g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
        ctx.fillStyle = g; ctx.fillRect(ux ? x - l : x - .6, uy ? y - l : y - .6, ux ? l * 2 : 1.2, uy ? l * 2 : 1.2);
      }
    }
    if (fx > -1e3 && !quieta) { ctx.globalAlpha = .2; const h = 110; ctx.drawImage(sprites[1], fx - h, fy - h, h * 2, h * 2); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    return vivo;
  }

  const paso = (ahora) => { raf = 0; if (dibujar(ahora) && visible && !document.hidden) pedir(); };
  const pedir = () => { if (!raf) raf = requestAnimationFrame(paso); };

  // puntero relativo a la banda
  const pos = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  el.addEventListener('pointermove', (e) => { if (quieto()) return; const [x, y] = pos(e); fx = x; fy = y; ptx = x / W - .5; pty = y / H - .5; reloj0 = performance.now(); pedir(); }, { passive: true });
  el.addEventListener('pointerleave', () => { fx = fy = -1e4; ptx = pty = 0; pedir(); }, { passive: true });
  el.addEventListener('pointerdown', (e) => { if (quieto()) return; const [x, y] = pos(e); lanzarOnda(x, y, 1, false); pedir(); }, { passive: true });
  el.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') setTimeout(() => { fx = fy = -1e4; ptx = pty = 0; pedir(); }, 450); }, { passive: true });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '80px' }).observe(el);
  rm.addEventListener('change', () => dibujar(performance.now()));
  let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(medir); }, { passive: true });

  medir();
})();
