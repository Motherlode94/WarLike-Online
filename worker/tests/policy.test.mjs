// The theme worker gives every HTML page a security policy, and leaves everything else alone.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// The Workers runtime provides HTMLRewriter; here a stand-in that passes the response through is enough:
// this test is about headers, not about the theme.
globalThis.HTMLRewriter = class { on() { return this; } transform(response) { return response; } };
const {default: themed, CONTENT_SECURITY_POLICY} = await import('../theme/worker.js');

const page = '<!doctype html><html><head></head><body>ok</body></html>';
const env = (response) => ({ASSETS: {fetch: async () => response}});
const get = (path, response) => themed.fetch(new Request('https://warlike-online.pages.dev' + path), env(response), {});

test('an HTML page is served with the policy', async () => {
  const response = await get('/', new Response(page, {headers: {'content-type': 'text/html; charset=utf-8'}}));
  assert.equal(response.headers.get('content-security-policy'), CONTENT_SECURITY_POLICY);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(await response.text(), page);
});

test('the policy only runs scripts of the site and reaches no other site', () => {
  const directive = name => CONTENT_SECURITY_POLICY.match(new RegExp(`(?:^|; )${name} ([^;]+)`))[1];
  assert.equal(directive('script-src'), "'self'");
  assert.equal(directive('connect-src'), "'self'");
  assert.equal(directive('default-src'), "'self'");
  assert.equal(directive('object-src'), "'none'");
});

test('a policy set by the application is kept', async () => {
  const response = await get('/', new Response(page, {headers: {'content-type': 'text/html', 'content-security-policy': "default-src 'none'"}}));
  assert.equal(response.headers.get('content-security-policy'), "default-src 'none'");
});

test('other answers are returned untouched: assets, errors, HEAD', async () => {
  const script = await get('/app.js', new Response('1', {headers: {'content-type': 'text/javascript'}}));
  assert.equal(script.headers.get('content-security-policy'), null);
  const missing = await get('/nope', new Response(page, {status: 404, headers: {'content-type': 'text/html'}}));
  assert.equal(missing.headers.get('content-security-policy'), null);
  const head = await themed.fetch(new Request('https://warlike-online.pages.dev/', {method: 'HEAD'}), env(new Response(null, {headers: {'content-type': 'text/html'}})), {});
  assert.equal(head.headers.get('content-security-policy'), null);
});

test('the page respects the policy: no script or handler written in it, nothing from another site', () => {
  const html = readFileSync(new URL('../../public/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)|\son[a-z]+\s*=\s*["']|<(script|link)[^>]+(src|href)=["']https?:/);
  assert.doesNotMatch(readFileSync(new URL('../../public/app.js', import.meta.url), 'utf8'), /\son[a-z]+=\\?["']/);
});
