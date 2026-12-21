// ---------- Retro cursor + matrix trail ----------
// A pixel-art arrow cursor, and green characters that rain down behind it.
// Only on computers with a mouse; skipped for people who ask for less motion.

(function () {
  if (!matchMedia('(pointer: fine)').matches) return;

  // O = outline, F = fill
  const ARROW = [
    'O...........',
    'OO..........',
    'OFO.........',
    'OFFO........',
    'OFFFO.......',
    'OFFFFO......',
    'OFFFFFO.....',
    'OFFFFFFO....',
    'OFFFFFFFO...',
    'OFFFFFFFFO..',
    'OFFFFFOOOOO.',
    'OFFOFFO.....',
    'OFO.OFFO....',
    'OO..OFFO....',
    'O....OFFO...',
    '.....OFFO...',
    '......OO....',
  ];
  const PX = 2;
  let rects = '';
  ARROW.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    rects += `<rect x="${x * PX}" y="${y * PX}" width="${PX}" height="${PX}" fill="${c === 'O' ? '#000' : '#33ff66'}"/>`;
  }));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${12 * PX}" height="${17 * PX}" shape-rendering="crispEdges">${rects}</svg>`;
  const cursor = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 1 1, auto`;

  const style = document.createElement('style');
  style.textContent = `
    html, body, a, button, label, select, summary, canvas, img, .photo, .terminal { cursor: ${cursor} !important; }
    input[type="text"], input[type="email"], input[type="password"], input[type="url"], textarea { cursor: text !important; }`;
  document.head.appendChild(style);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ----- the trail -----
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const CHARS = 'アイウエオカキクケコサシスセソタチツテト0123456789';
  const particles = [];
  let lastX = null, lastY = null, running = false;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  addEventListener('mousemove', e => {
    const x = e.clientX, y = e.clientY;
    // drop a character roughly every 14px of movement
    if (lastX === null || Math.hypot(x - lastX, y - lastY) > 14) {
      particles.push({
        x: x + 6, y: y + 18,
        vy: 0.8 + Math.random() * 1.2,
        life: 1,
        ch: CHARS[Math.floor(Math.random() * CHARS.length)],
      });
      if (particles.length > 80) particles.shift();
      lastX = x; lastY = y;
      if (!running) { running = true; requestAnimationFrame(tick); }
    }
  });

  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.font = '20px VT323, monospace';
    ctx.lineWidth = 3;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.vy;
      p.life -= 0.016;
      if (Math.random() < 0.08) p.ch = CHARS[Math.floor(Math.random() * CHARS.length)];
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      // dark edge so it shows up on the blue pages too
      ctx.strokeStyle = `rgba(0, 20, 0, ${p.life * 0.8})`;
      ctx.strokeText(p.ch, p.x, p.y);
      ctx.fillStyle = `rgba(80, 255, 120, ${p.life})`;
      ctx.fillText(p.ch, p.x, p.y);
    }
    if (particles.length) requestAnimationFrame(tick);
    else running = false;
  }
})();
