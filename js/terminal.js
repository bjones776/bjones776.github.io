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
  const COMMANDS = {
    y: enterSite,
    yes: enterSite,
    n: refuse,
    no: refuse,
    dino: startDino,
    help: showHelp,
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
    print('  y / yes   enter the site');
    print('  n / no    ...why would you');
    print('  dino      play a game');
    print('  clear     clear the screen');
    print('');
    await ask();
  }

  function startDino() {
    busy = true;
    inputLine.hidden = true;
    print('Starting dino.exe ... press SPACE / tap to jump, Q / ESC to quit', 'dim');
    window.DinoGame.start(document.getElementById('dino-canvas'), async () => {
      // called when the player quits
      print('dino.exe exited.', 'dim');
      print('');
      await ask();
    });
  }

  async function run(raw) {
    const cmd = raw.trim().toLowerCase();
    print('guest@bobby:~$ ' + raw);
    if (cmd === '') return;
    const action = COMMANDS[cmd];
    if (action) return action();
    print(`command not found: ${cmd}. Type 'help' for options.`, 'error');
  }

  // ---- keyboard input ----
  function focusInput() {
    hiddenInput.focus({ preventScroll: true });
  }

  hiddenInput.addEventListener('input', () => {
    if (busy) { hiddenInput.value = ''; return; }
    typed = hiddenInput.value;
    typedEl.textContent = typed;
  });

  hiddenInput.addEventListener('keydown', e => {
    if (window.DinoGame.running) return; // the game handles its own keys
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
    if (!btn) return;
    if (btn.dataset.game === 'jump') return window.DinoGame.jump();
    if (btn.dataset.game === 'quit') return window.DinoGame.quit();
    if (busy) return;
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
    await typeOut("Type 'help' for commands.", 'dim', 15);
    print('');
    await ask();
  })();
})();
