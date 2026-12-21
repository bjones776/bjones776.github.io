// ---------- Leaderboard ----------
// Top 5 scores for each game, shared by every visitor through Supabase.
// If the two settings below are empty, scores are kept in the visitor's
// own browser instead (handy for testing).

// ✏️ From Supabase: Project Settings > API Keys (and the Connect button for the URL)
const SUPABASE_URL = 'https://tzvuqfdljjexpiozzwtd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_I6kInGvuYMiGL9f_psTSHw_VAUUTT0v'; // public by design; Row Level Security limits it

window.Leaderboard = (function () {
  const KEEP = 5;
  const shared = Boolean(SUPABASE_URL && SUPABASE_KEY);

  // ----- shared (Supabase) -----
  async function remoteGet(game, lowerIsBetter) {
    const order = lowerIsBetter ? 'score.asc' : 'score.desc';
    const url = `${SUPABASE_URL}/rest/v1/scores?select=name,score,created_at` +
      `&game=eq.${encodeURIComponent(game)}&order=${order},created_at.asc&limit=${KEEP}`;
    const res = await fetch(url, { headers: { apikey: SUPABASE_KEY } });
    if (!res.ok) throw new Error('leaderboard unavailable (' + res.status + ')');
    const rows = await res.json();
    return rows.map(r => ({ name: r.name, score: r.score, date: r.created_at.slice(0, 10) }));
  }

  async function remoteSubmit(game, name, score) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/scores`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ game, name, score }),
    });
    if (!res.ok) throw new Error('could not save score (' + res.status + ')');
  }

  // ----- this browser only -----
  const storageKey = game => 'leaderboard:' + game;
  function localGet(game) {
    try { return JSON.parse(localStorage.getItem(storageKey(game))) || []; }
    catch { return []; }
  }
  function localSubmit(game, name, score, lowerIsBetter) {
    const list = localGet(game);
    list.push({ name, score, date: new Date().toISOString().slice(0, 10) });
    list.sort((a, b) => lowerIsBetter ? a.score - b.score : b.score - a.score);
    localStorage.setItem(storageKey(game), JSON.stringify(list.slice(0, KEEP)));
  }

  // ----- what the terminal uses -----
  async function get(game, lowerIsBetter) {
    return shared ? remoteGet(game, lowerIsBetter) : localGet(game);
  }

  // Would this score make the top 5?
  async function qualifies(game, score, lowerIsBetter) {
    if (!lowerIsBetter && score <= 0) return false;   // a zero doesn't go on the board
    const list = await get(game, lowerIsBetter);
    if (list.length < KEEP) return true;
    const worst = list[list.length - 1].score;
    return lowerIsBetter ? score < worst : score > worst;
  }

  async function submit(game, name, score, lowerIsBetter) {
    name = String(name).trim().slice(0, 12);
    if (shared) await remoteSubmit(game, name, score);
    else localSubmit(game, name, score, lowerIsBetter);
    return get(game, lowerIsBetter);
  }

  return { get, qualifies, submit, KEEP, shared };
})();
