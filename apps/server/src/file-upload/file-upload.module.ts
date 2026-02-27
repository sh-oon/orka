import { Global, Module } from '@nestjs/common';
import { FileParserService } from './file-parser.service';
import { MinioService } from './minio.service';

@Global()
@Module({
  providers: [MinioService, FileParserService],
  exports: [MinioService, FileParserService],
})
export class FileUploadModule {}
