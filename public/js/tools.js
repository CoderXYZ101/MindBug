// Study tools: a printable practice sheet and a short exam warm-up.
(function (MB) {
  const screen = MB.screen;
  MB.screen = html => { document.getElementById('app').classList.add('focus'); screen(html); };

  // Habits still to fix on this device; all habits if none are recorded.
  function targets() {
    let found = [];
    try {
      for (const run of JSON.parse(localStorage.getItem('mindbug-runs')) || []) {
        found = found.concat(run.found).filter(b => !run.fixed.includes(b));
      }
    } catch (_) {}
    found = [...new Set(found)].filter(b => MB.beliefs[b]);
    return found.length ? found : Object.keys(MB.beliefs);
  }
  function questions(n) {
    const habits = targets();
    return Array.from({ length: n }, (_, i) => {
      const pool = MB.templates.filter(t => habits[i % habits.length] in MB.build(t).buggy);
      return MB.build(pool[MB.int(0, pool.length - 1)]);
    });
  }

  function sheet() {
    const list = questions(10);
    MB.screen(`<h2>Your practice sheet</h2><p class="small">Built around your habits still to fix. The answer key prints on a separate page.</p>
      <ol class="sheet">${list.map(q => `<li>${q.text}${q.hint ? ` <span class="small">${q.hint}</span>` : ''}</li>`).join('')}</ol>
      <div class="key"><h2>Answer key</h2><ol>${list.map(q => `<li><code>${q.answer}</code></li>`).join('')}</ol></div>
      <button class="primary noprint" id="print">Print or save as PDF</button><p class="noprint"><a href="./">← Back</a></p>`);
    document.getElementById('print').onclick = () => window.print();
  }

  async function warmup() {
    const list = questions(6), wrong = [], began = Date.now();
    for (const [i, q] of list.entries()) {
      const a = await MB.ask(q, `Warm-up ${i + 1} of ${list.length}`);
      if (!a.correct) wrong.push(a);
    }
    MB.screen(`<h2>${list.length - wrong.length} of ${list.length} in ${Math.round((Date.now() - began) / 1000)} seconds</h2>` +
      (wrong.length ? wrong.map(a => `<div class="card"><code>${a.q.text}</code><br>You wrote <b class="miss">${a.value}</b>, answer <b class="hit">${a.q.answer}</b></div>`).join('')
        : '<p>All correct. You are warmed up.</p>'));
    await MB.button('Done');
    location.reload();
  }

  window.addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('.actions');
    for (const [label, run] of [['Exam warm-up', warmup], ['Practice sheet', sheet]]) {
      const b = document.createElement('button');
      b.className = 'secondary';
      b.textContent = label;
      b.onclick = run;
      bar.appendChild(b);
    }
  });
})(window.MB = window.MB || {});
