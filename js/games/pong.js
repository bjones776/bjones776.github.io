// ---------- Pong: you vs the computer. Game ends when the computer scores 5 ----------
Arcade.register('pong', {
  title: 'Pong',
  help: 'UP/DOWN or W/S, or drag on the game. First to let 5 in loses',
  height: 280,
  buttons: [{ label: '↑', key: 'arrowup' }, { label: '↓', key: 'arrowdown' }],
  create(env) {
    const PW = 8, PH = 56, LIVES = 5;
    const w = env.w, h = env.h;
    let you = h / 2 - PH / 2, cpu = h / 2 - PH / 2;
    let ball, youScore = 0, cpuScore = 0, pause = 60, target = null;

    function serve(toward) {
      const angle = (Math.random() - 0.5) * 0.9;
      const speed = 5;
      ball = { x: w / 2, y: h / 2, vx: Math.cos(angle) * speed * toward, vy: Math.sin(angle) * speed };
      pause = 50;
    }
    serve(1);

    function bounce(paddleY, dirX) {
      // where the ball hits the paddle sets the new angle
      const hit = (ball.y - (paddleY + PH / 2)) / (PH / 2);
      const speed = Math.min(Math.hypot(ball.vx, ball.vy) * 1.05, 13);
      const angle = hit * 1.0;
      ball.vx = Math.cos(angle) * speed * dirX;
      ball.vy = Math.sin(angle) * speed;
    }

    return {
      pointer(type, x, y) { target = type === 'up' ? null : y - PH / 2; },
      update() {
        const k = env.keys;
        if (k.has('arrowup') || k.has('w')) { you -= 6; target = null; }
        if (k.has('arrowdown') || k.has('s')) { you += 6; target = null; }
        if (target !== null) you += Math.max(-8, Math.min(8, target - you));
        you = Math.max(0, Math.min(h - PH, you));

        // computer follows the ball, but not perfectly
        const aim = ball.y - PH / 2 + Math.sin(Date.now() / 300) * 14;
        const cpuSpeed = 3.6 + youScore * 0.25;
        cpu += Math.max(-cpuSpeed, Math.min(cpuSpeed, aim - cpu));
        cpu = Math.max(0, Math.min(h - PH, cpu));

        if (pause > 0) { pause--; return; }
        ball.x += ball.vx; ball.y += ball.vy;
        if (ball.y < 4 || ball.y > h - 4) { ball.vy *= -1; ball.y = Math.max(4, Math.min(h - 4, ball.y)); }

        if (ball.vx < 0 && ball.x < 20 + PW && ball.x > 14 && ball.y > you - 4 && ball.y < you + PH + 4) bounce(you, 1);
        if (ball.vx > 0 && ball.x > w - 20 - PW && ball.x < w - 14 && ball.y > cpu - 4 && ball.y < cpu + PH + 4) bounce(cpu, -1);

        if (ball.x < -10) { cpuScore++; if (cpuScore >= LIVES) return env.gameOver(youScore); serve(1); }
        if (ball.x > w + 10) { youScore++; serve(-1); }
      },
      draw(ctx) {
        ctx.fillStyle = env.DIM;
        for (let y = 0; y < h; y += 16) ctx.fillRect(w / 2 - 1, y, 2, 8);
        ctx.fillStyle = env.GREEN;
        ctx.fillRect(20, you, PW, PH);
        ctx.fillRect(w - 20 - PW, cpu, PW, PH);
        ctx.fillRect(ball.x - 4, ball.y - 4, 8, 8);
        ctx.font = env.font(34);
        ctx.textAlign = 'center';
        ctx.fillText(youScore, w / 2 - 50, 36);
        ctx.fillText(cpuScore + '/' + LIVES, w / 2 + 60, 36);
        ctx.font = env.font(16);
        ctx.fillStyle = env.DIM;
        ctx.fillText('you', w / 2 - 50, 52);
        ctx.fillText('cpu', w / 2 + 60, 52);
        ctx.textAlign = 'left';
      },
    };
  },
});
