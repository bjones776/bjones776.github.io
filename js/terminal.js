// ---------- Landing terminal ----------
// Visitors type into this fake terminal. Commands live in COMMANDS below.

(function () {
  const output = document.getElementById('output');
  const typedEl = document.getElementById('typed');
  const inputLine = document.getElementById('input-line');
  const hiddenInput = document.getElementById('hidden-input');
  const screen = document.getElementById('screen');
  const terminal = document.getElementById('terminal');
  const quickButtons = document.getElementById('quick-buttons');

  const promptEl = document.getElementById('prompt');
  const gameCanvas = document.getElementById('game-canvas');
  const gameButtons = document.getElementById('game-buttons');
  const isTouch = matchMedia('(pointer: coarse)').matches;

  const PROMPT = 'guest@bobby:~$';
  const QUESTION = "Would you like to enter Bobby's site? (y/n)";
  const HOME_PAGE = 'home.html';

  let busy = true;       // true while text is "typing out" or an animation runs
  let typed = '';

  // ---- printing helpers ----
  function print(text, cls) {
    const line = document.createElement('div');
    line.textContent = text;
    if (cls) line.className = cls;
    output.appendChild(line);
    screen.scrollTop = screen.scrollHeight;
    return line;
  }

  // Types text out one character at a time, like an old terminal
  function typeOut(text, cls, speed = 28) {
    return new Promise(resolve => {
      const line = print('', cls);
      let i = 0;
      const tick = () => {
        line.textContent = text.slice(0, ++i);
        screen.scrollTop = screen.scrollHeight;
        if (i < text.length) setTimeout(tick, speed);
        else resolve();
      };
      tick();
    });
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));

  async function ask() {
    busy = true;
    inputLine.hidden = true;
    await typeOut(QUESTION);
    inputLine.hidden = false;
    busy = false;
    focusInput();
  }

  // ---- commands ----
  const GAMES = { dino: 'dino', snake: 'snake', pong: 'pong', rps: 'rps', golf: 'golf', minigolf: 'golf' };

  const COMMANDS = {
    y: enterSite,
    yes: enterSite,
    n: refuse,
    no: refuse,
    help: showHelp,
    games: showGames,
    scores: showScores,
    leaderboard: showScores,
    clear: () => { output.innerHTML = ''; return ask(); },
  };

  async function enterSite() {
    busy = true;
    inputLine.hidden = true;
    await typeOut('ACCESS GRANTED.');
    await typeOut('Loading...', 'dim');
    await wait(300);
    runMatrix(() => { window.location.href = HOME_PAGE; });
  }

  async function refuse() {
    busy = true;
    inputLine.hidden = true;
    await typeOut('FATAL ERROR 0x0B0B: visitor declined entry.', 'error', 18);
    await typeOut("  at curiosity.check (brain.js:404)", 'error', 10);
    await typeOut("  at visitor.decide (free_will.js:1)", 'error', 10);
    await typeOut("Segmentation fault (feelings dumped)", 'error', 18);
    await wait(400);
    print('');
    await ask();
  }

  async function showHelp() {
    print('Available commands:', 'dim');
    print('  y / yes        enter the site');
    print('  n / no         ...why would you');
    print('  games          list the games');
    print('  scores [game]  show the leaderboards');
    print('  clear          clear the screen');
    print('');
    await ask();
  }

  async function showGames() {
    print('Games (type the name to play):', 'dim');
    Object.entries(Arcade.games).forEach(([key, g]) => print(`  ${key.padEnd(7)}${g.title}`));
    print('');
    await ask();
  }

  function padRow(rank, name, score) {
    return `  ${String(rank).padEnd(3)}${String(name).padEnd(14)}${score}`;
  }

  async function printBoard(key) {
    const g = Arcade.games[key];
    print(`== ${g.title.toUpperCase()} == ${g.lowerIsBetter ? '(fewest strokes wins)' : ''}`, 'dim');
    const list = await Leaderboard.get(key, g.lowerIsBetter);
    if (!list.length) print('  no scores yet. be the first!', 'dim');
    list.forEach((row, i) => print(padRow(i + 1, row.name, row.score)));
  }

  async function showScores(arg) {
    busy = true;
    inputLine.hidden = true;
    const which = arg ? [GAMES[arg]] : Object.keys(Arcade.games);
    if (arg && !GAMES[arg]) print(`no game called '${arg}'. Type 'games' for the list.`, 'error');
    else {
      try { for (const key of which) { await printBoard(key); print(''); } }
      catch (e) { print('leaderboard error: ' + e.message, 'error'); }
    }
    await ask();
  }

  function startGame(key) {
    const g = Arcade.games[key];
    busy = true;
    inputLine.hidden = true;
    print(`Starting ${key}.exe ... ${g.help}. Q / ESC to quit`, 'dim');
    Arcade.start(key, gameCanvas, gameButtons, result => afterGame(key, result));
  }

  async function afterGame(key, result) {
    const g = Arcade.games[key];
    if (result.quit) {
      print(`${key}.exe exited.`, 'dim');
      print('');
      return ask();
    }
    print(`${key}.exe finished. Score: ${result.score}${g.lowerIsBetter ? ' (lower is better)' : ''}`);
    try {
      if (await Leaderboard.qualifies(key, result.score, g.lowerIsBetter)) {
        const answer = await readLine('That makes the top 5! Add your name to the leaderboard? (y/n)', '(y/n)>');
        if (['y', 'yes'].includes(answer.trim().toLowerCase())) {
          let name = '';
          while (!name) {
            name = (await readLine(`Enter your name (max 12 characters):${isTouch ? ' (tap here to type)' : ''}`, 'name>')).trim().slice(0, 12);
          }
          await Leaderboard.submit(key, name, result.score, g.lowerIsBetter);
          print('Saved!', 'dim');
          await printBoard(key);
        }
      } else {
        print(`Not on the top 5 this time. Type 'scores ${key}' to see the leaderboard.`, 'dim');
      }
    } catch (e) {
      print('leaderboard error: ' + e.message, 'error');
    }
    print('');
    await ask();
  }

  // Ask the visitor a question and wait for what they type
  let lineResolver = null;
  async function readLine(question, label) {
    busy = true;
    inputLine.hidden = true;
    await typeOut(question, null, 12);
    promptEl.textContent = label;
    inputLine.hidden = false;
    busy = false;
    focusInput();
    return new Promise(resolve => { lineResolver = resolve; });
  }

  async function run(raw) {
    if (lineResolver) {                 // answering a readLine question
      const resolve = lineResolver;
      lineResolver = null;
      print(promptEl.textContent + ' ' + raw);
      promptEl.textContent = PROMPT;
      return resolve(raw);
    }
    const [cmd, arg] = raw.trim().toLowerCase().split(/\s+/);
    print(PROMPT + ' ' + raw);
    if (!cmd) return;
    if (GAMES[cmd]) return startGame(GAMES[cmd]);
    const action = COMMANDS[cmd];
    if (action) return action(arg);
    print(`command not found: ${cmd}. Type 'help' for options.`, 'error');
  }

  // ---- keyboard input ----
  function focusInput() {
    hiddenInput.focus({ preventScroll: true });
  }

  hiddenInput.addEventListener('input', () => {
    if (busy || Arcade.running) { hiddenInput.value = ''; return; }
    typed = hiddenInput.value;
    typedEl.textContent = typed;
  });

  hiddenInput.addEventListener('keydown', e => {
    if (Arcade.running) return; // the game handles its own keys
    if (e.key === 'Enter') {
      e.preventDefault();
      if (busy) return;
      const value = typed;
      typed = '';
      hiddenInput.value = '';
      typedEl.textContent = '';
      run(value);
    }
  });

  terminal.addEventListener('click', focusInput);

  // Tap buttons for phones: act as if the command was typed
  quickButtons.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || busy || Arcade.running) return;
    run(btn.dataset.cmd);
  });

  // ---- matrix rain ----
  function runMatrix(onDone) {
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');
    canvas.hidden = false;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF';
    const size = 18;
    const columns = Math.ceil(canvas.width / size);
    // each column starts at a random height above the screen
    const drops = Array.from({ length: columns }, () => -Math.random() * 30);

    const start = performance.now();
    const DURATION = 3200;

    terminal.style.opacity = '0';     // fade the terminal away under the rain
    quickButtons.style.opacity = '0';

    function frame(now) {
      const t = now - start;
      // translucent black wipes old frames so characters leave trails
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = size + 'px monospace';
      for (let i = 0; i < columns; i++) {
        const y = drops[i] * size;
        ctx.fillStyle = Math.random() < 0.1 ? '#ccffdd' : '#33ff66';
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * size, y);
        drops[i] += 1;
        if (y > canvas.height && Math.random() > 0.95) drops[i] = 0;
      }
      if (t < DURATION) requestAnimationFrame(frame);
      else {
        canvas.style.opacity = '0';
        setTimeout(onDone, 600);
      }
    }
    requestAnimationFrame(frame);
  }

  // ---- go ----
  // Coming back with the browser's Back button should show a fresh terminal
  window.addEventListener('pageshow', e => { if (e.persisted) window.location.reload(); });

  (async () => {
    await typeOut('BobbyOS v1.0 (c) 2026', 'dim', 15);
    await typeOut("Type 'help' for commands, or 'games' to play.", 'dim', 15);
    print('');
    await ask();
  })();
})();
