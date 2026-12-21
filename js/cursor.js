// ---------- Cursors ----------
// Three styles, picked on the Options page:
//   standard   - the normal system cursor
//   matrix     - green pixel arrow with falling characters behind it
//   lightsaber - a lightsaber with a glowing blade streak behind it
// Only on computers with a mouse; trails are skipped for people who ask for less motion.

(function () {
  if (!matchMedia('(pointer: fine)').matches) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----- cursor images -----
  function pixelSVG(rows, colors, px) {
    let rects = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (colors[c]) rects += `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${colors[c]}"/>`;
    }));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${rows[0].length * px}" height="${rows.length * px}" shape-rendering="crispEdges">${rects}</svg>`;
  }
  const toCursor = (svg, x, y) => `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x} ${y}, auto`;

  const ARROW = pixelSVG([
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
  ], { O: '#000', F: '#33ff66' }, 2);

  // diagonal saber: glowing blade from the top-left tip, metal hilt at the bottom-right
  const saberRows = [];
  const N = 16;
  for (let y = 0; y < N; y++) {
    let row = '';
    for (let x = 0; x < N; x++) {
      const d = x - y;
      if (y < 10) row += d === 0 ? 'W' : Math.abs(d) === 1 ? 'B' : '.';          // blade
      else if (y === 10) row += Math.abs(d) <= 2 ? 'K' : '.';                              // emitter guard
      else if (y < 15) row += d === 0 ? (y === 12 ? 'R' : 'H') : Math.abs(d) === 1 ? 'G' : '.'; // hilt + red button
      else row += d === 0 ? 'K' : '.';
    }
    saberRows.push(row);
  }
  const SABER = pixelSVG(saberRows, { W: '#ffffff', B: '#4fc3ff', H: '#c8c8c8', G: '#7a7a7a', K: '#222', R: '#e33' }, 2);

  const CURSORS = {
    standard: null,
    matrix: toCursor(ARROW, 1, 1),
    lightsaber: toCursor(SABER, 1, 1),
  };

  const style = document.createElement('style');
  document.head.appendChild(style);

  // ----- trail canvas (shared by both trails) -----
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  let mode = 'standard', running = false;
  const CHARS = 'アイウエオカキクケコサシスセソタチツテト0123456789';
  let drops = [];              // matrix characters
  let points = [];             // lightsaber streak
  let lastX = null, lastY = null;

  function apply(newMode) {
    mode = CURSORS.hasOwnProperty(newMode) ? newMode : 'matrix';
    const c = CURSORS[mode];
    style.textContent = c ? `
      html, body, a, button, label, select, summary, canvas, img, .photo, .terminal, .interest-card { cursor: ${c} !important; }
      input[type="text"], input[type="email"], input[type="password"], input[type="url"], textarea { cursor: text !important; }` : '';
    drops = []; points = [];
    ctx.clearRect(0, 0, innerWidth, innerHeight);
  }

  addEventListener('mousemove', e => {
    if (calm || mode === 'standard') return;
    const x = e.clientX, y = e.clientY;
    if (mode === 'matrix') {
      if (lastX === null || Math.hypot(x - lastX, y - lastY) > 14) {
        drops.push({ x: x + 6, y: y + 18, vy: 0.8 + Math.random() * 1.2, life: 1, ch: CHARS[Math.floor(Math.random() * CHARS.length)] });
        if (drops.length > 80) drops.shift();
        lastX = x; lastY = y;
      }
    } else {
      points.push({ x: x + 1, y: y + 1, t: performance.now() });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  });

  function tick(now) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    // matrix: characters fall and fade
    ctx.font = '20px VT323, monospace';
    ctx.lineWidth = 3;
    for (let i = drops.length - 1; i >= 0; i--) {
      const p = drops[i];
      p.y += p.vy;
      p.life -= 0.016;
      if (Math.random() < 0.08) p.ch = CHARS[Math.floor(Math.random() * CHARS.length)];
      if (p.life <= 0) { drops.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(0, 20, 0, ${p.life * 0.8})`;
      ctx.strokeText(p.ch, p.x, p.y);
      ctx.fillStyle = `rgba(80, 255, 120, ${p.life})`;
      ctx.fillText(p.ch, p.x, p.y);
    }

    // lightsaber: a glowing streak along the last fraction of a second of movement
    const LIFE = 220;
    points = points.filter(p => now - p.t < LIFE);
    if (points.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const fade = 1 - (now - b.t) / LIFE;
        ctx.shadowColor = '#4fc3ff';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = `rgba(79, 195, 255, ${fade * 0.7})`;
        ctx.lineWidth = 8 * fade + 2;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(255, 255, 255, ${fade})`;
        ctx.lineWidth = 2.5 * fade + 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }

    if (drops.length || points.length) requestAnimationFrame(tick);
    else running = false;
  }

  apply(window.Options ? Options.get('cursor') : 'matrix');
  addEventListener('optionchange', e => { if (e.detail.name === 'cursor') apply(e.detail.value); });
})();
