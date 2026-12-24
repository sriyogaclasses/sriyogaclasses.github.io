// Sends the site's page list to IndexNow (Bing, Yandex, Naver, Seznam). Google does not use IndexNow; it reads sitemap.xml.
import fs from 'node:fs';
if (!fs.existsSync('dist/sitemap.xml')) { console.log('The site is hidden from search engines, so nothing was sent.'); process.exit(0); }
const xml = fs.readFileSync('dist/sitemap.xml', 'utf8'), { indexNowKey: key } = JSON.parse(fs.readFileSync('site.config.json', 'utf8'));
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), host = new URL(urlList[0]).host;
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }) });
console.log(`IndexNow answered ${r.status} for ${urlList.length} pages.`);
