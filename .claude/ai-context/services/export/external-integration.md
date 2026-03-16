# Export Service — External Integration

## 출력 파이프라인

```
OutputAgentService → Processor → Renderer → SDUI
```

### 프로세서 종류
- TextProcessor
- FileProcessor
- DocumentProcessor
- DataProcessor
- CompositeProcessor

## 문서 변환
- PPTX, DOCX, XLSX 포맷 지원
- `POST /export` 엔드포인트

## SDUI (Server-Driven UI)
- 백엔드가 컴포넌트 트리(blocks + actions) 전송
- 프론트엔드가 재귀적으로 렌더링
- 타입: `@orka/sdui-types`

## MinIO (S3 호환)
- **SDK:** `minio` npm
- **용도:** 파일 업로드/다운로드
- **현재 위치:** `apps/server/src/file-upload/`
- **인증:** Access Key + Secret Key (환경변수)

## Phase 3 gRPC 인터페이스

```
RenderArtifact(request) → ArtifactResponse
ExportDocument(request) → FileStream
```
