# Gravewatch website

The download page for Gravewatch. Plain HTML, CSS and JavaScript, with no build step.

The game files themselves live in [gravewatch-releases](https://github.com/nextml-code/gravewatch-releases). When the page loads, `main.js` asks the GitHub API for the newest release that includes all of the full builds (`Gravewatch-macOS.zip`, `Gravewatch-linux.tar.gz`). It skips patch-only releases. It also guesses the visitor's system and points the big button at the matching file. If the lookup fails, every link falls back to the releases page.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

Every push to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`. Pages must be set to deploy from **GitHub Actions** (Settings → Pages → Source).

## Credits

Rajdhani font by Indian Type Foundry, SIL Open Font License 1.1 (`assets/fonts/Rajdhani-OFL.txt`).
