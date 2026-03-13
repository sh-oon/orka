export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export interface UserRecord {
  id: string;
  email: string;
  emailHash: string | null;
  password: string | null;
  name: string | null;
}

export interface OAuthAccountRecord {
  id: string;
  provider: string;
  providerId: string;
  user: UserRecord;
}

export interface UserProfileRecord {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  plan: { id: string; name: string; slug: string } | null;
  oauthAccounts: { provider: string; createdAt: Date }[];
}

export interface AuthRepositoryPort {
  findUserByEmailHash(emailHash: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<{ id: string; email: string; name: string | null } | null>;
  createUser(data: {
    email: string;
    emailHash: string;
    password: string;
    name: string | null;
    planId: string;
  }): Promise<UserRecord>;
  createUserWithOAuth(data: {
    email: string;
    emailHash: string;
    name: string | null;
    planId: string;
    oauth: {
      provider: string;
      providerId: string;
      accessToken: string | null;
      refreshToken: string | null;
    };
  }): Promise<UserRecord>;
  findOAuthAccount(provider: string, providerId: string): Promise<OAuthAccountRecord | null>;
  updateOAuthTokens(
    id: string,
    accessToken: string | null,
    refreshToken: string | null
  ): Promise<void>;
  createOAuthAccount(data: {
    provider: string;
    providerId: string;
    userId: string;
    accessToken: string | null;
    refreshToken: string | null;
  }): Promise<void>;
  getUserProfile(id: string): Promise<UserProfileRecord | null>;
  findDefaultPlanId(): Promise<string | null>;
}
