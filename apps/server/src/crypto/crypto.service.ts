import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';

@Injectable()
export class CryptoService {
  private readonly encryptionKey: Buffer;
  private readonly hmacKey: string;

  constructor(private configService: ConfigService) {
    const encKeyHex = this.configService.get<string>('ENCRYPTION_KEY', '');
    const hmacKeyHex = this.configService.get<string>('HMAC_KEY', '');

    this.encryptionKey = encKeyHex ? Buffer.from(encKeyHex, 'hex') : randomBytes(32);
    this.hmacKey = hmacKeyHex || randomBytes(32).toString('hex');
  }

  encrypt(plaintext: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  decrypt(encrypted: string): string {
    const parts = encrypted.split(':');
    if (parts.length !== 3) {
      return encrypted;
    }
    const [ivHex, authTagHex, ciphertextHex] = parts;
    try {
      const iv = Buffer.from(ivHex, 'hex');
      const authTag = Buffer.from(authTagHex, 'hex');
      const ciphertext = Buffer.from(ciphertextHex, 'hex');
      const decipher = createDecipheriv('aes-256-gcm', this.encryptionKey, iv);
      decipher.setAuthTag(authTag);
      const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
      return decrypted.toString('utf8');
    } catch {
      return encrypted;
    }
  }

  hash(value: string): string {
    return createHmac('sha256', this.hmacKey).update(value.toLowerCase().trim()).digest('hex');
  }
}
