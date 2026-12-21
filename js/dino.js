// ---------- Dino runner game ----------
// A small endless runner drawn in terminal green.
// window.DinoGame.start(canvas, onQuit) starts it; Q or ESC quits.

window.DinoGame = (function () {
  const GREEN = '#33ff66';
  const DIM = '#1f9e40';
  const BG = '#050805';

  // 1 = filled pixel. Two frames so the legs move.
  const DINO_A = [
    '000000011111110',
    '000000110111111',
    '000000111111111',
    '000000111111111',
    '000000111110000',
    '000000111111100',
    '100001111100000',
    '110011111111000',
    '111111111110100',
    '111111111110000',
    '011111111110000',
    '001111111100000',
    '000111111000000',
    '000011011000000',
    '000010001000000',
    '000011001100000',
  ];
  const DINO_B = DINO_A.slice(0, 13).concat([
    '000011010000000',
    '000010011000000',
    '000011000000000',
  ]);
  const PIXEL = 3;                       // size of one dino "pixel"
  const DINO_W = DINO_A[0].length * PIXEL;
  const DINO_H = DINO_A.length * PIXEL;

  let canvas, ctx, onQuit, rafId;
  let state;
  const api = { running: false, start, jump, quit };

  function reset() {
    state = {
      y: 0, vy: 0,                       // dino height above ground and vertical speed
      speed: 6,
      obstacles: [],
      nextObstacle: 60,
      score: 0,
      frame: 0,
      groundOffset: 0,
      over: false,
    };
  }

  function best() { return Number(localStorage.getItem('dinoBest') || 0); }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function start(c, quitCallback) {
    canvas = c;
    ctx = canvas.getContext('2d');
    onQuit = quitCallback;
    canvas.hidden = false;
    resize();
    reset();
    api.running = true;
    document.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onTap);
    window.addEventListener('resize', resize);
    document.body.classList.add('dino-running');
    canvas.scrollIntoView({ block: 'nearest' });
    last = 0; acc = 0;
    rafId = requestAnimationFrame(loop);
  }

  function quit() {
    if (!api.running) return;
    api.running = false;
    cancelAnimationFrame(rafId);
    document.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', onTap);
    window.removeEventListener('resize', resize);
    document.body.classList.remove('dino-running');
    canvas.hidden = true;
    onQuit && onQuit();
  }

  function jump() {
    if (!api.running) return;
    if (state.over) { reset(); return; }  // tap / space restarts after a crash
    if (state.y === 0) state.vy = 11;
  }

  function onKey(e) {
    const k = e.key.toLowerCase();
    if (k === 'q' || k === 'escape') { e.preventDefault(); quit(); }
    else if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'enter') { e.preventDefault(); jump(); }
  }

  function onTap(e) { e.preventDefault(); jump(); }

  function spawnObstacle(w) {
    const tall = Math.random() < 0.4;
    const count = Math.random() < 0.3 ? 2 : 1;
    state.obstacles.push({
      x: w + 10,
      w: 10 * count + (count - 1) * 4,
      h: tall ? 40 : 28,
      count,
    });
    // gap until the next one shrinks a little as the game speeds up
    state.nextObstacle = 50 + Math.random() * 70 - Math.min(state.speed, 20);
  }

  function update(w) {
    if (state.over) return;
    state.frame++;
    state.score += state.speed / 60;
    state.speed = Math.min(6 + state.score / 100, 16);

    // gravity
    state.y += state.vy;
    state.vy -= 0.6;
    if (state.y <= 0) { state.y = 0; state.vy = 0; }

    state.groundOffset = (state.groundOffset + state.speed) % 24;

    if (--state.nextObstacle <= 0) spawnObstacle(w);
    state.obstacles.forEach(o => { o.x -= state.speed; });
    state.obstacles = state.obstacles.filter(o => o.x + o.w > -10);

    // collision (a little forgiving)
    const dx = 30, pad = 6;
    for (const o of state.obstacles) {
      const overlapX = dx + pad < o.x + o.w && dx + DINO_W - pad > o.x;
      const overlapY = state.y + pad < o.h;
      if (overlapX && overlapY) {
        state.over = true;
        if (Math.floor(state.score) > best()) localStorage.setItem('dinoBest', Math.floor(state.score));
      }
    }
  }

  function drawSprite(sprite, x, y) {
    ctx.fillStyle = GREEN;
    for (let r = 0; r < sprite.length; r++) {
      for (let c = 0; c < sprite[r].length; c++) {
        if (sprite[r][c] === '1') ctx.fillRect(x + c * PIXEL, y + r * PIXEL, PIXEL, PIXEL);
      }
    }
  }

  function drawCactus(o, groundY) {
    ctx.fillStyle = GREEN;
    for (let i = 0; i < o.count; i++) {
      const x = o.x + i * 14;
      ctx.fillRect(x + 3, groundY - o.h, 4, o.h);           // trunk
      ctx.fillRect(x, groundY - o.h * 0.65, 3, 3);          // left arm
      ctx.fillRect(x, groundY - o.h * 0.65 - 8, 3, 8);
      ctx.fillRect(x + 7, groundY - o.h * 0.5, 3, 3);       // right arm
      ctx.fillRect(x + 7, groundY - o.h * 0.5 - 8, 3, 8);
    }
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const groundY = h - 30;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    // ground with moving dashes
    ctx.fillStyle = DIM;
    ctx.fillRect(0, groundY, w, 1);
    for (let x = -state.groundOffset; x < w; x += 24) ctx.fillRect(x, groundY + 6, 8, 1);

    state.obstacles.forEach(o => drawCactus(o, groundY));

    const legs = state.y > 0 || state.over ? DINO_A : (Math.floor(state.frame / 6) % 2 ? DINO_A : DINO_B);
    drawSprite(legs, 30, groundY - DINO_H - state.y);

    ctx.fillStyle = GREEN;
    ctx.font = '20px VT323, monospace';
    ctx.textAlign = 'right';
    const pad = n => String(Math.floor(n)).padStart(5, '0');
    ctx.fillText(`HI ${pad(best())}  ${pad(state.score)}`, w - 12, 24);
    ctx.textAlign = 'left';
    ctx.fillStyle = DIM;
    ctx.fillText('[Q] quit', 12, 24);

    if (state.over) {
      ctx.fillStyle = GREEN;
      ctx.textAlign = 'center';
      ctx.font = '28px VT323, monospace';
      ctx.fillText('G A M E   O V E R', w / 2, h / 2 - 20);
      ctx.font = '20px VT323, monospace';
      ctx.fillText('press SPACE or tap to retry', w / 2, h / 2 + 6);
      ctx.textAlign = 'left';
    }
  }

  // Steps the game at a steady 60 times a second, whatever the screen's refresh rate
  let last = 0, acc = 0;
  function loop(now) {
    if (!last) last = now;
    acc += Math.min(now - last, 100);
    last = now;
    while (acc >= 1000 / 60) { update(canvas.clientWidth); acc -= 1000 / 60; }
    draw();
    rafId = requestAnimationFrame(loop);
  }

  return api;
})();
