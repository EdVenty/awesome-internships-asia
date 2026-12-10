import { readCatalogContent } from '../../scripts/catalog.mjs';

const entries = import.meta.glob('../../data/programs/*.json', { eager: true, import: 'default' });

export const programs = readCatalogContent(entries);
