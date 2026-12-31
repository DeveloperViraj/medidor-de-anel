/** The Spanish web app manifest: its icon opens the Spanish sizer. */
import type { APIRoute } from 'astro';
import { manifest } from '../../lib/manifest';

export const GET: APIRoute = () => manifest('es');
