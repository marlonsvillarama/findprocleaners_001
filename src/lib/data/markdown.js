/**
 * "About the business" is written in Markdown. Rendered on the server for the
 * public profile (the library never ships to visitors) and in the CRM preview.
 * Raw HTML is escaped, not passed through; images, tables and code are off.
 */
import MarkdownIt from 'markdown-it';

const md = new MarkdownIt({ html: false, linkify: true, breaks: true, typographer: false }).disable([
	'image',
	'table',
	'code',
	'fence',
	'html_block',
	'html_inline'
]);

// Links: web and email only (markdown-it already refuses javascript: and the like).
const SAFE_LINK = /^(https?:|mailto:)/i;
md.validateLink = (url) => SAFE_LINK.test(url.trim());

// Headings sit under the page's own: # and ## become h3, the rest h4.
const level = (tag) => (tag === 'h1' || tag === 'h2' ? 'h3' : 'h4');
md.renderer.rules.heading_open = (tokens, i) => `<${level(tokens[i].tag)}>`;
md.renderer.rules.heading_close = (tokens, i) => `</${level(tokens[i].tag)}>\n`;

// Their links open in a new tab and pass no ranking.
const linkOpen = md.renderer.rules.link_open ?? ((tokens, i, options, env, self) => self.renderToken(tokens, i, options));
md.renderer.rules.link_open = (tokens, i, options, env, self) => {
	tokens[i].attrSet('rel', 'nofollow ugc noopener');
	tokens[i].attrSet('target', '_blank');
	return linkOpen(tokens, i, options, env, self);
};

/** Markdown to safe HTML ('' for nothing). */
export function renderMarkdown(src = '') {
	const text = String(src ?? '').trim();
	return text ? md.render(text) : '';
}
