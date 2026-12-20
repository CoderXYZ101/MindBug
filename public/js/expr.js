// Safe expression reader (no eval): turns "x^2+6x+9" into a function of x.
(function (MB) {
  function tokens(s) {
    s = s.toLowerCase().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[×·]/g, '*')
      .replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/sqrt/g, '√');
    const out = s.match(/\d+(\.\d+)?|[x√()+\-*/^]/g) || [];
    if (out.join('') !== s || !s) throw new Error('unreadable');
    return out;
  }

  MB.parse = function (text) {
    const t = tokens(text);
    let i = 0;
    const peek = () => t[i];
    const take = () => t[i++];

    function expr() {
      let a = term();
      while (peek() === '+' || peek() === '-') {
        const op = take(), l = a, r = term();
        a = op === '+' ? x => l(x) + r(x) : x => l(x) - r(x);
      }
      return a;
    }
    function term() {
      let a = unary();
      for (;;) {
        const p = peek();
        const implicit = p !== undefined && /^(\d|x|√|\()/.test(p);
        if (p !== '*' && p !== '/' && !implicit) return a;
        const op = implicit ? '*' : take(), l = a, r = unary();
        a = op === '*' ? x => l(x) * r(x) : x => l(x) / r(x);
      }
    }
    function unary() {
      if (peek() === '-') { take(); const a = unary(); return x => -a(x); }
      return power();
    }
    function power() {
      const base = primary();
      if (peek() !== '^') return base;
      take();
      const e = unary();
      return x => Math.pow(base(x), e(x));
    }
    function primary() {
      const p = take();
      if (p === undefined) throw new Error('unfinished');
      if (p === 'x') return x => x;
      if (p === '√') { const a = primary(); return x => Math.sqrt(a(x)); }
      if (p === '(') {
        const a = expr();
        if (take() !== ')') throw new Error('bracket');
        return a;
      }
      if (/^\d/.test(p)) return () => Number(p);
      throw new Error('unexpected ' + p);
    }

    const f = expr();
    if (i !== t.length) throw new Error('extra');
    return f;
  };

  // Two answers are the same if they agree at several values of x.
  MB.same = function (a, b) {
    const f = MB.parse(a), g = MB.parse(b);
    return [1.7, 2.9, 5.3].every(x => Math.abs(f(x) - g(x)) < 1e-6);
  };
})(window.MB = window.MB || {});
