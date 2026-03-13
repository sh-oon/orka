import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CryptoService } from '../../crypto/crypto.service';
import type { AuthResult, OAuthProfile } from '../domain/auth.types';
import { AUTH_REPOSITORY, type AuthRepositoryPort } from '../domain/ports/auth.repository.port';
import type { LoginDto } from '../presentation/dto/login.dto';
import type { RegisterDto } from '../presentation/dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY) private authRepository: AuthRepositoryPort,
    private jwtService: JwtService,
    private crypto: CryptoService
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const emailHash = this.crypto.hash(dto.email);
    const existing = await this.authRepository.findUserByEmailHash(emailHash);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    this.validatePasswordStrength(dto.password);

    const defaultPlanId = await this.getDefaultPlanId();

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const encryptedEmail = this.crypto.encrypt(dto.email);
    const encryptedName = dto.name ? this.crypto.encrypt(dto.name) : null;

    const user = await this.authRepository.createUser({
      email: encryptedEmail,
      emailHash,
      password: hashedPassword,
      name: encryptedName,
      planId: defaultPlanId,
    });

    const token = this.generateToken(user.id);

    return {
      user: { id: user.id, email: dto.email, name: dto.name ?? null },
      accessToken: token,
    };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const emailHash = this.crypto.hash(dto.email);
    const user = await this.authRepository.findUserByEmailHash(emailHash);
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

  async validateOAuthUser(provider: string, profile: OAuthProfile): Promise<AuthResult> {
    const existingAccount = await this.authRepository.findOAuthAccount(
      provider,
      profile.providerId
    );

    if (existingAccount) {
      await this.authRepository.updateOAuthTokens(
        existingAccount.id,
        profile.accessToken ?? null,
        profile.refreshToken ?? null
      );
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
    const existingUser = await this.authRepository.findUserByEmailHash(emailHash);

    if (existingUser) {
      await this.authRepository.createOAuthAccount({
        provider,
        providerId: profile.providerId,
        userId: existingUser.id,
        accessToken: profile.accessToken ?? null,
        refreshToken: profile.refreshToken ?? null,
      });
      const decryptedEmail = this.crypto.decrypt(existingUser.email);
      const decryptedName = existingUser.name ? this.crypto.decrypt(existingUser.name) : null;
      const token = this.generateToken(existingUser.id);
      return {
        user: { id: existingUser.id, email: decryptedEmail, name: decryptedName },
        accessToken: token,
      };
    }

    const defaultPlanId = await this.getDefaultPlanId();
    const encryptedEmail = this.crypto.encrypt(profile.email);
    const encryptedName = profile.name ? this.crypto.encrypt(profile.name) : null;

    const newUser = await this.authRepository.createUserWithOAuth({
      email: encryptedEmail,
      emailHash,
      name: encryptedName,
      planId: defaultPlanId,
      oauth: {
        provider,
        providerId: profile.providerId,
        accessToken: profile.accessToken ?? null,
        refreshToken: profile.refreshToken ?? null,
      },
    });

    const token = this.generateToken(newUser.id);
    return {
      user: { id: newUser.id, email: profile.email, name: profile.name ?? null },
      accessToken: token,
    };
  }

  async getProfile(userId: string) {
    const user = await this.authRepository.getUserProfile(userId);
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

  private async getDefaultPlanId(): Promise<string> {
    const planId = await this.authRepository.findDefaultPlanId();
    if (!planId) {
      throw new BadRequestException('No default plan configured. Please run database seed first.');
    }
    return planId;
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
