// ---------- Snake: eat the food, don't hit yourself or the walls ----------
Arcade.register('snake', {
  title: 'Snake',
  help: 'ARROWS / WASD / swipe to steer',
  height: 300,
  buttons: [
    { label: '←', key: 'arrowleft' }, { label: '↑', key: 'arrowup' },
    { label: '↓', key: 'arrowdown' }, { label: '→', key: 'arrowright' },
  ],
  create(env) {
    const CELL = 16;
    const cols = Math.floor(env.w / CELL), rows = Math.floor((env.h - 24) / CELL);
    const ox = Math.floor((env.w - cols * CELL) / 2), oy = 24;
    let snake = [{ x: 5, y: Math.floor(rows / 2) }, { x: 4, y: Math.floor(rows / 2) }, { x: 3, y: Math.floor(rows / 2) }];
    let dir = { x: 1, y: 0 }, queue = [], food, score = 0, tick = 0, swipe = null;

    const DIRS = {
      arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    };

    function placeFood() {
      do { food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) }; }
      while (snake.some(s => s.x === food.x && s.y === food.y));
    }
    placeFood();

    function turn(dx, dy) {
      // compare against the last queued direction so quick double-taps work
      const lastDir = queue.length ? queue[queue.length - 1] : dir;
      if (dx === -lastDir.x && dy === -lastDir.y) return; // no reversing into yourself
      if (dx === lastDir.x && dy === lastDir.y) return;
      if (queue.length < 3) queue.push({ x: dx, y: dy });
    }

    return {
      key(k) { if (DIRS[k]) turn(...DIRS[k]); },
      pointer(type, x, y) {
        if (type === 'down') swipe = { x, y };
        else if (type === 'up' && swipe) {
          const dx = x - swipe.x, dy = y - swipe.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) {
            if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy));
          }
          swipe = null;
        }
      },
      update() {
        const every = Math.max(4, 9 - Math.floor(score / 5)); // speeds up as you grow
        if (++tick % every) return;
        if (queue.length) dir = queue.shift();
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        const hitWall = head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows;
        const hitSelf = snake.slice(0, -1).some(s => s.x === head.x && s.y === head.y);
        if (hitWall || hitSelf) return env.gameOver(score);
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) { score++; placeFood(); }
        else snake.pop();
      },
      draw(ctx, w) {
        ctx.strokeStyle = env.DIM;
        ctx.strokeRect(ox - 0.5, oy - 0.5, cols * CELL + 1, rows * CELL + 1);
        ctx.fillStyle = env.GREEN;
        snake.forEach((s, i) => ctx.fillRect(ox + s.x * CELL + 1, oy + s.y * CELL + 1, CELL - 2, CELL - 2));
        ctx.fillStyle = '#ccffdd';
        ctx.fillRect(ox + food.x * CELL + 4, oy + food.y * CELL + 4, CELL - 8, CELL - 8);
        ctx.fillStyle = env.GREEN;
        ctx.font = env.font(20);
        ctx.textAlign = 'right';
        ctx.fillText('score ' + score, w - 12, 18);
        ctx.textAlign = 'left';
      },
    };
  },
});
