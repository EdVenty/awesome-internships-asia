import { creditPrograms } from '../../../scripts/attribution.mjs';
import { programs } from '../../lib/catalog-content.js';

export const prerender = true;

export async function GET() {
  return Response.json(await creditPrograms(programs));
}
