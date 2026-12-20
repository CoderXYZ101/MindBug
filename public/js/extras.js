// Everyday tools: homework step checker, exam self-checks, progress bar, last result.
(function (MB) {
  const KEY = 'mindbug-last';
  const checks = {
    split: 'Put x = 1 into both sides. If (1+3)² is not what your answer gives, redo it.',
    straight: 'Is your sum bigger than each positive fraction you added? If not, redo it.',
    signfirst: 'Count the terms in the bracket. Every one must change sign.',
    negneg: 'Count the minus signs being multiplied: even gives +, odd gives −.',
    powmul: 'Write the power out in full once: 5³ = 5 × 5 × 5.',
    leftright: 'Before you start, circle the powers, then × and ÷.',
    distfirst: 'Draw an arrow from the outside number to every term.',
    swapsub: 'Small minus big is always negative.'
  };

  // Progress bar on "Question 3 of 12".
  const ask = MB.ask;
  MB.ask = function (q, heading, extra) {
    const m = /(\d+) of (\d+)/.exec(heading);
    const bar = m ? `<div class="bar"><i style="width:${100 * (m[1] - 1) / m[2]}%"></i></div>` : '';
    return ask(q, heading, bar + (extra || ''));
  };

  // Before the report: an exam checklist for the habits found, saved on this device only.
  MB.steps.splice(MB.steps.length - 1, 0, async function examCard(s) {
    const found = MB.suspects(s.history).map(x => x[0]);
    try { localStorage.setItem(KEY, JSON.stringify(found)); } catch (_) {}
    if (!found.length) return;
    MB.screen(`<h2>Your exam checklist</h2><p>Screenshot this and use it before you hand in a paper.</p>` +
      found.map(b => `<div class="card"><h3>${MB.beliefs[b].name}</h3><p>${checks[b]}</p></div>`).join(''));
    await MB.button('Continue');
  });

  // Is this step of working right? Test both lines with several values of x.
  MB.checkStep = function (before, after) {
    const f = MB.parse(before), g = MB.parse(after);
    for (const x of [1, 2, 3, 5]) {
      const a = f(x), b = g(x);
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      if (Math.abs(a - b) > 1e-6) return { ok: false, x, a, b };
    }
    return { ok: [1.7, 2.9, 5.3].every(x => Math.abs(f(x) - g(x)) < 1e-6) };
  };

  function checker() {
    MB.screen(`<h2>Check one step</h2><p class="small">Type a line from your homework and your next line. Use x for the letter.</p>
      <form autocomplete="off">
        <label for="a">The line you started with</label><input id="a" placeholder="(x+3)^2">
        <label for="b">What you wrote next</label><input id="b" placeholder="x^2+9">
        <button class="primary">Check it</button>
      </form><div id="out" role="status"></div><a class="small" href="./">← Back</a>`);
    document.querySelector('#app form').onsubmit = e => {
      e.preventDefault();
      const out = document.getElementById('out'), round = n => Math.round(n * 1000) / 1000;
      try {
        const r = MB.checkStep(document.getElementById('a').value, document.getElementById('b').value);
        out.innerHTML = r.ok ? '<div class="card"><h3 class="hit">✓ These two lines are equal.</h3></div>'
          : `<div class="card"><h3 class="miss">✗ Not equal.</h3><p>${r.x === undefined ? 'They differ for some values of x.'
              : `${/x/i.test(document.getElementById('a').value + document.getElementById('b').value) ? `When x = ${r.x}, your` : 'Your'} first line is <b>${round(r.a)}</b> but your next line is <b>${round(r.b)}</b>.`}</p></div>`;
      } catch (_) {
        out.innerHTML = '<p class="error">I could not read one of the lines. Use x, numbers, + − * / ^ √ and brackets.</p>';
      }
    };
  }

  if (typeof document === 'undefined') return;
  window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('checker').onclick = checker;
    let last = [];
    try { last = JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) {}
    const names = last.filter(b => MB.beliefs[b]).map(b => MB.beliefs[b].name);
    if (names.length) document.getElementById('last').innerHTML =
      `<div class="card"><h3>Last time on this device</h3><p class="small">${names.join(' · ')}. Run it again to see if it's gone.</p></div>`;
  });
})(window.MB = window.MB || {});
