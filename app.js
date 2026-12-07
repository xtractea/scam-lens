/* ScamLens demo UI — wires classifier.js to the page. */
(function () {
  'use strict';
  var input = document.getElementById('input');
  var result = document.getElementById('result');
  var verdictEl = document.getElementById('verdict');
  var gaugeFill = document.getElementById('gauge-fill');
  var riskNum = document.getElementById('risk-num');
  var highlighted = document.getElementById('highlighted');
  var expl = document.getElementById('expl');
  var modelMeta = document.getElementById('model-meta');

  var EXAMPLES = [
    { label: 'Prize scam', text: 'CONGRATULATIONS! You have won a $1,000 Walmart gift card. Claim your prize now at bit.ly/win-now-99 before it expires!' },
    { label: 'Bank scam', text: 'ALERT: Your Chase account has been locked due to suspicious activity. Verify your identity immediately: chase-secure-login.com' },
    { label: 'Parcel scam', text: 'USPS: Your package could not be delivered due to an incomplete address. Update your address and pay $0.99 redelivery fee: usps-track-redelivery.com' },
    { label: 'Real bank alert', text: 'Wells Fargo Alert: A purchase of $32.18 was made at Whole Foods with your debit card ending in 9034.' },
    { label: 'Real delivery', text: 'Your Amazon order has shipped! Track your package in the Amazon app. Expected delivery: Thursday.' },
    { label: 'Real OTP code', text: 'Your Google verification code is 482 917. Do not share this code with anyone.' }
  ];

  var exWrap = document.getElementById('examples');
  EXAMPLES.forEach(function (ex) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.textContent = ex.label;
    b.addEventListener('click', function () { input.value = ex.text; analyze(); });
    exWrap.appendChild(b);
  });

  function analyze() {
    var text = input.value.trim();
    if (!text) { input.focus(); return; }
    var r = ScamLens.classify(SCAM_LENS_MODEL, text);
    var labels = { scam: 'Likely scam — do not click or reply', suspicious: 'Suspicious — verify before acting', safe: 'Looks safe' };
    var colors = { scam: '#dc2626', suspicious: '#d97706', safe: '#16a34a' };
    verdictEl.textContent = labels[r.verdict];
    verdictEl.className = 'verdict ' + r.verdict;
    gaugeFill.style.width = r.risk + '%';
    gaugeFill.style.background = colors[r.verdict];
    riskNum.textContent = 'Risk score: ' + r.risk + ' / 100';
    highlighted.innerHTML = ScamLens.highlight(text, r);
    expl.innerHTML = '';
    var items = [];
    if (r.rules.length) items = items.concat(r.rules);
    if (r.topTokens.length) items.push('Model keywords pointing to scam: ' + r.topTokens.join(', '));
    if (!items.length) items.push('No scam signals detected — wording matches ordinary legitimate messages.');
    items.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      expl.appendChild(li);
    });
    modelMeta.textContent = 'Model: Naive Bayes P(scam) = ' + r.pScam + ' (before rule adjustments) · rule points +' + r.rulePoints +
      ' · ' + r.tokens + ' words analysed · model trained on 120 messages, 634-word vocabulary.';
    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  document.getElementById('analyze').addEventListener('click', analyze);
  document.getElementById('clear').addEventListener('click', function () {
    input.value = ''; result.style.display = 'none'; input.focus();
  });
  input.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') analyze();
  });

  document.getElementById('selftest').addEventListener('click', function () {
    var out = document.getElementById('selftest-out');
    var data = (typeof SCAM_LENS_TEST !== 'undefined') ? SCAM_LENS_TEST : [];
    var correct = 0, tp = 0, fp = 0, tn = 0, fn = 0, lines = [];
    data.forEach(function (item) {
      var r = ScamLens.classify(SCAM_LENS_MODEL, item.text);
      var pred = r.risk >= 50 ? 'scam' : 'legit';
      var ok = pred === item.label;
      if (ok) correct++;
      if (item.label === 'scam' && pred === 'scam') tp++;
      if (item.label === 'legit' && pred === 'scam') fp++;
      if (item.label === 'legit' && pred === 'legit') tn++;
      if (item.label === 'scam' && pred === 'legit') fn++;
      if (!ok) lines.push('MISS [' + item.label + ' risk=' + r.risk + '] ' + item.text);
    });
    var txt = 'Held-out self-test (20 messages never used in training)\n' +
      'Accuracy: ' + correct + '/' + data.length + ' = ' + (100 * correct / data.length).toFixed(0) + '%\n' +
      'TP=' + tp + ' FP=' + fp + ' TN=' + tn + ' FN=' + fn + '\n' +
      (lines.length ? lines.join('\n') : 'No misses.');
    out.textContent = txt;
    out.style.display = 'block';
  });
})();
