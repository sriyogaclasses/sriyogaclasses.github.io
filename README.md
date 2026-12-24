# Sri Yoga website

Bilingual (English and Hindi) site for Sri Yoga, Chitrakoot, Jaipur. It has no packages to install: `node build.mjs` writes the site to `dist/`, and GitHub publishes it.

## Put it online (once)

1. In the `sriyogaclasses` organisation, create a **public** repository named exactly `sriyogaclasses.github.io`.
2. Upload everything in this folder to its `main` branch, including the `.github` folder.
3. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Open **Actions → Publish website → Run workflow**. The site appears at https://sriyogaclasses.github.io

If the "Save the latest batches" step is refused, open **Settings → Actions → General → Workflow permissions** and choose **Read and write permissions**.

## Let Bhavesh ji update batches from his phone (once)

1. Upload `data/sri-yoga-batches.xlsx` to his Google Drive, open it and choose **File → Save as Google Sheets**. Then set **File → Settings → Locale** to **India**, so 5/1/2027 means 5 January.
2. In the new Google Sheet, choose **File → Share → Publish to web**. Select the **Batches** tab and **Comma-separated values (.csv)**, then **Publish**. Keep "Automatically republish when changes are made" on.
3. Copy the link into `sheetCsvUrl` in `site.config.json` and save.

After that he only edits the sheet. Visitors see changes within a few minutes. The pages Google reads are rebuilt every hour.

The published sheet is public. Never type student names, phone numbers or payments in it.

## Everyday changes

| To change | Edit |
| --- | --- |
| Dates, timings, fees, seats | The Google Sheet |
| Words on a page | `src/content.mjs`, English and Hindi side by side |
| Phone, address, links | `site.config.json` (address text is also in `src/content.mjs`) |
| Photos | Add files to `src/assets/photos/`, then list them as below |
| Colours and spacing | `src/style.css` |

```json
"photos": { "teacher": "bhavesh-kanth.jpg", "surya-kriya": "surya-kriya-class.jpg" },
"gallery": [{ "file": "class-udaipur.jpg", "en": "Yoga class in Udaipur", "hi": "उदयपुर में योग कक्षा" }],
"testimonials": [{ "name": "Name, city", "en": "Their words", "hi": "उनके शब्द" }]
```

Use JPG files about 1600 px wide and under 300 KB. Only use photos and quotes from people who agreed.

## Get found (once, after it is online)

The site starts hidden from search engines so it can be checked first. When Bhavesh ji approves it, change `"hiddenFromSearch": true` to `false` in `site.config.json`. Then:

1. **Google Search Console:** add `https://sriyogaclasses.github.io/` as a URL prefix property and choose the HTML tag method. Paste only the code from the tag into `googleVerification`. Once verified, submit `sitemap.xml` and use **URL Inspection → Request indexing** for the home page and the four practice pages.
2. **Bing Webmaster Tools:** import from Search Console. New and changed pages are also sent to Bing automatically through IndexNow.
3. **Google Business Profile, Justdial and Instagram:** add the website link.

## A domain of your own

Buy the domain in Bhavesh ji's name, set it under **Settings → Pages → Custom domain**, and type it in `customDomain` in `site.config.json`. Do this early, because changing the address later means Google has to learn it again.

## Check it on your computer

`PREVIEW=1 node build.mjs` shows the sample batches and blocks search engines. Run `node build.mjs` again before publishing by hand.
