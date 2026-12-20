// Spot-the-mistake game, the mistake cards, and a rough-work pad on question screens.
(function (MB) {
  const cards = [
    ['split', '(1+3)² = 1² + 3²', '(1+3)² = 16'], ['straight', '1/2 + 1/2 = 2/4', '1/2 + 1/2 = 1'],
    ['signfirst', '−(5 − 2) = −5 − 2', '−(5 − 2) = −3'], ['negneg', '(−2)×(−3) = −6', '(−2)×(−3) = 6'],
    ['powmul', '5² = 10', '5² = 25'], ['leftright', '2 + 3×4 = 20', '2 + 3×4 = 14'],
    ['distfirst', '2(x+4) = 2x+4', '2(x+4) = 2x+8'], ['swapsub', '3 − 8 = 5', '3 − 8 = −5']
  ];

  function game(box) {
    let streak = 0;
    const round = () => {
      const q = MB.build(MB.templates[MB.int(0, MB.templates.length - 1)]);
      const bad = Math.random() < 0.5;
      const shown = bad ? Object.values(q.buggy)[0] : q.answer;
      box.innerHTML = `<p class="small">Streak: ${streak}</p><p class="claim">${q.text} = ${shown}</p>
        <div class="choices"><button type="button" data-v="right">✓ Right</button><button type="button" data-v="wrong">✗ Wrong</button></div><p role="status"></p>`;
      box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
        const good = (b.dataset.v === 'wrong') === bad;
        streak = good ? streak + 1 : 0;
        box.querySelector('[role=status]').innerHTML = `<b class="${good ? 'hit' : 'miss'}">${good ? 'Well spotted.' : 'Not quite.'}</b>${bad ? ` It should be ${q.answer}.` : ' That line is correct.'}`;
        box.querySelector('.choices').innerHTML = '<button type="button">Next →</button>';
        box.querySelector('.choices button').onclick = round;
      });
    };
    round();
  }

  // A scribble area under each question. Nothing drawn here is saved.
  function pad(main) {
    main.insertAdjacentHTML('beforeend', `<div class="padhead"><span class="small">Rough work (draw with mouse or finger)</span><button type="button">Clear</button></div><canvas class="pad" width="640" height="220"></canvas>`);
    const canvas = main.querySelector('.pad'), g = canvas.getContext('2d');
    g.lineWidth = 2.5; g.lineCap = 'round'; g.strokeStyle = '#2445b8';
    let down = false;
    const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
    canvas.onpointerdown = e => { down = true; canvas.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...at(e)); };
    canvas.onpointermove = e => { if (down) { g.lineTo(...at(e)); g.stroke(); } };
    canvas.onpointerup = canvas.onpointercancel = () => { down = false; };
    main.querySelector('.padhead button').onclick = () => g.clearRect(0, 0, canvas.width, canvas.height);
  }

  const ask = MB.ask;
  MB.ask = function (q, heading, extra) {
    const answered = ask(q, heading, extra);
    pad(document.getElementById('app'));
    return answered;
  };

  window.addEventListener('DOMContentLoaded', () => {
    const steps = document.querySelector('.steps');
    steps.insertAdjacentHTML('beforebegin', `<section><h2>Spot the mistake</h2><div class="card" id="game"></div>
      <h2>8 mistakes almost everyone meets</h2><p class="small">Tap a card to see the fix.</p>
      <div class="habits">${cards.map(([b, wrong, right]) => `<button type="button" class="habit flip"><b>${MB.beliefs[b].name}</b>
        <small class="front miss">✗ ${wrong}</small><small class="back hit">✓ ${right}<br>${MB.beliefs[b].why}</small></button>`).join('')}</div></section>`);
    document.querySelectorAll('.flip').forEach(c => c.onclick = () => c.classList.toggle('open'));
    game(document.getElementById('game'));
  });
})(window.MB = window.MB || {});
