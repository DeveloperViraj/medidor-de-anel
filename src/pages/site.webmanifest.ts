/** Web app manifest, so "Adicionar à tela inicial" gets a real name and icon. */
import type { APIRoute } from 'astro';
import { manifest } from '../lib/manifest';

export const GET: APIRoute = () => manifest('pt');
