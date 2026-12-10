import { readCatalogContent } from '../../../scripts/catalog.mjs';

export const prerender = true;

const programs = import.meta.glob('../../../data/programs/*.json', { eager: true, import: 'default' });

export function GET() {
  return Response.json(readCatalogContent(programs));
}
