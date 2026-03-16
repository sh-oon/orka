import { IsString } from 'class-validator';

export class ChangeUserPlanDto {
  @IsString()
  planId: string;
}
