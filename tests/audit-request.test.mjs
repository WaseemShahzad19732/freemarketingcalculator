import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanEmail, cleanWebsite, buildAuditRequest } from '../src/scripts/audit-request.js';

test('website accepts bare domains and full addresses', () => {
  assert.equal(cleanWebsite(' example.com '), 'https://example.com');
  assert.equal(cleanWebsite('http://shop.example.co.uk/'), 'http://shop.example.co.uk');
  assert.equal(cleanWebsite('https://example.com/store?token=abc#x'), 'https://example.com/store');
  assert.equal(cleanWebsite('münchen.de'), 'https://xn--mnchen-3ya.de');
});

test('website rejects values that are not a public site', () => {
  for (const value of ['', null, 'example', 'my site.com', 'localhost', '127.0.0.1', 'javascript://example.com', 'ftp://example.com', 'user@example.com', 'https://a:b@example.com']) {
    assert.equal(cleanWebsite(value), '', String(value));
  }
});

test('email is trimmed and checked', () => {
  assert.equal(cleanEmail(' me@example.com '), 'me@example.com');
  for (const value of ['', undefined, 'me', 'me@example', 'me@@example.com', 'a b@example.com']) assert.equal(cleanEmail(value), '');
});

test('request holds only the fields the privacy policy lists', () => {
  const request = buildAuditRequest({ accessKey: 'k', email: 'me@example.com', website: 'https://example.com/store', calculator: 'cost-per-lead-calculator', revenue: 5 });
  assert.deepEqual(Object.keys(request).sort(), ['access_key', 'calculator', 'email', 'from_name', 'subject', 'website']);
  assert.equal(request.subject, 'Free SEO audit request: example.com');
});
