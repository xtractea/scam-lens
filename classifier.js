/* ScamLens classifier — DOM-free, shared by the browser demo (app.js)
 * and the Node evaluation harness (evaluate_js.js).
 * Model: Multinomial Naive Bayes (trained by train.py) + transparent rule layer.
 * Tokenizer contract must match train.py exactly.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.ScamLens = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function tokenize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .split(' ')
      .filter(function (t) { return t.length >= 3 && !/^\d+$/.test(t); });
  }

  var SHORTENERS = ['bit.ly', 'tinyurl', 't.me', 'goo.gl', 'ow.ly', 'is.gd', 'cutt.ly', 'rebrand.ly'];
  var LINK_RE = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|co|me|xyz|top|info|click|link|online|site|store|app)\b)/i;
  var URGENCY = ['immediately', 'urgent', 'expires', 'within 24 hours', 'act now',
    'final notice', 'limited time', 'before midnight', 'today only', 'last chance'];
  var PRIZE = ['won', 'winner', 'prize', 'gift card', 'lottery', 'claim your',
    'congratulations', 'congrats', 'free cruise', 'jackpot'];
  var SENSITIVE = ['seed phrase', 'recovery phrase', 'card number', 'pin', 'ssn',
    'bank details', 'gift cards', 'social security', 'full card'];
  var BRANDS = ['chase', 'bank of america', 'hsbc', 'wells fargo', 'paypal', 'apple',
    'irs', 'hmrc', 'usps', 'fedex', 'dhl', 'ups', 'amazon', 'coinbase', 'binance',
    'citibank', 'microsoft', 'google', 'visa', 'mastercard'];
  var ACCOUNT_ALARM = ['locked', 'suspended', 'limited', 'closed', 'verify', 'verification',
    'unusual', 'suspicious', 'frozen', 'compromised', 'blocked'];

  function rulePoints(text, lower) {
    var points = 0;
    var triggered = [];
    var hasLink = LINK_RE.test(lower);
    var shortener = SHORTENERS.some(function (s) { return lower.indexOf(s) !== -1; });
    if (shortener) { points += 25; triggered.push('Uses a link shortener (bit.ly / tinyurl / t.me)'); }
    else if (hasLink) { points += 15; triggered.push('Contains a link asking you to click'); }

    var urg = URGENCY.filter(function (p) { return lower.indexOf(p) !== -1; });
    if (urg.length) { points += Math.min(16, 8 * urg.length); triggered.push('Urgency pressure: ' + urg.join(', ')); }

    var prz = PRIZE.filter(function (p) { return lower.indexOf(p) !== -1; });
    if (prz.length) { points += Math.min(15, 5 * prz.length); triggered.push('Prize / winnings language: ' + prz.join(', ')); }

    var sen = SENSITIVE.filter(function (p) { return lower.indexOf(p) !== -1; });
    if (sen.length) { points += 20; triggered.push('Asks for sensitive data: ' + sen.join(', ')); }

    var brandHit = BRANDS.some(function (b) { return lower.indexOf(b) !== -1; });
    var alarmHit = ACCOUNT_ALARM.some(function (a) { return lower.indexOf(a) !== -1; });
    if (brandHit && alarmHit) { points += 10; triggered.push('Impersonates a known brand with an account alarm'); }

    if (/\bpay\b/.test(lower) && /\b(fee|deposit|\$)/.test(lower)) {
      points += 10; triggered.push('Asks you to pay a fee or deposit');
    }
    return { points: Math.min(points, 40), triggered: triggered };
  }

  function topTokens(model, tokens, n) {
    var scored = tokens.map(function (t) {
      var s = (model.log_prob.scam[t] !== undefined ? model.log_prob.scam[t] : model.log_prob.scam['<UNK>']);
      var l = (model.log_prob.legit[t] !== undefined ? model.log_prob.legit[t] : model.log_prob.legit['<UNK>']);
      return { token: t, diff: s - l };
    });
    scored.sort(function (a, b) { return b.diff - a.diff; });
    var seen = {};
    var out = [];
    scored.forEach(function (x) {
      if (out.length < n && x.diff > 0.3 && !seen[x.token]) { seen[x.token] = 1; out.push(x.token); }
    });
    return out;
  }

  function classify(model, text) {
    var tokens = tokenize(text);
    var logScam = model.log_prior.scam;
    var logLegit = model.log_prior.legit;
    tokens.forEach(function (t) {
      logScam += (model.log_prob.scam[t] !== undefined ? model.log_prob.scam[t] : model.log_prob.scam['<UNK>']);
      logLegit += (model.log_prob.legit[t] !== undefined ? model.log_prob.legit[t] : model.log_prob.legit['<UNK>']);
    });
    // Log-softmax for P(scam)
    var m = Math.max(logScam, logLegit);
    var pScam = 1 / (1 + Math.exp(-(logScam - logLegit)));
    void m;
    var lower = String(text || '').toLowerCase();
    var rules = rulePoints(text, lower);
    var risk = Math.max(0, Math.min(100, Math.round(100 * pScam + rules.points)));
    var verdict = risk >= 70 ? 'scam' : (risk >= 40 ? 'suspicious' : 'safe');
    return {
      risk: risk,
      pScam: Math.round(pScam * 1000) / 1000,
      verdict: verdict,
      rules: rules.triggered,
      rulePoints: rules.points,
      topTokens: topTokens(model, tokens, 5),
      tokens: tokens.length
    };
  }

  function highlight(text, result) {
    // Escape HTML, then wrap suspicious phrases / top tokens in <mark>.
    var esc = String(text || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    var phrases = [];
    result.rules.forEach(function (r) {
      var m = r.match(/: (.+)$/);
      if (m) m[1].split(', ').forEach(function (p) { phrases.push(p); });
    });
    result.topTokens.forEach(function (t) { phrases.push(t); });
    phrases.sort(function (a, b) { return b.length - a.length; });
    phrases.forEach(function (p) {
      if (!p) return;
      var re = new RegExp('(' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      esc = esc.replace(re, '<mark>$1</mark>');
    });
    return esc;
  }

  return { tokenize: tokenize, classify: classify, highlight: highlight, rulePoints: rulePoints };
});
