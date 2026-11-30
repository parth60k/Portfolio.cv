import { getDefaultCoordinator } from '../_lib/coordinator.ts';
import {
  handleJsonEndpoint,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../_lib/http.ts';

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  await handleJsonEndpoint(req, res, 'POST', () => getDefaultCoordinator().handleManualRefresh());
}
