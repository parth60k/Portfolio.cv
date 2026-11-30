import { getDefaultCoordinator } from '../_lib/coordinator.ts';
import {
  handleJsonEndpoint,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../_lib/http.ts';

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  const rawAuth = req.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;

  await handleJsonEndpoint(req, res, 'GET', () =>
    getDefaultCoordinator().handleCronSync(authHeader)
  );
}
