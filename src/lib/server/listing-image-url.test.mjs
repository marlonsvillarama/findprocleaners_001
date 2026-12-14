// Run: node --test src/lib/server/listing-image-url.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkImageUrl, isPrivateIp } from './image-url.js';

const refused = (u) => 'error' in checkImageUrl(u);

test('image links: public https and http links are fine; a bare address gets https', () => {
	assert.equal(checkImageUrl('https://example.co.nz/logo.png').url.href, 'https://example.co.nz/logo.png');
	assert.equal(checkImageUrl('http://cdn.example.com/a.jpg?w=400').url.hostname, 'cdn.example.com');
	assert.equal(checkImageUrl('  example.co.nz/logo.png ').url.href, 'https://example.co.nz/logo.png');
});

test('image links: other schemes, empty and credentials refused', () => {
	for (const u of ['', 'ftp://example.com/a.png', 'file:///etc/passwd', 'data:image/png;base64,AAAA', 'javascript:alert(1)', 'https://user:pw@example.com/a.png']) assert.ok(refused(u), u);
});

test('image links: local and private addresses refused', () => {
	for (const u of ['http://localhost/a.png', 'http://app.localhost/a.png', 'http://127.0.0.1/a.png', 'http://10.0.0.5/a.png', 'http://192.168.1.2/a.png', 'http://172.20.0.1/a.png', 'http://169.254.169.254/latest', 'http://[::1]/a.png', 'http://[fd00::1]/a.png', 'http://[::ffff:127.0.0.1]/a.png', 'http://printer.local/a.png', 'http://intranet/a.png', 'http://0.0.0.0/a.png', 'http://100.64.0.1/a.png']) assert.ok(refused(u), u);
});

test('image links: allowLocal lifts only the address check', () => {
	assert.ok(checkImageUrl('http://127.0.0.1:5300/a.png', { allowLocal: true }).url);
	assert.ok('error' in checkImageUrl('ftp://127.0.0.1/a.png', { allowLocal: true }));
});

test('image links: isPrivateIp leaves public addresses alone', () => {
	for (const ip of ['8.8.8.8', '203.97.0.1', '172.32.0.1', '2404:6800:4006::200e']) assert.equal(isPrivateIp(ip), false, ip);
	for (const ip of ['127.0.0.1', '10.1.2.3', 'fe80::1', '::']) assert.equal(isPrivateIp(ip), true, ip);
});
