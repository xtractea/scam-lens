# SLAY HACKS 2026 — Devpost submission packet for ScamLens

Prepared 2026-12-07. The project is complete and pushed. The final step —
clicking through Devpost's logged-in submission form as xtractea — needs a
live browser session (a subagent cannot do it). Everything below is
copy-paste ready for the Devpost submission form.

## Deadline (verified against official Devpost pages, 2026-12-07)

- Official schedule table (https://slayy-hacks.devpost.com/details/dates):
  **Submissions end December 25, 2026 at 5:00pm EST**
  = **December 26, 2026 06:00 Taipei (CST, UTC+8)**.
- The hackathon's main page text says "December 7, 2026: Final project
  submission deadline" and the rules repeat Dec 7, but the Devpost system
  schedule — which is what actually opens/closes submissions and which the
  rules point to ("the deadline displayed on the official Devpost submission
  page") — says Dec 25, 5:00pm EST. Judging Dec 26–30, winners announced
  Dec 31, 6:00pm EST.
- Recommendation: submit today anyway, while both readings are satisfied.

## Prize pool (official)

$5,000 cash: Grand Prize $2,000 · Runner-Up $1,200 · 3rd Place $800 ·
Best Beginner Hack $500 (plus sponsor credits/perks).

## Eligibility

Individual entry as xtractea (Taiwan, adult, independent builder). Official
page welcomes "eligible students, developers, designers, researchers,
independent builders and AI enthusiasts"; individual participation allowed.
Original work built during the event window (Nov 7 – Dec 7, 2026).

## Submission fields

**Project name:** ScamLens

**Tagline:** On-device AI that spots scam texts, emails and DMs — before you tap.

**Demo link:** https://xtractea.github.io/scam-lens/

**Source code:** https://github.com/xtractea/scam-lens (public, MIT)

**Video:** demo/scam-lens-demo.mp4 in the repo (2:00, no voice, English
subtitles, built from real screenshots). Devpost's video field expects a
video URL — upload the mp4 to YouTube (unlisted is fine) and paste that URL.
If no upload is possible, submit with the live demo link + screenshots only;
do not invent a video URL.

**Screenshots (in repo under `screenshots/`):**
- 01-home.png — landing / analyzer
- 02-prize-scam-result.png — prize scam scored 100/100 with highlighted phrases
- 03-legit-result.png — real bank alert scored safe
- 04-self-test.png — in-browser held-out self-test, 20/20

## Project description (paste into Devpost)

**Problem:** Scam texts cost victims billions every year, and the people most
at risk — older adults, new immigrants, anyone in a hurry — rarely have a
tool that explains *why* a message is dangerous. Cloud-based detectors ask
you to upload private messages to a stranger's server.

**Solution:** ScamLens is a single-page web app that scores any pasted
message and explains its verdict in plain English. Paste a suspicious SMS,
email or DM and you get a 0–100 risk score, a verdict (Likely scam /
Suspicious / Looks safe), the exact phrases highlighted in the message, and
a bullet list of the signals that raised the alarm — in under a second.

**AI implementation:** A Multinomial Naive Bayes classifier trained from
scratch (no ML libraries) on 120 hand-labelled messages — 60 scam, 60
legitimate — covering prize, bank, parcel, crypto, job and tax scams
(634-word vocabulary). A transparent rule layer adds points for link
shorteners, urgency pressure, prize language, requests for sensitive data
(seed phrases, card numbers, PINs), brand impersonation and fee-payment
demands. The trained model ships inside the page as `model.js`; the same
`classifier.js` runs in the browser and in the Node evaluation harness, so
the number quoted is the number the demo actually produces.

**Measured results (honest, small-sample):** 20/20 = 100% on a 20-message
held-out test set the model never saw in training (TP=10, FP=0, TN=10,
FN=0). The self-test runs live in the browser so anyone can reproduce it.
Training-set accuracy 120/120 is reported only as a sanity check. The
dataset is small and the README says so; this is a prototype aid, not a
substitute for verifying with the real company through its official app.

**Privacy / responsible AI:** Fully on-device. No server, no accounts, no
API keys, no data collection. Works offline — save the page and use it
anywhere. English-language messages only, for now.

**Built with:** Vanilla HTML/CSS/JS, Python (stdlib) training script, Node
evaluation harness. Zero cost: no paid APIs, no hosting fees (GitHub Pages).

## Verification evidence (all checked 2026-12-07)

- `node evaluate_js.js data/test.json` → accuracy 20/20, TP=10 FP=0 TN=10 FN=0
- `node evaluate_js.js data/train.json` → 120/120
- 6 hand-picked edge cases (link-bearing legit delivery notice, no-link bank
  scam, "won the school raffle" false-positive trap) all classified correctly
- 4 real screenshots rendered in headless Chromium (Playwright) and visually
  inspected; demo video frame at 0:45 visually inspected
- Live demo returns HTTP 200: https://xtractea.github.io/scam-lens/
- Repo returns HTTP 200: https://github.com/xtractea/scam-lens
- $0 spent: no paid services, keys or credits used anywhere
