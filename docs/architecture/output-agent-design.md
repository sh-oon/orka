# Output Agent 아키텍처 설계

## 1. 현재 문제 진단

### 1.1 출력 로직 분산
각 Handler가 직접 `TasksService.addMessage/addArtifact/transition`을 호출하여 출력을 관리한다.

```
현재 흐름:
Handler → LLM 호출 → 직접 포맷팅 → TasksService → Redis → SSE → Client
```

**문제점:**
- Handler마다 출력 패턴이 제각각 (텍스트, SDUI, 파일 등)
- 각 Handler에 `*-sdui.service.ts` 렌더러가 중복 구현 (6개 핸들러 × 개별 SDUI 빌더)
- 새 Handler 작성 시 출력 로직을 매번 재구현
- 출력 품질(포맷, 메타데이터)이 Handler 구현자에 의존

### 1.2 리치 콘텐츠 렌더링 부재
- 현재 SDUI 컴포넌트(stack, grid, card, text, badge, stat, table, list)로는 표현 한계
- **지원 불가:** HTML 프레젠테이션(PPT 스타일), 인터랙티브 차트, 스타일링된 문서, 다이어그램 이미지
- Client가 `task:artifact` SSE 이벤트를 수신해도 렌더링하지 않음

### 1.3 SDUI가 Task 파이프라인과 분리
- `SDUIService`는 admin 정적 스크린(agent-overview, task-monitor)만 제공
- `@a2a/types/sdui.ts`와 `@a2a/sdui-types`에 타입 중복

### 1.4 멀티에이전트 출력 취합 부재
- `DelegationService`가 sub-task 이벤트를 부모에게 릴레이하지만 **변환/집계 없이 패스스루**
- 병렬 에이전트 실행 미지원 (순차 위임만 가능)
- 파이프라인 최종 출력은 마지막 step이 직접 artifact 생성

---

## 2. 설계 개요: 두 가지 계층

```
┌─────────────────────────────────────────────────────────┐
│                    Agent Handlers                        │
│  (doc-generator, diagram-generator, prd-analyzer, ...)  │
│                                                         │
│  비즈니스 로직 수행 → HandlerResult 반환                  │
└──────────────────────┬──────────────────────────────────┘
                       │
          ┌────────────▼──────────────┐
          │   OutputAgentService      │  ← 서비스 레이어
          │   (공통 파이프라인)         │
          │                           │
          │   후처리 → 타입별 처리     │
          │   → 메타데이터 보강        │
          │   → TasksService 저장     │
          └────────────┬──────────────┘
                       │
                       │ renderAs가 있는 경우
                       │
          ┌────────────▼──────────────┐
          │   OutputRenderer          │  ← NestJS 서비스
          │   (리치 출력 렌더링)        │
          │                           │
          │   LLM이 HTML 직접 생성     │
          │   새니타이징 후 전달        │
          └───────────────────────────┘
```

| 계층 | 역할 | 형태 |
|------|------|------|
| **OutputAgentService** | 모든 Handler 출력의 공통 파이프라인 (후처리, 표준화, 저장) | NestJS Service |
| **OutputRenderer** | LLM 기반 리치 콘텐츠 생성 (HTML 프레젠테이션, 차트, 문서 등) | NestJS Service |

> **설계 결정:** OutputRenderer는 AgentHandler가 아닌 **일반 서비스**로 구현한다.
> - 에이전트 목록에 노출되지 않음 (사용자가 직접 호출 불가)
> - Orchestrator의 AgentResolver 라우팅 대상에서 제외
> - 불필요한 sub-task 생성 없이 직접 호출
> - 재귀 루프 위험 제거

---

## 3. 설계 목표

| 목표 | 설명 |
|------|------|
| **출력 표준화** | 모든 Handler가 동일한 `HandlerResult`로 결과를 반환 |
| **관심사 분리** | Handler는 비즈니스 로직, OutputAgentService는 출력 파이프라인, OutputRenderer는 리치 렌더링 |
| **LLM 직접 생성** | 템플릿 없이 LLM이 HTML+CSS를 직접 생성, 프롬프트 엔지니어링으로 품질 제어 |
| **보안** | LLM 생성 HTML은 새니타이징 후 sandboxed iframe으로 렌더링 |
| **점진적 도입** | 기존 Handler를 한 번에 바꾸지 않고 단계적 마이그레이션 |

---

## 4. HandlerResult (Handler 반환 타입)

Handler가 `TasksService`를 직접 호출하는 대신, 구조화된 결과 객체를 반환한다.

