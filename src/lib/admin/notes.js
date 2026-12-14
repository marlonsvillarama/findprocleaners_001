/**
 * Quick notes on a business: [{ id, text, at, edited_at }], oldest first in
 * storage, shown newest first. Pure list changes, so tests can load them.
 */
export const NOTE_MAX = 2000;

/** Trimmed note text, or { error }. */
export function cleanNoteText(value) {
	const text = String(value ?? '').replace(/\r\n?/g, '\n').trim();
	if (!text) return { error: 'Write a note first.' };
	if (text.length > NOTE_MAX) return { error: `Keep a note under ${NOTE_MAX} characters.` };
	return { text };
}

const list = (notes) => (Array.isArray(notes) ? notes : []);

export const addNoteItem = (notes, note) => [...list(notes), note];

export const editNoteItem = (notes, id, text, at) => list(notes).map((n) => (n.id === id ? { ...n, text, edited_at: at } : n));

export const removeNoteItem = (notes, id) => list(notes).filter((n) => n.id !== id);

/** Put a deleted note back where it was (by time); a note already there is left alone. */
export function restoreNoteItem(notes, note) {
	if (list(notes).some((n) => n.id === note.id)) return list(notes);
	return [...list(notes), note].sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

/** A note as posted back for Undo: only the known fields, checked. */
export function readNoteItem(raw) {
	try {
		const n = typeof raw === 'string' ? JSON.parse(raw) : raw;
		const text = cleanNoteText(n?.text);
		if (typeof n?.id !== 'string' || !n.id || text.error || Number.isNaN(Date.parse(n?.at))) return null;
		return { id: n.id.slice(0, 64), text: text.text, at: n.at, edited_at: n.edited_at && !Number.isNaN(Date.parse(n.edited_at)) ? n.edited_at : null };
	} catch {
		return null;
	}
}

/** Short form of a note for History lines. */
export const notePreview = (text) => (text.length > 120 ? `${text.slice(0, 117)}…` : text);
