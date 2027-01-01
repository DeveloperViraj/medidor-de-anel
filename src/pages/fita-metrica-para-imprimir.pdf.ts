/** The printable tape measure in Portuguese, rendered once at build time into a static PDF. */
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { buildTape } from '../lib/tape-printable';

export const GET: APIRoute = () =>
  new Response(buildTape(SITE.domain, 'pt'), {
    headers: { 'Content-Type': 'application/pdf' },
  });