```typescript
// output-agent/types/handler-result.ts

interface HandlerResult {
  /** 출력 유형 */
  type: OutputType;
  /** 메인 콘텐츠 */
  content: OutputContent;
  /** 출력 메타데이터 */
  metadata?: OutputMetadata;
  /** 리치 렌더링 요청 (OutputRenderer 서비스에게 위임) */
  renderAs?: RenderTarget;
}

type OutputType =
  | 'text'           // 일반 텍스트/마크다운
  | 'document'       // 구조화된 문서
  | 'file'           // 파일 다운로드
  | 'data'           // 구조화 데이터 (JSON)
  | 'composite';     // 복합 출력 (여러 타입 조합)

// ── Content Types ──

interface TextContent {
  type: 'text';
  text: string;
  format?: 'plain' | 'markdown';
}

interface DocumentContent {
  type: 'document';
  title: string;
  sections: DocumentSection[];
}

interface DocumentSection {
  title: string;
  content: string;          // markdown
  subsections?: DocumentSection[];
}

interface FileContent {
  type: 'file';
  name: string;
  mimeType: string;
  data: string;             // base64
  previewText?: string;
}

interface DataContent {
  type: 'data';
  schema: string;           // 데이터 스키마 식별자
  data: Record<string, unknown>;
  displayHint?: DisplayHint;
}

interface CompositeContent {
  type: 'composite';
  items: Array<TextContent | DocumentContent | FileContent | DataContent>;
}

type OutputContent =
  | TextContent
  | DocumentContent
  | FileContent
  | DataContent
  | CompositeContent;

// ── Metadata ──

interface OutputMetadata {
  duration?: number;
  tokenUsage?: { input: number; output: number };
  qualityScore?: number;
  tags?: string[];
  renderHint?: RenderHint;
}

interface RenderHint {
  layout?: 'full' | 'compact' | 'card' | 'modal' | 'fullscreen';
  downloadable?: boolean;
  previewable?: boolean;
}

// ── Display Hints ──

type DisplayHint =
  | TableDisplayHint
  | ChartDisplayHint
  | ListDisplayHint
  | StatDisplayHint;

interface TableDisplayHint {
  type: 'table';
  columns: Array<{ key: string; label: string; width?: string }>;
  sortable?: boolean;
  pageSize?: number;
}

interface ChartDisplayHint {
  type: 'chart';
  chartType: 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter';
  xAxis: string;
  yAxis: string;
  groupBy?: string;
}

interface ListDisplayHint {
  type: 'list';
  titleKey: string;
  descriptionKey?: string;
  iconKey?: string;
}

interface StatDisplayHint {
  type: 'stat';
  valueKey: string;
  labelKey: string;
  trendKey?: string;
}
```

---

## 5. RenderTarget (리치 렌더링 요청)

```typescript
// output-agent/types/render-target.ts

/**
 * Handler가 OutputRenderer 서비스에게 리치 렌더링을 요청할 때 사용.
 * renderAs가 없으면 SDUI 기본 렌더링, 있으면 OutputRenderer가 처리.
 */
type RenderTarget =
  | PresentationTarget
  | StyledDocumentTarget
  | ChartTarget
  | DiagramImageTarget
  | DashboardTarget;

interface PresentationTarget {
  type: 'presentation';
  /** 슬라이드 스타일 힌트 (프롬프트에 전달) */
  style?: string;
  /** 가로/세로 */
  orientation?: 'landscape' | 'portrait';
  /** 예상 슬라이드 수 */
  slideCount?: number;
}

interface StyledDocumentTarget {
  type: 'styled-document';
  /** 문서 스타일 힌트 (프롬프트에 전달) */
  style?: string;
  /** 목차 포함 여부 */
  toc?: boolean;
}

interface ChartTarget {
  type: 'chart';
  /** 차트 라이브러리 힌트 (Chart.js, ECharts 등) */
  library?: string;
  /** 인터랙티브 여부 */
  interactive?: boolean;
  /** 차트 크기 */
  size?: { width: number; height: number };
}

interface DiagramImageTarget {
  type: 'diagram-image';
  /** 출력 포맷 */
  format?: 'svg' | 'png';
  /** 배경색 */
  background?: 'transparent' | 'white' | 'dark';
}

interface DashboardTarget {
  type: 'dashboard';
  /** 대시보드 스타일 힌트 (프롬프트에 전달) */
  style?: string;
  /** 위젯 구성 */
  widgets?: DashboardWidget[];
}

interface DashboardWidget {
  dataKey: string;
  displayAs: 'chart' | 'stat' | 'table' | 'list' | 'text';
  span?: { col: number; row: number };
}
```

---

## 6. OutputAgentService (서비스 레이어)

### 6.1 모듈 구조

