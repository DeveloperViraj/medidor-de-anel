/** The English web app manifest: its icon opens the English sizer. */
import type { APIRoute } from 'astro';
import { manifest } from '../../lib/manifest';

export const GET: APIRoute = () => manifest('en');
