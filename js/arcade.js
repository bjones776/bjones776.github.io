// ---------- Arcade: runs the terminal games ----------
// Each game in js/games/ calls Arcade.register('name', {...}).
// The arcade handles the canvas, the game loop, keys, touch buttons and quitting.

window.Arcade = (function () {
  const GREEN = '#33ff66', DIM = '#1f9e40', BG = '#050805';
  const games = {};
  let canvas, ctx, buttonsEl, current, onEnd, rafId, last, acc, overTimer;
  const keys = new Set();          // keys held right now

  const api = {
    games, running: false, GREEN, DIM, BG,
    register(name, def) { games[name] = def; },
    start, quit, pressKey, releaseKey,
  };

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // name: game key, c: canvas, buttons: element for touch buttons,
  // done({ score, quit }) is called when the game ends
  function start(name, c, buttons, done) {
    const def = games[name];
    canvas = c; ctx = canvas.getContext('2d'); buttonsEl = buttons; onEnd = done;
    canvas.style.height = (def.height || 240) + 'px';
    canvas.hidden = false;
    resize();
    keys.clear();

    const env = {
      get w() { return canvas.clientWidth; },
      get h() { return canvas.clientHeight; },
      keys,
      gameOver,
      GREEN, DIM, BG,
      font: size => size + 'px VT323, monospace',
    };
    current = { def, name, game: def.create(env), over: null };
    api.running = true;

    // touch buttons for this game
    buttonsEl.innerHTML = '';
    (def.buttons || []).concat([{ label: 'quit', key: 'q' }]).forEach(b => {
      const el = document.createElement('button');
      el.textContent = b.label;
      el.addEventListener('pointerdown', e => { e.preventDefault(); pressKey(b.key); });
      el.addEventListener('pointerup', () => releaseKey(b.key));
      el.addEventListener('pointerleave', () => releaseKey(b.key));
      buttonsEl.appendChild(el);
    });
    document.body.classList.add('game-running');

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointer);
    canvas.addEventListener('pointermove', onPointer);
    canvas.addEventListener('pointerup', onPointer);
    window.addEventListener('resize', resize);
    canvas.scrollIntoView({ block: 'nearest' });

    last = 0; acc = 0;
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    api.running = false;
    cancelAnimationFrame(rafId);
    clearTimeout(overTimer);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointerdown', onPointer);
    canvas.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('pointerup', onPointer);
    window.removeEventListener('resize', resize);
    document.body.classList.remove('game-running');
    buttonsEl.innerHTML = '';
    canvas.hidden = true;
  }

  function quit() {
    if (!api.running) return;
    stop();
    onEnd({ quit: true });
  }

  // Games call this when the player loses or finishes
  function gameOver(score, message) {
    if (current.over) return;
    current.over = { score, message: message || 'G A M E   O V E R' };
    overTimer = setTimeout(() => { stop(); onEnd({ score }); }, 1400);
  }

  function normKey(k) {
    k = k.toLowerCase();
    return k === ' ' ? 'space' : k;
  }

  function pressKey(k) {
    k = normKey(k);
    if (k === 'q' || k === 'escape') return quit();
    if (current.over) return;
    if (!keys.has(k)) {
      keys.add(k);
      current.game.key && current.game.key(k);
    }
  }
  function releaseKey(k) { keys.delete(normKey(k)); }

  function onKeyDown(e) {
    const k = normKey(e.key);
    // stop the page from scrolling on arrows / space while playing
    if (['space', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'enter'].includes(k)) e.preventDefault();
    pressKey(k);
  }
  function onKeyUp(e) { releaseKey(e.key); }

  function onPointer(e) {
    if (!current.game.pointer || current.over) return;
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    current.game.pointer(e.type.replace('pointer', ''), e.clientX - r.left, e.clientY - r.top);
  }

  // Runs game logic 60 times a second whatever the screen refresh rate
  function loop(now) {
    if (!last) last = now;
    acc += Math.min(now - last, 100);
    last = now;
    while (acc >= 1000 / 60) {
      if (!current.over) current.game.update();
      acc -= 1000 / 60;
    }
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    current.game.draw(ctx, w, h);

    ctx.font = '18px VT323, monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = DIM;
    ctx.fillText('[Q] quit', 8, h - 8);

    if (current.over) {
      ctx.fillStyle = 'rgba(5, 8, 5, 0.75)';
      ctx.fillRect(0, h / 2 - 40, w, 70);
      ctx.fillStyle = GREEN;
      ctx.textAlign = 'center';
      ctx.font = '30px VT323, monospace';
      ctx.fillText(current.over.message, w / 2, h / 2 - 8);
      ctx.font = '20px VT323, monospace';
      ctx.fillText('score: ' + current.over.score, w / 2, h / 2 + 18);
      ctx.textAlign = 'left';
    }
    rafId = requestAnimationFrame(loop);
  }

  return api;
})();
