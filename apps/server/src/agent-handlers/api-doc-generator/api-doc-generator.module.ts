import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { ApiDocGeneratorHandler } from './api-doc-generator.handler';
import { ApiDocRendererHandler } from './api-doc-renderer/api-doc-renderer.handler';
import { ApiDocRendererStep } from './api-doc-renderer/api-doc-renderer.step';
import { ApiDocSduiService } from './api-doc-renderer/api-doc-sdui.service';
import { DocReviewerHandler } from './doc-reviewer/doc-reviewer.handler';
import { DocReviewerService } from './doc-reviewer/doc-reviewer.service';
import { DocReviewerStep } from './doc-reviewer/doc-reviewer.step';
import { EndpointDocumenterHandler } from './endpoint-documenter/endpoint-documenter.handler';
import { EndpointDocumenterService } from './endpoint-documenter/endpoint-documenter.service';
import { EndpointDocumenterStep } from './endpoint-documenter/endpoint-documenter.step';
import { ExampleGeneratorHandler } from './example-generator/example-generator.handler';
import { ExampleGeneratorService } from './example-generator/example-generator.service';
import { ExampleGeneratorStep } from './example-generator/example-generator.step';
import { SpecParserHandler } from './spec-parser/spec-parser.handler';
import { SpecParserService } from './spec-parser/spec-parser.service';
import { SpecParserStep } from './spec-parser/spec-parser.step';

@Module({
  imports: [TasksModule],
  providers: [
    // Services
    SpecParserService,
    EndpointDocumenterService,
    ExampleGeneratorService,
    DocReviewerService,
    ApiDocSduiService,

    // Handlers
    ApiDocGeneratorHandler,
    SpecParserHandler,
    EndpointDocumenterHandler,
    ExampleGeneratorHandler,
    DocReviewerHandler,
    ApiDocRendererHandler,

    // Steps
    SpecParserStep,
    EndpointDocumenterStep,
    ExampleGeneratorStep,
    DocReviewerStep,
    ApiDocRendererStep,
  ],
  exports: [
    ApiDocGeneratorHandler,
    SpecParserHandler,
    EndpointDocumenterHandler,
    ExampleGeneratorHandler,
    DocReviewerHandler,
    ApiDocRendererHandler,
    SpecParserStep,
    EndpointDocumenterStep,
    ExampleGeneratorStep,
    DocReviewerStep,
    ApiDocRendererStep,
  ],
})
export class ApiDocGeneratorModule {}
