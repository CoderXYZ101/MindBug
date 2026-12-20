// Dashboard: progress on this device, a map of the eight habits, and quick practice.
(function (MB) {
  const KEY = 'mindbug-runs';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { return []; } };
  const save = runs => { try { localStorage.setItem(KEY, JSON.stringify(runs.slice(-20))); } catch (_) {} };

  // Save each finished diagnosis just before the report.
  MB.steps.splice(MB.steps.length - 1, 0, async function record(s) {
    const first = s.history.slice(0, MB.QUESTIONS);
    save(load().concat({
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      score: Math.round(100 * first.filter(a => a.correct).length / first.length),
      found: MB.suspects(s.history).map(x => x[0]),
      fixed: Object.keys(s.fixed || {}).filter(b => s.fixed[b] === 3)
    }));
  });

  // Latest known state of every habit.
  function states() {
    const out = {};
    for (const run of load()) {
      for (const b of run.found) out[b] = run.fixed.includes(b) ? 'fixed' : 'found';
      for (const b of run.fixed) out[b] = 'fixed';
    }
    return out;
  }

  async function practise(belief) {
    const pool = MB.templates.filter(t => belief in MB.build(t).buggy);
    let good = 0;
    MB.screen(`<h2>${MB.beliefs[belief].name}</h2><p>${MB.beliefs[belief].why}</p>`);
    await MB.button('Start 4 questions');
    for (let i = 0; i < 4; i++) {
      const a = await MB.ask(MB.build(pool[i % pool.length]), `Practice ${i + 1} of 4`);
      if (a.correct) good++;
      MB.screen(`<h2 class="${a.correct ? 'hit' : 'miss'}">${a.correct ? 'Correct' : 'Not yet'}</h2>
        <p class="question">${a.q.text}</p><p>You wrote <b>${a.value}</b>. Answer: <b>${a.q.answer}</b></p>`);
      await MB.button('Continue');
    }
    if (good === 4) {
      const runs = load(), last = runs[runs.length - 1] || { date: '', score: null, found: [], fixed: [] };
      if (!runs.length) runs.push(last);
      last.fixed = [...new Set(last.fixed.concat(belief))];
      save(runs);
    }
    MB.screen(`<h2>${good} of 4</h2>`);
    await MB.button('Back to dashboard');
    location.reload();
  }

  function render() {
    const el = document.getElementById('dash');
    if (!el) return;
    const runs = load(), scored = runs.filter(r => r.score !== null), st = states();
    const count = v => Object.values(st).filter(x => x === v).length;
    const label = { found: 'To fix', fixed: 'Fixed' };
    el.innerHTML = `<h2>Your dashboard</h2>
      <div class="stats">
        <div class="card"><b>${scored.length}</b>check-ups</div>
        <div class="card"><b>${scored.length ? scored[scored.length - 1].score + '%' : '–'}</b>last score</div>
        <div class="card"><b class="miss">${count('found')}</b>to fix</div>
        <div class="card"><b class="hit">${count('fixed')}</b>fixed</div>
      </div>
      ${scored.length ? `<div class="card"><h3>Score over time</h3><div class="chart">${scored.slice(-8).map(r =>
        `<div><span>${r.score}%</span><i style="height:${Math.max(4, r.score * 0.8)}px"></i><small>${r.date}</small></div>`).join('')}</div></div>` : ''}
      <h3>Habit map</h3><p class="small">Tap a habit to practise it. Saved only on this device.</p>
      <div class="habits">${Object.entries(MB.beliefs).map(([b, info]) =>
        `<button type="button" class="habit ${st[b] || ''}" data-b="${b}"><b>${info.name}</b><small>${label[st[b]] || 'Not seen yet'}</small></button>`).join('')}</div>`;
    el.querySelectorAll('.habit').forEach(btn => btn.onclick = () => practise(btn.dataset.b));
  }

  window.addEventListener('DOMContentLoaded', render);
})(window.MB = window.MB || {});
