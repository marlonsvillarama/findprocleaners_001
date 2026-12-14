/**
 * CRM settings (fpc_settings: key → jsonb), read and written with the
 * service-role key. The table comes from supabase/migrations/2026-12-crm-settings.sql;
 * until that has run, reads report { missing: true } instead of failing.
 */
import { adminDb } from '$lib/server/admin-db.js';

export const SETTINGS_SQL = 'supabase/migrations/2026-12-crm-settings.sql';
const isMissing = (error) => error && (error.code === '42P01' || error.code === 'PGRST205' || /fpc_settings/.test(error.message ?? ''));

/** { value } (null when unset) or { missing: true } when the table isn't there yet. */
export async function getSetting(key) {
	const { data, error } = await adminDb().from('fpc_settings').select('value').eq('key', key).maybeSingle();
	if (isMissing(error)) return { value: null, missing: true };
	if (error) {
		console.error('settings', error.message);
		return { value: null };
	}
	return { value: data?.value ?? null };
}

export async function setSetting(key, value) {
	const { error } = await adminDb().from('fpc_settings').upsert({ key, value, updated_at: new Date().toISOString() });
	if (isMissing(error)) return { errors: { form: `Run ${SETTINGS_SQL} in the Supabase SQL editor to save template changes.` } };
	if (error) return { errors: { form: `Could not save: ${error.message}` } };
	return { saved: true };
}

export async function deleteSetting(key) {
	const { error } = await adminDb().from('fpc_settings').delete().eq('key', key);
	if (isMissing(error)) return { errors: { form: `Run ${SETTINGS_SQL} in the Supabase SQL editor to save template changes.` } };
	if (error) return { errors: { form: `Could not reset: ${error.message}` } };
	return { saved: true };
}
