// Beat the Bug: each habit is a bug that bets you will fall for its trap.
// Answer correctly to damage it. Fall in and it takes one of your hearts.
(function (MB) {
  const KEY = 'mindbug-bugs';
  const bugs = {
    split: ['Splitter', '#ff8a80'], straight: ['Stacker', '#8fb4ff'], signfirst: ['Sign Slipper', '#8fdcb0'], negneg: ['Gloomy Minus', '#c4a6ff'],
    powmul: ['Doubler', '#ffc46b'], leftright: ['Queue Jumper', '#7fd8e8'], distfirst: ['Half-Sharer', '#ffa6d1'], swapsub: ['Flipper', '#d3df6a']
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { return []; } };
  const art = (colour, size) => `<svg class="critter" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" fill="none" stroke="#22285a" stroke-width="3" stroke-linecap="round">
    <path d="M27 14l-6-9M37 14l6-9M20 30L8 25M19 40H6M22 49l-9 8M44 30l12-5M45 40h13M42 49l9 8"/><ellipse cx="32" cy="37" rx="15" ry="18" fill="${colour}"/>
    <circle cx="32" cy="18" r="9" fill="${colour}"/><circle cx="28" cy="17" r="1.5"/><circle cx="36" cy="17" r="1.5"/><path d="M32 28v27"/></svg>`;

  async function fight(belief) {
    const [name, colour] = bugs[belief];
    const pool = MB.templates.filter(t => belief in MB.build(t).buggy);
    let hp = 5, hearts = 3, turn = 0;
    while (hp > 0 && hearts > 0) {
      const q = MB.build(pool[turn++ % pool.length]);
      const hud = `<div class="arena">${art(colour, 84)}<div><h3>${name}</h3><div class="bar"><i style="width:${hp * 20}%"></i></div>
        <p>${'❤️'.repeat(hearts)}${'🤍'.repeat(3 - hearts)}</p><p class="small">“I bet you fall for this one.”</p></div></div>`;
      const a = await MB.ask(q, 'Beat the Bug', hud);
      const trapped = !a.correct && MB.same(a.value, q.buggy[belief]);
      if (a.correct) hp--; else hearts--;
      MB.screen(`<div class="arena ${a.correct ? 'squish' : 'gloat'}">${art(colour, 120)}</div>
        <h2 class="${a.correct ? 'hit' : 'miss'}">${a.correct ? 'Hit!' : trapped ? 'Trapped!' : 'Missed!'}</h2>
        <p class="question">${q.text}</p><p>The bug bet you would write <b class="miss">${q.buggy[belief]}</b>. You wrote <b>${a.value}</b>. Answer: <b class="hit">${q.answer}</b></p>`);
      await MB.button('Next');
    }
    if (hp === 0) { try { localStorage.setItem(KEY, JSON.stringify([...new Set(load().concat(belief))])); } catch (_) {} }
    MB.screen(`<div class="arena">${art(hp === 0 ? '#d8d8d8' : colour, 140)}</div>
      <h2>${hp === 0 ? name + ' squashed!' : name + ' got away'}</h2><p>${hp === 0 ? 'It joins your collection.' : MB.beliefs[belief].why}</p>`);
    await MB.button('Back to my bugs');
    location.reload();
  }

  window.addEventListener('DOMContentLoaded', () => {
    const caught = load();
    document.getElementById('dash').insertAdjacentHTML('beforebegin', `<section id="battle"><h2>Beat the Bug</h2>
      <p>Each mistake is a bug that bets you will fall for it. Prove it wrong 5 times before you lose 3 hearts. ${caught.length} of 8 collected.</p>
      <div class="bugs">${Object.entries(bugs).map(([b, [name, colour]]) =>
        `<button type="button" class="bugcard ${caught.includes(b) ? 'caught' : ''}" data-b="${b}">${art(colour, 62)}<b>${name}</b><small>${caught.includes(b) ? 'Squashed ★' : 'Fight'}</small></button>`).join('')}</div></section>`);
    document.querySelectorAll('.bugcard').forEach(c => c.onclick = () => fight(c.dataset.b));
  });
})(window.MB = window.MB || {});
