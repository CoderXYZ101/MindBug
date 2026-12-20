// Screens and flow. Later features register extra steps in MB.steps.
(function (MB) {
  const main = () => document.getElementById('app');

  MB.screen = function (html) { main().innerHTML = html; window.scrollTo(0, 0); };

  MB.button = function (label) {
    return new Promise(done => {
      const b = document.createElement('button');
      b.className = 'primary';
      b.textContent = label;
      b.onclick = done;
      main().appendChild(b);
      b.focus();
    });
  };

  // Show one question and wait for a readable answer.
  MB.ask = function (q, heading, extra) {
    MB.screen(`<p class="step">${heading}</p>${extra || ''}
      <p class="topic">${MB.topics[q.topic]}${q.hint ? ' · ' + q.hint : ''}</p>
      <p class="question">${q.text}</p>
      <form autocomplete="off">
        <input id="answer" aria-label="Your answer" placeholder="Type your answer" autocomplete="off">
        <div class="keys">${['x', '²', '^', '√', '(', ')', '/', '-'].map(k => `<button type="button">${k}</button>`).join('')}</div>
        <p class="error" role="alert"></p>
        <button class="primary">Check in</button>
      </form>`);
    const form = main().querySelector('form'), input = form.querySelector('input');
    const error = form.querySelector('.error');
    form.querySelectorAll('.keys button').forEach(b => b.onclick = () => {
      input.setRangeText(b.textContent, input.selectionStart, input.selectionEnd, 'end');
      input.focus();
    });
    input.focus();
    return new Promise(done => {
      form.onsubmit = e => {
        e.preventDefault();
        const value = input.value.trim();
        try { MB.parse(value); } catch (_) { error.textContent = 'I could not read that. Example: x^2 + 6x + 9, or -12, or 5/6.'; return; }
        if (q.noBrackets && value.includes('(')) { error.textContent = 'Write it without brackets.'; return; }
        done({ q, value, correct: MB.same(value, q.answer) });
      };
    });
  };

  // Piece 1: a plain quiz with a score.
  MB.steps = [async function quiz(s) {
    const list = MB.templates.map(MB.build);
    for (const [i, q] of list.entries()) s.history.push(await MB.ask(q, `Question ${i + 1} of ${list.length}`));
    MB.screen(`<h2>${s.history.filter(a => a.correct).length} of ${list.length} correct</h2>`);
    await MB.button('Continue');
  }];

  MB.start = async function () {
    const session = { history: [] };
    for (const step of MB.steps) await step(session);
    MB.screen('<h2>Done</h2><p>Nothing was saved or sent anywhere.</p>');
    await MB.button('Start again');
    location.reload();
  };

  window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('start').onclick = MB.start;
  });
})(window.MB = window.MB || {});