```
apps/server/src/output-agent/
├── output-agent.module.ts
├── output-agent.service.ts           # 메인 오케스트레이션
├── processors/
│   ├── processor.interface.ts
│   ├── text.processor.ts
│   ├── document.processor.ts
│   ├── file.processor.ts
│   ├── data.processor.ts
│   └── composite.processor.ts
├── sdui-converter/
│   ├── sdui-converter.service.ts     # SDUI 기본 렌더링
│   ├── renderers/
│   │   ├── renderer.interface.ts
│   │   ├── document.renderer.ts
│   │   ├── table.renderer.ts
│   │   ├── list.renderer.ts
│   │   └── stat.renderer.ts
│   └── layout.service.ts
├── output-renderer/
│   ├── output-renderer.service.ts    # 리치 렌더링 오케스트레이션
│   ├── html-sanitizer.service.ts     # LLM 생성 HTML 새니타이징
│   ├── renderers/
│   │   ├── renderer.interface.ts
│   │   ├── presentation.renderer.ts
│   │   ├── styled-document.renderer.ts
│   │   ├── chart.renderer.ts
│   │   ├── diagram-image.renderer.ts
│   │   └── dashboard.renderer.ts
│   └── prompts/
│       ├── presentation.prompt.ts
│       ├── styled-document.prompt.ts
│       ├── chart.prompt.ts
│       └── dashboard.prompt.ts
├── aggregator/
│   ├── aggregator.service.ts
│   └── strategies/
│       ├── strategy.interface.ts
│       ├── merge.strategy.ts
│       ├── select.strategy.ts
│       └── summarize.strategy.ts
├── post-processor/
│   ├── post-processor.service.ts
│   └── steps/
│       ├── step.interface.ts
│       ├── format.step.ts
│       ├── sanitize.step.ts
│       └── enrich.step.ts
└── types/
    ├── handler-result.ts
    ├── render-target.ts
    ├── display-hint.ts
    └── index.ts
```

### 6.2 OutputAgentService

```typescript
// output-agent/output-agent.service.ts

@Injectable()
export class OutputAgentService {
  constructor(
    private readonly tasks: TasksService,
    private readonly postProcessor: PostProcessorService,
    private readonly processors: Map<OutputType, OutputProcessor>,
    private readonly aggregator: AggregatorService,
    private readonly outputRenderer: OutputRendererService,
  ) {}

  /**
   * Handler 결과를 받아 최종 출력으로 변환한다.
   *
   * 1. 후처리 파이프라인 실행
   * 2. renderAs가 있으면 OutputRenderer 서비스 직접 호출
   * 3. 없으면 타입별 프로세서로 SDUI 기본 렌더링
   */
  async process(taskId: string, result: HandlerResult): Promise<void> {
    const processed = await this.postProcessor.run(result);

    if (processed.renderAs) {
      // 리치 렌더링: LLM이 HTML 직접 생성
      const rendered = await this.outputRenderer.render(processed);
      // rendered는 renderAs가 없는 HandlerResult (file/composite)
      await this.processResult(taskId, rendered);
      return;
    }

    await this.processResult(taskId, processed);
  }

  /**
   * 멀티에이전트 결과 취합 후 process()로 전달.
   */
  async processAggregated(
    taskId: string,
    results: HandlerResult[],
    strategy: AggregationStrategyType,
  ): Promise<void> {
    const aggregated = await this.aggregator.aggregate(results, strategy);
    await this.process(taskId, aggregated);
  }

  private async processResult(taskId: string, result: HandlerResult): Promise<void> {
    const processor = this.processors.get(result.type);
    await processor.process(taskId, result);
  }
}
```

### 6.3 OutputProcessor 인터페이스

```typescript
interface OutputProcessor {
  readonly type: OutputType;
  process(taskId: string, result: HandlerResult): Promise<void>;
}
```

### 6.4 PostProcessorService

```typescript
interface PostProcessStep {
  readonly name: string;
  readonly order: number;
  run(result: HandlerResult): Promise<HandlerResult>;
}

@Injectable()
export class PostProcessorService {
  constructor(
    @Inject(POST_PROCESS_STEPS)
    private readonly steps: PostProcessStep[],
  ) {
    this.steps.sort((a, b) => a.order - b.order);
  }

  async run(result: HandlerResult): Promise<HandlerResult> {
    let current = result;
    for (const step of this.steps) {
      current = await step.run(current);
    }
    return current;
  }
}
```

| 순서 | 스텝 | 역할 |
|------|------|------|
| 10 | `FormatStep` | 마크다운 정규화, 불필요한 공백 제거 |
| 20 | `SanitizeStep` | 민감 정보 마스킹 |
| 30 | `EnrichStep` | 토큰 사용량, 소요 시간 등 메타데이터 추가 |

### 6.5 AggregatorService

```typescript
type AggregationStrategyType = 'merge' | 'select' | 'summarize';

@Injectable()
export class AggregatorService {
  constructor(
    private readonly strategies: Map<AggregationStrategyType, AggregationStrategy>,
  ) {}

  async aggregate(
    results: HandlerResult[],
    strategyType: AggregationStrategyType,
  ): Promise<HandlerResult> {
    const strategy = this.strategies.get(strategyType);
    return strategy.aggregate(results);
  }
}
```

