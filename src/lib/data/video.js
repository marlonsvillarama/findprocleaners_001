/**
 * A listing's video link. YouTube and Vimeo are recognised by their video id;
 * any other public http(s) link is accepted too and labelled by where it's
 * from (Facebook, Instagram, TikTok, a video file, or another website).
 * Returns { provider, id } or null for anything that isn't a public link.
 * For the other providers, `id` is the cleaned-up link itself.
 */
import { checkPublicUrl } from './public-url.js';

const FILE = /\.(mp4|webm|mov|m4v)$/i;

/** Host without www. or m. */
const bareHost = (u) => u.hostname.replace(/^(www\.|m\.)/, '').toLowerCase();

/**
 * @param {string} url
 * @param {{ allowLocal?: boolean }} [options] allowLocal is for the dev server's tests only
 */
export function parseVideo(url, { allowLocal = false } = {}) {
	const raw = String(url ?? '').trim();
	if (!raw) return null;
	const checked = checkPublicUrl(raw, { allowLocal });
	if ('error' in checked) return null;
	const u = checked.url;
	const host = bareHost(u);
	const ytId = /^[\w-]{11}$/;
	if (host === 'youtu.be') {
		const id = u.pathname.slice(1).split('/')[0];
		return ytId.test(id) ? { provider: 'youtube', id } : null;
	}
	if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
		const id = u.searchParams.get('v') ?? /^\/(?:shorts|embed|live)\/([\w-]{11})/.exec(u.pathname)?.[1] ?? '';
		return ytId.test(id) ? { provider: 'youtube', id } : null;
	}
	if (host === 'vimeo.com' || host === 'player.vimeo.com') {
		const id = /\/(\d{6,12})(?:\/|$)/.exec(u.pathname)?.[1];
		return id ? { provider: 'vimeo', id } : null;
	}
	u.hash = '';
	const id = u.href;
	if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.watch') return { provider: 'facebook', id };
	if (host === 'instagram.com') return { provider: 'instagram', id };
	if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return { provider: 'tiktok', id };
	if (FILE.test(u.pathname)) return { provider: 'file', id };
	return { provider: 'link', id };
}

const NAMES = { youtube: 'YouTube', vimeo: 'Vimeo', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', file: 'Video file' };

/** Where a video is from, for people: "YouTube", "Video file", or the website, e.g. "example.co.nz". */
export function videoSource(video) {
	if (!video) return '';
	if (NAMES[video.provider]) return NAMES[video.provider];
	try {
		return bareHost(new URL(video.id));
	} catch {
		return 'Video link';
	}
}

/**
 * How a video plays in the profile's lightbox:
 * { type: 'iframe', src, portrait } for an embeddable player,
 * { type: 'file', src } for a video file (the browser's own player),
 * { type: 'link', href, host } when it can only be watched on its own site,
 * or null (e.g. the dev server's sample).
 */
export function videoEmbed(video) {
	const p = video?.provider;
	const id = String(video?.id ?? '');
	if (p === 'youtube') return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`, portrait: false };
	if (p === 'vimeo') return { type: 'iframe', src: `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1&dnt=1`, portrait: false };
	if (p === 'file') return { type: 'file', src: id };
	let u;
	try {
		u = new URL(id);
	} catch {
		return null;
	}
	if (p === 'facebook') return { type: 'iframe', src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(id)}&show_text=false&autoplay=true`, portrait: false };
	if (p === 'instagram') {
		const m = /^\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/.exec(u.pathname);
		if (m) return { type: 'iframe', src: `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed`, portrait: true };
	}
	if (p === 'tiktok') {
		const m = /\/video\/(\d+)/.exec(u.pathname);
		if (m) return { type: 'iframe', src: `https://www.tiktok.com/embed/v2/${m[1]}`, portrait: true };
	}
	if (p === 'sample') return null;
	return { type: 'link', href: id, host: bareHost(u) };
}

/** Poster image for a YouTube video; Vimeo's comes from its oEmbed when saved. */
export const youtubeThumb = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
