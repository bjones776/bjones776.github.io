// ---------- Visitor options ----------
// Saved in each visitor's own browser. Read with Options.get('cursor').
// ✏️ To add an option later: add it to DEFAULTS, then a control on options.html.

window.Options = (function () {
  const DEFAULTS = {
    cursor: 'matrix',     // 'standard' | 'matrix' | 'lightsaber'
  };
  const key = name => 'option:' + name;

  function get(name) {
    try { return localStorage.getItem(key(name)) ?? DEFAULTS[name]; }
    catch { return DEFAULTS[name]; }
  }
  function set(name, value) {
    try { localStorage.setItem(key(name), value); } catch {}
    window.dispatchEvent(new CustomEvent('optionchange', { detail: { name, value } }));
  }
  return { get, set, DEFAULTS };
})();
