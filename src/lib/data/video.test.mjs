// Run: node --test src/lib/data/video.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseVideo, videoEmbed, videoSource } from './video.js';

const J = JSON.stringify;

test('video: YouTube and Vimeo forms read as before', () => {
	for (const u of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'youtu.be/dQw4w9WgXcQ', 'https://m.youtube.com/shorts/dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://youtube.com/live/dQw4w9WgXcQ?si=x'])
		assert.equal(J(parseVideo(u)), J({ provider: 'youtube', id: 'dQw4w9WgXcQ' }), u);
	assert.equal(J(parseVideo('https://vimeo.com/76979871')), J({ provider: 'vimeo', id: '76979871' }));
	assert.equal(J(parseVideo('https://player.vimeo.com/video/76979871?h=abc')), J({ provider: 'vimeo', id: '76979871' }));
	assert.equal(parseVideo('https://www.youtube.com/watch?v=short'), null);
});

test('video: other public links are accepted and labelled', () => {
	const cases = [
		['https://www.facebook.com/kiwishine/videos/1234567890/', 'facebook', 'Facebook'],
		['https://fb.watch/abcDEF123/', 'facebook', 'Facebook'],
		['https://www.instagram.com/reel/C1a2B3c4D5e/', 'instagram', 'Instagram'],
		['https://www.tiktok.com/@kiwishine/video/7234567890123456789', 'tiktok', 'TikTok'],
		['https://cdn.example.co.nz/media/clean.mp4', 'file', 'Video file'],
		['example.co.nz/our-work#top', 'link', 'example.co.nz']
	];
	for (const [u, provider, source] of cases) {
		const v = parseVideo(u);
		assert.equal(v?.provider, provider, u);
		assert.equal(videoSource(v), source, u);
	}
	assert.equal(parseVideo('example.co.nz/our-work#top').id, 'https://example.co.nz/our-work', 'cleaned: https added, #… dropped');
});

test('video: refused when not a public web link', () => {
	for (const u of ['', 'not a link at all', 'ftp://example.com/a.mp4', 'http://localhost/a.mp4', 'http://192.168.1.5/clip.mp4', 'http://intranet/video', 'javascript:alert(1)'])
		assert.equal(parseVideo(u), null, u);
	assert.equal(parseVideo('http://127.0.0.1:5300/clip.mp4', { allowLocal: true })?.provider, 'file');
	assert.equal(parseVideo('not a link at all', { allowLocal: true }), null, 'spaces are never a link');
});

test('video: how each kind plays', () => {
	assert.match(videoEmbed({ provider: 'youtube', id: 'dQw4w9WgXcQ' }).src, /^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?autoplay=1/);
	assert.match(videoEmbed({ provider: 'vimeo', id: '76979871' }).src, /^https:\/\/player\.vimeo\.com\/video\/76979871\?autoplay=1&dnt=1$/);
	const fb = videoEmbed(parseVideo('https://www.facebook.com/kiwishine/videos/1234567890/'));
	assert.equal(fb.type, 'iframe');
	assert.ok(fb.src.startsWith('https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Fkiwishine%2Fvideos%2F1234567890%2F'));
	assert.equal(J(videoEmbed(parseVideo('https://www.instagram.com/reels/C1a2B3c4D5e/'))), J({ type: 'iframe', src: 'https://www.instagram.com/reel/C1a2B3c4D5e/embed', portrait: true }));
	assert.equal(J(videoEmbed(parseVideo('https://www.tiktok.com/@kiwishine/video/7234567890123456789'))), J({ type: 'iframe', src: 'https://www.tiktok.com/embed/v2/7234567890123456789', portrait: true }));
	assert.equal(videoEmbed(parseVideo('https://vm.tiktok.com/ZMabc123/')).type, 'link', 'a TikTok short link opens on TikTok');
	assert.equal(J(videoEmbed(parseVideo('https://cdn.example.co.nz/clean.mp4'))), J({ type: 'file', src: 'https://cdn.example.co.nz/clean.mp4' }));
	assert.equal(J(videoEmbed(parseVideo('https://example.co.nz/our-work'))), J({ type: 'link', href: 'https://example.co.nz/our-work', host: 'example.co.nz' }));
	assert.equal(videoEmbed({ provider: 'sample', id: '' }), null);
});
