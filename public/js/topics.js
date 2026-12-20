// Fractions, powers and roots, and algebra.
(function (MB) {
  Object.assign(MB.topics, { fractions: 'Fractions', powers: 'Powers and roots', algebra: 'Algebra' });
  const add = MB.add;

  add('frac-add', 'fractions', r => {
    const b = r(2, 5), d = b + r(1, 4), a = r(1, b), c = r(1, d - 1);
    return { text: `${a}/${b} + ${c}/${d}`, hint: 'Answer as a fraction', answer: `${a * d + c * b}/${b * d}`,
      buggy: { straight: `${a + c}/${b + d}` } };
  });
  add('frac-over-sum', 'fractions', r => {
    const a = r(2, 6), b = r(a + 1, 9);
    return { text: `1 / (${a} + ${b})`, hint: 'Answer as a fraction', answer: `1/${a + b}`, buggy: { split: `1/${a}+1/${b}` } };
  });
  add('frac-share', 'fractions', r => {
    const c = r(2, 6), a = c * r(2, 5), b = c * r(2, 5);
    return { text: `(${a} + ${b}) / ${c}`, answer: `${(a + b) / c}`, buggy: { distfirst: `${a / c + b}` } };
  });

  add('pow-root', 'powers', r => {
    const [a, b, c] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]][r(0, 4)];
    return { text: `√(${a * a} + ${b * b})`, answer: `${c}`, buggy: { split: `${a + b}` } };
  });
  add('pow-cube', 'powers', r => {
    const a = r(3, 6);
    return { text: `${a}³`, answer: `${a ** 3}`, buggy: { powmul: `${a * 3}` } };
  });
  add('pow-neg', 'powers', r => {
    const a = r(3, 9);
    return { text: `(−${a})²`, answer: `${a * a}`, buggy: { negneg: `-${a * a}` } };
  });
  add('pow-order', 'powers', r => {
    const a = r(2, 6), b = r(3, 6);
    return { text: `${a} + ${b}²`, answer: `${a + b * b}`, buggy: { leftright: `${(a + b) ** 2}` } };
  });

  const expand = (q) => Object.assign(q, { hint: 'Expand (no brackets)', noBrackets: true });
  add('alg-square', 'algebra', r => {
    const a = r(2, 9);
    return expand({ text: `(x + ${a})²`, answer: `x^2+${2 * a}x+${a * a}`, buggy: { split: `x^2+${a * a}` } });
  });
  add('alg-distribute', 'algebra', r => {
    const a = r(2, 7), b = r(2, 9);
    return expand({ text: `${a}(x + ${b})`, answer: `${a}x+${a * b}`, buggy: { distfirst: `${a}x+${b}` } });
  });
  add('alg-minus', 'algebra', r => {
    const a = r(2, 9);
    return expand({ text: `−(x − ${a})`, answer: `-x+${a}`, buggy: { signfirst: `-x-${a}` } });
  });
  add('alg-neg', 'algebra', r => {
    const a = r(2, 6), b = r(2, 9);
    return expand({ text: `−${a}(x − ${b})`, answer: `-${a}x+${a * b}`, buggy: { negneg: `-${a}x-${a * b}` } });
  });
  add('alg-fractions', 'algebra', r => {
    const a = r(2, 4), b = a + r(1, 3);
    return { text: `x/${a} + x/${b}`, hint: 'Simplify', answer: `${a + b}x/${a * b}`, buggy: { straight: `2x/${a + b}` } };
  });
  add('alg-power', 'algebra', r => {
    const n = r(3, 5);
    return { text: Array(n).fill('x').join(' × '), hint: 'Simplify', answer: `x^${n}`, buggy: { powmul: `${n}x` } };
  });
  add('alg-order', 'algebra', r => {
    const a = r(2, 6), b = r(2, 7);
    return { text: `${a} + ${b} × x`, hint: 'Simplify', answer: `${a}+${b}x`, buggy: { leftright: `${a + b}x` } };
  });
  add('alg-subtract', 'algebra', r => {
    const a = r(2, 6), b = a + r(2, 8);
    return { text: `x + ${a} − ${b}`, hint: 'Simplify', answer: `x-${b - a}`, buggy: { swapsub: `x+${b - a}` } };
  });
})(window.MB = window.MB || {});
