import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CryptoService } from '../crypto/crypto.service';
import { DatabaseService } from '../database/database.service';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';

interface OAuthProfile {
  providerId: string;
  email: string;
  name?: string;
  accessToken?: string;
  refreshToken?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private db: DatabaseService,
    private jwtService: JwtService,
    private crypto: CryptoService
  ) {}

  async register(dto: RegisterDto) {
    const emailHash = this.crypto.hash(dto.email);
    const existing = await this.db.user.findUnique({ where: { emailHash } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    this.validatePasswordStrength(dto.password);

    const defaultPlan = await this.getDefaultPlan();

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const encryptedEmail = this.crypto.encrypt(dto.email);
    const encryptedName = dto.name ? this.crypto.encrypt(dto.name) : null;

    const user = await this.db.user.create({
      data: {
        email: encryptedEmail,
        emailHash,
        password: hashedPassword,
        name: encryptedName,
        planId: defaultPlan.id,
      },
    });

    const token = this.generateToken(user.id);

    return {
      user: { id: user.id, email: dto.email, name: dto.name ?? null },
      accessToken: token,
    };
  }

  async login(dto: LoginDto) {
    const emailHash = this.crypto.hash(dto.email);
    const user = await this.db.user.findUnique({ where: { emailHash } });
    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(user.id);
    const decryptedEmail = this.crypto.decrypt(user.email);
    const decryptedName = user.name ? this.crypto.decrypt(user.name) : null;

    return {
      user: { id: user.id, email: decryptedEmail, name: decryptedName },
      accessToken: token,
    };
  }

  async validateOAuthUser(provider: string, profile: OAuthProfile) {
    const existingAccount = await this.db.oAuthAccount.findUnique({
      where: { provider_providerId: { provider, providerId: profile.providerId } },
      include: { user: true },
    });

    if (existingAccount) {
      await this.db.oAuthAccount.update({
        where: { id: existingAccount.id },
        data: {
          accessToken: profile.accessToken ?? null,
          refreshToken: profile.refreshToken ?? null,
        },
      });
      const user = existingAccount.user;
      const decryptedEmail = this.crypto.decrypt(user.email);
      const decryptedName = user.name ? this.crypto.decrypt(user.name) : null;
      const token = this.generateToken(user.id);
      return {
        user: { id: user.id, email: decryptedEmail, name: decryptedName },
        accessToken: token,
      };
    }

    const emailHash = this.crypto.hash(profile.email);
    const existingUser = await this.db.user.findUnique({ where: { emailHash } });

    if (existingUser) {
      await this.db.oAuthAccount.create({
        data: {
          provider,
          providerId: profile.providerId,
          userId: existingUser.id,
          accessToken: profile.accessToken ?? null,
          refreshToken: profile.refreshToken ?? null,
        },
      });
      const decryptedEmail = this.crypto.decrypt(existingUser.email);
      const decryptedName = existingUser.name ? this.crypto.decrypt(existingUser.name) : null;
      const token = this.generateToken(existingUser.id);
      return {
        user: { id: existingUser.id, email: decryptedEmail, name: decryptedName },
        accessToken: token,
      };
    }

    const defaultPlan = await this.getDefaultPlan();
    const encryptedEmail = this.crypto.encrypt(profile.email);
    const encryptedName = profile.name ? this.crypto.encrypt(profile.name) : null;

    const newUser = await this.db.user.create({
      data: {
        email: encryptedEmail,
        emailHash,
        name: encryptedName,
        planId: defaultPlan.id,
        oauthAccounts: {
          create: {
            provider,
            providerId: profile.providerId,
            accessToken: profile.accessToken ?? null,
            refreshToken: profile.refreshToken ?? null,
          },
        },
      },
    });

    const token = this.generateToken(newUser.id);
    return {
      user: { id: newUser.id, email: profile.email, name: profile.name ?? null },
      accessToken: token,
    };
  }

  async getProfile(userId: string) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        plan: true,
        oauthAccounts: { select: { provider: true, createdAt: true } },
      },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return {
      ...user,
      email: this.crypto.decrypt(user.email),
      name: user.name ? this.crypto.decrypt(user.name) : null,
    };
  }

  decryptUser(user: { id: string; email: string; name: string | null }) {
    return {
      id: user.id,
      email: this.crypto.decrypt(user.email),
      name: user.name ? this.crypto.decrypt(user.name) : null,
    };
  }

  private async getDefaultPlan() {
    const plan = await this.db.plan.findFirst({ where: { isDefault: true } });
    if (!plan) {
      throw new BadRequestException('No default plan configured. Please run database seed first.');
    }
    return plan;
  }

  private validatePasswordStrength(password: string) {
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSpecial = /[@$!%*?&]/.test(password);

    if (!hasLower || !hasUpper || !hasDigit || !hasSpecial) {
      throw new BadRequestException(
        'Password must contain uppercase, lowercase, number, and special character (@$!%*?&)'
      );
    }
  }

  private generateToken(userId: string): string {
    return this.jwtService.sign({ sub: userId });
  }
}
