// Quick checks of the batch reader. Run: node scripts/test.mjs
import assert from 'node:assert/strict'; import * as B from '../src/lib/batches.mjs';
for (const s of ['05/01/2027', '5-1-27', '2027-01-05', '5 Jan 2027', '05-Jan-2027', 'Tue, 5 January 2027']) assert.equal(B.parseDate(s), '2027-01-05', s);
for (const s of ['31/02/2027', 'soon', '', '13/13/2027']) assert.equal(B.parseDate(s), null, s);
for (const [s, r] of [['6:30 AM', '06:30'], ['6.30am', '06:30'], ['18:30', '18:30'], ['6 pm', '18:00'], ['12:00 AM', '00:00'], ['6:30:00 AM', '06:30'], ['25:00', null]]) assert.equal(B.parseTime(s), r, s);
const H = 'Show on site / दिखाएँ,Practice / अभ्यास,Start date,End date,Start time,End time,City,Venue,Language,Fee ₹,Seats,Note\n', run = r => B.readBatches(H + r, { today: '2027-01-10' });
assert.equal(run('Yes,Surya Kriya,01/01/2027,04/01/2027,,,Jaipur,,,,,').batches.length, 0, 'ended batches are hidden');
assert.equal(run('Yes,Surya Kriya,08/01/2027,10/01/2027,,,Jaipur,,,,,').batches.length, 1, 'last day still shows');
assert.equal(run('No,Surya Kriya,18/01/2027,,,,,,,,,').batches.length, 0); assert.equal(run('Sample,Surya Kriya,18/01/2027,,,,,,,,,').batches.length, 0, 'samples never go live');
assert.equal(run('Yes,Surya Kriya,18/01/2027,12/01/2027,,,,,,,,').problems.length, 1); assert.equal(run('Yes,,18/01/2027,,,,,,,,,').problems.length, 1);
const b = run('Yes,Surya Kriya,18/01/2027,21/01/2027,6:30 AM,8:30 AM,,,Hindi,"₹2,500",Full,"<img src=x onerror=1>"').batches[0];
assert.deepEqual([b.city, b.fee, b.status, b.slug], ['Jaipur', 2500, 'full', 'surya-kriya-jaipur-2027-01-18-06-30']);
assert(!B.batchCard(b, 'en', { phone: '1' }).includes('<img'), 'sheet text is never treated as code'); assert.throws(() => B.readBatches('<html>gone</html>'));
assert.equal(B.timeRange(b, 'hi'), 'सुबह 6:30 से 8:30'); assert.equal(run('Yes,Surya Kriya,18/01/2027,,,,,,,,,Testing').batches.length, 0, 'test rows stay off the public site');
assert.equal(B.readBatches(H + 'Yes,Surya Kriya,18/01/2027,,,,,Sri Yoga Studio,,,,Testing', { today: '2027-01-10', tests: true }).batches[0].venue, '');
console.log('All batch checks passed.');
