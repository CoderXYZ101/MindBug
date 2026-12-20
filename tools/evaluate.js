// Tests the model on SIMULATED students (not real people). Run: node tools/evaluate.js
global.window = { addEventListener() {} };
['expr', 'questions', 'topics', 'engine', 'predict', 'cross'].forEach(f => {
  if (f === 'predict') window.MB.steps = [];
  require(`../public/js/${f}.js`);
});
const MB = window.MB;

const SLIP = 0.08, STUDENTS = 100;   // 8% random slips
const beliefs = Object.keys(MB.beliefs);

function answer(q, bug) {
  if (Math.random() < SLIP) return '999';
  return bug in q.buggy ? q.buggy[bug] : q.answer;
}

let found = 0, extra = 0, clean = 0, cleanFlagged = 0, preds = 0, hits = 0, crossN = 0, crossHit = 0;
for (let i = 0; i < STUDENTS; i++) {
  const bug = i % 9 === 8 ? null : beliefs[i % 9];
  const s = { history: [] };
  for (let n = 0; n < 12; n++) {
    const q = MB.nextTemplate(s.history, MB.diagnosisPool(s.history));
    const value = answer(q, bug);
    s.history.push({ q, value, correct: MB.same(value, q.answer) });
  }
  const sus = MB.suspects(s.history).map(x => x[0]);
  if (!bug) { clean++; if (sus.length) cleanFlagged++; continue; }
  if (sus[0] === bug) found++;
  extra += sus.filter(b => b !== bug).length;
  if (!sus.length) continue;
  const q = MB.pickPrediction(s, sus[0]);
  const hit = MB.same(answer(q, bug), q.buggy[sus[0]]);
  preds++; if (hit) hits++;
  if (q.newTopic) { crossN++; if (hit) crossHit++; }
}
const pct = (a, b) => b ? `${Math.round(100 * a / b)}% (${a}/${b})` : 'n/a';
console.log(`Simulated students: ${STUDENTS}, slip rate ${SLIP * 100}%`);
console.log('Correct rule ranked first:', pct(found, STUDENTS - clean));
console.log('Extra wrong flags per student with a rule:', (extra / (STUDENTS - clean)).toFixed(2));
console.log('Students with no rule who were flagged:', pct(cleanFlagged, clean));
console.log('Next-answer prediction hit:', pct(hits, preds));
console.log('Prediction in an unseen topic hit:', pct(crossHit, crossN));
