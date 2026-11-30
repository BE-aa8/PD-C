# Security lock-down before submission (Claude)

## Context
Andrew asked to make sure everything that should be secure is secure: no passwords, the API-key budget locked. The repo
is public, so anything committed, in any branch or in history, is world-readable. A read-only review is already done.

**Already fine (verified, read-only):**
- **No secrets in any branch or in history.** I scanned `git log --all -p` for Google/AI-Studio keys (`AIza…`),
  OpenAI/Anthropic keys, GitHub tokens, Slack tokens, AWS keys, private-key blocks and `password=`. There were 0 hits, and
  no `.env`, key, pem, credentials or token files were ever committed.
- **The Gemini key exists only as the repository secret `GEMINI_API_KEY`.** GitHub never shows a secret's value again
  and never gives secrets to fork pull requests. `ci.yml` uses no secrets, and its top-level permissions are
  `contents: read`.
- **`gemini-build.yml` runs only by manual `workflow_dispatch`**, so only people with write access can start it. The
  free-text message is passed through `env:`, not pasted into the shell, so it can't inject commands.
- **The repo-side spending guard already blocks new Gemini runs.** The estimated total in `costs.tsv` is $46.28 against
  `BUDGET_USD` of 20, so `run-gemini.sh` refuses everything except the free `models` listing. The estimates are
  deliberately high; Andrew's actual spend was about $5.
- **The site has no trackers or forms and collects no data.** YouTube loads only on click, from youtube-nocookie.com.

**Issues found:**
1. **Medium: the real budget lock isn't in the repo.** Anyone holding the key could spend on Andrew's Google account. The
   only real locks are in Google AI Studio / Cloud billing and on GitHub, and only Andrew can change those.
2. **Medium: the CDN scripts have no Subresource Integrity.** KaTeX, Plotly and three.js load from jsDelivr / cdn.plot.ly
   without `integrity=`. If a CDN were compromised, it could run code on the site.
3. **Low: one public commit carries Andrew's personal email.** The initial commit `ea7f891`, made on GitHub on
   2026-09-08, has a personal Gmail address as its author email. Removing it would mean rewriting all of history: every
   commit hash cited in the docs would change, and `main` would need a force-push. **I won't do that.** It's a decision
   for Andrew, and the better fix is GitHub's email-privacy settings for the future.
4. **Low:** `.gitignore` covers only `.env` and `*.key`.

## Changes (in the repo)
1. **`.github/workflows/gemini-build.yml`:** set `BUDGET_USD: "0"`, with the comment "project complete (2026-11-30):
   all paid Gemini runs disabled". `run-gemini.sh` then refuses any paid stage, even if someone raises the cost
   estimates or resets `costs.tsv`. Nothing else changes; `site/gemini/` and `docs/gemini-build/` stay untouched.
2. **SRI on the CDN assets in `site/index.html`:**
   - Compute `sha384` hashes from the identical npm packages in the scratchpad (katex 0.16.11, plotly.js-dist-min
     2.35.2, three 0.170.0: the versions match the URLs).
   - Add `integrity` + `crossorigin="anonymous"` to the KaTeX CSS and JS and to the Plotly script.
   - Add an `"integrity"` map to the import map for `three.module.min.js` and `OrbitControls.js`. Browsers without
     import-map integrity support simply ignore it.
   - **Safety net:** a new CI step, before deploy, fetches each CDN URL and checks its hash against `index.html`. A
     mismatch fails CI, so a wrong hash can't go live. The live-site tests then confirm the real CDNs load.
3. **`.gitignore`:** add `.env.*`, `*.pem`, `*.p12`, `credentials*.json`, `service-account*.json`, `secrets.*`,
   `.claude/settings.local.json`.
4. **`docs/PROJECT_STATUS.md`:** a short "Security" section listing what was checked and the steps Andrew must take.
   Process log Part 29 (prompt 49). Save this plan as `docs/plan-security-claude.md`.
5. Commit to `claude/site-build`, fast-forward `main`, and watch CI including the live-site tests.

## Steps only Andrew can do (checklist in the final reply)
1. **Google AI Studio** (aistudio.google.com → API keys): if the key isn't needed any more (it may be shared with the
   separations repo), **delete it**. That is the definitive lock. Otherwise, **set a spending cap or budget alert** for its
   Cloud project in Google Cloud Billing.
2. **GitHub repo → Settings → Secrets and variables → Actions:** delete `GEMINI_API_KEY` once it's no longer used.
3. **GitHub repo → Settings → Code security:** turn on **Secret scanning** and **Push protection** (free for public
   repos).
4. **GitHub account → Settings → Emails:** turn on "Keep my email addresses private" and "Block command line pushes that
   expose my email". The one existing commit stays unless Andrew explicitly asks for a history rewrite.

## Verification
- Re-run the secret scan after the commit.
- `npm test`, the content, a11y and smoke tests locally (CDNs stubbed with the same npm files, so the hashes must
  match).
- A local check that every `integrity` value equals the sha384 of the file it points to.
- CI green: the new pre-deploy SRI check, and the live-site tests with the real CDNs.
