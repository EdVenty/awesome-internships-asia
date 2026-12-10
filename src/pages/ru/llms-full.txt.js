import { agentCatalog } from '../../lib/agent-catalog.js';

export const prerender = true;

export function GET({ site }) {
  return agentCatalog(site, 'ru');
}
