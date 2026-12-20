// Cross-topic prediction: learn a rule in some topics, then predict it in a
// topic this student has not yet been asked about.
(function (MB) {
  const topicsOf = belief => [...new Set(MB.templates.filter(t => belief in MB.build(t).buggy).map(t => t.topic))];
  MB.topicsOf = topicsOf;

  // Once a rule looks likely, stop asking about it in new topics, to keep them unseen.
  MB.diagnosisPool = function (history) {
    const p = MB.probabilities(history);
    const pool = MB.templates.filter(t => {
      const q = MB.build(t);
      return !Object.keys(q.buggy).some(b => p[b] > 0.8 &&
        !history.some(a => a.q.topic === t.topic && b in a.q.buggy));
    });
    return pool.length ? pool : MB.templates;
  };

  const basic = MB.pickPrediction;
  MB.pickPrediction = function (s, belief) {
    const seen = new Set(s.history.filter(a => belief in a.q.buggy).map(a => a.q.topic));
    const fresh = MB.templates.filter(t => !seen.has(t.topic) && belief in MB.build(t).buggy);
    if (!fresh.length) return basic(s, belief);
    const q = MB.build(fresh[MB.int(0, fresh.length - 1)]);
    q.newTopic = true;
    q.hint = (q.hint ? q.hint + ' · ' : '') + 'new topic for this rule';
    return q;
  };
})(window.MB = window.MB || {});
