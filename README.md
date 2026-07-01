# Raffle Checker

A mobile-friendly raffle ticket lookup for summer fairs. Enter ticket ranges into a **Google Sheet**, host the lookup on a **normal website** (Vercel or Netlify), and look up drawn numbers instantly on a phone — even on slow connections.

## How it works

1. **Google Sheet** stores who bought which ticket numbers (`name`, `contact`, `start`, `end`).
2. A small **API** on your hosted site fetches the sheet as CSV and returns JSON.
3. The **web page** downloads that JSON on load (and every 2 minutes), then looks up numbers instantly on the phone with no extra network request per draw.

```mermaid
flowchart LR
  Sheet[Google Sheet] --> API[Hosted API]
  API --> Site[Web page]
  Site -->|"Instant lookup"| Result[Winner name + contact]
```

---

## Google Sheet setup

Create a spreadsheet with a tab named **`Tickets`**. Row 1 must be headers:

| name | contact | start | end |
|------|---------|-------|-----|
| Jane Smith | 07700 900123 | 1 | 50 |
| Jane Smith | 07700 900123 | 75 | 80 |
| Bob Jones | bob@email.com | 51 | 74 |

### Data entry rules

- **One row per contiguous range.** If someone bought tickets 1–50 and 75–80, use two rows.
- **`start` and `end` are inclusive** — ticket 50 belongs to Jane in the first row.
- **`contact`** can be a phone number, email, or any text from your paper sheets.
- Blank rows at the bottom are ignored.
- If `start` is greater than `end`, the app swaps them automatically.

### Publish the sheet for the API

The hosted site reads your sheet via a CSV export URL. The sheet must be viewable without signing in:

1. Click **Share** → set to **Anyone with the link** → **Viewer**.
2. Open the **Tickets** tab.
3. Copy the sheet ID from the URL: `https://docs.google.com/spreadsheets/d/SHEET_ID/edit`
4. Copy the tab ID (`gid`) from the URL when the Tickets tab is selected: `...#gid=123456789`
5. Your CSV URL is:

```
https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=TAB_GID
```

Set this as `GOOGLE_SHEET_CSV_URL` when deploying (see below).

### Check for overlaps (optional)

Paste [`apps-script/Code.gs`](apps-script/Code.gs) into **Extensions → Apps Script** on your sheet. After saving, reload the spreadsheet and use:

**Raffle Checker → Check for overlaps**

This flags ticket numbers assigned to more than one buyer.

---

## Deploy the website

### Vercel (recommended)

1. Push this repo to GitHub.
2. Import the project at [vercel.com](https://vercel.com).
3. Add environment variable: `GOOGLE_SHEET_CSV_URL` = your CSV URL from above.
4. Deploy. Vercel serves `web/` as static files and `api/tickets.js` as the API.

### Netlify

1. Push this repo to GitHub (or connect the existing repo).
2. Import at [netlify.com](https://netlify.com) → **Add new site** → **Import an existing project**.
3. Build settings (should auto-detect from `netlify.toml`):
   - **Build command:** (leave empty)
   - **Publish directory:** `web`
   - **Functions directory:** `netlify/functions`
4. Add environment variable:
   - **Key:** `GOOGLE_SHEET_CSV_URL`
   - **Value:** `https://docs.google.com/spreadsheets/d/11QB1_tBEo3WB1SceAobw7C8nOq1bkQ7FEXaFPeRZ9nI/export?format=csv`
5. Deploy. Your lookup page will be at `https://your-site.netlify.app` and the API at `https://your-site.netlify.app/api/tickets`.

Keep the [Google Sheet](https://docs.google.com/spreadsheets/d/11QB1_tBEo3WB1SceAobw7C8nOq1bkQ7FEXaFPeRZ9nI/edit) shared as **Anyone with the link → Viewer** so the API can read it.

### Local development

```bash
cp .env.example .env
# Edit .env and set GOOGLE_SHEET_CSV_URL

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Fair-day checklist

- [ ] All paper ticket sheets entered into the **Tickets** tab
- [ ] Run **Raffle Checker → Check for overlaps** in the sheet (optional Apps Script)
- [ ] Open your hosted site URL on each draw phone and bookmark it
- [ ] Tap **Refresh** once before the first draw
- [ ] Test with a known ticket number (e.g. first and last in a range)
- [ ] After sheet updates during the day, tap **Refresh** (or wait up to 2 minutes)

### During the draw

1. Enter the drawn number.
2. Press **Look up** or Enter.
3. Read out the **name** and **contact** shown.
4. Clear the field and repeat for the next prize.

---

## Troubleshooting

| Problem | What to do |
|---------|------------|
| API returns 500 | Set `GOOGLE_SHEET_CSV_URL` in your host's environment variables |
| API returns 502 | Check the sheet is shared as **Anyone with the link can view** |
| Wrong or empty data | Confirm the `gid` in the CSV URL matches the **Tickets** tab |
| "No ticket found" | Check the number is within a `start`–`end` range in the sheet |
| "Overlapping entries" | Two rows claim the same number — fix in the sheet and refresh |
| Stale results | Tap **Refresh** on the phone |

---

## Project structure

```
raffle-checker/
  README.md
  api/tickets.js              # Vercel serverless API
  netlify/functions/tickets.mjs # Netlify serverless API
  lib/parse-tickets.js        # CSV → ticket ranges
  web/
    index.html                # Mobile lookup UI
    css/app.css
    js/app.js
    js/lookup.js
  apps-script/Code.gs         # Optional overlap checker in Google Sheets
  scripts/dev-server.js       # Local dev server
  tests/
```

---

## Tests

```bash
npm test
```
