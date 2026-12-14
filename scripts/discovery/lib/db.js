/**
 * Supabase access for the pipeline. Uses the service-role key from .env.local,
 * which never leaves this machine and is never sent to the browser.
 */
import { createClient } from '@supabase/supabase-js';

export function db({ required = true } = {}) {
	const url = process.env.PUBLIC_SUPABASE_URL;
	const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
	if (!url || !key) {
		if (required) throw new Error('PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env / .env.local (see README.md).');
		return null;
	}
	return createClient(url, key, { auth: { persistSession: false } });
}

/** Every row of a table, a page at a time. */
export async function selectAll(client, table, columns) {
	const rows = [];
	for (let from = 0; ; from += 1000) {
		const { data, error } = await client.from(table).select(columns).range(from, from + 999);
		if (error) throw new Error(`${table}: ${error.message}`);
		rows.push(...data);
		if (data.length < 1000) return rows;
	}
}
