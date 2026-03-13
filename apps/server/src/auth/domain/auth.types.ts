import type { Request } from 'express';

export interface JwtUserPayload {
  id: string;
  email: string;
  name?: string | null;
}

export interface AuthenticatedRequest extends Request {
  user: JwtUserPayload;
}

export interface OptionalAuthRequest extends Request {
  user?: JwtUserPayload;
}

export interface OAuthProfile {
  providerId: string;
  email: string;
  name?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface AuthResult {
  user: { id: string; email: string; name: string | null };
  accessToken: string;
}
