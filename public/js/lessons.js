// Fix-it lesson for each rule found, a retest, and the session report.
(function (MB) {
  const examples = {
    split: ['(1 + 3)² = 4² = 16', '1² + 3² = 10'],
    straight: ['1/2 + 1/2 = 1', '(1+1)/(2+2) = 1/2'],
    signfirst: ['10 − (3 − 1) = 10 − 2 = 8', '10 − 3 − 1 = 6'],
    negneg: ['(−2) × (−3) = +6', '−6'],
    powmul: ['5² = 5 × 5 = 25', '5 × 2 = 10'],
    leftright: ['2 + 3 × 4 = 2 + 12 = 14', '5 × 4 = 20'],
    distfirst: ['2 × (3 + 4) = 2 × 7 = 14', '6 + 4 = 10'],
    swapsub: ['3 − 8 = −5', '5']
  };

  MB.steps.push(async function lessons(s) {
    s.fixed = {};
    for (const [belief] of MB.suspects(s.history)) {
      const info = MB.beliefs[belief], [right, wrong] = examples[belief];
      MB.screen(`<p class="step">Fix it</p><h2>${info.name}</h2><p>${info.why}</p>
        <div class="card"><p class="hit">True: ${right}</p><p class="miss">The rule gives: ${wrong}</p></div>`);
      await MB.button('Test me');
      const pool = MB.templates.filter(t => belief in MB.build(t).buggy);
      let good = 0;
      for (let i = 0; i < 3; i++) {
        const q = MB.build(pool[(i + MB.int(0, pool.length - 1)) % pool.length]);
        const a = await MB.ask(q, `Retest ${i + 1} of 3`);
        if (a.correct) good++;
        MB.screen(`<h2 class="${a.correct ? 'hit' : 'miss'}">${a.correct ? 'Correct' : 'Not yet'}</h2>
          <p class="question">${q.text}</p><div class="card"><p>You wrote: <b>${a.value}</b></p><p>Correct answer: <b>${q.answer}</b></p></div>`);
        await MB.button('Continue');
      }
      s.fixed[belief] = good;
    }
  });

  MB.steps.push(async function report(s) {
    const preds = s.predictions || [];
    const hits = preds.filter(p => p.hit).length;
    const rows = Object.entries(s.fixed).map(([b, good]) =>
      `<div class="card"><b>${MB.beliefs[b].name}</b><br><span class="${good === 3 ? 'hit' : 'miss'}">${good} of 3 on the retest</span></div>`).join('');
    MB.screen(`<h2>Your report</h2>
      <div class="stats">
        <div class="card"><b>${s.history.filter(a => a.correct).length}/${s.history.length}</b>correct before lessons</div>
        <div class="card"><b>${preds.length ? hits + '/' + preds.length : '–'}</b>predictions hit</div>
        <div class="card"><b>${preds.filter(p => p.q.newTopic && p.hit).length}</b>hits in a new topic</div>
      </div>${rows || '<p>No clear wrong rule this time.</p>'}`);
    await MB.button('Finish');
  });
})(window.MB = window.MB || {});
