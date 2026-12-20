// Everyday tools: homework step checker, exam self-checks, progress bar, last result.
(function (MB) {
  const checks = {
    split: 'Put x = 1 into both sides. If (1+3)² is not what your answer gives, redo it.',
    straight: 'Is your sum bigger than each positive fraction you added? If not, redo it.',
    signfirst: 'Count the terms in the bracket. Every one must change sign.',
    negneg: 'Count the minus signs being multiplied: even gives +, odd gives −.',
    powmul: 'Write the power out in full once: 5³ = 5 × 5 × 5.',
    leftright: 'Before you start, circle the powers, then × and ÷.',
    distfirst: 'Draw an arrow from the outside number to every term.',
    swapsub: 'Small minus big is always negative.'
  };

  // Progress bar on "Question 3 of 12".
  const ask = MB.ask;
  MB.ask = function (q, heading, extra) {
    const m = /(\d+) of (\d+)/.exec(heading);
    const bar = m ? `<div class="bar"><i style="width:${100 * (m[1] - 1) / m[2]}%"></i></div>` : '';
    return ask(q, heading, bar + (extra || ''));
  };

  // Before the report: an exam checklist for the habits found, saved on this device only.
  MB.steps.splice(MB.steps.length - 1, 0, async function examCard(s) {
    const found = MB.suspects(s.history).map(x => x[0]);
    if (!found.length) return;
    MB.screen(`<h2>Your exam checklist</h2><p>Screenshot this and use it before you hand in a paper.</p>` +
      found.map(b => `<div class="card"><h3>${MB.beliefs[b].name}</h3><p>${checks[b]}</p></div>`).join(''));
    await MB.button('Continue');
  });

  // Is this step of working right? Test both lines with several values of x.
  MB.checkStep = function (before, after) {
    const f = MB.parse(before), g = MB.parse(after);
    for (const x of [1, 2, 3, 5]) {
      const a = f(x), b = g(x);
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      if (Math.abs(a - b) > 1e-6) return { ok: false, x, a, b };
    }
    return { ok: [1.7, 2.9, 5.3].every(x => Math.abs(f(x) - g(x)) < 1e-6) };
  };

  // Turn typed or scanned working into one expression per step.
  MB.lines = text => text.split(/[\n=]/).map(l => l.trim()).filter(Boolean);

  // Repair common reading mistakes: x2 or x"2 really means x^2.
  MB.clean = text => text.toLowerCase().replace(/[—–]/g, '-')
    .replace(/["'’‘“”°]+\s*(?=\d)/g, '^').replace(/(x|\))[ \t]*(?=[23](?!\d))/g, '$1^').trim();

  // Load the open-source text reader only when a photo is chosen. It runs on the device.
  function reader() {
    if (window.Tesseract) return Promise.resolve();
    return new Promise((ok, fail) => {
      const tag = document.createElement('script');
      tag.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      tag.onload = ok; tag.onerror = fail;
      document.head.appendChild(tag);
    });
  }

  function checker() {
    MB.screen(`<h2>Check my homework</h2>
      <label for="photo">1. Add a photo (optional)</label>
      <input type="file" id="photo" accept="image/*">
      <img id="preview" alt="Your homework" hidden>
      <p id="status" class="small" role="status">Printed text reads best. Handwriting is often read wrongly, so check it or just type.</p>
      <form autocomplete="off">
        <label for="work">2. Your working, one step per line</label>
        <textarea id="work" rows="5" placeholder="(x+3)^2&#10;x^2+9"></textarea>
        <p class="small">Type powers as ^ (x^2).</p>
        <button class="primary">Check my steps</button>
      </form><div id="out" role="status"></div><a class="small" href="./">← Back to dashboard</a>`);
    const $ = id => document.getElementById(id);
    $('photo').onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      $('preview').src = URL.createObjectURL(file);
      $('preview').hidden = false;
      $('status').textContent = 'Reading your photo on this device…';
      try {
        await reader();
        const result = await window.Tesseract.recognize(file, 'eng');
        const text = MB.clean(result.data.text);
        if (text) $('work').value = text;
        $('status').textContent = text ? 'Check every line below against your photo, especially powers and signs.'
          : 'I could not read it. Please type your steps.';
      } catch (_) {
        $('status').textContent = 'The text reader did not load. Please type your steps.';
      }
    };
    document.querySelector('#app form').onsubmit = e => {
      e.preventDefault();
      const steps = MB.lines($('work').value), round = n => Math.round(n * 1000) / 1000;
      if (steps.length < 2) { $('out').innerHTML = '<p class="error">Write at least two steps.</p>'; return; }
      let html = '';
      for (let i = 1; i < steps.length; i++) {
        const pair = `Step ${i}: ${steps[i - 1].replace(/</g, '&lt;')} → ${steps[i].replace(/</g, '&lt;')}`;
        try {
          const r = MB.checkStep(steps[i - 1], steps[i]);
          const letter = /x/i.test(steps[i - 1] + steps[i]);
          html += r.ok ? `<div class="card"><b class="hit">✓ ${pair}</b></div>`
            : `<div class="card"><b class="miss">✗ ${pair}</b><br>${r.x === undefined ? 'These differ for some values of x.'
                : `${letter ? `When x = ${r.x}, the` : 'The'} first line is ${round(r.a)} but the next is ${round(r.b)}.`}</div>`;
        } catch (_) {
          html += `<div class="card">? ${pair}<br><span class="small">I could not read this step.</span></div>`;
        }
      }
      $('out').innerHTML = html;
    };
  }

  if (typeof document === 'undefined') return;
  window.addEventListener('DOMContentLoaded', () => { document.getElementById('checker').onclick = checker; });
})(window.MB = window.MB || {});
