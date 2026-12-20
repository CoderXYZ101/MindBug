// Question templates. Each one says what a correct student writes, and what a
// student following a particular wrong rule ("belief") would write instead.
(function (MB) {
  MB.topics = { integers: 'Integers and signs' };
  MB.templates = [];
  MB.int = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

  MB.add = function (id, topic, make) { MB.templates.push({ id, topic, make }); };

  // Build one fresh question; retry until every wrong rule gives a different answer.
  MB.build = function (tpl) {
    for (let n = 0; n < 50; n++) {
      const q = tpl.make(MB.int);
      if (Object.values(q.buggy).every(b => !MB.same(b, q.answer))) {
        return Object.assign(q, { id: tpl.id, topic: tpl.topic });
      }
    }
    throw new Error('no distinct question for ' + tpl.id);
  };

  MB.add('int-order', 'integers', r => {
    const c = r(2, 9), a = r(2, 9), b = r(3, 9);
    return { text: `${c} + ${a} × ${b}`, answer: `${c + a * b}`, buggy: { leftright: `${(c + a) * b}` } };
  });
  MB.add('int-minus-bracket', 'integers', r => {
    const c = r(2, 6), b = c + r(1, 6), a = b + r(2, 9);
    return { text: `${a} − (${b} − ${c})`, answer: `${a - b + c}`, buggy: { signfirst: `${a - b - c}` } };
  });
  MB.add('int-neg-times', 'integers', r => {
    const a = r(2, 9), b = r(2, 9);
    return { text: `(−${a}) × (−${b})`, answer: `${a * b}`, buggy: { negneg: `-${a * b}` } };
  });
  MB.add('int-small-minus', 'integers', r => {
    const a = r(2, 8), b = a + r(2, 9);
    return { text: `${a} − ${b}`, answer: `${a - b}`, buggy: { swapsub: `${b - a}` } };
  });
  MB.add('int-distribute', 'integers', r => {
    const a = r(2, 6), b = r(2, 9), c = r(2, 9);
    return { text: `${a} × (${b} + ${c})`, answer: `${a * (b + c)}`, buggy: { distfirst: `${a * b + c}` } };
  });
  MB.add('int-square', 'integers', r => {
    const a = r(3, 12);
    return { text: `${a}²`, answer: `${a * a}`, buggy: { powmul: `${a * 2}` } };
  });
})(window.MB = window.MB || {});
