import { Injectable, Logger } from '@nestjs/common';
import type {
  ChartElement,
  EditablePresentation,
  ImageElement,
  PresentationSlide,
  ShapeElement,
  SlideElement,
  TableElement,
  TextBoxElement,
} from '@orka/types';
import PptxGenJS from 'pptxgenjs';

/** 퍼센트(0~100) → 인치 변환 (16:9 슬라이드 = 10" x 5.625") */
const SLIDE_W = 10;
const SLIDE_H = 5.625;
const pctToInchX = (pct: number) => (pct / 100) * SLIDE_W;
const pctToInchY = (pct: number) => (pct / 100) * SLIDE_H;

@Injectable()
export class PresentationConverter {
  private readonly logger = new Logger(PresentationConverter.name);

  async convert(presentation: EditablePresentation): Promise<Buffer> {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.title = presentation.meta.title;
    pptx.author = presentation.meta.author ?? 'Orka';

    for (const slide of presentation.slides) {
      this.addSlide(pptx, slide, presentation.theme);
    }

    const data = await pptx.write({ outputType: 'nodebuffer' });
    return Buffer.from(data as ArrayBuffer);
  }

  private addSlide(
    pptx: PptxGenJS,
    slide: PresentationSlide,
    theme: EditablePresentation['theme']
  ) {
    const pptxSlide = pptx.addSlide();

    // Background
    if (slide.background) {
      if (slide.background.gradient) {
        const { from, to: _to, direction: _direction } = slide.background.gradient;
        // PptxGenJS doesn't support gradient angle directly, use solid fallback
        pptxSlide.background = { color: from.replace('#', '') };
      } else if (slide.background.color) {
        pptxSlide.background = { color: slide.background.color.replace('#', '') };
      }
    }

    // Notes
    if (slide.notes) {
      pptxSlide.addNotes(slide.notes);
    }

    // Elements
    for (const element of slide.elements) {
      this.addElement(pptxSlide, element, theme);
    }
  }

  private addElement(
    slide: PptxGenJS.Slide,
    element: SlideElement,
    theme: EditablePresentation['theme']
  ) {
    switch (element.type) {
      case 'text-box':
        this.addTextBox(slide, element, theme);
        break;
      case 'image':
        this.addImage(slide, element);
        break;
      case 'shape':
        this.addShape(slide, element);
        break;
      case 'chart':
        this.addChart(slide, element, theme);
        break;
      case 'table':
        this.addTable(slide, element, theme);
        break;
    }
  }

  private addTextBox(
    slide: PptxGenJS.Slide,
    element: TextBoxElement,
    theme: EditablePresentation['theme']
  ) {
    const textRows: PptxGenJS.TextProps[] = [];

    for (const para of element.paragraphs) {
      for (const run of para.runs) {
        textRows.push({
          text: run.text,
          options: {
            bold: run.bold,
            italic: run.italic,
            underline: run.underline ? { style: 'sng' } : undefined,
            strike: run.strikethrough ? 'sngStrike' : undefined,
            fontSize: run.fontSize ? run.fontSize * 0.75 : undefined, // px → pt
            color: (run.color ?? theme.colors.text).replace('#', ''),
            fontFace: run.fontFamily ?? theme.fonts.body,
            align: para.align ?? 'left',
            hyperlink: run.link ? { url: run.link } : undefined,
          },
        });
      }
      textRows.push({ text: '\n', options: {} });
    }

    slide.addText(textRows, {
      x: pctToInchX(element.position.x),
      y: pctToInchY(element.position.y),
      w: pctToInchX(element.position.width),
      h: pctToInchY(element.position.height),
      valign: element.verticalAlign ?? 'top',
      rotate: element.rotation ?? 0,
    });
  }

  private addImage(slide: PptxGenJS.Slide, element: ImageElement) {
    try {
      slide.addImage({
        path: element.src,
        x: pctToInchX(element.position.x),
        y: pctToInchY(element.position.y),
        w: pctToInchX(element.position.width),
        h: pctToInchY(element.position.height),
        rotate: element.rotation ?? 0,
      });
    } catch (err) {
      this.logger.warn(`Failed to add image: ${err}`);
    }
  }

  private addShape(slide: PptxGenJS.Slide, element: ShapeElement) {
    const shapeMap: Record<string, string> = {
      rectangle: 'rect',
      'rounded-rect': 'roundRect',
      circle: 'ellipse',
      ellipse: 'ellipse',
    };

    const shapeName = shapeMap[element.shape];
    if (!shapeName) return;

    slide.addShape(shapeName as PptxGenJS.ShapeType, {
      x: pctToInchX(element.position.x),
      y: pctToInchY(element.position.y),
      w: pctToInchX(element.position.width),
      h: pctToInchY(element.position.height),
      fill: element.fill ? { color: element.fill.replace('#', '') } : undefined,
      line: element.stroke
        ? { color: element.stroke.color.replace('#', ''), width: element.stroke.width }
        : undefined,
      rotate: element.rotation ?? 0,
    });
  }

  private addChart(
    slide: PptxGenJS.Slide,
    element: ChartElement,
    _theme: EditablePresentation['theme']
  ) {
    const chartTypeMap: Record<string, PptxGenJS.CHART_NAME> = {
      bar: 'bar' as PptxGenJS.CHART_NAME,
      line: 'line' as PptxGenJS.CHART_NAME,
      pie: 'pie' as PptxGenJS.CHART_NAME,
      donut: 'doughnut' as PptxGenJS.CHART_NAME,
      area: 'area' as PptxGenJS.CHART_NAME,
    };

    const chartType = chartTypeMap[element.chartType];
    if (!chartType) return;

    const chartData = element.data.series.map((series) => ({
      name: series.name,
      labels: element.data.labels,
      values: series.values,
    }));

    slide.addChart(chartType, chartData, {
      x: pctToInchX(element.position.x),
      y: pctToInchY(element.position.y),
      w: pctToInchX(element.position.width),
      h: pctToInchY(element.position.height),
      showLegend: element.showLegend ?? false,
      showValue: element.showLabels ?? false,
    });
  }

  private addTable(
    slide: PptxGenJS.Slide,
    element: TableElement,
    theme: EditablePresentation['theme']
  ) {
    const headerRow: PptxGenJS.TableCell[] = element.columns.map((col) => ({
      text: col.header,
      options: {
        bold: true,
        fill: { color: (element.headerStyle?.background ?? theme.colors.surface).replace('#', '') },
        color: (element.headerStyle?.color ?? theme.colors.text).replace('#', ''),
        fontSize: 10,
      },
    }));

    const dataRows: PptxGenJS.TableCell[][] = element.rows.map((row) =>
      element.columns.map((col) => ({
        text: row[col.key] ?? '',
        options: { fontSize: 9 },
      }))
    );

    slide.addTable([headerRow, ...dataRows], {
      x: pctToInchX(element.position.x),
      y: pctToInchY(element.position.y),
      w: pctToInchX(element.position.width),
      colW: element.columns.map(() => pctToInchX(element.position.width) / element.columns.length),
      border: { type: 'solid', pt: 0.5, color: 'CCCCCC' },
    });
  }
}
