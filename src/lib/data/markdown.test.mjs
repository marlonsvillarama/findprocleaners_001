// node --test src/lib/data/markdown.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from './markdown.js';
import { markdownText } from './markdown-text.js';

test('bold, italic and lists render', () => {
	const html = renderMarkdown('We are **family owned** and *friendly*.\n\n- Homes\n- Offices');
	assert.match(html, /<strong>family owned<\/strong>/);
	assert.match(html, /<em>friendly<\/em>/);
	assert.match(html, /<ul>\s*<li>Homes<\/li>\s*<li>Offices<\/li>\s*<\/ul>/);
});

test('raw HTML is escaped, never passed through', () => {
	const html = renderMarkdown('Hi <script>alert(1)</script> <b onclick="x">b</b>');
	assert.doesNotMatch(html, /<script|<b /);
	assert.match(html, /&lt;script&gt;/);
});

test('only web and email links; others stay text', () => {
	assert.doesNotMatch(renderMarkdown('[x](javascript:alert(1))'), /<a /);
	assert.doesNotMatch(renderMarkdown('[x](data:text/html,hi)'), /<a /);
	const html = renderMarkdown('[Our site](https://example.co.nz)');
	assert.match(html, /<a href="https:\/\/example\.co\.nz" rel="nofollow ugc noopener" target="_blank">Our site<\/a>/);
	assert.match(renderMarkdown('[Mail](mailto:hi@example.co.nz)'), /href="mailto:hi@example\.co\.nz"/);
});

test('headings sit under the page: # and ## are h3, deeper is h4', () => {
	assert.match(renderMarkdown('# Top'), /<h3>Top<\/h3>/);
	assert.match(renderMarkdown('## Two'), /<h3>Two<\/h3>/);
	assert.match(renderMarkdown('### Three'), /<h4>Three<\/h4>/);
});

test('images are off; empty is empty', () => {
	assert.doesNotMatch(renderMarkdown('![x](https://example.co.nz/a.png)'), /<img/);
	assert.equal(renderMarkdown('   '), '');
});

test('markdownText strips the syntax', () => {
	assert.equal(
		markdownText('## About us\nWe are **family owned** and *friendly*.\n\n- Homes\n- [Offices](https://example.co.nz)'),
		'About us\nWe are family owned and friendly.\n\nHomes\nOffices'
	);
	assert.equal(markdownText('snake_case_name stays'), 'snake_case_name stays');
	assert.equal(markdownText(null), '');
});
