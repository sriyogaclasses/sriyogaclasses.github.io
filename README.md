# Sri Yoga website

Bilingual (English and Hindi) site for Sri Yoga, Chitrakoot, Jaipur. It has no packages to install: `node build.mjs` writes the site to `dist/`, and GitHub publishes it.

## How it is published

The site is at https://sriyogaclasses.github.io. Every change on the `main` branch publishes it again in a minute or two, and it also rebuilds every hour to pick up new batches. To publish by hand, open **Actions → Publish website → Run workflow**.

Keep **Settings → Pages → Source** on **GitHub Actions**. The "Deploy from a branch" option replaces the site with this README.

## Let Bhavesh ji update batches from his phone (once)

The sheet is connected: https://docs.google.com/spreadsheets/d/1e6yfAhhmhSoOLNjtaXyHnGXTSBHeB-rp7SVzY87iyoM/edit. Keep **Batches** as the first tab and keep sharing on **Anyone with the link: Viewer**. Add Bhavesh ji by email as an **Editor**.

To test a row, type `Test` in its **Note** column. It then shows only on https://sriyogaclasses.github.io/review/, which also lists rows that need fixing. Clear the note to make the batch public.

To connect a different sheet, put its `/export?format=csv` address in `sheetCsvUrl` in `site.config.json`.

After that he only edits the sheet. Visitors see changes within a few minutes. The pages Google reads are rebuilt every hour.

The sheet is public. Never type student names, phone numbers or payments in it.

## Facebook plan

The January 2027 plan is at https://sriyogaclasses.github.io/social-plan/ (files in `social-plan/`). It opens for anyone who has the link. It is hidden from search engines, menus and the sitemap.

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

## Companies he has taught at

Edit `taughtAt` in `site.config.json`. The names show on the corporate yoga page. Add a name only if the company may be named.

## Approving new guides

New guides start as drafts. They open from https://sriyogaclasses.github.io/review/ but are hidden from search engines and menus. To publish one, add its id from `src/guides.mjs` to `approvedGuides` in `site.config.json`, for example `["g-fees", "g-gym"]`, or use `"all"`. Approved guides join the menus, related links and sitemap on their own.

## City, company and student pages

Add real details to `data/stories.json`. A page appears only when its details are complete, so half-filled entries stay off the site.

```json
{ "cities": [{ "city": "Udaipur", "name": {"en": "Udaipur", "hi": "उदयपुर"}, "venue": {"en": "Hall name", "hi": "हॉल का नाम"}, "about": {"en": "At least 40 words about the workshop", "hi": "..."}, "photo": "udaipur.jpg", "photoAlt": {"en": "...", "hi": "..."} }],
  "companies": [{ "company": "Name", "permission": true, "about": {"en": "At least 40 words", "hi": "..."} }],
  "students": [{ "name": {"en": "Name, city"}, "permission": true, "words": {"en": "Their words", "hi": "..."} }] }
```

Put photos in `src/assets/photos/`. Companies, students and quotes need `"permission": true`, and the student page appears once there are three stories.

## Get found (once, after it is online)

Search engines may list the site. To hide it again, set `"hiddenFromSearch": true` in `site.config.json`.

1. **Google Search Console:** add `https://sriyogaclasses.github.io/` as a URL prefix property and choose the HTML tag method. Paste only the code from the tag into `googleVerification`. Once verified, submit `sitemap.xml` and use **URL Inspection → Request indexing** for the home page and the four practice pages.
2. **Bing Webmaster Tools:** import from Search Console. New and changed pages are also sent to Bing automatically through IndexNow.
3. **Google Business Profile, Justdial and Instagram:** add the website link.

## A domain of your own

Buy the domain in Bhavesh ji's name, set it under **Settings → Pages → Custom domain**, and type it in `customDomain` in `site.config.json`. Do this early, because changing the address later means Google has to learn it again.

## Check it on your computer

`PREVIEW=1 node build.mjs` shows the sample batches and blocks search engines. Run `node build.mjs` again before publishing by hand.
