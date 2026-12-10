import { programs } from '../../lib/catalog-content.js';

export const prerender = true;

export function GET() {
  return Response.json(programs);
}
