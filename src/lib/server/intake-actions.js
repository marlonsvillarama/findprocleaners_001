/**
 * Form actions for intake entries, shared by /admin/intake (add, remove) and
 * /admin/listings (everything after). Local only: each action 404s outside
 * the dev server, like the pages that use them.
 */
import { dev } from '$app/environment';
import { error, fail } from '@sveltejs/kit';
import * as intake from '$lib/server/intake.js';

/** Form data as the intake rules expect it: lists for repeated fields. */
export const fields = (fd) => ({
	...Object.fromEntries(fd),
	services: fd.getAll('services').map(String),
	house_scopes: fd.getAll('house_scopes').map(String),
	regions: fd.getAll('regions').map(String),
	areas: fd.getAll('areas').map(String)
});

/** A review form's fields. */
const reviewFields = (fd) => ({ text: fd.get('text'), author: fd.get('author'), rating: fd.get('rating'), date: fd.get('date') });

const idOf = (fd) => {
	const id = Number(fd.get('id'));
	if (!id) error(400, 'Missing id');
	return id;
};

/** Run an action; turn { errors } into a 400 and setup problems into a message. */
async function run(action, fn) {
	if (!dev) error(404, 'Not found');
	try {
		const result = await fn();
		if (result?.errors) return fail(400, { action, ...result });
		return { action, ...result };
	} catch (err) {
		return fail(err instanceof intake.SetupError ? 503 : 500, { action, errors: { form: err.message } });
	}
}

const action = (name, fn) => async ({ request }) => {
	const fd = await request.formData();
	return run(name, () => fn(fd));
};

export const addActions = {
	add: action('add', (fd) => intake.addDraft(fields(fd))),
	remove: action('remove', (fd) => intake.removeDraft(idOf(fd)))
};

export const outreachActions = {
	update: action('update', (fd) => intake.updateDraft(idOf(fd), fields(fd))),
	status: action('status', (fd) => intake.setStatus(idOf(fd), String(fd.get('status')), String(fd.get('reason') ?? ''))),
	statusMany: action('statusMany', async (fd) => {
		const ids = [...new Set(fd.getAll('ids').map(Number).filter(Boolean))];
		if (!ids.length) error(400, 'Missing ids');
		return intake.setStatusMany(ids, String(fd.get('status')), String(fd.get('reason') ?? ''));
	}),
	/** The Live switch for many (bulk bar): on=1 puts them live, on=0 takes them off. */
	liveMany: action('liveMany', async (fd) => {
		const ids = [...new Set(fd.getAll('ids').map(Number).filter(Boolean))];
		if (!ids.length) error(400, 'Missing ids');
		return intake.setLiveMany(ids, fd.get('on') === '1');
	}),
	image: action('image', (fd) => intake.setImage(idOf(fd), fd.get('file'))),
	imageUrl: action('imageUrl', (fd) => intake.setImageFromUrl(idOf(fd), String(fd.get('url') ?? ''))),
	removeImage: action('removeImage', (fd) => intake.removeImage(idOf(fd))),
	addPhoto: action('addPhoto', (fd) => intake.addPhoto(idOf(fd), fd.get('file'))),
	addPhotoUrl: action('addPhotoUrl', (fd) => intake.addPhotoFromUrl(idOf(fd), String(fd.get('url') ?? ''))),
	removePhoto: action('removePhoto', (fd) => intake.removePhoto(idOf(fd), String(fd.get('key') ?? ''))),
	reorderPhotos: action('reorderPhotos', (fd) => intake.reorderPhotos(idOf(fd), fd.getAll('keys').map(String))),
	movePhoto: action('movePhoto', (fd) => intake.movePhoto(idOf(fd), String(fd.get('key') ?? ''), Number(fd.get('step')))),
	note: action('note', (fd) => intake.addNote(idOf(fd), fd.get('note'))),
	noteEdit: action('noteEdit', (fd) => intake.editNote(idOf(fd), String(fd.get('noteId') ?? ''), fd.get('text'))),
	noteDelete: action('noteDelete', (fd) => intake.deleteNote(idOf(fd), String(fd.get('noteId') ?? ''))),
	noteRestore: action('noteRestore', (fd) => intake.restoreNote(idOf(fd), String(fd.get('note') ?? ''))),
	review: action('review', (fd) => intake.addReview(idOf(fd), reviewFields(fd))),
	reviewEdit: action('reviewEdit', (fd) => intake.editReview(idOf(fd), String(fd.get('reviewId') ?? ''), reviewFields(fd))),
	reviewDelete: action('reviewDelete', (fd) => intake.deleteReview(idOf(fd), String(fd.get('reviewId') ?? ''))),
	reviewRestore: action('reviewRestore', (fd) => intake.restoreReview(idOf(fd), fd.get('review'))),
	/** The Live switch: on=1 puts the listing on the site, on=0 takes it off. Status doesn't change. */
	live: action('live', (fd) => intake.setLive(idOf(fd), fd.get('on') === '1')),
	optout: action('optout', async (fd) => ({ draft: await intake.optOut(idOf(fd)) }))
};