| 전략 | 용도 | 동작 |
|------|------|------|
| `merge` | 순차 파이프라인 | 결과를 순서대로 결합하여 composite 출력 생성 |
| `select` | 병렬 에이전트 | 품질 점수 기반으로 최적 결과 선택 |
| `summarize` | 복합 분석 | LLM을 사용해 여러 결과를 하나의 요약으로 통합 |

---

## 7. OutputRenderer (리치 렌더링 서비스)

### 7.1 핵심 원칙: LLM 직접 HTML 생성

**템플릿 없이** LLM이 HTML+CSS를 직접 생성한다. 품질은 프롬프트 엔지니어링으로 제어한다.

```
┌────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  OutputContent  │ ──▶ │  LLM (프롬프트)   │ ──▶ │  Raw HTML+CSS   │
│  + RenderTarget │     │  스타일 가이드     │     │  (LLM 생성)      │
└────────────────┘     │  레이아웃 규칙     │     └────────┬────────┘
                       │  접근성 요구사항   │              │
                       └──────────────────┘     ┌────────▼────────┐
                                                │  HtmlSanitizer   │
                                                │  (보안 필터링)    │
                                                └────────┬────────┘
                                                ┌────────▼────────┐
                                                │  Safe HTML       │
                                                │  (artifact 저장) │
                                                └─────────────────┘
```

**장점:**
- 템플릿 유지보수 불필요
- LLM이 콘텐츠에 맞는 최적 레이아웃을 자율 결정
- 스타일 다양성 무제한 (프롬프트만 변경)

**트레이드오프:**
- LLM 추가 호출 비용
- 출력 일관성이 프롬프트 품질에 의존
- HTML 새니타이징 필수

### 7.2 OutputRendererService

```typescript
// output-agent/output-renderer/output-renderer.service.ts

@Injectable()
export class OutputRendererService {
  constructor(
    private readonly renderers: Map<RenderTargetType, RichRenderer>,
    private readonly sanitizer: HtmlSanitizerService,
  ) {}

  /**
   * HandlerResult의 content + renderAs를 받아 리치 HTML을 생성한다.
   * 반환되는 HandlerResult에는 renderAs가 없다 (재귀 방지).
   */
  async render(result: HandlerResult): Promise<HandlerResult> {
    const renderer = this.renderers.get(result.renderAs.type);
    const rendered = await renderer.render(result.content, result.renderAs);

    // LLM 생성 HTML 새니타이징
    return this.sanitizeHtmlInResult(rendered);
  }

  private sanitizeHtmlInResult(result: HandlerResult): HandlerResult {
    if (result.type === 'file' && result.content.type === 'file') {
      const content = result.content as FileContent;
      if (content.mimeType === 'text/html') {
        const raw = Buffer.from(content.data, 'base64').toString('utf-8');
        const safe = this.sanitizer.sanitize(raw);
        return {
          ...result,
          content: {
            ...content,
            data: Buffer.from(safe, 'utf-8').toString('base64'),
          },
        };
      }
    }

    if (result.type === 'composite' && result.content.type === 'composite') {
      const content = result.content as CompositeContent;
      return {
        ...result,
        content: {
          ...content,
          items: content.items.map((item) => {
            if (item.type === 'file' && item.mimeType === 'text/html') {
              const raw = Buffer.from(item.data, 'base64').toString('utf-8');
              const safe = this.sanitizer.sanitize(raw);
              return { ...item, data: Buffer.from(safe, 'utf-8').toString('base64') };
            }
            return item;
          }),
        },
      };
    }

    return result;
  }
}
```

### 7.3 HtmlSanitizerService

```typescript
// output-agent/output-renderer/html-sanitizer.service.ts

@Injectable()
export class HtmlSanitizerService {
  /**
   * LLM 생성 HTML에서 위험 요소를 제거한다.
   *
   * 제거 대상:
   * - <script> 태그 및 내용
   * - on* 이벤트 핸들러 (onclick, onerror, onload 등)
   * - javascript: URI
   * - <iframe>, <object>, <embed> 태그
   * - <form> 태그의 action 속성
   * - data: URI (이미지 제외)
   * - <meta http-equiv="refresh">
   *
   * 허용 대상:
   * - <style> 태그 및 inline style 속성
   * - <img> (src는 data:image/* 허용)
   * - <svg> 및 SVG 내부 요소
   * - <a> (href는 http/https만 허용, target="_blank" 강제)
   * - 모든 시맨틱 HTML 태그 (div, span, p, h1-h6, ul, ol, li, table, ...)
   * - class, id, data-* 속성
   */
  sanitize(html: string): string {
    // DOMPurify 또는 sanitize-html 라이브러리 사용
    // 설정은 위 규칙에 따라 구성
  }
}
```

