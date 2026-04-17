# Tetherpoint Capital Ventures — internal partner site

A private-feel dashboard for a small investment group. Five pages — Dashboard, Investments, Portfolio, Ideas, News — backed by encrypted JSON so the repo can live on public GitHub Pages without exposing your book.

## Stack
- Vite + React 19 + TypeScript
- Tailwind CSS (cobalt + teal on soft white; no dark mode)
- Recharts for pie / bar / area / sparkline
- Web Crypto (AES-GCM + PBKDF2-SHA256) for data encryption
- Finnhub free tier for proxy-ticker quotes and company news
- Google News RSS (via `api.allorigins.win`) for per-company headlines
- Giscus for per-idea partner discussions

## First-time setup
```bash
npm install
cp .env.example .env
# edit .env and paste your VITE_FINNHUB_KEY (free at https://finnhub.io/register)
```

Fill in real data:
```bash
# data/portfolio.raw.json and data/ideas.raw.json are gitignored — edit them freely.
npm run encrypt   # asks for the shared passphrase, writes src/data/*.enc.json
```

Then:
```bash
npm run dev       # http://localhost:5173
```

The site asks for the passphrase on first load, decrypts the bundled `.enc.json` files
in the browser, and caches the passphrase in `sessionStorage` until the tab closes.

## Quarterly mark refresh
```bash
npm run decrypt   # pulls the real JSON back to data/*.raw.json for editing
# …edit valuations, add new holdings / ideas…
npm run encrypt
git add src/data/*.enc.json
git commit -m "Q2 mark"
git push          # GitHub Action redeploys
```

## GitHub Pages deploy
1. Push this repo to GitHub (public is fine — data is encrypted).
2. Settings → Pages → Build and deployment → **Source: GitHub Actions**.
3. Settings → Secrets and variables → Actions → add:
   - `VITE_FINNHUB_KEY` (required for live proxy quotes and news)
   - `VITE_GISCUS_REPO`, `VITE_GISCUS_REPO_ID`, `VITE_GISCUS_CATEGORY`, `VITE_GISCUS_CATEGORY_ID` (once Giscus is installed)
4. Edit `vite.config.ts` or set `VITE_BASE` in the workflow if your Pages URL is not `/tetherpoint/`.
5. Push to `main` → the deploy workflow runs.

## Giscus (idea discussions)
1. Enable **Discussions** in the GitHub repo settings.
2. Install the [Giscus app](https://github.com/apps/giscus) on the repo.
3. Generate config at <https://giscus.app> and paste the four IDs into `.env` (local) and repo
   Actions secrets (for deploy). Ideas are mapped with `mapping="specific"` using
   `term = idea-<slug>`, so you'll create one Discussion per idea the first time a partner
   opens the thread.

## Security model — read this
- Data is **AES-GCM encrypted** with a 256-bit key derived via PBKDF2-SHA256 (250k
  iterations) from a shared passphrase. Only the ciphertext ships in the bundle.
- This protects against casual snooping by anyone who finds the site or the repo. It is
  **not** bank-grade: a motivated attacker with the bundle can brute-force a weak
  passphrase offline. **Pick a strong passphrase** and rotate it if a member leaves.
- The Finnhub API key is embedded in the built bundle by design — treat it as public
  (Finnhub free tier permits this) and scope the key to quotes + news.
- Raw data files in `/data` are gitignored. Never commit them.

## Project layout
```
data/                    # gitignored — raw JSON edited locally
public/                  # logo.svg, favicon.svg
scripts/                 # encrypt.mjs / decrypt.mjs
src/
  components/            # Navbar, Hero, HoldingCard, charts, NewsItem, …
  data/                  # encrypted payloads + plain members.json
  lib/                   # crypto, finnhub, googleNews, portfolio calcs
  pages/                 # Dashboard, Investments, InvestmentDetail, Portfolio, Ideas, IdeaDetail, News
  state/                 # DataContext
  App.tsx, main.tsx, index.css, types.ts
.github/workflows/       # Pages deploy
```
