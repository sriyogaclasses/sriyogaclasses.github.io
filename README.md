# Sri Yoga website

Bilingual (English and Hindi) site for Sri Yoga, Chitrakoot, Jaipur. It has no packages to install: `node build.mjs` writes the site to `dist/`, and GitHub publishes it.

## How it is published

The site is at https://sriyogaclasses.github.io. Every change on the `main` branch publishes it again in a minute or two, and it also rebuilds every hour to pick up new batches. To publish by hand, open **Actions → Publish website → Run workflow**.

Keep **Settings → Pages → Source** on **GitHub Actions**. The "Deploy from a branch" option replaces the site with this README.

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
| Class photo and video | Files in `src/assets/media/`, shown by `photo` and `video` in `build.mjs` |
| Colours and spacing | `src/style.css` |

```json
"photos": { "teacher": "bhavesh-kanth.jpg", "surya-kriya": "surya-kriya-class.jpg" },
"gallery": [{ "file": "class-udaipur.jpg", "en": "Yoga class in Udaipur", "hi": "उदयपुर में योग कक्षा" }],
"testimonials": [{ "name": "Name, city", "en": "Their words", "hi": "उनके शब्द" }]
```

Use JPG files about 1600 px wide and under 300 KB. Only use photos and quotes from people who agreed.

## Get found (once, after it is online)

Search engines may list the site. To hide it again, set `"hiddenFromSearch": true` in `site.config.json`.

1. **Google Search Console:** add `https://sriyogaclasses.github.io/` as a URL prefix property and choose the HTML tag method. Paste only the code from the tag into `googleVerification`. Once verified, submit `sitemap.xml` and use **URL Inspection → Request indexing** for the home page and the four practice pages.
2. **Bing Webmaster Tools:** import from Search Console. New and changed pages are also sent to Bing automatically through IndexNow.
3. **Google Business Profile, Justdial and Instagram:** add the website link.

## A domain of your own

Buy the domain in Bhavesh ji's name, set it under **Settings → Pages → Custom domain**, and type it in `customDomain` in `site.config.json`. Do this early, because changing the address later means Google has to learn it again.

## Check it on your computer

`PREVIEW=1 node build.mjs` shows the sample batches and blocks search engines. Run `node build.mjs` again before publishing by hand.
