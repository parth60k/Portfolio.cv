import type { CoordinatorHttpResponse } from './types.ts';

export interface VercelRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

export interface VercelResponseLike {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string): void;
}

export function sendCoordinatorResponse(
  res: VercelResponseLike,
  response: CoordinatorHttpResponse
): void {
  res.statusCode = response.status;
  for (const [key, value] of Object.entries(response.headers)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(response.body));
}

export function sendMethodNotAllowed(res: VercelResponseLike, allowedMethod: 'GET' | 'POST'): void {
  res.statusCode = 405;
  res.setHeader('Allow', allowedMethod);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

export async function handleJsonEndpoint(
  req: VercelRequestLike,
  res: VercelResponseLike,
  allowedMethod: 'GET' | 'POST',
  execute: () => Promise<CoordinatorHttpResponse>
): Promise<void> {
  if (req.method !== allowedMethod) {
    sendMethodNotAllowed(res, allowedMethod);
    return;
  }

  try {
    const result = await execute();
    sendCoordinatorResponse(res, result);
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
}
