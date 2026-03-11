import { ArrayNotEmpty, IsString } from 'class-validator';

export class DeleteTasksDto {
  @IsString({ each: true })
  @ArrayNotEmpty()
  ids: string[];
}
