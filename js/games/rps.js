// ---------- Rock Paper Scissors: build the longest win streak ----------
Arcade.register('rps', {
  title: 'Rock Paper Scissors',
  help: 'R / P / S to throw. Ties are free, one loss ends your streak',
  height: 250,
  buttons: [{ label: 'rock', key: 'r' }, { label: 'paper', key: 'p' }, { label: 'scissors', key: 's' }],
  create(env) {
    const NAMES = { r: 'ROCK', p: 'PAPER', s: 'SCISSORS' };
    const BEATS = { r: 's', p: 'r', s: 'p' };
    const ART = {
      r: ['    _____ ', '---\'  ___)', '     (____)', '     (____)', '     (___) ', '---.__(__) '],
      p: ['    _____     ', '---\'  ___)___ ', '         _____)', '        ______)', '       _______)', '---.________)  '],
      s: ['    _____     ', '---\'  ___)___ ', '         _____)', '      ________)', '     (____)    ', '---.__(___)    '],
    };
    let streak = 0, phase = 'ready', timer = 0, you = null, cpu = null, result = '';

    function throwHand(k) {
      if (phase !== 'ready' && phase !== 'result') return;
      you = k;
      cpu = 'rps'[Math.floor(Math.random() * 3)];
      phase = 'count';
      timer = 0;
    }

    function drawArt(ctx, lines, x, y, flip) {
      lines.forEach((line, i) => {
        if (flip) {
          ctx.save();
          ctx.translate(x, 0);
          ctx.scale(-1, 1);
          ctx.fillText(line, 0, y + i * 18);
          ctx.restore();
        } else ctx.fillText(line, x, y + i * 18);
      });
    }

    return {
      key(k) { if (NAMES[k]) throwHand(k); },
      update() {
        // let the losing throw sink in before the game-over screen
        if (phase === 'lost' && ++timer > 70) { phase = 'done'; env.gameOver(streak, 'STREAK OVER'); }
        if (phase === 'count' && ++timer > 75) {
          phase = 'result';
          if (you === cpu) result = 'TIE. go again';
          else if (BEATS[you] === cpu) { streak++; result = 'YOU WIN! streak ' + streak; }
          else { result = 'YOU LOSE'; phase = 'lost'; timer = 0; }
        }
      },
      draw(ctx, w, h) {
        ctx.fillStyle = env.GREEN;
        ctx.textAlign = 'center';
        ctx.font = env.font(22);
        ctx.fillText('win streak: ' + streak, w / 2, 26);
        ctx.font = env.font(18);
        ctx.textAlign = 'left';
        if (phase === 'ready') {
          ctx.textAlign = 'center';
          ctx.font = env.font(26);
          ctx.fillText('[R] rock   [P] paper   [S] scissors', w / 2, h / 2);
          ctx.textAlign = 'left';
          return;
        }
        // shake both fists while counting, then reveal
        const counting = phase === 'count';
        const bob = counting ? Math.abs(Math.sin(timer / 8)) * 14 : 0;
        const left = counting ? ART.r : ART[you];
        const right = counting ? ART.r : ART[cpu];
        drawArt(ctx, left, w * 0.08, 50 - bob, false);
        drawArt(ctx, right, w * 0.92, 50 - bob, true);
        ctx.textAlign = 'center';
        ctx.font = env.font(18);
        ctx.fillStyle = env.DIM;
        ctx.fillText('you', w * 0.2, 160);
        ctx.fillText('cpu', w * 0.8, 160);
        ctx.fillStyle = env.GREEN;
        ctx.font = env.font(26);
        const words = ['ROCK...', 'PAPER...', 'SCISSORS...', 'SHOOT!'];
        const label = counting ? words[Math.min(3, Math.floor(timer / 19))] : NAMES[you] + ' vs ' + NAMES[cpu];
        ctx.fillText(label, w / 2, 188);
        if (!counting) ctx.fillText(result, w / 2, 214);
        ctx.textAlign = 'left';
      },
    };
  },
});
