/** The printable nail sizer, rendered once at build time into a static, indexable PDF. */
import type { APIRoute } from 'astro';
import { SITE } from '../../config/site';
import { buildNailSheet } from '../../lib/nail-printable';

export const GET: APIRoute = () =>
  new Response(buildNailSheet(SITE.domain), {
    headers: { 'Content-Type': 'application/pdf' },
  });
