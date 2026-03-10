import { Injectable } from '@nestjs/common';
import type { SDUIComponent, SDUIScreen, SDUITableColumn } from '@orka/types';
import {
  body,
  card,
  code,
  heading,
  list,
  resetIdCounter,
  section,
  stat,
  table,
  vstack,
} from '../../agent-handlers/shared/sdui-helpers';
import type {
  DataContent,
  DisplayHint,
  DocumentContent,
  DocumentSection,
  ListDisplayHint,
  StatDisplayHint,
  TableDisplayHint,
} from '../types';

@Injectable()
export class SDUIConverterService {
  convertDocument(content: DocumentContent): SDUIScreen {
    resetIdCounter();

    const children: SDUIComponent[] = [heading(content.title, 1)];

    for (const sec of content.sections) {
      children.push(this.buildSection(sec));
    }

    return {
      id: `doc-${Date.now()}`,
      title: content.title,
      root: vstack(children, 6),
    };
  }

  convertData(content: DataContent): SDUIScreen {
    resetIdCounter();

    const hint = content.displayHint;
    const root = hint ? this.buildFromHint(content.data, hint) : this.buildJsonView(content.data);

    return {
      id: `data-${Date.now()}`,
      title: content.schema,
      root: card(content.schema, [root]),
    };
  }

  private buildSection(sec: DocumentSection): SDUIComponent {
    const children: SDUIComponent[] = [body(sec.content)];

    if (sec.subsections) {
      for (const sub of sec.subsections) {
        children.push(this.buildSection(sub));
      }
    }

    return section(sec.title, children);
  }

  private buildFromHint(data: Record<string, unknown>, hint: DisplayHint): SDUIComponent {
    switch (hint.type) {
      case 'table':
        return this.buildTable(data, hint);
      case 'list':
        return this.buildList(data, hint);
      case 'stat':
        return this.buildStat(data, hint);
      case 'chart':
        return this.buildChartFallback(data);
    }
  }

  private buildTable(data: Record<string, unknown>, hint: TableDisplayHint): SDUIComponent {
    const rows = this.extractArray(data);
    const columns: SDUITableColumn[] = hint.columns.map((col) => ({
      key: col.key,
      header: col.label,
      width: col.width,
    }));

    const stringRows = rows.map((row) => {
      const record: Record<string, string> = {};
      for (const col of columns) {
        record[col.key] = String(row[col.key] ?? '');
      }
      return record;
    });

    return table(columns, stringRows, '데이터가 없습니다.');
  }

  private buildList(data: Record<string, unknown>, hint: ListDisplayHint): SDUIComponent {
    const rows = this.extractArray(data);

    const items = rows.map((row, i) => ({
      id: String(i),
      title: String(row[hint.titleKey] ?? ''),
      subtitle: hint.descriptionKey ? String(row[hint.descriptionKey] ?? '') : undefined,
    }));

    return list(items);
  }

  private buildStat(data: Record<string, unknown>, hint: StatDisplayHint): SDUIComponent {
    return stat(
      String(data[hint.labelKey] ?? hint.labelKey),
      String(data[hint.valueKey] ?? '-'),
      hint.trendKey ? String(data[hint.trendKey] ?? '') : undefined
    );
  }

  private buildChartFallback(data: Record<string, unknown>): SDUIComponent {
    return code(JSON.stringify(data, null, 2));
  }

  private buildJsonView(data: Record<string, unknown>): SDUIComponent {
    return code(JSON.stringify(data, null, 2));
  }

  private extractArray(data: Record<string, unknown>): Record<string, unknown>[] {
    if (Array.isArray(data)) return data;

    for (const value of Object.values(data)) {
      if (Array.isArray(value)) return value;
    }

    return [data];
  }
}