### 7.4 RichRenderer 인터페이스

```typescript
// output-agent/output-renderer/renderers/renderer.interface.ts

interface RichRenderer {
  readonly type: RenderTargetType;

  /**
   * OutputContent + RenderTarget → 리치 HTML HandlerResult
   * 반환하는 HandlerResult에는 renderAs가 없어야 한다.
   */
  render(content: OutputContent, target: RenderTarget): Promise<HandlerResult>;
}

type RenderTargetType =
  | 'presentation'
  | 'styled-document'
  | 'chart'
  | 'diagram-image'
  | 'dashboard';
```

### 7.5 PresentationRenderer (LLM 직접 HTML 생성)

```typescript
// output-agent/output-renderer/renderers/presentation.renderer.ts

@Injectable()
export class PresentationRenderer implements RichRenderer {
  readonly type = 'presentation' as const;

  constructor(private readonly llm: LLMService) {}

  async render(
    content: OutputContent,
    target: PresentationTarget,
  ): Promise<HandlerResult> {
    const prompt = buildPresentationPrompt(content, target);

    // LLM이 완성된 HTML+CSS를 직접 생성
    const html = await this.llm.chat(prompt, {
      temperature: 0.3,
      maxTokens: 16384,
    });

    // 슬라이드 수 추출 (메타데이터용)
    const slideCount = (html.match(/class="slide"/g) || []).length;

    return {
      type: 'composite',
      content: {
        type: 'composite',
        items: [
          {
            type: 'text',
            text: `${slideCount}장의 프레젠테이션이 생성되었습니다.`,
            format: 'plain',
          },
          {
            type: 'file',
            name: 'presentation.html',
            mimeType: 'text/html',
            data: Buffer.from(html, 'utf-8').toString('base64'),
          },
        ],
      },
      metadata: {
        renderHint: {
          layout: 'fullscreen',
          downloadable: true,
          previewable: true,
        },
      },
      // renderAs 없음 → OutputAgentService에서 재귀 없이 기본 파이프라인 처리
    };
  }
}
```

### 7.6 프롬프트 설계 (핵심)

템플릿 대신 **프롬프트가 품질을 결정**하므로, 프롬프트에 구체적인 스타일 가이드를 포함한다.

```typescript
// output-agent/output-renderer/prompts/presentation.prompt.ts

const buildPresentationPrompt = (
  content: OutputContent,
  target: PresentationTarget,
): ChatMessage[] => [
  {
    role: 'system',
    content: `You are a presentation designer. Generate a complete, self-contained HTML file
for a slide presentation.

## Output Requirements
- Single HTML file with embedded CSS (no external dependencies)
- Each slide is a <section class="slide"> element
- Keyboard navigation: ArrowRight/ArrowLeft to switch slides
- Minimal JavaScript for slide navigation only (no libraries)
- Print-friendly: each slide fits one page when printed

## Style Guide
- ${target.style ?? 'Clean, modern design with generous whitespace'}
- Orientation: ${target.orientation ?? 'landscape'}
- Use CSS Grid or Flexbox for layout
- Typography: system font stack, clear hierarchy (title → subtitle → body)
- Color: professional palette, high contrast for readability
- Slide transitions: CSS-only (opacity or transform)
- Dark mode support via prefers-color-scheme

## Slide Structure
- Title slide: large title, subtitle, date
- Content slides: heading + bullets/body, max 5-7 bullets per slide
- Two-column slides: side-by-side comparison
- Summary slide: key takeaways
- Target slide count: ${target.slideCount ?? 'auto (content-driven)'}

## Constraints
- NO <script src="..."> (no external scripts)
- NO fetch/XMLHttpRequest
- NO localStorage/sessionStorage access
- Inline <script> only for slide navigation logic
- All images as placeholder <div> with descriptive text (no external URLs)

Output ONLY the HTML. No markdown fences, no explanation.`,
  },
  {
    role: 'user',
    content: serializeContentForPrompt(content),
  },
];
```

```typescript
// output-agent/output-renderer/prompts/styled-document.prompt.ts

const buildStyledDocumentPrompt = (
  content: OutputContent,
  target: StyledDocumentTarget,
): ChatMessage[] => [
  {
    role: 'system',
    content: `You are a document designer. Generate a complete, self-contained HTML file
for a styled document.

## Output Requirements
- Single HTML file with embedded CSS
- ${target.style ?? 'Professional report style'}
- ${target.toc ? 'Include a table of contents with anchor links at the top' : 'No table of contents'}
- Print-friendly: proper page breaks, margins
- Responsive: readable on both desktop and mobile

