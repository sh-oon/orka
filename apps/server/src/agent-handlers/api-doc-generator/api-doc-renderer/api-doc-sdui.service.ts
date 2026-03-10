import { Injectable } from '@nestjs/common';
import type { SDUIComponent, SDUIScreen } from '@orka/types';
import {
  badge,
  body,
  card,
  code,
  heading,
  hstack,
  resetIdCounter,
  section,
  stat,
  table,
  vstack,
} from '../../shared/sdui-helpers';
import type {
  ApiDocumentation,
  ApiExamples,
  EndpointExamples,
  NormalizedApiSpec,
} from '../types/api-doc.types';

@Injectable()
export class ApiDocSduiService {
  buildApiDocScreen(
    spec: NormalizedApiSpec,
    docs: ApiDocumentation,
    examples: ApiExamples
  ): SDUIScreen {
    resetIdCounter();

    const examplesByEndpoint = new Map(examples.examples.map((e) => [e.endpointId, e]));

    const children: SDUIComponent[] = [
      heading(`${spec.title} v${spec.version} — API 문서`, 1),
      this.buildSummaryStats(spec, docs),
      this.buildAuthSection(docs),
    ];

    const endpointsByTag = this.groupEndpointsByTag(spec, docs);

    for (const [tag, endpointIds] of endpointsByTag) {
      children.push(this.buildTagSection(tag, endpointIds, spec, docs, examplesByEndpoint));
    }

    children.push(this.buildModelsSection(spec));

    return {
      id: `api-doc-${spec.title.toLowerCase().replace(/\s+/g, '-')}`,
      title: `${spec.title} v${spec.version} — API 문서`,
      root: vstack(children, 6),
    };
  }

  private buildSummaryStats(spec: NormalizedApiSpec, docs: ApiDocumentation): SDUIComponent {
    const methodCounts = spec.endpoints.reduce(
      (acc, ep) => {
        acc[ep.method] = (acc[ep.method] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const methodSummary = Object.entries(methodCounts)
      .map(([method, count]) => `${method}: ${count}`)
      .join(', ');

    return hstack(
      [
        stat('엔드포인트', String(spec.endpoints.length)),
        stat('모델', String(spec.models.length)),
        stat('문서화', String(docs.endpointDocs.length)),
        stat('메서드', methodSummary),
      ],
      4
    );
  }

  private buildAuthSection(docs: ApiDocumentation): SDUIComponent {
    return section('인증', [body(docs.authenticationGuide)], true);
  }

  private groupEndpointsByTag(
    spec: NormalizedApiSpec,
    docs: ApiDocumentation
  ): Map<string, string[]> {
    const tagMap = new Map<string, string[]>();
    const docIds = new Set(docs.endpointDocs.map((d) => d.endpointId));

    for (const endpoint of spec.endpoints) {
      const tags = endpoint.tags.length > 0 ? endpoint.tags : ['기타'];

      for (const tag of tags) {
        if (!tagMap.has(tag)) {
          tagMap.set(tag, []);
        }
        if (docIds.has(endpoint.id)) {
          tagMap.get(tag)!.push(endpoint.id);
        }
      }
    }

    return tagMap;
  }

  private buildTagSection(
    tag: string,
    endpointIds: string[],
    spec: NormalizedApiSpec,
    docs: ApiDocumentation,
    examplesByEndpoint: Map<string, EndpointExamples>
  ): SDUIComponent {
    const endpointCards = endpointIds.map((id) => {
      const endpoint = spec.endpoints.find((e) => e.id === id);
      const doc = docs.endpointDocs.find((d) => d.endpointId === id);
      const endpointExamples = examplesByEndpoint.get(id);

      if (!endpoint || !doc) {
        return body(`(문서 없음: ${id})`);
      }

      return this.buildEndpointCard(endpoint, doc, endpointExamples);
    });

    return section(tag, endpointCards, true);
  }

  private buildEndpointCard(
    endpoint: NormalizedApiSpec['endpoints'][number],
    doc: ApiDocumentation['endpointDocs'][number],
    endpointExamples?: EndpointExamples
  ): SDUIComponent {
    const methodVariant = this.methodBadgeVariant(endpoint.method);
    const cardChildren: SDUIComponent[] = [
      hstack(
        [
          badge(endpoint.method, methodVariant),
          ...(endpoint.authentication ? [badge('Auth', 'warning')] : []),
        ],
        2
      ),
      body(doc.description),
    ];

    if (endpoint.parameters.length > 0) {
      cardChildren.push(
        section(
          '파라미터',
          [
            table(
              [
                { key: 'name', header: '이름' },
                { key: 'location', header: '위치' },
                { key: 'type', header: '타입' },
                { key: 'required', header: '필수' },
                { key: 'description', header: '설명' },
              ],
              endpoint.parameters.map((p) => ({
                name: p.name,
                location: p.location,
                type: p.type,
                required: p.required ? 'Y' : 'N',
                description: p.description,
              }))
            ),
          ],
          true
        )
      );
    }

    if (endpoint.responses.length > 0) {
      const responseCards = endpoint.responses.map((r) =>
        card(`${r.statusCode}`, [body(r.description), ...(r.schema ? [code(r.schema)] : [])])
      );

      cardChildren.push(section('응답', responseCards, true));
    }

    if (endpointExamples && endpointExamples.examples.length > 0) {
      const exampleCards = endpointExamples.examples.map((ex) =>
        card(ex.language, [body(ex.description), code(ex.code)])
      );

      cardChildren.push(section('코드 예제', exampleCards, true));
    }

    return card(`${endpoint.method} ${endpoint.path}`, cardChildren, doc.title);
  }

  private buildModelsSection(spec: NormalizedApiSpec): SDUIComponent {
    const modelCards = spec.models.map((model) =>
      card(model.name, [
        body(model.description),
        table(
          [
            { key: 'name', header: '속성' },
            { key: 'type', header: '타입' },
            { key: 'required', header: '필수' },
            { key: 'description', header: '설명' },
          ],
          model.properties.map((p) => ({
            name: p.name,
            type: p.type,
            required: p.required ? 'Y' : 'N',
            description: p.description,
          }))
        ),
      ])
    );

    return section('데이터 모델', modelCards, true);
  }

  private methodBadgeVariant(method: string): 'success' | 'info' | 'warning' | 'error' | 'default' {
    switch (method) {
      case 'GET':
        return 'success';
      case 'POST':
        return 'info';
      case 'PUT':
      case 'PATCH':
        return 'warning';
      case 'DELETE':
        return 'error';
      default:
        return 'default';
    }
  }
}
