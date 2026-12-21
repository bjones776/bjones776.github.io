// ---------- Dino: jump over the cacti ----------
Arcade.register('dino', {
  title: 'Dino',
  help: 'SPACE / UP / tap to jump',
  height: 220,
  buttons: [{ label: 'jump', key: ' ' }],
  create(env) {
    const DINO = [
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
    ];
    const LEGS_A = ['000011011000000', '000010001000000', '000011001100000'];
    const LEGS_B = ['000011010000000', '000010011000000', '000011000000000'];
    const P = 3, DW = 15 * P, DH = 16 * P, X = 30;
    let y = 0, vy = 0, speed = 6, score = 0, frame = 0, ground = 0, next = 60;
    let obstacles = [];

    function jump() { if (y === 0) vy = 11; }

    function drawSprite(ctx, rows, x, top) {
      rows.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) if (row[c] === '1') ctx.fillRect(x + c * P, top + r * P, P, P);
      });
    }

    return {
      key(k) { if (k === 'space' || k === 'arrowup' || k === 'w' || k === 'enter') jump(); },
      pointer(type) { if (type === 'down') jump(); },
      update() {
        frame++;
        score += speed / 60;
        speed = Math.min(6 + score / 100, 16);
        y += vy; vy -= 0.6;
        if (y <= 0) { y = 0; vy = 0; }
        ground = (ground + speed) % 24;
        if (--next <= 0) {
          const count = Math.random() < 0.3 ? 2 : 1;
          obstacles.push({ x: env.w + 10, w: 10 * count + (count - 1) * 4, h: Math.random() < 0.4 ? 40 : 28, count });
          next = 50 + Math.random() * 70 - Math.min(speed, 20);
        }
        obstacles.forEach(o => { o.x -= speed; });
        obstacles = obstacles.filter(o => o.x + o.w > -10);
        const pad = 6;
        for (const o of obstacles) {
          if (X + pad < o.x + o.w && X + DW - pad > o.x && y + pad < o.h) env.gameOver(Math.floor(score));
        }
      },
      draw(ctx, w, h) {
        const gy = h - 40;
        ctx.fillStyle = env.DIM;
        ctx.fillRect(0, gy, w, 1);
        for (let x = -ground; x < w; x += 24) ctx.fillRect(x, gy + 6, 8, 1);
        ctx.fillStyle = env.GREEN;
        obstacles.forEach(o => {
          for (let i = 0; i < o.count; i++) {
            const x = o.x + i * 14;
            ctx.fillRect(x + 3, gy - o.h, 4, o.h);
            ctx.fillRect(x, gy - o.h * 0.65 - 8, 3, 11);
            ctx.fillRect(x + 7, gy - o.h * 0.5 - 8, 3, 11);
          }
        });
        const legs = y > 0 ? LEGS_A : (Math.floor(frame / 6) % 2 ? LEGS_A : LEGS_B);
        drawSprite(ctx, DINO.concat(legs), X, gy - DH - y);
        ctx.font = env.font(20);
        ctx.textAlign = 'right';
        ctx.fillText(String(Math.floor(score)).padStart(5, '0'), w - 12, 24);
        ctx.textAlign = 'left';
      },
    };
  },
});