## Style Guide
- Typography: system font stack, readable body text (16-18px)
- Headings: clear hierarchy with spacing
- Code blocks: monospace with subtle background
- Tables: bordered, alternating row colors
- Lists: proper indentation and spacing
- Links: underlined, accessible color contrast

## Constraints
- NO <script> tags
- NO external resources
- All content from the provided document only

Output ONLY the HTML. No markdown fences, no explanation.`,
  },
  {
    role: 'user',
    content: serializeContentForPrompt(content),
  },
];
```

```typescript
// output-agent/output-renderer/prompts/chart.prompt.ts

const buildChartPrompt = (
  content: DataContent,
  target: ChartTarget,
): ChatMessage[] => [
  {
    role: 'system',
    content: `You are a data visualization designer. Generate a complete, self-contained HTML file
that renders an interactive chart.

## Output Requirements
- Single HTML file
- Use ${target.library ?? 'Chart.js (include via CDN)'} for chart rendering
- Chart size: ${target.size ? `${target.size.width}x${target.size.height}px` : '100% width, 500px height'}
- ${target.interactive ? 'Interactive: tooltips, hover effects, legend toggle' : 'Static: no interactivity'}

## Data Analysis
- Analyze the provided data and choose the most appropriate chart type
- Include a brief insight text above the chart (1-2 sentences)
- Use clear axis labels and legend

## Style Guide
- Professional color palette
- Clean gridlines, no chartjunk
- Responsive container
- Dark mode support

## Constraints
- CDN scripts allowed ONLY for chart library (Chart.js / ECharts)
- NO other external dependencies
- NO fetch/API calls

Output ONLY the HTML. No markdown fences, no explanation.`,
  },
  {
    role: 'user',
    content: `Data schema: ${content.schema}\n\nData:\n${JSON.stringify(content.data, null, 2)}`,
  },
];
```

```typescript
// output-agent/output-renderer/prompts/dashboard.prompt.ts

const buildDashboardPrompt = (
  content: OutputContent,
  target: DashboardTarget,
): ChatMessage[] => [
  {
    role: 'system',
    content: `You are a dashboard designer. Generate a complete, self-contained HTML file
for a data dashboard.

## Output Requirements
- Single HTML file with embedded CSS
- ${target.style ?? 'Modern dashboard with card-based widgets'}
- CSS Grid layout for widget arrangement
- Responsive: reflows on smaller screens

## Widget Types
${target.widgets?.map((w) => `- ${w.dataKey}: display as ${w.displayAs}, grid span ${w.span?.col ?? 1}x${w.span?.row ?? 1}`).join('\n') ?? '- Auto-detect appropriate widgets from data'}

## Style Guide
- Card-based widgets with subtle shadows
- Stat widgets: large number, label, optional trend indicator
- Table widgets: compact, sortable headers
- Chart widgets: use Chart.js CDN
- List widgets: clean rows with title/description

## Constraints
- CDN scripts allowed ONLY for Chart.js
- NO other external dependencies
- NO fetch/API calls
- NO form submissions

Output ONLY the HTML. No markdown fences, no explanation.`,
  },
  {
    role: 'user',
    content: serializeContentForPrompt(content),
  },
];
```

### 7.7 DiagramImageRenderer (Mermaid SSR)

다이어그램은 LLM HTML 생성이 아닌 **Mermaid 라이브러리 SSR**로 처리한다.

```typescript
// output-agent/output-renderer/renderers/diagram-image.renderer.ts

@Injectable()
export class DiagramImageRenderer implements RichRenderer {
  readonly type = 'diagram-image' as const;

  async render(
    content: OutputContent,
    target: DiagramImageTarget,
  ): Promise<HandlerResult> {
    const dataContent = content as DataContent;
    const mermaidCode = dataContent.data.mermaidCode as string;

    // @mermaid-js/mermaid-cli 또는 puppeteer 기반 SSR
    const rendered = await this.renderMermaid(mermaidCode, {
      format: target.format ?? 'svg',
      background: target.background ?? 'white',
    });

    const mimeType = target.format === 'png' ? 'image/png' : 'image/svg+xml';

    return {
      type: 'composite',
      content: {
        type: 'composite',
        items: [
          {
            type: 'text',
            text: (dataContent.data.explanation as string) ?? '',
            format: 'markdown',
          },
          {
            type: 'file',
            name: `diagram.${target.format ?? 'svg'}`,
            mimeType,
            data: rendered.toString('base64'),
          },
          {
            type: 'file',
            name: 'diagram.mmd',
            mimeType: 'text/plain',
            data: Buffer.from(mermaidCode, 'utf-8').toString('base64'),
          },
        ],
      },
      metadata: {
        renderHint: { layout: 'card', downloadable: true, previewable: true },
      },
    };
  }
}
```

---

## 8. 통합 흐름

### 8.1 기본 흐름 (SDUI 렌더링)

`renderAs` 없는 경우:

