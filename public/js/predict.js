// Sealed prediction: MindBug locks in your next wrong answer before you type it.
(function (MB) {
  MB.ROUNDS = 3;

  // Default choice: a fresh question on which the suspected rule shows up.
  MB.pickPrediction = function (s, belief) {
    const pool = MB.templates.filter(t => belief in MB.build(t).buggy);
    return MB.build(pool[MB.int(0, pool.length - 1)]);
  };

  // A fingerprint of the sealed answer, shown before and checked after.
  async function seal(text) {
    if (!(window.crypto && crypto.subtle)) return '';
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  MB.steps.push(async function predict(s) {
    s.predictions = [];
    const found = MB.suspects(s.history);
    if (!found.length) return;
    for (let i = 0; i < MB.ROUNDS; i++) {
      const belief = found[i % found.length][0];
      const q = MB.pickPrediction(s, belief);
      const guess = q.buggy[belief];
      const nonce = Math.random().toString(36).slice(2);
      const print = await seal(guess + '|' + nonce);
      const answer = await MB.ask(q, `Prediction ${i + 1} of ${MB.ROUNDS}`,
        `<div class="seal">🔒 I have already sealed what I think you will write.<br><code>${print.slice(0, 24)}</code></div>`);
      s.history.push(answer);
      const hit = MB.same(answer.value, guess);
      s.predictions.push({ belief, q, guess, value: answer.value, hit, correct: answer.correct });
      MB.screen(`<h2 class="${hit || answer.correct ? 'hit' : 'miss'}">${hit ? 'I called it.' : answer.correct ? 'You beat the bug!' : 'I missed that one.'}</h2>
        <p class="question">${q.text}</p>
        <div class="card"><p>I sealed: <b>${guess}</b></p><p>You wrote: <b>${answer.value}</b></p><p>Correct answer: <b>${q.answer}</b></p></div>
        <p class="small">Seal check: SHA-256 of “${guess}|${nonce}” gives ${print.slice(0, 24)}</p>`);
      await MB.button('Continue');
    }
  });
})(window.MB = window.MB || {});
