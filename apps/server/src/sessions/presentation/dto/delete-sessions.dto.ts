import { ArrayNotEmpty, IsString } from 'class-validator';

export class DeleteSessionsDto {
  @ArrayNotEmpty()
  @IsString({ each: true })
  ids: string[];
}