```
Handler.handle()
    └─ return { type: 'data', content: {...} }
           ↓
OutputAgentService.process()
    ├─ PostProcessor: format → sanitize → enrich
    ├─ DataProcessor: SDUIConverter → addArtifact
    └─ transition(COMPLETED)
           ↓
       Redis → SSE → Client (SDUI 렌더링)
```

### 8.2 리치 렌더링 흐름

`renderAs` 있는 경우:

```
Handler.handle()
    └─ return {
         type: 'document',
         content: {...},
         renderAs: { type: 'presentation', style: 'modern corporate' }
       }
           ↓
OutputAgentService.process()
    ├─ PostProcessor: format → sanitize → enrich
    └─ renderAs 감지 → OutputRendererService.render() 직접 호출
           ↓
       PresentationRenderer.render()
           ├─ LLM: 콘텐츠 + 프롬프트 → HTML+CSS 직접 생성
           └─ return { type: 'composite', content: [텍스트 + HTML 파일] }
                  ↓
       HtmlSanitizerService.sanitize()
           ├─ <script> 제거
           ├─ on* 이벤트 핸들러 제거
           ├─ javascript: URI 제거
           └─ 안전한 HTML 반환
                  ↓
       OutputAgentService.processResult() (renderAs 없음 → 기본 파이프라인)
           ├─ CompositeProcessor
           │   ├─ TextProcessor → addMessage
           │   └─ FileProcessor → addArtifact
           └─ transition(COMPLETED)
                  ↓
              Redis → SSE → Client
```

### 8.3 멀티에이전트 + 리치 렌더링

```
Orchestrator
    ↓
DelegationService.delegateInternal(agentA) → HandlerResult A
DelegationService.delegateInternal(agentB) → HandlerResult B
    ↓
OutputAgentService.processAggregated(
    results: [A, B],
    strategy: 'merge',
)
    ↓
AggregatorService.aggregate() → 단일 HandlerResult (renderAs 포함 가능)
    ↓
OutputAgentService.process() → renderAs 있으면 OutputRenderer 직접 호출
    ↓
최종 출력 (SDUI or 리치 HTML)
```

### 8.4 Handler 사용 예시

```typescript
// doc-generator: 프레젠테이션 요청
return {
  type: 'document',
  content: {
    type: 'document',
    title: '분기 보고서',
    sections: [...],
  },
  renderAs: {
    type: 'presentation',
    style: 'corporate, blue accent, serif headings',
    orientation: 'landscape',
    slideCount: 12,
  },
};

// prd-analyzer: 대시보드 요청
return {
  type: 'data',
  content: {
    type: 'data',
    schema: 'prd-analysis',
    data: { epics, stories, estimates, risks },
  },
  renderAs: {
    type: 'dashboard',
    style: 'dark theme, neon accents',
    widgets: [
      { dataKey: 'estimates', displayAs: 'chart', span: { col: 2, row: 1 } },
      { dataKey: 'risks', displayAs: 'table', span: { col: 2, row: 1 } },
    ],
  },
};

// general-chat: 텍스트만 (renderAs 없음 → SDUI)
return {
  type: 'text',
  content: { type: 'text', text: 'LLM 응답 내용', format: 'markdown' },
};
```

---

## 9. AgentHandler 인터페이스 변경

```typescript
// agent-handler.interface.ts

interface AgentHandler {
  readonly handlerId: string;
  readonly name?: string;
  readonly description?: string;

  /**
   * @returns HandlerResult | void
   *   - HandlerResult: OutputAgentService가 출력 처리
   *   - void: Handler가 직접 TasksService 호출 (레거시 호환)
   */
  handle(context: AgentHandlerContext): Promise<HandlerResult | void>;
}
```

AgentExecutorService 분기:

```typescript
// agent-executor.service.ts
const result = await handler.handle(context);

if (result) {
  await this.outputAgent.process(task.id, result);
} else {
  // 기존 방식 유지
}
```

---

## 10. 클라이언트 변경 사항

### 10.1 SSE 이벤트 처리 확장

```typescript
case 'task:artifact': {
  const artifact = data as TaskArtifact;

  for (const part of artifact.parts) {
    if (part.type === 'data' && part.data?.documentType === 'sdui-screen') {
      addArtifactMessage({ type: 'sdui', screen: part.data.screen });
    } else if (part.type === 'file') {
      const renderHint = artifact.metadata?.renderHint as RenderHint;
      if (renderHint?.previewable && part.file.mimeType === 'text/html') {
        addArtifactMessage({ type: 'html-preview', file: part.file, renderHint });
      } else if (part.file.mimeType?.startsWith('image/')) {
        addArtifactMessage({ type: 'image-preview', file: part.file });
      } else {
        addArtifactMessage({ type: 'file-download', file: part.file });
      }
    }
  }
  break;
}
```

