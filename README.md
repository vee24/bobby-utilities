# Vee24 tools

A static GitHub Pages site: a home page that lists every tool, and one folder per tool. There's no backend and no npm packages. A GitHub Action rebuilds the list on every push to `main`.

## Layout

```
index.html                  Home page. Reads tools.json and shows a card per tool.
tools/<name>/index.html     One folder per tool. Add more folders to add tools.
tools/_template/            Starter page. Folders starting with _ are not published.
build-index.mjs             Builds _site/ and writes tools.json (Node 18+, no packages).
.github/workflows/pages.yml Runs the build and deploys _site/ to GitHub Pages.
```

## Add a tool

1. Copy `tools/_template` to `tools/<new-name>` (lower case with hyphens; this becomes the URL).
2. In its `index.html`, set:
   - `<title>`: the card's name.
   - `<meta name="description">`: one sentence for the card.
   - `<meta name="tool:category">`: the heading the card sits under.
   - optional `<meta name="tool:order">`: sorts cards within a category, lowest first.
3. Push to `main`. The home page lists it about a minute later.

The build fails, and nothing is deployed, if a tool has no title or description.

## Rules for tools

- Keep data in the visitor's browser: no uploads, no server calls, no analytics.
- Put only made-up sample data in the code, never a client's figures.
- The site is public unless the organisation is on GitHub Enterprise Cloud with private Pages.

## First-time set-up

1. Create an empty repository on GitHub (no README, no licence), for example `vee24-tools`.
2. In this folder:
   ```
   git init -b main
   git add .
   git commit -m "Add tools site with chatbot weekly report"
   git remote add origin https://github.com/<org>/<repo>.git
   git push -u origin main
   ```
3. On GitHub, open the repository's **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Open the **Actions** tab, wait for "Build and deploy site" to finish, and open the URL it shows: `https://<org>.github.io/<repo>/`.

## Preview locally

```
node build-index.mjs
py -3 -m http.server 8766 --directory _site
```

Then open http://localhost:8766. Opening `index.html` straight from disk won't load the tool list.

## The chatbot weekly report

`tools/chatbot-report/index.html` is a copy of the Claude artifact "Chatbot weekly report". The master lives in the vee24_data workspace at `use-cases/bot-comparison/weekly-report-20261211/csv-report-page/index.html`. This copy differs in three places: the description and category tags, and the "All tools" link. When the master changes, copy it here again and reapply those lines.

Outside Claude, the PDF and template CSV download straight to the browser, so anyone with the link can export.

External loads: jsPDF 2.5.1 from cdnjs and the Inter font from Google Fonts. To avoid both, save `jspdf.umd.min.js` into the tool folder, point the script tag at it, and remove the font link; the page falls back to Segoe UI or Arial.
