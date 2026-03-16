import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import type {
  AuthRepositoryPort,
  OAuthAccountRecord,
  UserProfileRecord,
  UserRecord,
} from '../domain/ports/auth.repository.port';

@Injectable()
export class PrismaAuthRepository implements AuthRepositoryPort {
  constructor(private db: DatabaseService) {}

  async findUserByEmailHash(emailHash: string): Promise<UserRecord | null> {
    return this.db.user.findUnique({ where: { emailHash } });
  }

  async findUserById(id: string) {
    return this.db.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true },
    });
  }

  async createUser(data: {
    email: string;
    emailHash: string;
    password: string;
    name: string | null;
    planId: string;
  }): Promise<UserRecord> {
    return this.db.user.create({
      data: {
        email: data.email,
        emailHash: data.emailHash,
        password: data.password,
        name: data.name,
        planId: data.planId,
      },
    });
  }

  async createUserWithOAuth(data: {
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
  }): Promise<UserRecord> {
    return this.db.user.create({
      data: {
        email: data.email,
        emailHash: data.emailHash,
        name: data.name,
        planId: data.planId,
        oauthAccounts: {
          create: {
            provider: data.oauth.provider,
            providerId: data.oauth.providerId,
            accessToken: data.oauth.accessToken,
            refreshToken: data.oauth.refreshToken,
          },
        },
      },
    });
  }

  async findOAuthAccount(provider: string, providerId: string): Promise<OAuthAccountRecord | null> {
    const account = await this.db.oAuthAccount.findUnique({
      where: { provider_providerId: { provider, providerId } },
      include: { user: true },
    });
    return account as OAuthAccountRecord | null;
  }

  async updateOAuthTokens(
    id: string,
    accessToken: string | null,
    refreshToken: string | null
  ): Promise<void> {
    await this.db.oAuthAccount.update({
      where: { id },
      data: { accessToken, refreshToken },
    });
  }

  async createOAuthAccount(data: {
    provider: string;
    providerId: string;
    userId: string;
    accessToken: string | null;
    refreshToken: string | null;
  }): Promise<void> {
    await this.db.oAuthAccount.create({ data });
  }

  async getUserProfile(id: string): Promise<UserProfileRecord | null> {
    return this.db.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        plan: true,
        oauthAccounts: { select: { provider: true, createdAt: true } },
      },
    }) as Promise<UserProfileRecord | null>;
  }

  async findDefaultPlanId(): Promise<string | null> {
    const plan = await this.db.plan.findFirst({ where: { isDefault: true } });
    return plan?.id ?? null;
  }
}
