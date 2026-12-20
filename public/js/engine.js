// MindBug AI: a Bayesian model. For each wrong rule it keeps the probability
// that this student is following it, and picks the next question to learn most.
(function (MB) {
  MB.beliefs = {
    split: { name: 'Do it to each part separately', why: 'Squares, roots and "one over" do not share themselves across a + sign.' },
    straight: { name: 'Add the tops and add the bottoms', why: 'Fractions need a common denominator before the tops can be added.' },
    signfirst: { name: 'The minus only changes the first term', why: 'A minus outside a bracket flips the sign of every term inside.' },
    negneg: { name: 'Negative times negative stays negative', why: 'Two negative signs multiply to a positive.' },
    powmul: { name: 'A power means multiply by the power', why: 'A square means a number times itself, not times 2.' },
    leftright: { name: 'Always work left to right', why: 'Powers come first, then × and ÷, then + and −.' },
    distfirst: { name: 'Share with the first term only', why: 'The number outside reaches every term in the group.' },
    swapsub: { name: 'Take the smaller number from the bigger one', why: 'Order matters: a − b is not b − a.' }
  };

  const PRIOR = 0.15;
  // How much more likely each observation is if the student holds the rule.
  const MATCHES_RULE = 40;   // wrote exactly what the rule predicts
  const CORRECT = 0.17;      // answered correctly where the rule would fail

  MB.probabilities = function (history) {
    const p = {};
    for (const b in MB.beliefs) {
      let odds = PRIOR / (1 - PRIOR);
      for (const a of history) {
        const wrong = a.q.buggy[b];
        if (wrong === undefined) continue;
        if (MB.same(a.value, wrong)) odds *= MATCHES_RULE;
        else if (a.correct) odds *= CORRECT;
      }
      p[b] = odds / (1 + odds);
    }
    return p;
  };

  // Choose the question whose rules we are least sure about.
  MB.nextTemplate = function (history, pool) {
    const p = MB.probabilities(history);
    const asked = {}, used = {};
    for (const a of history) {
      used[a.q.id] = (used[a.q.id] || 0) + 1;
      for (const b in a.q.buggy) asked[b] = (asked[b] || 0) + 1;
    }
    let best, top = -1;
    for (const t of pool || MB.templates) {
      const q = MB.build(t);
      let score = 0;
      for (const b in q.buggy) score += p[b] * (1 - p[b]) / (1 + (asked[b] || 0));
      score = score / (1 + 3 * (used[t.id] || 0)) + Math.random() * 0.01;
      if (score > top) { top = score; best = q; }
    }
    return best;
  };

  MB.suspects = history => Object.entries(MB.probabilities(history))
    .filter(([, v]) => v >= 0.5).sort((a, b) => b[1] - a[1]);

  if (!MB.screen) return; // running in the Node checks

  MB.QUESTIONS = 12;
  MB.steps = [
    async function diagnose(s) {
      for (let i = 0; i < MB.QUESTIONS; i++) {
        s.history.push(await MB.ask(MB.nextTemplate(s.history, MB.diagnosisPool && MB.diagnosisPool(s.history)), `Question ${i + 1} of ${MB.QUESTIONS}`));
      }
    },
    async function results(s) {
      const found = MB.suspects(s.history);
      const right = s.history.filter(a => a.correct).length;
      MB.screen(`<h2>Diagnosis</h2><p class="small">${right} of ${s.history.length} correct</p>` + (found.length
        ? found.map(([b, v]) => `<div class="card"><h3>${MB.beliefs[b].name}</h3>
            <div class="meter"><i style="width:${Math.round(v * 100)}%"></i></div>
            <p class="small">${Math.round(v * 100)}% likely, by the model</p>${s.history
              .filter(a => a.q.buggy[b] !== undefined && MB.same(a.value, a.q.buggy[b]))
              .slice(0, 2).map(a => `<p class="small">You wrote <b>${a.value}</b> for ${a.q.text}</p>`).join('')}</div>`).join('')
        : '<p>No clear wrong rule found. Nice work.</p>') + `<details><summary>Why the model thinks this: all 8 rules</summary>${
        Object.entries(MB.probabilities(s.history)).sort((a, b) => b[1] - a[1]).map(([b, v]) =>
          `<div class="odds"><span>${MB.beliefs[b].name}</span><div class="meter"><i style="width:${Math.round(v * 100)}%"></i></div><span>${Math.round(v * 100)}%</span></div>`).join('')
      }<p class="small">Each rule starts at 15%. A matching wrong answer raises it; a correct answer where the rule would fail lowers it.</p></details>`);
      await MB.button('Continue');
    }
  ];
})(window.MB = window.MB || {});
