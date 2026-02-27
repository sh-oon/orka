import { Injectable, Logger } from '@nestjs/common';
import type { EstimatedTask, EstimatedTaskTree } from '../types/prd.types';

const CSV_HEADER = 'Summary,Issue Type,Description,Priority,Story Points,Labels,Epic Link,Parent';

const MD_HEADER = '| Summary | Issue Type | Priority | SP | Labels | Epic Link | Parent |';
const MD_SEPARATOR = '|---|---|---|---|---|---|---|';

@Injectable()
export class CsvExporterService {
  private readonly logger = new Logger(CsvExporterService.name);

  export(tree: EstimatedTaskTree): string {
    const rows: string[] = [CSV_HEADER];

    for (const epic of tree.epics) {
      rows.push(this.buildCsvRow(epic, '', ''));

      for (const story of epic.children) {
        rows.push(this.buildCsvRow(story, epic.summary, ''));

        for (const subTask of story.children) {
          rows.push(this.buildCsvRow(subTask, '', story.summary));
        }
      }
    }

    this.logger.log(`CSV exported: ${rows.length - 1} rows`);
    return rows.join('\n');
  }

  toMarkdownTable(tree: EstimatedTaskTree): string {
    const rows: string[] = [MD_HEADER, MD_SEPARATOR];

    for (const epic of tree.epics) {
      rows.push(this.buildMdRow(epic, '', ''));

      for (const story of epic.children) {
        rows.push(this.buildMdRow(story, epic.summary, ''));

        for (const subTask of story.children) {
          rows.push(this.buildMdRow(subTask, '', story.summary));
        }
      }
    }

    return rows.join('\n');
  }

  private buildCsvRow(task: EstimatedTask, epicLink: string, parent: string): string {
    const fields = [
      this.escapeCsv(task.summary),
      this.escapeCsv(task.issueType),
      this.escapeCsv(task.description),
      this.escapeCsv(task.priority),
      task.storyPoints != null ? String(task.storyPoints) : '',
      this.escapeCsv(task.labels.join(', ')),
      this.escapeCsv(epicLink),
      this.escapeCsv(parent),
    ];
    return fields.join(',');
  }

  private buildMdRow(task: EstimatedTask, epicLink: string, parent: string): string {
    const sp = task.storyPoints != null ? String(task.storyPoints) : '-';
    const labels = task.labels.join(', ');
    const summary = this.escapeMd(task.summary);
    return `| ${summary} | ${task.issueType} | ${task.priority} | ${sp} | ${labels} | ${this.escapeMd(epicLink)} | ${this.escapeMd(parent)} |`;
  }

  private escapeCsv(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  private escapeMd(value: string): string {
    return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
  }
}
