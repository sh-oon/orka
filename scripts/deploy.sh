#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "══════════════════════════════════════════"
echo "  Orka — Production Deploy"
echo "══════════════════════════════════════════"

# ─── 1. 내부망 IP 감지 ─────────────────────────────────────
LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || echo "localhost")
echo ""
echo "📡 내부망 IP: $LOCAL_IP"

# ─── 2. 빌드 ──────────────────────────────────────────────
echo ""
echo "🔨 패키지 빌드 중..."
NEXT_PUBLIC_API_URL="http://$LOCAL_IP/api" pnpm build --filter @orka/app
VITE_API_URL="http://$LOCAL_IP" pnpm build --filter @orka/admin

# ─── 3. Prisma migration ──────────────────────────────────
echo ""
echo "🗃️  DB 마이그레이션 확인..."
docker compose -f docker/docker-compose.prod.yml up -d postgres
sleep 3
DATABASE_URL="postgresql://orka:orka_secret@localhost:5432/orka" \
  pnpm --filter @orka/prisma exec prisma migrate deploy 2>/dev/null || \
  DATABASE_URL="postgresql://orka:orka_secret@localhost:5432/orka" \
  pnpm --filter @orka/prisma exec prisma db push

# ─── 4. Docker Compose 실행 ───────────────────────────────
echo ""
echo "🐳 컨테이너 시작..."
CORS_ORIGIN="http://$LOCAL_IP" \
  docker compose -f docker/docker-compose.prod.yml up -d --build

echo ""
echo "══════════════════════════════════════════"
echo "  ✅ 배포 완료!"
echo ""
echo "  클라이언트:  http://$LOCAL_IP"
echo "  어드민:      http://$LOCAL_IP/admin"
echo "  API 문서:    http://$LOCAL_IP/api-docs"
echo "  MinIO 콘솔:  http://$LOCAL_IP:9001"
echo "══════════════════════════════════════════"
