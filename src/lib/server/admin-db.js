/**
 * Supabase with the service-role key, for the local-only admin intake.
 * Server-only ($lib/server): this key never reaches the browser. It bypasses
 * row-level security, so only code behind the dev-only guard may use it.
 */
import { createClient } from '@supabase/supabase-js';
import { env } from '$env/dynamic/private';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';

let client = null;

export const hasAdminKey = () => Boolean(env.SUPABASE_SERVICE_ROLE_KEY);

export function adminDb() {
	if (!hasAdminKey()) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set in .env');
	client ??= createClient(PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
	return client;
}
