// ---------- Mini Golf: 5 holes, fewest total strokes wins ----------
Arcade.register('golf', {
  title: 'Mini Golf',
  help: 'Drag back from the ball and let go to putt. Or LEFT/RIGHT aim, UP/DOWN power, SPACE putt',
  height: 320,
  lowerIsBetter: true,
  buttons: [
    { label: '⟲', key: 'arrowleft' }, { label: '⟳', key: 'arrowright' },
    { label: '−', key: 'arrowdown' }, { label: '+', key: 'arrowup' }, { label: 'putt', key: ' ' },
  ],
  create(env) {
    // Holes are drawn on a 600 x 300 board, scaled to fit the screen.
    // walls: [x, y, width, height]
    const HOLES = [
      { ball: [80, 150], cup: [520, 150], walls: [] },
      { ball: [80, 80], cup: [520, 80], walls: [[290, 20, 20, 190]] },
      { ball: [60, 250], cup: [540, 50], walls: [[180, 90, 20, 190], [380, 20, 20, 190]] },
      { ball: [80, 150], cup: [460, 150], walls: [[400, 90, 120, 15], [400, 195, 120, 15], [505, 90, 15, 120], [250, 110, 30, 80]] },
      { ball: [60, 60], cup: [540, 245], walls: [[20, 110, 440, 15], [140, 190, 440, 15]] },
    ];
    const BW = 600, BH = 300, R = 5, CUP = 9, MAX_STROKES = 8, MAX_POWER = 12;
    const COURSE = [20, 20, 560, 260];

    let holeIndex = 0, hole, ball, strokes = 0, total = 0;
    let aim = 0, power = 6, drag = null, sinking = 0, message = '';

    const s = () => Math.min(env.w / BW, (env.h - 20) / BH);       // scale
    const ox = () => (env.w - BW * s()) / 2;                         // offset
    const toBoard = (x, y) => [(x - ox()) / s(), (y - 10) / s()];

    function loadHole(i) {
      hole = HOLES[i];
      ball = { x: hole.ball[0], y: hole.ball[1], vx: 0, vy: 0 };
      strokes = 0;
      aim = Math.atan2(hole.cup[1] - ball.y, hole.cup[0] - ball.x);
      message = 'HOLE ' + (i + 1) + ' / ' + HOLES.length;
    }
    loadHole(0);

    const moving = () => Math.hypot(ball.vx, ball.vy) > 0.05;

    function putt(p) {
      if (moving() || sinking) return;
      ball.vx = Math.cos(aim) * p;
      ball.vy = Math.sin(aim) * p;
      strokes++;
      message = '';
    }

    function nextHole() {
      total += strokes;
      if (holeIndex === HOLES.length - 1) return env.gameOver(total, 'ROUND COMPLETE');
      loadHole(++holeIndex);
    }

    // Push the ball out of a wall and bounce it
    function collideRect([rx, ry, rw, rh]) {
      const cx = Math.max(rx, Math.min(ball.x, rx + rw));
      const cy = Math.max(ry, Math.min(ball.y, ry + rh));
      const dx = ball.x - cx, dy = ball.y - cy, d = Math.hypot(dx, dy);
      if (d >= R || d === 0) return;
      const nx = dx / d, ny = dy / d;
      ball.x = cx + nx * R; ball.y = cy + ny * R;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) { ball.vx -= 2 * dot * nx; ball.vy -= 2 * dot * ny; ball.vx *= 0.8; ball.vy *= 0.8; }
    }

    return {
      key(k) {
        if (k === 'space' || k === 'enter') putt(power);
      },
      pointer(type, x, y) {
        const [bx, by] = toBoard(x, y);
        if (type === 'down' && !moving() && !sinking) drag = { x: bx, y: by };
        else if (type === 'move' && drag) {
          const dx = drag.x - bx, dy = drag.y - by, d = Math.hypot(dx, dy);
          if (d > 4) { aim = Math.atan2(dy, dx); power = Math.min(MAX_POWER, d / 10); }
        } else if (type === 'up' && drag) {
          const d = Math.hypot(drag.x - bx, drag.y - by);
          drag = null;
          if (d > 8) putt(power);
        }
      },
      update() {
        const k = env.keys;
        if (!moving()) {
          if (k.has('arrowleft') || k.has('a')) aim -= 0.04;
          if (k.has('arrowright') || k.has('d')) aim += 0.04;
          if (k.has('arrowup') || k.has('w')) power = Math.min(MAX_POWER, power + 0.12);
          if (k.has('arrowdown') || k.has('s')) power = Math.max(0.5, power - 0.12);
        }
        if (sinking) { if (++sinking > 50) { sinking = 0; nextHole(); } return; }

        for (let step = 0; step < 4; step++) {          // small steps so fast balls don't skip walls
          ball.x += ball.vx / 4; ball.y += ball.vy / 4;
          const [cx, cy, cw, ch] = COURSE;
          if (ball.x < cx + R) { ball.x = cx + R; ball.vx = Math.abs(ball.vx) * 0.8; }
          if (ball.x > cx + cw - R) { ball.x = cx + cw - R; ball.vx = -Math.abs(ball.vx) * 0.8; }
          if (ball.y < cy + R) { ball.y = cy + R; ball.vy = Math.abs(ball.vy) * 0.8; }
          if (ball.y > cy + ch - R) { ball.y = cy + ch - R; ball.vy = -Math.abs(ball.vy) * 0.8; }
          hole.walls.forEach(collideRect);
        }
        ball.vx *= 0.982; ball.vy *= 0.982;
        if (!moving()) { ball.vx = 0; ball.vy = 0; }

        const toCup = Math.hypot(ball.x - hole.cup[0], ball.y - hole.cup[1]);
        if (toCup < CUP && Math.hypot(ball.vx, ball.vy) < 7) {
          ball.x = hole.cup[0]; ball.y = hole.cup[1]; ball.vx = ball.vy = 0;
          message = strokes === 1 ? 'HOLE IN ONE!' : 'IN! ' + strokes + ' strokes';
          sinking = 1;
        } else if (!moving() && strokes >= MAX_STROKES) {
          message = 'max strokes, moving on';
          sinking = 1;
        }
      },
      draw(ctx, w, h) {
        ctx.save();
        ctx.translate(ox(), 10);
        ctx.scale(s(), s());
        const [cx, cy, cw, ch] = COURSE;
        ctx.strokeStyle = env.DIM; ctx.lineWidth = 2;
        ctx.strokeRect(cx, cy, cw, ch);
        ctx.fillStyle = env.DIM;
        hole.walls.forEach(([x, y, ww, hh]) => ctx.fillRect(x, y, ww, hh));
        // cup + flag
        ctx.fillStyle = '#000'; ctx.strokeStyle = env.GREEN;
        ctx.beginPath(); ctx.arc(hole.cup[0], hole.cup[1], CUP, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = env.GREEN;
        ctx.fillRect(hole.cup[0], hole.cup[1] - 30, 2, 30);
        ctx.beginPath(); ctx.moveTo(hole.cup[0] + 2, hole.cup[1] - 30); ctx.lineTo(hole.cup[0] + 16, hole.cup[1] - 25); ctx.lineTo(hole.cup[0] + 2, hole.cup[1] - 20); ctx.fill();
        // aim line
        if (!moving() && !sinking) {
          ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(ball.x, ball.y);
          ctx.lineTo(ball.x + Math.cos(aim) * power * 10, ball.y + Math.sin(aim) * power * 10);
          ctx.stroke(); ctx.setLineDash([]);
        }
        if (!(sinking && strokes)) {
          ctx.fillStyle = '#ccffdd';
          ctx.beginPath(); ctx.arc(ball.x, ball.y, R, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();

        ctx.fillStyle = env.GREEN;
        ctx.font = env.font(20);
        ctx.textAlign = 'right';
        ctx.fillText('hole ' + (holeIndex + 1) + '/' + HOLES.length + '  strokes ' + strokes + '  total ' + (total + strokes), w - 12, h - 8);
        if (message) {
          ctx.textAlign = 'center';
          ctx.font = env.font(28);
          ctx.fillText(message, w / 2, 34);
        }
        ctx.textAlign = 'left';
      },
    };
  },
});
