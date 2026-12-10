import { agentIndex } from '../../lib/agent-catalog.js';

export const prerender = true;

export function GET({ site }) {
  return agentIndex(site, 'ru');
}