### 10.2 HtmlPreview 컴포넌트 (보안 렌더링)

```typescript
// 서버에서 새니타이징된 HTML을 sandboxed iframe으로 렌더링
const HtmlPreview = ({ html, renderHint }: HtmlPreviewProps) => {
  const iframeSrc = useMemo(
    () => `data:text/html;charset=utf-8,${encodeURIComponent(html)}`,
    [html],
  );

  return (
    <iframe
      src={iframeSrc}
      sandbox="allow-scripts"  // allow-scripts for slide navigation JS
      style={{
        width: '100%',
        height: renderHint?.layout === 'fullscreen' ? '100vh' : '500px',
        border: 'none',
      }}
      title="Generated content preview"
    />
  );
};
```

> **이중 보안:**
> 1. 서버: `HtmlSanitizerService`가 `<script>`, `on*`, `javascript:` 제거
> 2. 클라이언트: `sandbox="allow-scripts"`로 격리 (같은 origin 접근 불가)
>
> `allow-scripts`는 프레젠테이션 슬라이드 네비게이션 JS를 위해 필요.
> 새니타이저가 inline `<script>`만 허용하고 외부 스크립트는 차단하므로 안전.

### 10.3 필요한 클라이언트 컴포넌트

| 컴포넌트 | 역할 |
|----------|------|
| `ArtifactRenderer` | artifact 타입별 분기 렌더링 |
| `SDUIRenderer` | SDUIScreen → React 컴포넌트 트리 재귀 렌더링 |
| `HtmlPreview` | 새니타이징된 HTML을 sandboxed iframe으로 렌더링 |
| `ImagePreview` | SVG/PNG 이미지 미리보기 |
| `FileDownloadCard` | 파일명, 사이즈, 다운로드 버튼 |
| `PresentationViewer` | 전체화면 슬라이드 뷰어 (키보드 네비게이션) |

---

## 11. 마이그레이션 전략

### Phase 1: 기반 구축
- `OutputAgentService` + `PostProcessorService` 구현
- `TextProcessor`, `FileProcessor`, `DataProcessor`, `CompositeProcessor` 구현
- `SDUIConverterService` 구현 (기존 `sdui-helpers.ts` 활용)
- `HtmlSanitizerService` 구현 (sanitize-html 또는 DOMPurify)
- 기존 Handler 변경 없음

### Phase 2: OutputRenderer + 첫 번째 렌더러
- `OutputRendererService` 구현
- `PresentationRenderer` 구현 (프롬프트 + 새니타이징)
- `StyledDocumentRenderer` 구현
- general-chat Handler를 `HandlerResult` 반환으로 마이그레이션 (검증용)

### Phase 3: 추가 렌더러 + Handler 마이그레이션
- `ChartRenderer` 구현 (Chart.js CDN 포함 HTML 생성)
- `DiagramImageRenderer` 구현 (Mermaid SSR)
- doc-generator → 나머지 파이프라인 핸들러 마이그레이션
- 각 Handler의 `*-sdui.service.ts`를 `SDUIConverterService`로 통합

### Phase 4: 클라이언트 렌더링
- `ArtifactRenderer` + `HtmlPreview` + `PresentationViewer` 구현
- `task:artifact` SSE 이벤트 처리
- `@a2a/sdui-types` → `@a2a/types/sdui`로 통합

### Phase 5: 확장
- `DashboardRenderer` 구현
- 멀티에이전트 `AggregatorService` 전략 구현
- PDF 내보내기 (puppeteer로 HTML → PDF)

---

## 12. 리스크 및 고려사항

| 리스크 | 대응 |
|--------|------|
| **LLM 생성 HTML 보안 (XSS)** | 서버: HtmlSanitizerService (script/on*/javascript: 제거), 클라이언트: sandboxed iframe 이중 방어 |
| **LLM 생성 HTML 품질 편차** | 프롬프트에 구체적 스타일 가이드 포함, 생성 실패 시 마크다운 폴백 |
| **추가 LLM 호출 비용** | 기본은 SDUI (renderAs 없음), 리치 렌더링은 사용자/Handler가 명시 요청 시만 |
| **Handler 중간 상태와 최종 출력 타이밍** | OutputAgentService가 "렌더링 중..." 상태 메시지 자동 발행 |
| **기존 Handler 마이그레이션** | `HandlerResult \| void` 반환으로 하위 호환, 단계적 전환 |
| **Mermaid SSR 서버 부하** | puppeteer 인스턴스 풀링 + 타임아웃 |
| **Chart.js CDN 의존성** | sandboxed iframe에서 로드, 오프라인 시 정적 이미지 폴백 |
| **프롬프트 토큰 소비** | 스타일 가이드 프롬프트가 길어질 수 있음 → 시스템 프롬프트 캐싱 활용 |
