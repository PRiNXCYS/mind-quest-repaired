# Mind Quest: World 6 — Debugging Zone

Standalone browser version of Mind Quest. It uses plain HTML, CSS, and JavaScript and has no install step.

## Run locally

From this directory, run:

```powershell
python -m http.server 3000
```

Then open `http://localhost:3000`.

Progress is stored in this browser's local storage. Correct answers can be replayed without earning duplicate XP or stars; the submit control blocks duplicate checks while an answer is being evaluated.

## Deploy to Cloudflare

This folder includes `wrangler.jsonc` for the `mind-quest` Worker with static assets. After authenticating with Wrangler (`npx wrangler login`), deploy it with:

```powershell
npx wrangler deploy
```

The default URL is <https://mind-quest.princeajycuyos28.workers.dev/>.
