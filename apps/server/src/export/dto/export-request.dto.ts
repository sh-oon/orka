import { IsIn, IsNotEmpty, IsObject, IsString } from 'class-validator';

export class ExportRequestDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['pptx', 'docx', 'xlsx'])
  format: string;

  @IsString()
  @IsNotEmpty()
  filename: string;

  @IsObject()
  @IsNotEmpty()
  data: Record<string, unknown>;
}
