import type { Request } from 'express';

export interface JwtUserPayload {
  id: string;
  email: string;
  name?: string | null;
}

export interface AuthenticatedRequest extends Request {
  user: JwtUserPayload;
}
