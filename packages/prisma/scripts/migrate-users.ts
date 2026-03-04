import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { createCipheriv, createHmac, randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { PrismaClient } from '../generated/client';

config({ path: resolve(__dirname, '../.env') });
const prisma = new PrismaClient();

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY
  ? Buffer.from(process.env.ENCRYPTION_KEY, 'hex')
  : null;
const HMAC_KEY = process.env.HMAC_KEY ?? '';

function encrypt(plaintext: string): string {
  if (!ENCRYPTION_KEY) throw new Error('ENCRYPTION_KEY is not set');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

function hash(value: string): string {
  if (!HMAC_KEY) throw new Error('HMAC_KEY is not set');
  return createHmac('sha256', HMAC_KEY).update(value.toLowerCase().trim()).digest('hex');
}

async function main() {
  // 1. 평문 유저 삭제 (emailHash가 없는 유저 = 암호화 전 유저)
  const plainUsers = await prisma.user.findMany({ where: { emailHash: null } });
  console.log(`평문 유저 ${plainUsers.length}명 발견, 삭제 중...`);

  if (plainUsers.length > 0) {
    await prisma.user.deleteMany({ where: { emailHash: null } });
    console.log(`${plainUsers.length}명 삭제 완료`);
  }

  // 2. 어드민 계정 생성
  const adminEmail = 'admin@a2a.ai';
  const adminPassword = 'Admin1234!';
  const emailHash = hash(adminEmail);

  const existing = await prisma.user.findUnique({ where: { emailHash } });
  if (existing) {
    await prisma.user.delete({ where: { id: existing.id } });
    console.log('기존 어드민 계정 삭제 후 재생성합니다.');
  }

  const defaultPlan = await prisma.plan.findFirst({ where: { isDefault: true } });

  await prisma.user.create({
    data: {
      email: encrypt(adminEmail),
      emailHash,
      password: await bcrypt.hash(adminPassword, 10),
      name: encrypt('Admin'),
      planId: defaultPlan?.id ?? null,
    },
  });

  console.log('어드민 계정 생성 완료: admin@a2a.ai / Admin1234!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
