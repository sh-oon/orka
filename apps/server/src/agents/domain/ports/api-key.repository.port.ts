export const API_KEY_REPOSITORY = Symbol('API_KEY_REPOSITORY');

export interface ApiKeySummary {
  id: string;
  name: string;
  keyPrefix: string;
  createdAt: Date;
  lastUsedAt: Date | null;
  isActive: boolean;
}

export interface ApiKeyWithUser {
  id: string;
  isActive: boolean;
  user: { id: string; email: string };
}

export interface ApiKeyRepositoryPort {
  create(data: { name: string; keyHash: string; keyPrefix: string; userId: string }): Promise<void>;
  findAllByUser(userId: string): Promise<ApiKeySummary[]>;
  findByKeyHash(keyHash: string): Promise<ApiKeyWithUser | null>;
  revoke(id: string, userId: string): Promise<boolean>;
  updateLastUsed(id: string): Promise<void>;
}
