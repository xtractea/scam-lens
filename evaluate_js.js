#!/usr/bin/env node
/* Evaluate the full ScamLens classifier (NB + rules) on held-out data.
 * Usage: node evaluate_js.js [data/test.json]
 * Prints accuracy + confusion matrix. This is the single source of truth
 * for the accuracy number quoted in the README / Devpost submission.
 */
const fs = require('fs');
const model = require('./model.js');
const ScamLens = require('./classifier.js');

const file = process.argv[2] || './data/test.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
let correct = 0;
const conf = { tp: 0, fp: 0, tn: 0, fn: 0 };
const misses = [];
data.forEach((item) => {
  const r = ScamLens.classify(model, item.text);
  const pred = r.risk >= 50 ? 'scam' : 'legit';
  const ok = pred === item.label;
  if (ok) correct += 1;
  if (item.label === 'scam' && pred === 'scam') conf.tp += 1;
  if (item.label === 'legit' && pred === 'scam') conf.fp += 1;
  if (item.label === 'legit' && pred === 'legit') conf.tn += 1;
  if (item.label === 'scam' && pred === 'legit') conf.fn += 1;
  if (!ok) misses.push({ label: item.label, risk: r.risk, text: item.text });
});
console.log(`file: ${file}  n=${data.length}`);
console.log(`accuracy: ${correct}/${data.length} = ${(correct / data.length).toFixed(3)}`);
console.log(`confusion: TP=${conf.tp} FP=${conf.fp} TN=${conf.tn} FN=${conf.fn}`);
if (misses.length) {
  console.log('misses:');
  misses.forEach((m) => console.log(`  [${m.label} risk=${m.risk}] ${m.text}`));
}
