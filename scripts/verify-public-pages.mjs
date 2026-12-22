// Check every public document, including the custom 404.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import './navigation.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(root + path, 'utf8');
for (const internal of ['brand','concepts.html','components.html','imagery.html']) {
  assert.ok(!statSync(root + internal, {throwIfNoEntry:false}), internal + ' belongs outside the public site');
}
const pages = readdirSync(root).filter(f => f.endsWith('.html'));
const origin = 'https://brandhivegroup.com';
const forms = new Map([
  ['buyers.html', 'buyer-enquiry'],
  ['suppliers.html', 'supplier-registration'],
  ['contact.html', 'general-enquiry']
]);
let checked = 0;
for (const page of pages) {
  const html = read(page);
  for (const [, ref] of html.matchAll(/\s(?:(?:href|src)=|file: )["']([^"']*)["']/gi)) {
    if (ref.includes('${')) continue; // Gallery thumbnails come from its script.
    const target = new URL(ref, origin + '/' + page);
    const where = page + ' → ' + ref;
    if (target.protocol === 'mailto:') {
      assert.match(ref, /^mailto:(admin|rfq)@brandhivegroup\.com$/, where);
    } else if (target.protocol === 'tel:') {
      assert.match(ref, /^tel:\+\d{8,15}$/, where);
    } else if (target.href === 'https://www.linkedin.com/company/brandhive-group/') {
      // Official company profile: the only approved third-party navigation destination.
      assert.equal(ref, 'https://www.linkedin.com/company/brandhive-group/', where);
    } else {
      assert.equal(target.origin, origin, where);
      const file = target.pathname.slice(1) || 'index.html';
      assert.ok(statSync(root + file, {throwIfNoEntry:false})?.isFile(), where);
      if (target.hash) assert.ok(read(file).includes('id="' + target.hash.slice(1) + '"'), where);
    }
    checked++;
  }
  if (page !== '404.html') {
    const canonical = origin + '/' + (page === 'index.html' ? '' : page);
    assert.ok(read('sitemap.xml').includes('<loc>' + canonical + '</loc>'), page);
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'), page);
  }
  const inputs = [...html.matchAll(/<form\b[^>]*>/gi)];
  assert.equal(inputs.length, Number(forms.has(page)), page);
  if (forms.has(page)) {
    const path = '/api/v1/intake/' + forms.get(page);
    const tag = inputs[0][0];
    assert.ok(tag.includes('action="https://intake.brandhivegroup.com' + path + '"'), page);
    assert.ok(tag.includes('data-intake-endpoint="' + path + '"'), page);
    assert.match(tag, /method="post"/i);
    assert.match(html, /name="privacy_consent"[^>]* required/);
    assert.match(html, /data-form-status/);
  }
}
console.log(pages.length, 'pages,', checked, 'references and', forms.size, 'form destinations checked');
