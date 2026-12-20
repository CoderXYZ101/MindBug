// Points, levels, a day streak and badges. Saved only on this device.
(function (MB) {
  const KEY = 'mindbug-rewards';
  const day = offset => new Date(Date.now() - offset * 864e5).toDateString();
  function load() {
    const start = { xp: 0, row: 0, best: 0, days: 0, last: '', done: {} };
    try { return Object.assign(start, JSON.parse(localStorage.getItem(KEY))); } catch (_) { return start; }
  }
  function earn(points, correct, flag) {
    const r = load();
    r.xp += points;
    if (correct !== undefined) { r.row = correct ? r.row + 1 : 0; r.best = Math.max(r.best, r.row); }
    if (flag) r.done[flag] = true;
    if (r.last !== day(0)) { r.days = r.last === day(1) ? r.days + 1 : 1; r.last = day(0); }
    try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (_) {}
  }

  const ask = MB.ask;
  MB.ask = function (q, heading, extra) {
    return ask(q, heading, extra).then(a => {
      const flag = heading === 'Warm-up 6 of 6' ? 'warmup' : heading === 'Question 12 of 12' ? 'checkup' : undefined;
      earn(a.correct ? 10 : 2, a.correct, flag);
      return a;
    });
  };

  const badges = [
    ['First check-up', 'Finish a diagnosis', r => r.done.checkup],
    ['Warmed up', 'Finish an exam warm-up', r => r.done.warmup],
    ['Self-marker', 'Check your homework', r => r.done.homework],
    ['Sharp eye', '5 right in a row', r => r.best >= 5],
    ['Bug squasher', 'Fix one habit', () => /"fixed":\["/.test(localStorage.getItem('mindbug-runs') || '')],
    ['Three days', 'Practise 3 days running', r => r.days >= 3]
  ];

  function render(box) {
    const r = load(), level = Math.floor(r.xp / 100) + 1;
    const streak = r.last === day(0) || r.last === day(1) ? r.days : 0;
    box.innerHTML = `<div class="card"><h3>Level ${level} · ${r.xp} points · ${streak}-day streak</h3>
      <div class="bar"><i style="width:${r.xp % 100}%"></i></div><p class="small">${100 - r.xp % 100} points to level ${level + 1}</p></div>
      <div class="badges">${badges.map(([name, how, has]) => {
        const got = !!has(r);
        return `<div class="badge ${got ? 'got' : ''}"><b>${got ? '★' : '☆'} ${name}</b><small>${how}</small></div>`;
      }).join('')}</div>`;
  }

  window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('dash').insertAdjacentHTML('beforebegin', '<section id="rewards"></section>');
    const box = document.getElementById('rewards');
    render(box);
    // Homework checks and the spot-the-mistake game also count.
    document.addEventListener('submit', e => { if (e.target.querySelector('#work') && MB.lines(e.target.querySelector('#work').value).length > 1) earn(5, undefined, 'homework'); });
    const game = document.getElementById('game');
    game.addEventListener('click', e => {
      if (!e.target.dataset.v) return;
      const good = !!game.querySelector('[role=status] .hit');
      earn(good ? 5 : 1, good);
      render(box);
    });
  });
})(window.MB = window.MB || {});
