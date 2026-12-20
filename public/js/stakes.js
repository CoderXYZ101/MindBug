// Back Yourself: stake practice points on your own answer. No money, no luck, no prizes.
// It trains "calibration": knowing when you are sure and when you are guessing.
(function (MB) {
  const KEY = 'mindbug-stakes';
  const load = () => { const n = Number(localStorage.getItem(KEY)); return n > 0 ? n : 100; };
  const save = n => { try { localStorage.setItem(KEY, String(n)); } catch (_) {} };
  const levels = [['Not sure', 5], ['Fairly sure', 15], ['Certain', 30]];
  const anyQuestion = () => MB.build(MB.templates[MB.int(0, MB.templates.length - 1)]);

  // Show the question, then let the player choose a stake before answering.
  function choose(q, heading) {
    MB.screen(`<p class="step">${heading}</p><p class="question">${q.text}</p><p>${q.hint || ''}</p><h3>How sure are you?</h3>
      <div class="choices">${levels.map(([name, n]) => `<button type="button" data-n="${n}">${name} · ${n}</button>`).join('')}</div>`);
    return new Promise(done => document.querySelectorAll('[data-n]').forEach(b => b.onclick = () => done(Number(b.dataset.n))));
  }

  async function turn(q, heading) {
    const stake = await choose(q, heading);
    const a = await MB.ask(q, heading, `<div class="seal">Riding on this answer: ${stake} points</div>`);
    return { a, stake, change: a.correct ? stake : -stake };
  }

  const verdict = (r, extra) => MB.screen(`<h2 class="${r.a.correct ? 'hit' : 'miss'}">${r.change > 0 ? '+' : ''}${r.change} points</h2>
    <p class="question">${r.a.q.text}</p><p>You wrote <b>${r.a.value}</b>. Answer: <b class="hit">${r.a.q.answer}</b></p>${extra}`);

  async function solo() {
    let points = load(), sure = 0, sureRight = 0;
    for (let i = 1; i <= 5; i++) {
      const r = await turn(anyQuestion(), `Back Yourself ${i} of 5 · ${points} points`);
      points = Math.max(10, points + r.change);
      save(points);
      if (r.stake === 30) { sure++; if (r.a.correct) sureRight++; }
      verdict(r, `<p>You now have ${points} points.</p>`);
      await MB.button('Next');
    }
    MB.screen(`<h2>${points} points</h2><p>${sure ? `When you said “Certain”, you were right ${sureRight} of ${sure} times.` : 'You never said “Certain” this round.'}</p>`);
    await MB.button('Done');
    location.reload();
  }

  async function duel() {
    const score = [50, 50];
    for (let i = 0; i < 8; i++) {
      const p = i % 2;
      MB.screen(`<h2>Player ${p + 1}, your turn</h2><p>Player 1: ${score[0]} · Player 2: ${score[1]}</p><p class="small">Pass the device over.</p>`);
      await MB.button('I am ready');
      const r = await turn(anyQuestion(), `Duel · Player ${p + 1} · round ${Math.floor(i / 2) + 1} of 4`);
      score[p] = Math.max(0, score[p] + r.change);
      verdict(r, '');
      await MB.button('Next');
    }
    MB.screen(`<h2>${score[0] === score[1] ? 'It is a draw!' : `Player ${score[0] > score[1] ? 1 : 2} wins!`}</h2><p>Player 1: ${score[0]} · Player 2: ${score[1]}</p>`);
    await MB.button('Done');
    location.reload();
  }

  window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('battle').insertAdjacentHTML('afterend', `<section id="play"><h2>Play with points</h2>
      <div class="modes"><div class="card"><h3>Back Yourself</h3><p>Stake points on your own answers. Find out if “certain” really means certain. You have ${load()} points.</p><button type="button" id="solo" class="primary">Play</button></div>
      <div class="card"><h3>Friend Duel</h3><p>Two players, one device, four rounds each. Highest score wins.</p><button type="button" id="duel" class="primary">Start duel</button></div></div>
      <p class="small">Practice points only. They can't be bought, sold or swapped for anything.</p></section>`);
    document.getElementById('solo').onclick = solo;
    document.getElementById('duel').onclick = duel;
  });
})(window.MB = window.MB || {});
