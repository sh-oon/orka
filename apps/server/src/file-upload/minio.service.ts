import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';

const BUCKET_NAME = 'orka-uploads';

@Injectable()
export class MinioService implements OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private client: Minio.Client;

  constructor(private config: ConfigService) {
    this.client = new Minio.Client({
      endPoint: this.config.get('MINIO_ENDPOINT', 'localhost'),
      port: parseInt(this.config.get('MINIO_PORT', '9000'), 10),
      useSSL: false,
      accessKey: this.config.get('MINIO_ACCESS_KEY', 'orka_minio'),
      secretKey: this.config.get('MINIO_SECRET_KEY', 'orka_minio_secret'),
    });
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(BUCKET_NAME);
      if (!exists) {
        await this.client.makeBucket(BUCKET_NAME);
        this.logger.log(`Bucket "${BUCKET_NAME}" created`);
      }
    } catch (err) {
      this.logger.warn(`MinIO bucket init failed (MinIO may not be running): ${err}`);
    }
  }

  async upload(file: Express.Multer.File): Promise<{ objectName: string; bucket: string }> {
    const ext = extname(file.originalname);
    const objectName = `${randomUUID()}${ext}`;

    await this.client.putObject(BUCKET_NAME, objectName, file.buffer, file.size, {
      'Content-Type': file.mimetype,
      'X-Original-Name': encodeURIComponent(file.originalname),
    });

    this.logger.log(`Uploaded ${file.originalname} → ${objectName}`);
    return { objectName, bucket: BUCKET_NAME };
  }

  async getBuffer(objectName: string): Promise<Buffer> {
    const stream = await this.client.getObject(BUCKET_NAME, objectName);
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }
}
