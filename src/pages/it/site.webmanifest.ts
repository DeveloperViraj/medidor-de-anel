/** The Italian web app manifest: its icon opens the Italian sizer. */
import type { APIRoute } from 'astro';
import { manifest } from '../../lib/manifest';

export const GET: APIRoute = () => manifest('it');
